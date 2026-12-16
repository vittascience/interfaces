#!/usr/bin/env python3
"""Convert MicroPython STeaMi scripts into Vittascience block project files (.py).

Pipeline (100% deterministic):
  1. AST normalization (pure Python): strips diagnostic boilerplate, converts
     f-strings / str.format / multi-arg print / math.isnan / constant tuple
     tables / time.sleep into idioms supported by Blockly and STeaMi code2Blocks.
  2. Headless Vittascience conversion: feeds the normalized code into the local
     Vittascience STeaMi interface (Python2Blocks + Blockly), extracts the
     Blockly XML and the synchronized Blockly-generated Python code.
  3. Project packaging & round-trip verification: writes a native Vittascience
     project `.py` (docstring header with `Interface: steami` and `Blocks: <xml>`
     + synchronized code) and verifies that Vittascience opens it in block mode
     with `codeWasManuallyModified === false`.
"""

from __future__ import annotations

import argparse
import ast
import contextlib
import copy
import difflib
import glob
import json
import os
import re
import shutil
import socket
import string
import subprocess
import sys
import tempfile
import tokenize
from io import StringIO
from pathlib import Path

INTERFACES_ROOT = Path(__file__).resolve().parents[2]

STEAMI_CLASSES = {
    "Temperature",
    "Humidity",
    "Pressure",
    "Distance",
    "Proximity",
    "Battery",
    "Accelerometer",
    "Gyroscope",
    "Magnetometer",
    "Compass",
    "Light",
    "Color",
    "Gesture",
    "Buttons",
    "Microphone",
    "Screen",
    "Led",
    "UsbFile",
    "Pad",
    "Radio",
}

STEAMI_SCREEN_COLORS = {
    "BLACK",
    "WHITE",
    "RED",
    "GREEN",
    "BLUE",
    "YELLOW",
    "CYAN",
    "MAGENTA",
    "ORANGE",
    "GRAY",
    "LIGHT",
    "DARK",
    "GRID_DARK",
}

SCREEN_DRAW_METHODS = {
    "title",
    "subtitle",
    "value",
    "bar",
    "gauge",
    "graph",
    "menu",
    "compass",
    "watch",
    "face",
    "text",
    "circle",
    "rect",
    "line",
    "triangle",
    "arc",
}

# printf-style placeholders supported by the `"..." % args` rewrite: %s, %d,
# %i, %.Nf (and the literal %%). Anything else (flags, width, %x...) aborts the
# rewrite so the expression is left as written.
PERCENT_PLACEHOLDER_RE = re.compile(r"(?:\.(\d+)(f)|([sdi]))")

# Format specs the string rewrites can express with blocks: `[0][width][.precision][d|f|s]`.
# Anything else (hex, alignment, sign, grouping, nested `{...}`) is left as written.
FORMAT_SPEC_RE = re.compile(r"^(?P<zero>0)?(?P<width>[1-9]\d*)?(?:\.(?P<prec>\d+))?(?P<type>[dfs])$")

# Helpers inserted after the imports when a rewrite needs them. Their locals
# have distinctive names: Blockly variables are workspace-wide, so a local
# named like a program variable would become the same Blockly variable.
HELPER_SOURCES = {
    "repeat_text": (
        "def repeat_text(ch, count):\n"
        "    repeat_text_result = ''\n"
        "    for repeat_text_index in range(count):\n"
        "        repeat_text_result = repeat_text_result + ch\n"
        "    return repeat_text_result\n"
    ),
    "count_in_list": (
        "def count_in_list(items, value):\n"
        "    count_in_list_total = 0\n"
        "    for count_in_list_item in items:\n"
        "        if count_in_list_item == value:\n"
        "            count_in_list_total = count_in_list_total + 1\n"
        "    return count_in_list_total\n"
    ),
    # `{:Nd}` / `{:N.Pf}`: right-align a value on `width` characters. str()
    # is applied inside: Blockly drops it around a procedure argument.
    "pad_left": (
        "def pad_left(value, width):\n"
        "    pad_left_text = str(value)\n"
        "    while len(pad_left_text) < width:\n"
        "        pad_left_text = ' ' + str(pad_left_text)\n"
        "    return pad_left_text\n"
    ),
    # `{:0Nd}`: zeros go between the sign and the digits, like str.format.
    "zero_pad": (
        "def zero_pad(number, width):\n"
        "    zero_pad_value = int(number)\n"
        "    zero_pad_sign = ''\n"
        "    if zero_pad_value < 0:\n"
        "        zero_pad_sign = '-'\n"
        "        zero_pad_value = 0 - zero_pad_value\n"
        "    zero_pad_digits = str(zero_pad_value)\n"
        "    while len(zero_pad_sign) + len(zero_pad_digits) < width:\n"
        "        zero_pad_digits = '0' + str(zero_pad_digits)\n"
        "    return str(zero_pad_sign) + str(zero_pad_digits)\n"
    ),
}


def _is_str_const(node: ast.AST) -> bool:
    return isinstance(node, ast.Constant) and isinstance(node.value, str)


def _call(name: str, *args: ast.expr) -> ast.Call:
    return ast.Call(func=ast.Name(id=name, ctx=ast.Load()), args=list(args), keywords=[])


def _parse_format_spec(spec: str) -> tuple[str, int, int | None, bool] | None:
    """`(type, width, precision, zero)` for a spec blocks can express, else None.

    `""` is plain `str()`. `s` takes no width or precision (strings are
    left-aligned), `d` no precision, and only `d` can be zero-padded.
    """
    if spec == "":
        return ("", 0, None, False)
    m = FORMAT_SPEC_RE.match(spec)
    if m is None:
        return None
    kind = m.group("type")
    width = int(m.group("width") or 0)
    prec = int(m.group("prec")) if m.group("prec") is not None else None
    zero = bool(m.group("zero")) and width > 0
    if kind == "s" and (width or prec is not None or m.group("zero")):
        return None
    if kind == "d" and prec is not None:
        return None
    if kind == "f" and zero:
        return None
    return (kind, width, prec, zero)


def _format_expr(expr: ast.expr, spec: str, helpers: set[str]) -> ast.expr | None:
    """Blockly-friendly Python for a formatted value (`{x:.1f}`, `{x:02d}`, `{x}`).

    Returns None for a spec blocks cannot express: the caller then keeps the
    original expression. Helpers the result calls are added to `helpers`;
    their result is wrapped in str() like any other concatenation operand
    (code2Blocks only builds a text join from literals and str(...)).
    """
    parsed = _parse_format_spec(spec)
    if parsed is None:
        return None
    kind, width, prec, zero = parsed
    if kind == "d" and zero:
        helpers.add("zero_pad")
        return _call("str", _call("zero_pad", expr, ast.Constant(value=width)))
    if kind == "d":
        value: ast.expr = _call("int", expr)
    elif kind == "f":
        # Approximation kept from the original rewrite: round() drops the
        # trailing zeros that `.Nf` would print.
        digits = 6 if prec is None else prec
        if digits == 0:
            value = _call("round", expr)
        else:
            value = _call("round", expr, ast.Constant(value=digits))
    elif _is_str_const(expr):
        return expr
    else:
        value = expr
    if width:
        helpers.add("pad_left")
        return _call("str", _call("pad_left", value, ast.Constant(value=width)))
    return _call("str", value)


def _concat_parts(parts: list[ast.AST]) -> ast.AST:
    filtered = [p for p in parts if not (_is_str_const(p) and p.value == "")]
    if not filtered:
        return ast.Constant(value="")
    merged: list[ast.AST] = []
    for part in filtered:
        if merged and _is_str_const(merged[-1]) and _is_str_const(part):
            merged[-1] = ast.Constant(value=merged[-1].value + part.value)
        else:
            merged.append(part)
    result = merged[0]
    for part in merged[1:]:
        result = ast.BinOp(left=result, op=ast.Add(), right=part)
    return result


def _is_diagnostic_branch(stmts: list[ast.stmt], steami_vars: set[str]) -> bool:
    """True if a branch only prints status/chip/error info or exits/passes."""
    for stmt in stmts:
        if isinstance(stmt, ast.Pass):
            continue
        if isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call):
            fn = stmt.value.func
            if isinstance(fn, ast.Name) and fn.id == "print":
                continue
        if isinstance(stmt, ast.Raise):
            continue
        return False
    return True


def _is_steami_begin_or_avail_test(test: ast.AST, steami_vars: set[str]) -> tuple[bool, bool]:
    """Return (is_guard, negated) for `sensor.begin()` / `sensor.is_available()` tests."""
    negated = False
    if isinstance(test, ast.UnaryOp) and isinstance(test.op, ast.Not):
        negated = True
        test = test.operand
    if isinstance(test, ast.Call) and isinstance(test.func, ast.Attribute):
        if test.func.attr in ("begin", "is_available") and isinstance(test.func.value, ast.Name):
            if test.func.value.id in steami_vars:
                return True, negated
    return False, False


def _is_diagnostic_print(stmt: ast.stmt, steami_vars: set[str]) -> bool:
    """True for `print(..., sensor.chip())` / `print(..., sensor.error())` diagnostic lines."""
    if not (isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Call)):
        return False
    fn = stmt.value.func
    if not (isinstance(fn, ast.Name) and fn.id == "print"):
        return False
    for sub in ast.walk(stmt.value):
        if (
            isinstance(sub, ast.Call)
            and isinstance(sub.func, ast.Attribute)
            and sub.func.attr in ("chip", "error")
            and isinstance(sub.func.value, ast.Name)
            and sub.func.value.id in steami_vars
        ):
            return True
    return False


# Methods of a STeaMi function whose answer depends on begin() having run: before
# it, error() says "not started", chip() is empty and is_available() is False.
STEAMI_STATUS_METHODS = {"error", "chip", "is_available", "status"}


# The threshold of these Microphone methods, written by position by the blocks.
MICROPHONE_THRESHOLD_KEYWORDS = {("frequency", "min_db"), ("is_loud", "threshold_db")}


# Methods of the board that report what the begin() of the functions found.
STEAMI_BOARD_STATUS_METHODS = {"last_error", "print_info", "calibrated"}


def _status_read_names(tree: ast.AST, steami_vars: set[str]) -> set[str]:
    """The objects whose error(), chip(), is_available() or status() the program reads.

    A status read on anything but a known STeaMi variable (a parameter, a list
    element...) may be any of them, as may a report of the board
    (Steami.last_error(), print_info(), calibrated()): then every object counts."""
    names: set[str] = set()
    for node in ast.walk(tree):
        if not (isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute)):
            continue
        receiver = node.func.value
        if isinstance(receiver, ast.Name) and receiver.id == "Steami":
            if node.func.attr in STEAMI_BOARD_STATUS_METHODS:
                return set(steami_vars)
            continue
        if node.func.attr not in STEAMI_STATUS_METHODS:
            continue
        if isinstance(receiver, ast.Name) and receiver.id in steami_vars:
            names.add(receiver.id)
        else:
            return set(steami_vars)
    return names


def _begin_call(name: str) -> ast.Expr:
    """The statement `name.begin()`."""
    func = ast.Attribute(value=ast.Name(id=name, ctx=ast.Load()), attr="begin", ctx=ast.Load())
    return ast.Expr(value=ast.Call(func=func, args=[], keywords=[]))


def _is_begin_statement(stmt: ast.stmt, names: set[str]) -> bool:
    """`name.begin()` alone, for a name of `names`."""
    return (
        isinstance(stmt, ast.Expr)
        and isinstance(stmt.value, ast.Call)
        and isinstance(stmt.value.func, ast.Attribute)
        and isinstance(stmt.value.func.value, ast.Name)
        and stmt.value.func.value.id in names
        and stmt.value.func.attr == "begin"
        and not stmt.value.args
        and not stmt.value.keywords
    )


def _is_str_call(node: ast.AST) -> bool:
    return (
        isinstance(node, ast.Call)
        and isinstance(node.func, ast.Name)
        and node.func.id == "str"
        and len(node.args) == 1
        and not node.keywords
    )


def _is_str_expr(node: ast.AST) -> bool:
    if _is_str_const(node) or _is_str_call(node):
        return True
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        return _is_str_expr(node.left) or _is_str_expr(node.right)
    return False


def _ensure_str_operand(node: ast.expr) -> ast.expr:
    if _is_str_const(node) or _is_str_call(node):
        return node
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add) and _is_str_expr(node):
        return node
    return ast.Call(func=ast.Name(id="str", ctx=ast.Load()), args=[node], keywords=[])


def _flatten_str_concat(node: ast.BinOp) -> ast.AST:
    """`a + (b + c)` string concatenation -> left-associative `str(a) + b + c`.

    code2Blocks only emits text_join_simple when every operand of the chain is
    a string literal or str(...): a parenthesized sub-concatenation becomes
    math_arithmetic(ADD) with a text operand. Concatenation is associative, so
    the operands are collected in order and re-chained from the left.
    """
    operands: list[ast.expr] = []

    def collect(part: ast.expr) -> None:
        if isinstance(part, ast.BinOp) and isinstance(part.op, ast.Add) and _is_str_expr(part):
            collect(part.left)
            collect(part.right)
        else:
            operands.append(_ensure_str_operand(part))

    collect(node)
    return _concat_parts(operands)


def _error_result(src: Path, out_path: Path | None, message: str) -> dict:
    """Result entry for a file that could not be converted at all."""
    return {
        "input": str(Path(src).resolve()),
        "output": str(out_path) if out_path else "",
        "blockCount": 0,
        "generic": [],
        "regenError": None,
        "verify": {"synced": False},
        "normalizedCode": "",
        "regenCode": "",
        "xml": "",
        "equal": False,
        "error": message,
    }


def _is_list_value(value: ast.AST) -> bool:
    """True for `[...]`, `[x] * n` / `n * [x]`, list comprehensions and `list(...)`."""
    if isinstance(value, (ast.List, ast.ListComp)):
        return True
    if isinstance(value, ast.BinOp) and isinstance(value.op, ast.Mult):
        return isinstance(value.left, ast.List) or isinstance(value.right, ast.List)
    return (
        isinstance(value, ast.Call)
        and isinstance(value.func, ast.Name)
        and value.func.id == "list"
    )


def _collect_list_vars(tree: ast.AST) -> set[str]:
    """Names only ever assigned list values (anywhere in the module)."""
    list_like: set[str] = set()
    other: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    (list_like if _is_list_value(node.value) else other).add(target.id)
        elif isinstance(node, (ast.AnnAssign, ast.AugAssign)) and isinstance(node.target, ast.Name):
            if not (isinstance(node, ast.AugAssign) and node.target.id in list_like):
                other.add(node.target.id)
        elif isinstance(node, (ast.For, ast.comprehension)) and isinstance(node.target, ast.Name):
            other.add(node.target.id)
        elif isinstance(node, ast.arg):
            other.add(node.arg)
    return list_like - other


# Builtins whose result is never a list (when the program does not rebind them).
_SCALAR_BUILTINS = frozenset({"int", "float", "str", "round", "abs", "len", "bool", "ord", "chr"})
# Methods of a list that read it or put back items it already holds.
_LIST_SAFE_METHODS = frozenset({"pop", "remove", "index", "count", "reverse", "sort", "clear", "copy"})
# Builtins that read a list without keeping a reference to it.
_LIST_READERS = frozenset({"len", "sum", "min", "max", "print", "str", "sorted"})


def _collect_scalar_item_lists(tree: ast.AST) -> set[str]:
    """Lists whose items are provably never lists (steamicc/interfaces#159, review).

    `l[i] += x` extends a list item in place, which every alias of that item sees, whereas
    `l[i] = l[i] + x` builds a new list: the two only mean the same when the item is
    immutable. A name qualifies when it is only bound to a literal list of scalar values
    (or `[scalar] * n`), every value put into it (item assignment, `+=` on an item,
    append, insert, extend, `+=`) cannot be a list, and it is used nowhere else than as
    `l[...]`, the receiver of a list method, a loop iterable or an argument of a reading
    builtin, so that no alias can put a list into it.
    """
    bound = {name for name in _SCALAR_BUILTINS if _is_name_bound(tree, name)}
    parents: dict[int, ast.AST] = {}
    for node in ast.walk(tree):
        for child in ast.iter_child_nodes(node):
            parents[id(child)] = node

    # Names bound to values that cannot be lists (greatest fixpoint).
    bindings: dict[str, list] = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                for name in _iter_target_names(target):
                    bindings.setdefault(name, []).append(node.value if isinstance(target, ast.Name) else None)
        elif isinstance(node, ast.AugAssign) and isinstance(node.target, ast.Name):
            bindings.setdefault(node.target.id, []).append(node.value)
        elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
            bindings.setdefault(node.target.id, []).append(node.value)
        elif isinstance(node, (ast.For, ast.comprehension)):
            is_range = (
                isinstance(node.iter, ast.Call)
                and isinstance(node.iter.func, ast.Name)
                and node.iter.func.id == "range"
                and not _is_name_bound(tree, "range")
            )
            for name in _iter_target_names(node.target):
                bindings.setdefault(name, []).append(ast.Constant(value=0) if is_range and isinstance(node.target, ast.Name) else None)
        elif isinstance(node, ast.arg):
            bindings.setdefault(node.arg, []).append(None)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                bindings.setdefault((alias.asname or alias.name).split(".")[0], []).append(None)
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            bindings.setdefault(node.name, []).append(None)
        elif isinstance(node, ast.NamedExpr):
            bindings.setdefault(node.target.id, []).append(node.value)
        elif isinstance(node, (ast.With, ast.AsyncWith)):
            for item in node.items:
                if item.optional_vars is not None:
                    for name in _iter_target_names(item.optional_vars):
                        bindings.setdefault(name, []).append(None)
        elif isinstance(node, ast.ExceptHandler) and node.name:
            bindings.setdefault(node.name, []).append(None)

    scalar_names = set(bindings)

    def scalar(value: ast.AST | None) -> bool:
        if isinstance(value, ast.Constant):
            return True
        if isinstance(value, ast.Name):
            return value.id in scalar_names
        if isinstance(value, ast.UnaryOp):
            return scalar(value.operand)
        if isinstance(value, ast.BinOp):
            return scalar(value.left) and scalar(value.right)
        if isinstance(value, (ast.Compare, ast.JoinedStr)):
            return True
        if isinstance(value, ast.Call):
            return (
                isinstance(value.func, ast.Name)
                and value.func.id in _SCALAR_BUILTINS
                and value.func.id not in bound
            )
        return False

    changed = True
    while changed:
        changed = False
        for name in list(scalar_names):
            if not all(scalar(value) for value in bindings[name]):
                scalar_names.discard(name)
                changed = True

    def scalar_items(value: ast.AST | None) -> bool:
        if isinstance(value, (ast.List, ast.Tuple)):
            return all(scalar(elt) for elt in value.elts)
        if isinstance(value, ast.BinOp) and isinstance(value.op, ast.Mult):
            if isinstance(value.left, (ast.List, ast.Tuple)):
                return scalar_items(value.left) and scalar(value.right)
            if isinstance(value.right, (ast.List, ast.Tuple)):
                return scalar_items(value.right) and scalar(value.left)
        return False

    candidates = {name for name, values in bindings.items() if values and all(scalar_items(v) for v in values)}
    # `l += [...]` is one of the bindings above: it must add scalar items too.
    unsafe: set[str] = set()
    for node in ast.walk(tree):
        if not (isinstance(node, ast.Name) and node.id in candidates and isinstance(node.ctx, ast.Load)):
            continue
        parent = parents.get(id(node))
        if isinstance(parent, ast.Subscript) and parent.value is node:
            if isinstance(parent.slice, ast.Slice) and not isinstance(parent.ctx, ast.Load):
                unsafe.add(node.id)
                continue
            grand = parents.get(id(parent))
            if isinstance(grand, ast.Assign) and parent in grand.targets and not scalar(grand.value):
                unsafe.add(node.id)
            elif isinstance(grand, ast.AugAssign) and grand.target is parent and not scalar(grand.value):
                unsafe.add(node.id)
            elif isinstance(grand, ast.Assign) and parent in grand.targets and len(grand.targets) > 1:
                unsafe.add(node.id)
            elif not isinstance(grand, (ast.Assign, ast.AugAssign)) and not isinstance(parent.ctx, ast.Load):
                unsafe.add(node.id)  # del, for target, tuple target...
            continue
        if isinstance(parent, ast.Attribute) and parent.value is node:
            call = parents.get(id(parent))
            if not (isinstance(call, ast.Call) and call.func is parent):
                unsafe.add(node.id)
            elif parent.attr in ("append", "insert"):
                if not call.args or not scalar(call.args[-1]) or call.keywords:
                    unsafe.add(node.id)
            elif parent.attr == "extend":
                if len(call.args) != 1 or not scalar_items(call.args[0]):
                    unsafe.add(node.id)
            elif parent.attr not in _LIST_SAFE_METHODS:
                unsafe.add(node.id)
            continue
        if isinstance(parent, (ast.For, ast.comprehension)) and parent.iter is node:
            continue
        if (
            isinstance(parent, ast.Call)
            and node in parent.args
            and isinstance(parent.func, ast.Name)
            and parent.func.id in _LIST_READERS
            and not _is_name_bound(tree, parent.func.id)
        ):
            continue
        unsafe.add(node.id)
    return candidates - unsafe


def _is_indexable_value(value: ast.AST) -> bool:
    """True for list/tuple/string literals and constructors supporting len() and indexing."""
    if _is_list_value(value) or isinstance(value, ast.Tuple) or _is_str_const(value):
        return True
    if isinstance(value, ast.BinOp) and isinstance(value.op, ast.Mult):
        return isinstance(value.left, ast.Tuple) or isinstance(value.right, ast.Tuple)
    return (
        isinstance(value, ast.Call)
        and isinstance(value.func, ast.Name)
        and value.func.id == "tuple"
    )


def _iter_target_names(target: ast.AST) -> list[str]:
    if isinstance(target, ast.Name):
        return [target.id]
    if isinstance(target, (ast.Tuple, ast.List)):
        names: list[str] = []
        for elt in target.elts:
            names.extend(_iter_target_names(elt))
        return names
    if isinstance(target, ast.Starred):
        return _iter_target_names(target.value)
    return []


def _collect_indexable_vars(tree: ast.AST) -> set[str]:
    """Names only ever assigned indexable sequence values (anywhere in the module)."""
    seq_like: set[str] = set()
    other: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    (seq_like if _is_indexable_value(node.value) else other).add(target.id)
                else:
                    other.update(_iter_target_names(target))
        elif isinstance(node, (ast.AnnAssign, ast.AugAssign)):
            other.update(_iter_target_names(node.target))
        elif isinstance(node, (ast.For, ast.comprehension)):
            other.update(_iter_target_names(node.target))
        elif isinstance(node, ast.withitem) and node.optional_vars is not None:
            other.update(_iter_target_names(node.optional_vars))
        elif isinstance(node, ast.ExceptHandler) and node.name:
            other.add(node.name)
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            other.add(node.name)
        elif isinstance(node, ast.arg):
            other.add(node.arg)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                other.add(alias.asname or alias.name.split(".")[0])
    return seq_like - other


# Builtins that treat a list argument exactly like a tuple argument.
SEQUENCE_FUNCS = {"len", "min", "max", "sum", "sorted", "list", "any", "all", "enumerate", "zip"}


def _is_sequence_use(node: ast.expr, parents: dict[ast.AST, ast.AST]) -> bool:
    """True when `node` is only iterated, indexed, measured or searched.

    In these positions a list behaves exactly like a tuple, so a tuple literal
    there can become a list (the only sequence blocks know).
    """
    parent = parents.get(node)
    if isinstance(parent, ast.Subscript):
        return parent.value is node and not isinstance(parent.slice, ast.Slice)
    if isinstance(parent, (ast.For, ast.comprehension)):
        return parent.iter is node
    if isinstance(parent, ast.Compare):
        return any(
            comp is node and isinstance(op, (ast.In, ast.NotIn))
            for op, comp in zip(parent.ops, parent.comparators)
        )
    if isinstance(parent, ast.Call):
        return (
            isinstance(parent.func, ast.Name)
            and parent.func.id in SEQUENCE_FUNCS
            and any(arg is node for arg in parent.args)
        )
    if isinstance(parent, ast.Attribute) and parent.attr in ("index", "count"):
        return isinstance(parents.get(parent), ast.Call) and parents[parent].func is parent
    return False


def _collect_sequence_tuple_vars(tree: ast.AST) -> set[str]:
    """Names only ever assigned tuple literals and only used as sequences.

    These tables (`NAMES = ("A", "B")`) can become lists. A tuple compared
    with `==`, used as a dict key, passed to an unknown function, returned...
    keeps its type: a list would change what the program does.
    """
    parents = {child: parent for parent in ast.walk(tree) for child in ast.iter_child_nodes(parent)}
    tuple_assigned: set[str] = set()
    other: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and isinstance(node.value, ast.Tuple):
                    tuple_assigned.add(target.id)
                else:
                    other.update(_iter_target_names(target))
        elif isinstance(node, (ast.AnnAssign, ast.AugAssign, ast.For, ast.comprehension)):
            other.update(_iter_target_names(node.target))
        elif isinstance(node, ast.withitem) and node.optional_vars is not None:
            other.update(_iter_target_names(node.optional_vars))
        elif isinstance(node, (ast.ExceptHandler, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            if node.name:
                other.add(node.name)
        elif isinstance(node, ast.arg):
            other.add(node.arg)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                other.add(alias.asname or alias.name.split(".")[0])
        elif isinstance(node, (ast.Global, ast.Nonlocal)):
            other.update(node.names)
    candidates = tuple_assigned - other
    for node in ast.walk(tree):
        if (
            isinstance(node, ast.Name)
            and isinstance(node.ctx, ast.Load)
            and node.id in candidates
            and not _is_sequence_use(node, parents)
        ):
            candidates.discard(node.id)
    return candidates


def _root_name(target: ast.AST) -> str | None:
    """`a` for `a`, `a.b`, `a[i]`, `a.b[i].c`."""
    while isinstance(target, (ast.Attribute, ast.Subscript)):
        target = target.value
    return target.id if isinstance(target, ast.Name) else None


def _has_side_effects(node: ast.AST) -> bool:
    return any(
        isinstance(sub, (ast.Call, ast.Await, ast.Yield, ast.YieldFrom, ast.NamedExpr))
        for sub in ast.walk(node)
    )


def _is_name_bound(tree: ast.AST, name: str) -> bool:
    """True when `name` is bound, imported, or defined anywhere in `tree`."""
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            if any(name in _iter_target_names(t) for t in node.targets):
                return True
        elif isinstance(node, (ast.AnnAssign, ast.AugAssign)):
            if name in _iter_target_names(node.target):
                return True
        elif isinstance(node, (ast.For, ast.comprehension)):
            if name in _iter_target_names(node.target):
                return True
        elif isinstance(node, ast.withitem) and node.optional_vars is not None:
            if name in _iter_target_names(node.optional_vars):
                return True
        elif isinstance(node, ast.ExceptHandler) and node.name == name:
            return True
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and node.name == name:
            return True
        elif isinstance(node, ast.arg) and node.arg == name:
            return True
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            if any((a.asname or a.name.split(".")[0]) == name for a in node.names):
                return True
    return False


def _qualify_tick_imports(tree: ast.Module) -> None:
    """Qualify unshadowed timing names imported in the module header."""
    supported = {"sleep", "sleep_ms", "sleep_us", "ticks_ms", "ticks_diff"}
    tick_names = {"ticks_ms", "ticks_diff"}
    for index, stmt in enumerate(tree.body):
        if not isinstance(stmt, (ast.Import, ast.ImportFrom)):
            break
        if not isinstance(stmt, ast.ImportFrom) or stmt.level or stmt.module not in ("time", "utime"):
            continue
        names = {alias.name for alias in stmt.names}
        if not names & tick_names or not names <= supported or any(alias.asname for alias in stmt.names):
            continue

        # A token count also catches bindings stored as strings in the AST
        # (parameters, imported names, pattern captures, and declarations).
        used = [
            token.string for token in tokenize.generate_tokens(StringIO(ast.unparse(tree)).readline)
            if token.type == tokenize.NAME
        ]
        nodes = list(ast.walk(tree))
        calls = [
            node for node in nodes
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in names
        ]
        if used.count("utime") != int(stmt.module == "utime"):
            continue
        if any(used.count(name) != 1 + sum(call.func.id == name for call in calls) for name in names):
            continue
        if any(isinstance(node, ast.alias) and node.name == "*" for node in nodes):
            continue

        for call in calls:
            call.func = ast.Attribute(
                value=ast.Name(id="utime", ctx=ast.Load()), attr=call.func.id, ctx=ast.Load()
            )
        tree.body[index] = ast.Import(names=[ast.alias(name="utime")])


def _strip_string_statements(tree: ast.AST) -> None:
    """Remove bare string statements (docstrings) from every statement body."""
    for parent in ast.walk(tree):
        for field in ("body", "orelse", "finalbody"):
            stmts = getattr(parent, field, None)
            if not isinstance(stmts, list) or not stmts or not isinstance(stmts[0], ast.stmt):
                continue
            kept = [
                s for s in stmts
                if not (isinstance(s, ast.Expr) and _is_str_const(s.value))
            ]
            if len(kept) != len(stmts):
                # A block that held only a docstring still needs a statement.
                if not kept and field == "body" and not isinstance(parent, ast.Module):
                    kept = [ast.Pass()]
                setattr(parent, field, kept)


def _is_const_expr(node: ast.AST) -> bool:
    if isinstance(node, ast.Constant):
        return True
    if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name):
        return node.value.id in ("Led", "Function", "Steami")
    if isinstance(node, ast.Name) and node.id.startswith("PAD_"):
        return True
    if isinstance(node, (ast.Tuple, ast.List)):
        return all(_is_const_expr(elt) for elt in node.elts)
    return False


def _deduplicate_case_insensitive_vars(tree: ast.Module) -> None:
    """Rename variables whose names differ only by case (Blockly variables are case-insensitive)."""
    imported: set[str] = set()
    defined_funcs: set[str] = set()
    assigned: list[str] = []
    seen_assigned: set[str] = set()

    for node in ast.walk(tree):
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                imported.add(alias.asname or alias.name.split(".")[0])
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            defined_funcs.add(node.name)
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                for a in (
                    list(node.args.posonlyargs)
                    + list(node.args.args)
                    + list(node.args.kwonlyargs)
                ):
                    if a.arg not in seen_assigned:
                        seen_assigned.add(a.arg)
                        assigned.append(a.arg)
        elif isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            if node.id not in seen_assigned:
                seen_assigned.add(node.id)
                assigned.append(node.id)

    by_lower: dict[str, list[str]] = {}
    for name in assigned:
        if name in imported or name in defined_funcs:
            continue
        by_lower.setdefault(name.lower(), []).append(name)

    used_lower = {n.lower() for n in seen_assigned | imported | defined_funcs}
    rename_map: dict[str, str] = {}
    for _low, names in by_lower.items():
        if len(names) <= 1:
            continue
        # Keep the lowercase/mixed-case variable intact; rename ALL_UPPER constants first.
        sorted_names = sorted(names, key=lambda n: (n.isupper(), names.index(n)))
        for dup in sorted_names[1:]:
            base = f"{dup}_CONST" if dup.isupper() else f"{dup}_2"
            cand = base
            idx = 2
            while cand.lower() in used_lower:
                cand = f"{base}_{idx}"
                idx += 1
            rename_map[dup] = cand
            used_lower.add(cand.lower())

    if not rename_map:
        return

    for node in ast.walk(tree):
        if isinstance(node, ast.Name) and node.id in rename_map:
            node.id = rename_map[node.id]
        elif isinstance(node, ast.arg) and node.arg in rename_map:
            node.arg = rename_map[node.arg]
        elif isinstance(node, (ast.Global, ast.Nonlocal)):
            node.names = [rename_map.get(n, n) for n in node.names]


class _RenameName(ast.NodeTransformer):
    """Rename every Name node `old` to `new` (attributes and strings untouched)."""

    def __init__(self, old: str, new: str) -> None:
        self.old = old
        self.new = new

    def visit_Name(self, node: ast.Name) -> ast.AST:
        if node.id == self.old:
            node.id = self.new
        return node


class _RenameModuleName(_RenameName):
    """Rename the module-level name `old` to `new`, but not inside a function or
    a lambda where `old` is local (a parameter or a local variable): there, only
    the parts evaluated in the enclosing scope (decorators, default values,
    annotations) are renamed. `global old` follows the rename (#188)."""

    def visit_Global(self, node: ast.Global) -> ast.AST:
        node.names = [self.new if name == self.old else name for name in node.names]
        return node

    def _visit_arguments(self, args: ast.arguments) -> None:
        for default in (*args.defaults, *args.kw_defaults):
            if default is not None:
                self.visit(default)
        for arg in (*args.posonlyargs, *args.args, args.vararg, *args.kwonlyargs, args.kwarg):
            if arg is not None and arg.annotation is not None:
                self.visit(arg.annotation)

    def visit_FunctionDef(self, node: ast.FunctionDef | ast.AsyncFunctionDef) -> ast.AST:
        if self.old not in _function_local_names(node):
            return self.generic_visit(node)
        for decorator in node.decorator_list:
            self.visit(decorator)
        self._visit_arguments(node.args)
        if node.returns is not None:
            self.visit(node.returns)
        return node

    visit_AsyncFunctionDef = visit_FunctionDef

    def visit_Lambda(self, node: ast.Lambda) -> ast.AST:
        if self.old not in _function_local_names(node):
            return self.generic_visit(node)
        self._visit_arguments(node.args)
        return node


STEAMI_PADS = {"PAD_P24", "PAD_P25", "PAD_P28", "PAD_P29"}


# Radio methods whose block writes its one parameter by position.
RADIO_POSITIONAL = {
    "set_interval": "ms",
    "scan": "duration_ms",
    "received": "name",
    "value": "name",
    "rssi": "name",
    "devices": "prefix",
}


def _is_none(node: ast.AST | None) -> bool:
    return isinstance(node, ast.Constant) and node.value is None


def _is_pure_arg(node: ast.AST | None) -> bool:
    """An argument whose evaluation has no effect: a constant, a name or a dotted name."""
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.USub, ast.UAdd)):
        node = node.operand
    while isinstance(node, ast.Attribute):
        node = node.value
    return isinstance(node, (ast.Constant, ast.Name))


def _radio_canonical_args(node: ast.Call) -> None:
    """Write a Radio call as its Bluetooth block does, with the same meaning.

    advertise(name, value): name and value by position, value= alone without a
    name (the board's name), None left out, size=1 only with a value, the default
    size=2 left out. listen(): listen() or listen(False). One parameter: by position.
    Any other form (a splat, a size that is not 1 or 2) stays as written.
    """
    method = node.func.attr
    keywords = {k.arg: k.value for k in node.keywords}
    if None in keywords:
        return
    if method == "advertise":
        params = ("name", "value", "size")
        if len(node.args) > len(params) or any(isinstance(a, ast.Starred) for a in node.args):
            return
        bound = dict(zip(params, node.args))
        if set(bound) & set(keywords) or not set(keywords) <= set(params):
            return
        bound.update(keywords)
        name, value, size = (bound.get(p) for p in params)
        # The block writes name then value: value=f(), name=g() calls f() first.
        order = [k.arg for k in node.keywords]
        if (
            "name" in order
            and "value" in order
            and order.index("value") < order.index("name")
            and not (_is_pure_arg(name) or _is_pure_arg(value))
        ):
            return
        name = None if _is_none(name) else name
        value = None if _is_none(value) else value
        if size is not None:
            if not (isinstance(size, ast.Constant) and type(size.value) is int and size.value in (1, 2)):
                return
            if value is None:
                return  # the block keeps no size without a value
            size = None if size.value == 2 else size
        args = [name] if name is not None else []
        kws = []
        if value is not None:
            if name is not None:
                args.append(value)
            else:
                kws.append(ast.keyword(arg="value", value=value))
        if size is not None:
            kws.append(ast.keyword(arg="size", value=size))
        node.args, node.keywords = args, kws
    elif method == "listen":
        on = node.args[0] if len(node.args) == 1 and not keywords else keywords.get("on")
        if len(node.args) + len(keywords) == 1 and isinstance(on, ast.Constant) and type(on.value) is bool:
            node.args, node.keywords = ([] if on.value else [on]), []
    elif method in RADIO_POSITIONAL and not node.args and list(keywords) == [RADIO_POSITIONAL[method]]:
        node.args, node.keywords = [keywords[RADIO_POSITIONAL[method]]], []


def _steami_import_info(tree: ast.Module) -> tuple[set[str], bool, bool]:
    """Which STeaMi class names and modules are genuinely imported from `steami`
    or `steami_screen` at module level and not shadowed by another binding (#175)."""
    imported: set[str] = set()
    has_steami = False
    has_steami_screen = False
    shadowed: set[str] = set()

    def bind_target(target: ast.AST) -> None:
        if isinstance(target, ast.Name):
            shadowed.add(target.id)
        elif isinstance(target, (ast.Tuple, ast.List)):
            for elt in target.elts:
                bind_target(elt)
        elif isinstance(target, ast.Starred):
            bind_target(target.value)

    def scan_non_steami_bindings(stmts: list[ast.stmt], *, top_level: bool) -> None:
        for stmt in stmts:
            if isinstance(stmt, ast.Import):
                for alias in stmt.names:
                    bound = (alias.asname or alias.name).split(".")[0]
                    if top_level and alias.asname is None and alias.name == "steami":
                        nonlocal has_steami
                        has_steami = True
                    elif top_level and alias.asname is None and alias.name == "steami_screen":
                        nonlocal has_steami_screen
                        has_steami_screen = True
                    else:
                        shadowed.add(bound)
            elif isinstance(stmt, ast.ImportFrom):
                if top_level and stmt.level == 0 and stmt.module == "steami":
                    for alias in stmt.names:
                        if alias.name == "*":
                            imported.update(STEAMI_CLASSES)
                        elif alias.asname is None and alias.name in STEAMI_CLASSES:
                            imported.add(alias.name)
                        elif alias.asname is not None:
                            shadowed.add(alias.asname)
                elif top_level and stmt.level == 0 and stmt.module == "steami_screen":
                    for alias in stmt.names:
                        if alias.name == "*" or (alias.asname is None and alias.name == "Screen"):
                            imported.add("Screen")
                        elif alias.asname is not None:
                            shadowed.add(alias.asname)
                else:
                    for alias in stmt.names:
                        if alias.name != "*":
                            shadowed.add(alias.asname or alias.name)
            elif isinstance(stmt, (ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)):
                if top_level:
                    shadowed.add(stmt.name)
            elif isinstance(stmt, ast.Assign):
                if top_level:
                    for t in stmt.targets:
                        bind_target(t)
            elif isinstance(stmt, (ast.AugAssign, ast.AnnAssign)):
                if top_level:
                    bind_target(stmt.target)
            elif isinstance(stmt, (ast.For, ast.AsyncFor)):
                if top_level:
                    bind_target(stmt.target)
                scan_non_steami_bindings(stmt.body, top_level=top_level)
                scan_non_steami_bindings(stmt.orelse, top_level=top_level)
            elif isinstance(stmt, (ast.With, ast.AsyncWith)):
                if top_level:
                    for item in stmt.items:
                        if item.optional_vars is not None:
                            bind_target(item.optional_vars)
                scan_non_steami_bindings(stmt.body, top_level=top_level)
            elif isinstance(stmt, ast.If):
                scan_non_steami_bindings(stmt.body, top_level=top_level)
                scan_non_steami_bindings(stmt.orelse, top_level=top_level)
            elif isinstance(stmt, ast.While):
                scan_non_steami_bindings(stmt.body, top_level=top_level)
                scan_non_steami_bindings(stmt.orelse, top_level=top_level)
            elif isinstance(stmt, ast.Try):
                scan_non_steami_bindings(stmt.body, top_level=top_level)
                for handler in stmt.handlers:
                    if top_level and handler.name:
                        shadowed.add(handler.name)
                    scan_non_steami_bindings(handler.body, top_level=top_level)
                scan_non_steami_bindings(stmt.orelse, top_level=top_level)
                scan_non_steami_bindings(stmt.finalbody, top_level=top_level)

    scan_non_steami_bindings(tree.body, top_level=True)
    return imported - shadowed, has_steami and "steami" not in shadowed, has_steami_screen and "steami_screen" not in shadowed


def _function_local_names(func: ast.FunctionDef | ast.AsyncFunctionDef | ast.Lambda) -> set[str]:
    """Names bound locally inside a function (parameters + local bindings minus `global`)."""
    args = func.args
    params: set[str] = {a.arg for a in (*args.posonlyargs, *args.args, *args.kwonlyargs)}
    if args.vararg:
        params.add(args.vararg.arg)
    if args.kwarg:
        params.add(args.kwarg.arg)
    if isinstance(func, ast.Lambda):
        return params

    globals_: set[str] = set()
    locals_: set[str] = set(params)

    def add_target(target: ast.AST) -> None:
        if isinstance(target, ast.Name):
            locals_.add(target.id)
        elif isinstance(target, (ast.Tuple, ast.List)):
            for elt in target.elts:
                add_target(elt)
        elif isinstance(target, ast.Starred):
            add_target(target.value)

    def walk_body(node: ast.AST) -> None:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            locals_.add(node.name)
            return
        if isinstance(node, ast.Lambda):
            return
        if isinstance(node, ast.Global):
            globals_.update(node.names)
            return
        if isinstance(node, ast.Name) and isinstance(node.ctx, (ast.Store, ast.Del)):
            locals_.add(node.id)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                if alias.name != "*":
                    locals_.add((alias.asname or alias.name).split(".")[0])
        elif isinstance(node, ast.ExceptHandler) and node.name:
            locals_.add(node.name)
        elif isinstance(node, (ast.MatchAs, ast.MatchStar)) and node.name:
            locals_.add(node.name)
        elif isinstance(node, ast.MatchMapping) and node.rest:
            locals_.add(node.rest)
        for child in ast.iter_child_nodes(node):
            walk_body(child)

    for stmt in func.body:
        walk_body(stmt)
    return (locals_ - globals_) | params


def _rebound_module_vars(tree: ast.Module) -> set[str]:
    """Module-level variable names bound more than once (reassigned to another object, #175)."""
    counts: dict[str, int] = {}

    def bump(name: str) -> None:
        counts[name] = counts.get(name, 0) + 1

    def walk_scope(node: ast.AST, *, globals_filter: set[str] | None) -> None:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            if globals_filter is None:
                bump(node.name)
            fn_globals: set[str] = set()
            for sub in ast.walk(node):
                if isinstance(sub, ast.Global):
                    fn_globals.update(sub.names)
            if fn_globals:
                for stmt in node.body:
                    walk_scope(stmt, globals_filter=fn_globals)
            return
        if isinstance(node, ast.ClassDef):
            if globals_filter is None:
                bump(node.name)
                # A name bound in a class body is a class attribute, and the
                # module's object before it: counted as a rebinding (#188).
                for child in ast.iter_child_nodes(node):
                    walk_scope(child, globals_filter=None)
            return
        if isinstance(node, ast.Lambda):
            return
        if isinstance(node, ast.Name) and isinstance(node.ctx, (ast.Store, ast.Del)):
            if globals_filter is None or node.id in globals_filter:
                bump(node.id)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                if alias.name != "*":
                    name = (alias.asname or alias.name).split(".")[0]
                    if globals_filter is None or name in globals_filter:
                        bump(name)
        elif isinstance(node, ast.ExceptHandler) and node.name:
            if globals_filter is None or node.name in globals_filter:
                bump(node.name)
        elif isinstance(node, (ast.MatchAs, ast.MatchStar, ast.MatchMapping)):
            name = node.rest if isinstance(node, ast.MatchMapping) else node.name
            if name and (globals_filter is None or name in globals_filter):
                bump(name)
        for child in ast.iter_child_nodes(node):
            walk_scope(child, globals_filter=globals_filter)

    for stmt in tree.body:
        walk_scope(stmt, globals_filter=None)
    rebound = {name for name, count in counts.items() if count > 1}
    # A class body anywhere (even in a function) and a `match` pattern bind
    # names code2blocks does not follow: the object stays code (#188).
    return rebound | _class_body_names(tree) | _match_pattern_names(tree)


def _class_body_names(tree: ast.Module) -> set[str]:
    """Names bound in the body of any class (attributes, methods, nested classes)."""
    names: set[str] = set()

    def walk(node: ast.AST) -> None:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            names.add(node.name)
            return
        if isinstance(node, ast.Lambda):
            return
        if isinstance(node, ast.Name) and isinstance(node.ctx, (ast.Store, ast.Del)):
            names.add(node.id)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            names.update((a.asname or a.name).split(".")[0] for a in node.names if a.name != "*")
        elif isinstance(node, ast.ExceptHandler) and node.name:
            names.add(node.name)
        for child in ast.iter_child_nodes(node):
            walk(child)

    for cls in ast.walk(tree):
        if isinstance(cls, ast.ClassDef):
            for child in ast.iter_child_nodes(cls):
                walk(child)
    return names


def _match_pattern_names(tree: ast.Module) -> set[str]:
    """Every name written in a `match` pattern (captures and values), anywhere."""
    names: set[str] = set()
    for case in ast.walk(tree):
        if not isinstance(case, ast.match_case):
            continue
        for node in ast.walk(case.pattern):
            if isinstance(node, (ast.MatchAs, ast.MatchStar)) and node.name:
                names.add(node.name)
            elif isinstance(node, ast.MatchMapping) and node.rest:
                names.add(node.rest)
            elif isinstance(node, ast.MatchClass):
                names.update(node.kwd_attrs)
            elif isinstance(node, ast.Name):
                names.add(node.id)
            elif isinstance(node, ast.Attribute):
                names.add(node.attr)
    return names


def _global_under_local_scope(tree: ast.Module, name: str) -> bool:
    """A `global name` inside a function or lambda where `name` is local: the
    rename skips that function, so it would miss the global (#188)."""
    for fn in ast.walk(tree):
        if isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)) and name in _function_local_names(fn):
            if any(isinstance(sub, ast.Global) and name in sub.names for sub in ast.walk(fn)):
                return True
    return False


def _steami_constructor_class(
    call: ast.Call,
    imported_classes: set[str],
    has_steami_mod: bool,
    has_steami_screen_mod: bool,
) -> str | None:
    """`Class` of a genuine `Class(...)`, `steami.Class(...)` or `steami_screen.Screen(...)` call."""
    f = call.func
    if isinstance(f, ast.Name):
        return f.id if f.id in imported_classes else None
    if isinstance(f, ast.Attribute) and isinstance(f.value, ast.Name):
        if f.value.id == "steami" and has_steami_mod and f.attr in STEAMI_CLASSES:
            return f.attr
        if f.value.id == "steami_screen" and has_steami_screen_mod and f.attr == "Screen":
            return "Screen"
    return None


def _steami_ctor_counts(tree: ast.Module, import_info: tuple[set[str], bool, bool]) -> dict[str, int]:
    """How many constructor calls of each block object (`steami_<class>`, one per
    pad pin, `Pad` for a computed pin) the program makes, in any scope: a call
    under a shadowed class name still counts, as in code2blocks (#188)."""
    counts: dict[str, int] = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            cls = _steami_constructor_class(node, *import_info)
            if cls is not None:
                key = _steami_block_name(node, cls) or cls
                counts[key] = counts.get(key, 0) + 1
    return counts


def _steami_block_name(call: ast.Call, cls: str) -> str | None:
    """The name the blocks give the object: `steami_<class>`, `steami_pad_p24` for a pad
    (the pad blocks name it after its pin). None when the pin is not a constant."""
    if cls != "Pad":
        return "steami_" + cls.lower()
    if len(call.args) != 1 or call.keywords:
        return None
    pin = call.args[0]
    if isinstance(pin, ast.Attribute) and isinstance(pin.value, ast.Name) and pin.value.id == "steami":
        pin_name = pin.attr
    elif isinstance(pin, ast.Name):
        pin_name = pin.id
    else:
        return None
    return "steami_" + pin_name.lower() if pin_name in STEAMI_PADS else None


def _canonicalize_steami_names(tree: ast.Module, taken: set[str]) -> None:
    """Rename the object of a STeaMi class to the name the blocks give it
    (`steami_<class>`, `steami_pad_p24` for a pad).

    Only when the class genuinely comes from `steami`/`steami_screen`, the
    program has exactly one object with that block name (a single top-level
    `name = Class()`, one pad per pin, no pad on a computed pin), the variable
    is never rebound or shadowed, and the target name is free; `taken` is updated.
    """
    import_info = _steami_import_info(tree)
    imported_classes, has_steami_mod, has_steami_screen_mod = import_info
    ctor_count = _steami_ctor_counts(tree, import_info)
    # A rebound name (in the module, a class body or through `global`) is not one
    # object, and a comprehension or `nonlocal` makes the scopes hard to follow:
    # no rename. A function or a lambda where the name is local (parameter or
    # local variable) is skipped by the rename (#188).
    shadowing: set[str] = set(_rebound_module_vars(tree))
    for n in ast.walk(tree):
        if isinstance(n, ast.comprehension):
            shadowing.update(t.id for t in ast.walk(n.target) if isinstance(t, ast.Name))
        elif isinstance(n, ast.Nonlocal):
            shadowing.update(n.names)
    for stmt in tree.body:
        if not (
            isinstance(stmt, ast.Assign)
            and len(stmt.targets) == 1
            and isinstance(stmt.targets[0], ast.Name)
            and isinstance(stmt.value, ast.Call)
        ):
            continue
        cls = _steami_constructor_class(stmt.value, imported_classes, has_steami_mod, has_steami_screen_mod)
        new = _steami_block_name(stmt.value, cls) if cls is not None else None
        # A pad on a computed pin may be any pin: no pad is renamed then.
        if new is None or ctor_count.get(new) != 1 or (cls == "Pad" and "Pad" in ctor_count):
            continue
        old = stmt.targets[0].id
        if old == new or new in taken or old in shadowing or _global_under_local_scope(tree, old):
            continue
        _RenameModuleName(old, new).visit(tree)
        taken.discard(old)
        taken.add(new)


# A connector pin of the digital pin blocks ('P0'...) and the modes they write.
MACHINE_PIN_NAME_RE = re.compile(r"^P\d+$")
MACHINE_PIN_MODES = (("IN",), ("OUT",), ("IN", "PULL_UP"))


def _machine_pin_attr(node: ast.AST) -> str | None:
    """`X` of `machine.Pin.X`."""
    if (
        isinstance(node, ast.Attribute)
        and isinstance(node.value, ast.Attribute)
        and node.value.attr == "Pin"
        and isinstance(node.value.value, ast.Name)
        and node.value.value.id == "machine"
    ):
        return node.attr
    return None


def _is_block_pin_call(call: ast.Call, pin: str) -> bool:
    """`Pin('P0', Pin.OUT)` (`pin` names the class), as a pin block declares it."""

    def mode(node: ast.AST) -> str | None:
        if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name) and node.value.id == pin:
            return node.attr
        return _machine_pin_attr(node) if pin == "machine.Pin" else None

    return (
        not call.keywords
        and bool(call.args)
        and _is_str_const(call.args[0])
        and bool(MACHINE_PIN_NAME_RE.match(call.args[0].value))
        and tuple(mode(a) for a in call.args[1:]) in MACHINE_PIN_MODES
    )


def _declared_block_pin(stmt: ast.stmt) -> str | None:
    """The name a pin block gives to `name = machine.Pin('P0', ...)` ('p0'), when the
    statement is such a declaration."""
    if (
        isinstance(stmt, ast.Assign)
        and len(stmt.targets) == 1
        and isinstance(stmt.targets[0], ast.Name)
        and isinstance(stmt.value, ast.Call)
        and isinstance(stmt.value.func, ast.Attribute)
        and stmt.value.func.attr == "Pin"
        and isinstance(stmt.value.func.value, ast.Name)
        and stmt.value.func.value.id == "machine"
        and _is_block_pin_call(stmt.value, "machine.Pin")
    ):
        return stmt.value.args[0].value.lower()
    return None


def _binds_otherwise(tree: ast.Module, name: str) -> bool:
    """True when `name` is bound otherwise than by `import name` / `from machine import name`."""
    for n in ast.walk(tree):
        if isinstance(n, ast.Name) and n.id == name and not isinstance(n.ctx, ast.Load):
            return True
        if isinstance(n, ast.arg) and n.arg == name:
            return True
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and n.name == name:
            return True
        if isinstance(n, (ast.Global, ast.Nonlocal)) and name in n.names:
            return True
        if isinstance(n, (ast.Import, ast.ImportFrom)) and any(
            (a.asname or a.name.split(".")[0]) == name
            and not (a.asname is None and (isinstance(n, ast.Import) or n.module == "machine"))
            for a in n.names
        ):
            return True
    return False


def _canonicalize_machine_pins(tree: ast.Module, taken: set[str]) -> None:
    """Write `from machine import Pin` pins as the pin blocks write them:
    `import machine`, `machine.Pin(...)`, and a pin of the connector declared
    once (`led = Pin('P0', Pin.OUT)`) named after its pin (`p0`), when that
    name is free. Left alone when the name `Pin` is used otherwise (aliased,
    rebound). `taken` is updated."""
    imports = [
        stmt
        for stmt in tree.body
        if isinstance(stmt, ast.ImportFrom)
        and stmt.module == "machine"
        and not stmt.level
        and any(a.name == "Pin" and a.asname is None for a in stmt.names)
    ]
    if imports:
        parents = {child: parent for parent in ast.walk(tree) for child in ast.iter_child_nodes(parent)}
        uses = [n for n in ast.walk(tree) if isinstance(n, ast.Name) and n.id == "Pin"]
        if any(
            not isinstance(n.ctx, ast.Load)
            or not (
                (isinstance(parents.get(n), ast.Call) and parents[n].func is n)
                or isinstance(parents.get(n), ast.Attribute)
            )
            for n in uses
        ) or _binds_otherwise(tree, "Pin") or _binds_otherwise(tree, "machine"):
            return
        # Only a program whose pins all have a block: another pin stays as written.
        if not all(_is_block_pin_call(parents[n], "Pin") for n in uses if isinstance(parents[n], ast.Call)):
            return
        for n in uses:
            parent = parents[n]
            replacement = ast.Attribute(value=ast.Name(id="machine", ctx=ast.Load()), attr="Pin", ctx=ast.Load())
            if isinstance(parent, ast.Call):
                parent.func = replacement
            else:
                parent.value = replacement
        has_import = any(
            isinstance(stmt, ast.Import) and any(a.name == "machine" and a.asname is None for a in stmt.names)
            for stmt in tree.body
        )
        body: list[ast.stmt] = []
        for stmt in tree.body:
            if stmt in imports:
                rest = [a for a in stmt.names if not (a.name == "Pin" and a.asname is None)]
                if not has_import:
                    body.append(ast.Import(names=[ast.alias(name="machine")]))
                    has_import = True
                if rest:
                    body.append(ast.ImportFrom(module="machine", names=rest, level=0))
                continue
            body.append(stmt)
        tree.body = body
        taken.add("machine")
    # Names that a parameter or a global/nonlocal declaration could alias: ambiguous, no rename.
    shadowing = {n.arg for n in ast.walk(tree) if isinstance(n, ast.arg)}
    for n in ast.walk(tree):
        if isinstance(n, (ast.Global, ast.Nonlocal)):
            shadowing.update(n.names)
    stores: dict[str, int] = {}
    for n in ast.walk(tree):
        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store):
            stores[n.id] = stores.get(n.id, 0) + 1
    declarations: dict[str, list[str]] = {}
    for stmt in tree.body:
        pin = _declared_block_pin(stmt)
        if pin is not None:
            declarations.setdefault(pin, []).append(stmt.targets[0].id)
    for new, olds in declarations.items():
        old = olds[0]
        if len(olds) != 1 or old == new or new in taken or old in shadowing or stores.get(old) != 1:
            continue
        _RenameName(old, new).visit(tree)
        taken.discard(old)
        taken.add(new)


IMMUTABLE_RESULT_BUILTINS = {"int", "float", "str", "bool", "round", "abs", "len", "ord", "chr"}


def _is_immutable_value(node: ast.AST, unbound_builtins: set[str]) -> bool:
    """An expression whose value is a number, a text, bytes, a boolean or None."""
    if isinstance(node, ast.Constant):
        return True
    if isinstance(node, ast.UnaryOp):
        return _is_immutable_value(node.operand, unbound_builtins)
    if isinstance(node, ast.BinOp):
        return _is_immutable_value(node.left, unbound_builtins) and _is_immutable_value(node.right, unbound_builtins)
    if isinstance(node, ast.BoolOp):
        return all(_is_immutable_value(v, unbound_builtins) for v in node.values)
    if isinstance(node, (ast.Compare, ast.JoinedStr)):
        return True
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        return node.func.id in unbound_builtins
    return False


def _collect_immutable_vars(tree: ast.Module) -> set[str]:
    """Names that only ever hold a number, a text, a boolean or None: every plain
    assignment to them has such a value, they are never a parameter, and they are
    bound in no other way (loop, with, import, unpacking...)."""
    bound_other = {n.arg for n in ast.walk(tree) if isinstance(n, ast.arg)}
    plain: dict[str, bool] = {}
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            bound_other.add(node.name)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            bound_other.update((a.asname or a.name).split(".")[0] for a in node.names)
    unbound_builtins = IMMUTABLE_RESULT_BUILTINS - bound_other - {
        n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)
    }
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    plain[target.id] = plain.get(target.id, True) and _is_immutable_value(node.value, unbound_builtins)
                else:
                    bound_other.update(n.id for n in ast.walk(target) if isinstance(n, ast.Name))
        elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
            ok = node.value is not None and _is_immutable_value(node.value, unbound_builtins)
            plain[node.target.id] = plain.get(node.target.id, True) and ok
    # A number or a text stays one under an augmented assignment (or it fails):
    # those are not checked. Loops, with, walrus, except and del bind in other ways.
    for node in ast.walk(tree):
        for field in ("target", "optional_vars"):
            sub = getattr(node, field, None)
            if sub is not None and not isinstance(node, (ast.AugAssign, ast.AnnAssign)):
                bound_other.update(n.id for n in ast.walk(sub) if isinstance(n, ast.Name))
        if isinstance(node, ast.ExceptHandler) and node.name:
            bound_other.add(node.name)
        if isinstance(node, ast.Delete):
            bound_other.update(n.id for n in ast.walk(node) if isinstance(n, ast.Name))
    return {name for name, ok in plain.items() if ok and name not in bound_other}


_SCOPES = (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda, ast.ClassDef, ast.ListComp, ast.SetComp,
           ast.DictComp, ast.GeneratorExp)


def _scope_nodes(stmts: list[ast.AST]):
    """The nodes of a scope: nested functions, lambdas, classes and comprehensions are
    their own scopes and are not entered (the name of a def or a class is yielded)."""
    todo = list(reversed(stmts))
    while todo:
        node = todo.pop()
        yield node
        if isinstance(node, _SCOPES):
            continue
        todo.extend(reversed(list(ast.iter_child_nodes(node))))


def _global_scope_parts(tree: ast.Module) -> list[tuple[list[ast.AST], set[str] | None]]:
    """The parts of the program that bind names of the module: its own scope (every
    name), and each function or class body for the names it declares global."""
    parts: list[tuple[list[ast.AST], set[str] | None]] = [(list(tree.body), None)]
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            declared = {name for n in _scope_nodes(node.body) if isinstance(n, ast.Global) for name in n.names}
            if declared:
                parts.append((list(node.body), declared))
    return parts


def _collect_immutable_globals(tree: ast.Module) -> tuple[set[str], set[int]]:
    """Variables of the module that only ever hold a number, a text, a boolean or None,
    and the id() of the augmented assignments that change a variable of the module.

    Unlike _collect_immutable_vars, a parameter or a local variable of a function with
    the same name does not count: it is another variable (steamicc/interfaces#164)."""
    bound_other: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.NamedExpr):
            bound_other.add(node.target.id)  # may bind the enclosing scope from a comprehension
        elif isinstance(node, (ast.MatchAs, ast.MatchStar)) and node.name:
            bound_other.add(node.name)
        elif isinstance(node, ast.MatchMapping) and node.rest:
            bound_other.add(node.rest)
    builtins_bound = {
        n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, (ast.Store, ast.Del))
    } | {n.arg for n in ast.walk(tree) if isinstance(n, ast.arg)}
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            builtins_bound.add(node.name)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            builtins_bound.update((a.asname or a.name).split(".")[0] for a in node.names)
    unbound_builtins = IMMUTABLE_RESULT_BUILTINS - builtins_bound
    plain: dict[str, bool] = {}
    augs: set[int] = set()

    def bind(name: str, names: set[str] | None, ok: bool) -> None:
        if names is None or name in names:
            plain[name] = plain.get(name, True) and ok

    def other(name: str, names: set[str] | None) -> None:
        if names is None or name in names:
            bound_other.add(name)

    for stmts, names in _global_scope_parts(tree):
        for node in _scope_nodes(stmts):
            if isinstance(node, ast.Assign):
                for target in node.targets:
                    if isinstance(target, ast.Name):
                        bind(target.id, names, _is_immutable_value(node.value, unbound_builtins))
                    else:
                        for n in ast.walk(target):
                            if isinstance(n, ast.Name):
                                other(n.id, names)
            elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
                if node.value is not None:
                    bind(node.target.id, names, _is_immutable_value(node.value, unbound_builtins))
            elif isinstance(node, ast.AugAssign) and isinstance(node.target, ast.Name):
                # A number or a text stays one under an augmented assignment (or it fails).
                if names is None or node.target.id in names:
                    augs.add(id(node))
            elif isinstance(node, (ast.For, ast.AsyncFor)):
                for n in ast.walk(node.target):
                    if isinstance(n, ast.Name):
                        other(n.id, names)
            elif isinstance(node, (ast.With, ast.AsyncWith)):
                for item in node.items:
                    if item.optional_vars is not None:
                        for n in ast.walk(item.optional_vars):
                            if isinstance(n, ast.Name):
                                other(n.id, names)
            elif isinstance(node, ast.ExceptHandler) and node.name:
                other(node.name, names)
            elif isinstance(node, ast.Delete):
                for n in ast.walk(node):
                    if isinstance(n, ast.Name):
                        other(n.id, names)
            elif isinstance(node, (ast.Import, ast.ImportFrom)):
                for alias in node.names:
                    other((alias.asname or alias.name).split(".")[0], names)
            elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                other(node.name, names)
    return {name for name, ok in plain.items() if ok and name not in bound_other}, augs


def _distinct_name(base: str, taken: set[str]) -> str:
    """The name Blockly's getDistinctName gives: base, base2, base3... (taken is updated)."""
    name, suffix = base, 2
    while name in taken:
        name = f"{base}{suffix}"
        suffix += 1
    taken.add(name)
    return name


def _rename_reserved_discard(tree: ast.Module) -> None:
    """`_` is a reserved name of the blocks, which write the variable `_2`."""
    if any(
        (isinstance(n, ast.arg) and n.arg == "_")
        or (isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and n.name == "_")
        or (isinstance(n, ast.alias) and (n.asname or n.name) == "_")
        for n in ast.walk(tree)
    ):
        return
    names = [n for n in ast.walk(tree) if isinstance(n, ast.Name) and n.id == "_"]
    if names:
        new = _distinct_name("_2", {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)})
        for n in names:
            n.id = new


def _whole_float(node: ast.expr) -> ast.expr | None:
    """`float(n)` for a whole float literal `n.0` (or `-float(n)`), else None."""
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        inner = _whole_float(node.operand)
        return None if inner is None else ast.UnaryOp(op=ast.USub(), operand=inner)
    if not (isinstance(node, ast.Constant) and type(node.value) is float and node.value.is_integer()):
        return None
    if abs(node.value) >= 2**53:
        return None
    return ast.Call(func=ast.Name(id="float", ctx=ast.Load()), args=[ast.Constant(value=int(node.value))], keywords=[])


def _write_whole_floats_as_blocks_do(tree: ast.Module) -> None:
    """`x = 0.0` -> `x = float(0)` (steamicc/interfaces#153).

    The number block writes 0 for 0.0, an int: `str(x)` and value(x) would then
    show 0 instead of 0.0. float(0) is the block « convertir … en flottant » around
    0, the same float. Only the value of an assignment to a name: the blocks
    write `/ 180.0` in their trigonometry and other literals elsewhere."""
    if _is_name_bound(tree, "float"):
        return  # float(n) would call the program's own float
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and all(isinstance(t, ast.Name) for t in node.targets):
            rewritten = _whole_float(node.value)
            if rewritten is not None:
                node.value = rewritten


def _name_repeat_loops(tree: ast.Module) -> None:
    """`for i in range(n):` without i in the loop is a repeat block, which writes
    `for count in range(int(n)):` (the next ones count2, count3..., inner loops first)."""
    counts: dict[str, int] = {}
    for n in ast.walk(tree):
        if isinstance(n, ast.Name):
            counts[n.id] = counts.get(n.id, 0) + 1

    def is_repeat(node: ast.AST) -> bool:
        if not (
            isinstance(node, ast.For)
            and not node.orelse
            and isinstance(node.target, ast.Name)
            and isinstance(node.iter, ast.Call)
            and isinstance(node.iter.func, ast.Name)
            and node.iter.func.id == "range"
            and len(node.iter.args) == 1
            and not node.iter.keywords
            and not isinstance(node.iter.args[0], ast.Starred)
        ):
            return False
        # The test of code2Blocks: the name as a word in the code of the loop.
        body = "\n".join(ast.unparse(s) for s in node.body)
        return not (re.search(rf"\b{re.escape(node.target.id)}\b", body) or counts[node.target.id] != 1)

    # The name of a repeat loop is not a variable of the blocks: it is not taken.
    loops = {id(n) for n in ast.walk(tree) if is_repeat(n)}
    loop_names = {n.target.id for n in ast.walk(tree) if id(n) in loops}
    taken = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)} - loop_names
    taken |= {n.arg for n in ast.walk(tree) if isinstance(n, ast.arg)}
    taken |= {n.name for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))}

    def visit(node: ast.AST) -> None:
        # The helpers are written as the blocks write them.
        if isinstance(node, ast.FunctionDef) and node.name in HELPER_SOURCES:
            return
        for child in ast.iter_child_nodes(node):
            visit(child)
        if id(node) not in loops:
            return
        node.target.id = _distinct_name("count", taken)
        times = node.iter.args[0]
        if not (isinstance(times, ast.Constant) and type(times.value) is int):
            node.iter.args[0] = _call("int", times)

    visit(tree)


def _first_use_order(stmts: list[ast.stmt]) -> dict[str, int]:
    """Rank of each Name's first appearance, walking the code in source order."""
    order: dict[str, int] = {}

    def walk(node: ast.AST) -> None:
        if isinstance(node, ast.Name) and node.id not in order:
            order[node.id] = len(order)
        for child in ast.iter_child_nodes(node):
            walk(child)

    for stmt in stmts:
        walk(stmt)
    return order


def _hoist_imports(body: list[ast.stmt]) -> list[ast.stmt]:
    """Move top-level imports to the top, without duplicates,
    unless a statement with side effects precedes them (they stay in place then).

    The blocks emit imports in the order their first use is generated, so the
    imports are ordered by first use in the code (unused ones keep their order, last).
    """
    imports: list[ast.stmt] = []
    seen: set[str] = set()
    rest: list[ast.stmt] = []
    blocked = False  # a statement with side effects (sys.path.append...) precedes
    for stmt in body:
        if isinstance(stmt, (ast.Import, ast.ImportFrom)):
            key = ast.dump(stmt)
            if key in seen:
                continue
            seen.add(key)
            if blocked:
                rest.append(stmt)
            else:
                imports.append(stmt)
        else:
            if _has_side_effects(stmt):
                blocked = True
            rest.append(stmt)
    used = _first_use_order(rest)

    def rank(stmt: ast.stmt) -> int:
        alias = stmt.names[0]
        name = alias.asname or alias.name.split(".")[0]
        return used.get(name, len(used))

    if not _imports_reorderable(imports):
        return imports + rest
    return sorted(imports, key=rank) + rest


# Parameters of the screen methods whose blocks write every argument by position
# (bounds and maximum), with their defaults in steami_screen.
SCREEN_POSITIONAL_PARAMETERS = {
    "gauge": (("val", None), ("min_val", 0), ("max_val", 100)),
    "graph": (("data", None), ("min_val", 0), ("max_val", 100)),
    "bar": (("val", None), ("max_val", 100)),
}


# Parameters of the drawing methods whose blocks have a colour input (and a
# « plein » box or choice), in the order of the steami_screen signature. The first
# `coordinates` of them stay positional; the others are written by keyword, in
# this order, as the blocks write them (steamicc/interfaces#151).
SCREEN_COLOUR_SIGNATURES = {
    "rect": (("x", "y", "w", "h"), ("color", "fill")),
    "circle": (("x", "y", "r"), ("color", "fill")),
    "triangle": (("x0", "y0", "x1", "y1", "x2", "y2"), ("color", "fill")),
    "line": (("x1", "y1", "x2", "y2"), ("color",)),
    "text": (("text",), ("at", "color")),
}

# The drawing methods whose blocks write a colour: color= stays.
SCREEN_COLOUR_METHODS = set(SCREEN_COLOUR_SIGNATURES) | {"value", "gauge"}


def _keywords_in_order(
    node: ast.Call, written: list[tuple[str, ast.expr]], keywords: list[tuple[str, ast.expr]]
) -> list[ast.keyword] | None:
    """`keywords` as ast keywords, or None when their order differs from the order
    the call evaluated them in (`written`) and one of them has side effects."""
    order = [name for name, _ in written]
    if [name for name, _ in keywords if name in order] != [name for name in order if name in dict(keywords)]:
        if any(_has_side_effects(value) for _, value in written):
            return None
    return [ast.keyword(arg=name, value=value) for name, value in keywords]


def _screen_colour_call_like_blocks(node: ast.Call) -> ast.Call:
    """A drawing with a colour input written as its block writes it: coordinates by
    position, then at=, color= and fill= by keyword. fill=False is the default of
    rect and circle (the box unticked writes nothing); the triangle always writes
    its fill. text() always writes its position, CENTER by default. A call with an
    argument the block cannot write (a scale, an argument by name in place of a
    coordinate) is left as it is."""
    method = node.func.attr
    coordinates, options = SCREEN_COLOUR_SIGNATURES[method]
    if len(node.args) < len(coordinates) or len(node.args) > len(coordinates) + len(options):
        return node
    written = list(zip(options, node.args[len(coordinates):])) + [(k.arg, k.value) for k in node.keywords]
    names = [name for name, _ in written]
    if len(set(names)) != len(names) or not set(names) <= set(options):
        return node
    values = dict(written)
    if method == "text":
        values.setdefault("at", ast.Constant(value="CENTER"))
    if "fill" in options:
        fill = values.get("fill")
        if method == "triangle" and fill is None:
            values["fill"] = ast.Constant(value=False)
        elif method != "triangle" and isinstance(fill, ast.Constant) and fill.value is False:
            del values["fill"]
    keywords = _keywords_in_order(node, written, [(name, values[name]) for name in options if name in values])
    if keywords is None:
        return node
    node.args = node.args[: len(coordinates)]
    node.keywords = keywords
    return node


def _screen_call_like_blocks(node: ast.Call) -> ast.Call:
    """A screen call written as its block writes it: gauge, graph and bar with every
    bound by position, a dynamic subtitle split into lines, the menu selection as a
    keyword, the colour of a drawing by keyword. A call the block cannot write is
    left as it is."""
    method = node.func.attr
    if any(isinstance(a, ast.Starred) for a in node.args) or any(k.arg is None for k in node.keywords):
        return node
    if method in SCREEN_COLOUR_SIGNATURES:
        return _screen_colour_call_like_blocks(node)
    keywords = {k.arg: k.value for k in node.keywords}
    if method in SCREEN_POSITIONAL_PARAMETERS:
        params = SCREEN_POSITIONAL_PARAMETERS[method]
        names = [name for name, _ in params]
        # The gauge's colour (4th by position) is written by keyword after the bounds.
        color = None
        if method == "gauge":
            if len(node.args) == len(params) + 1 and "color" not in keywords:
                color = node.args[-1]
            elif "color" in keywords and len(node.args) <= len(params):
                color = keywords.pop("color")
            # A colour named before a bound would be evaluated after it.
            if node.keywords and node.keywords[-1].arg != "color" and "color" in {k.arg for k in node.keywords} \
                    and any(_has_side_effects(k.value) for k in node.keywords):
                return node
        args = list(node.args[: len(params)]) if color is not None else list(node.args)
        if len(args) > len(params) or set(keywords) - set(names[len(args):]) or not (args or names[0] in keywords):
            return node
        for name, default in params[len(args):]:
            args.append(keywords[name] if name in keywords else ast.Constant(value=default))
        node.args, node.keywords = args, [ast.keyword(arg="color", value=color)] if color is not None else []
    elif (
        method == "subtitle"
        and len(node.args) > 1
        and not node.keywords
        and not any(_is_str_const(a) and "\n" in a.value for a in node.args)
    ):
        # Several lines: the block draws one text split into lines. The lines are
        # joined with line breaks (adjacent texts merged, as the text block holds them).
        # A text that holds a line break is one line of the call but would become
        # two: such a call stays as it is.
        # A line that is a concatenation is chained flat with the others: between
        # parentheses it would make an arithmetic block holding texts (#144).
        parts: list[ast.expr] = []
        for line in node.args:
            parts += [ast.Constant(value="\n"), _ensure_str_operand(line)] if parts else [_ensure_str_operand(line)]
        text = _concat_parts(parts)
        if isinstance(text, ast.BinOp):
            text = _flatten_str_concat(text)
        split = ast.Call(
            func=ast.Attribute(value=_call("str", text), attr="split", ctx=ast.Load()),
            args=[ast.Constant(value="\n")],
            keywords=[],
        )
        node.args = [ast.Starred(value=split, ctx=ast.Load())]
    elif method == "subtitle" and len(node.args) == 1 and not node.keywords:
        text = node.args[0]
        # A text literal keeps its drawing on one line; a computed text is split
        # into lines, as the subtitle block draws it.
        if not _is_str_const(text):
            split = ast.Call(
                func=ast.Attribute(value=_call("str", text), attr="split", ctx=ast.Load()),
                args=[ast.Constant(value="\n")],
                keywords=[],
            )
            node.args = [ast.Starred(value=split, ctx=ast.Load())]
    elif (
        method == "value"
        and 1 <= len(node.args) <= 2
        and set(keywords) <= {"unit", "label", "color"}
        and not (len(node.args) == 2 and "unit" in keywords)
    ):
        # The value block always writes its unit, '' for none: the screen draws
        # no unit for '' as for None, the default. Its label (#164) and its colour
        # come after.
        written = [("unit", node.args[1])] if len(node.args) == 2 else []
        written += [(k.arg, k.value) for k in node.keywords]
        values = {"unit": ast.Constant(value=""), **dict(written)}
        kept = _keywords_in_order(
            node, written, [(n, values[n]) for n in ("unit", "label", "color") if n in values]
        )
        if kept is None:
            return node
        node.args = node.args[:1]
        node.keywords = kept
    elif method == "menu" and len(node.args) + len(keywords) <= 2 and set(keywords) <= {"items", "selected"}:
        if len(node.args) == 2:
            keywords["selected"] = node.args.pop()
        if node.args or "items" in keywords:
            items = node.args[0] if node.args else keywords.pop("items")
            node.args = [items]
            node.keywords = [ast.keyword(arg="selected", value=keywords.get("selected", ast.Constant(value=0)))]
    return node


def _is_steami_block_object(
    stmt: ast.stmt,
    steami_vars: set[str],
    import_info: tuple[set[str], bool, bool],
) -> bool:
    """`steami_<class> = Class(<constants>)`, the object a block creates."""
    if not (
        isinstance(stmt, ast.Assign)
        and len(stmt.targets) == 1
        and isinstance(stmt.targets[0], ast.Name)
        and stmt.targets[0].id in steami_vars
        and isinstance(stmt.value, ast.Call)
    ):
        return False
    cls = _steami_constructor_class(stmt.value, *import_info)
    return (
        cls is not None
        and stmt.targets[0].id == _steami_block_name(stmt.value, cls)
        and all(
            _is_const_expr(a)
            or (isinstance(a, ast.Attribute) and isinstance(a.value, ast.Name) and a.value.id == "steami")
            for a in stmt.value.args
        )
        and all(_is_const_expr(k.value) for k in stmt.value.keywords)
    )


def _is_block_pin_declaration(stmt: ast.stmt) -> bool:
    """`p0 = machine.Pin('P0', machine.Pin.OUT)`, the declaration a pin block writes."""
    pin = _declared_block_pin(stmt)
    return pin is not None and stmt.targets[0].id == pin


# The PWM objects of the actuator blocks: `servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)` for the
# servo block (50 Hz), `pwm_p10 = ...freq=100...` for the PWM blocks (steamicc/interfaces#231).
BLOCK_PWM_FREQUENCIES = {"servo": 50, "pwm": 100}


def _is_block_pwm_declaration(stmt: ast.stmt) -> bool:
    """`servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)`, the declaration a servo or PWM block writes."""
    if not (
        isinstance(stmt, ast.Assign)
        and len(stmt.targets) == 1
        and isinstance(stmt.targets[0], ast.Name)
        and isinstance(stmt.value, ast.Call)
    ):
        return False
    call = stmt.value
    func = call.func
    if not (
        isinstance(func, ast.Attribute)
        and func.attr == "PWM"
        and isinstance(func.value, ast.Name)
        and func.value.id == "machine"
        and len(call.args) == 1
        and isinstance(call.args[0], ast.Call)
        and isinstance(call.args[0].func, ast.Attribute)
        and call.args[0].func.attr == "Pin"
        and isinstance(call.args[0].func.value, ast.Name)
        and call.args[0].func.value.id == "machine"
        and not call.args[0].keywords
        and len(call.args[0].args) == 1
        and _is_str_const(call.args[0].args[0])
        and MACHINE_PIN_NAME_RE.match(call.args[0].args[0].value)
    ):
        return False
    prefix, _, pin = stmt.targets[0].id.partition("_")
    keywords = {k.arg: k.value for k in call.keywords}
    freq = keywords.get("freq")
    duty = keywords.get("duty_u16")
    return (
        prefix in BLOCK_PWM_FREQUENCIES
        and pin == call.args[0].args[0].value.lower()
        and [k.arg for k in call.keywords] == ["freq", "duty_u16"]
        and isinstance(freq, ast.Constant)
        and freq.value == BLOCK_PWM_FREQUENCIES[prefix]
        and isinstance(duty, ast.Constant)
        and duty.value == 0
    )


def _is_block_init(
    stmt: ast.stmt,
    steami_vars: set[str],
    import_info: tuple[set[str], bool, bool],
) -> bool:
    """A statement the blocks write in their initializations: a STeaMi object, a pin or a PWM object."""
    return (
        _is_steami_block_object(stmt, steami_vars, import_info)
        or _is_block_pin_declaration(stmt)
        or _is_block_pwm_declaration(stmt)
    )


def _is_constant_value(node: ast.AST) -> bool:
    if isinstance(node, ast.UnaryOp):
        return _is_constant_value(node.operand)
    if isinstance(node, ast.BinOp):
        return _is_constant_value(node.left) and _is_constant_value(node.right)
    return _is_const_expr(node)


def _is_definition_or_constant(stmt: ast.stmt) -> bool:
    """A function or class definition, or a name given a constant value, that does
    not mention the board (Steami)."""
    if any(isinstance(n, ast.Name) and n.id == "Steami" for n in ast.walk(stmt)):
        return False
    if isinstance(stmt, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
        return not stmt.decorator_list
    return (
        isinstance(stmt, ast.Assign)
        and all(isinstance(target, ast.Name) for target in stmt.targets)
        and _is_constant_value(stmt.value)
    )


def _is_forever_loop(stmt: ast.stmt) -> bool:
    """`while True:` at the top level, which code2blocks makes a forever block."""
    return isinstance(stmt, ast.While) and isinstance(stmt.test, ast.Constant) and stmt.test.value is True


def _block_generation_order(stmts: list[ast.stmt], toolbox: str) -> list[ast.stmt]:
    """The top-level statements in the order the blocks generate them.

    code2blocks puts the statements in the start block, each function in its own
    block and each top-level `while True:` in a forever block (inside the start
    block with the Scratch toolbox). py2vitta lays them out so that the blocks
    are generated in this order: the start block, the functions, the forever
    blocks. Several forever blocks are laid out, and so generated, in source
    order (#146).
    """
    functions = [s for s in stmts if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef))]
    loops = [s for s in stmts if toolbox != "scratch" and _is_forever_loop(s)]
    start = [s for s in stmts if not any(s is t for t in functions + loops)]
    return start + functions + loops


def _hoist_steami_objects(
    body: list[ast.stmt],
    screen_vars: set[str],
    steami_vars: set[str],
    import_info: tuple[set[str], bool, bool],
    toolbox: str = "vittascience",
) -> list[ast.stmt]:
    """Move the top-level objects of the blocks (STeaMi objects, connector pins) right
    after the imports, as the blocks write them: the screen first (with its begin()),
    then in the order of their first use in the generated blocks (#145)."""
    start = 0
    while start < len(body) and isinstance(body[start], (ast.Import, ast.ImportFrom)):
        start += 1
    assigned: dict[str, int] = {}
    for stmt in body:
        for node in ast.walk(stmt):
            if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
                assigned[node.id] = assigned.get(node.id, 0) + 1
    objects: list[ast.Assign] = []
    screen_begin: dict[str, ast.stmt] = {}
    rest: list[ast.stmt] = []
    # The objects only move above functions and constants: a statement that may act
    # (Steami.begin('V1b'), gc.collect()...) keeps the objects after it where they are.
    blocked = False
    for stmt in body[start:]:
        if blocked:
            rest.append(stmt)
            continue
        if _is_block_init(stmt, steami_vars, import_info) and assigned[stmt.targets[0].id] == 1:
            objects.append(stmt)
            continue
        if (
            isinstance(stmt, ast.Expr)
            and isinstance(stmt.value, ast.Call)
            and isinstance(stmt.value.func, ast.Attribute)
            and isinstance(stmt.value.func.value, ast.Name)
            and stmt.value.func.attr == "begin"
            and not stmt.value.args
            and stmt.value.func.value.id in screen_vars
            and stmt.value.func.value.id not in screen_begin
            and any(o.targets[0].id == stmt.value.func.value.id for o in objects)
        ):
            screen_begin[stmt.value.func.value.id] = stmt
            continue
        # A quick call of an object's method (`led.off(Led.BLUE)`,
        # `micro.set_window(10)`) stays where it is and the objects after it still
        # go up, as the blocks write them. A call that waits (a press, a
        # calibration) or starts a function (begin()) keeps them after it: the
        # screen, which starts when it is created, must not light up earlier.
        blocked = not (_is_definition_or_constant(stmt) or _is_quick_object_method_call(stmt, steami_vars))
        rest.append(stmt)
    if not objects:
        return body
    used = _first_use_order(_block_generation_order(rest, toolbox))

    def rank(obj: ast.Assign) -> tuple[int, int]:
        name = obj.targets[0].id
        return (0 if name in screen_vars else 1, used.get(name, len(used)))

    hoisted: list[ast.stmt] = []
    for obj in sorted(objects, key=rank):
        hoisted.append(obj)
        if obj.targets[0].id in screen_begin:
            hoisted.append(screen_begin[obj.targets[0].id])
    return body[:start] + hoisted + rest


# Methods of the STeaMi objects that start the hardware (begin()) or wait
# (calibrate() of the compass and the magnetometer). A method named wait...
# (wait_for_press() of the buttons) waits too.
STEAMI_SLOW_METHODS = {"begin", "calibrate", "calibrate_minmax"}


def _is_quick_object_method_call(stmt: ast.stmt, names: set[str]) -> bool:
    """`name.method(...)` alone, for a name of `names`, that neither starts the
    hardware nor waits. A read with an argument (the timeout of Gesture.read())
    may wait."""
    if not (
        isinstance(stmt, ast.Expr)
        and isinstance(stmt.value, ast.Call)
        and isinstance(stmt.value.func, ast.Attribute)
        and isinstance(stmt.value.func.value, ast.Name)
        and stmt.value.func.value.id in names
    ):
        return False
    call = stmt.value
    method = call.func.attr
    if method in STEAMI_SLOW_METHODS or method.startswith("wait"):
        return False
    return not (method == "read" and (call.args or call.keywords))


# Modules whose import only binds names: their order does not change the program.
SIDE_EFFECT_FREE_MODULES = {
    "steami", "steami_screen", "time", "utime", "math", "machine", "random", "array", "micropython",
}


def _imports_reorderable(imports: list[ast.stmt]) -> bool:
    """True when the imports can change places without changing the program: no star
    import, no name bound twice (the last import wins), and only modules whose import
    has no side effect (steamicc/interfaces#164, review)."""
    bound: set[str] = set()
    for stmt in imports:
        if isinstance(stmt, ast.ImportFrom):
            if stmt.level or not stmt.module or stmt.module.split(".")[0] not in SIDE_EFFECT_FREE_MODULES:
                return False
            modules = []
        else:
            modules = [alias.name for alias in stmt.names]
        if any(module.split(".")[0] not in SIDE_EFFECT_FREE_MODULES for module in modules):
            return False
        for alias in stmt.names:
            if alias.name == "*":
                return False
            name = alias.asname or alias.name.split(".")[0]
            if name in bound:
                return False
            bound.add(name)
    return True


def _sort_imports_like_blocks(
    body: list[ast.stmt],
    screen_vars: set[str],
    steami_vars: set[str],
    import_info: tuple[set[str], bool, bool],
    toolbox: str,
) -> list[ast.stmt]:
    """The imports at the top in the order the blocks write them: each block adds its
    import when it is generated, in the order of _block_generation_order. The object a
    block creates (with the screen's begin()) is not a use: the block that first uses
    the object imports its class then (steamicc/interfaces#164)."""
    start = 0
    while start < len(body) and isinstance(body[start], (ast.Import, ast.ImportFrom)):
        start += 1
    if start < 2 or not _imports_reorderable(body[:start]):
        return body
    created: dict[str, str] = {}
    code: list[ast.stmt] = []
    for stmt in body[start:]:
        if _is_block_init(stmt, steami_vars, import_info):
            func = stmt.value.func
            while isinstance(func, ast.Attribute):
                func = func.value
            if isinstance(func, ast.Name):
                created[stmt.targets[0].id] = func.id
            continue
        if _is_begin_statement(stmt, screen_vars) and stmt.value.func.value.id in created and not code:
            continue
        code.append(stmt)
    order: dict[str, int] = {}
    for name in _first_use_order(_block_generation_order(code, toolbox)):
        order.setdefault(created.get(name, name), len(order))

    def rank(stmt: ast.stmt) -> int:
        alias = stmt.names[0]
        return order.get(alias.asname or alias.name.split(".")[0], len(order))

    return sorted(body[:start], key=rank) + body[start:]


def _is_radio_helper_list(stmt: ast.stmt) -> bool:
    """`steami_radio_pending = []` and the two lists written after the helper of the radio messages."""
    return (
        isinstance(stmt, ast.Assign)
        and len(stmt.targets) == 1
        and isinstance(stmt.targets[0], ast.Name)
        and stmt.targets[0].id in ("steami_radio_pending", "steami_radio_asked", "steami_radio_seen")
        and isinstance(stmt.value, ast.List)
        and not stmt.value.elts
    )


# The functions the blocks write themselves (the helpers of the radio, RSA and Caesar cipher blocks).
BLOCK_HELPER_FUNCTIONS = {
    "steami_radio_take", "caesar_cipher", "caesar_cipher_brute_force",
    "math_gcd", "math_gcde", "math_isPrime", "math_generate_prime", "math_RSA_generate_keys",
    "math_mod_pow", "math_RSA_cipher_message", "math_RSA_decipher_message",
}


def _is_radio_asked_append(stmt: ast.stmt) -> bool:
    """`steami_radio_asked.append(0)`, written by the blocks that take a radio message."""
    return (
        isinstance(stmt, ast.Expr)
        and isinstance(stmt.value, ast.Call)
        and isinstance(stmt.value.func, ast.Attribute)
        and stmt.value.func.attr == "append"
        and isinstance(stmt.value.func.value, ast.Name)
        and stmt.value.func.value.id == "steami_radio_asked"
        and len(stmt.value.args) == 1
        and not stmt.value.keywords
        and isinstance(stmt.value.args[0], ast.Constant)
        and isinstance(stmt.value.args[0].value, int)
    )


def _hoist_definitions(
    body: list[ast.stmt],
    screen_vars: set[str],
    steami_vars: set[str],
    import_info: tuple[set[str], bool, bool],
) -> list[ast.stmt]:
    """Move the functions right after the imports and the objects, where the blocks
    write them. Defining a function does nothing else, so a function moves unless
    its name is bound elsewhere, it has a decorator, or a default value is not a
    constant (it would be computed before the names it reads). The screen's
    begin() is part of its object; a sensor's begin() is a statement after them."""
    start = 0
    while start < len(body) and (
        isinstance(body[start], (ast.Import, ast.ImportFrom))
        or _is_block_init(body[start], steami_vars, import_info)
        or (
            _is_begin_statement(body[start], screen_vars)
            and any(_is_steami_block_object(o, steami_vars, import_info) for o in body[:start])
        )
    ):
        start += 1
    bound: dict[str, int] = {}
    for stmt in body:
        for node in ast.walk(stmt):
            if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
                bound[node.id] = bound.get(node.id, 0) + 1
            elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                bound[node.name] = bound.get(node.name, 0) + 1
            elif isinstance(node, (ast.Import, ast.ImportFrom)):
                for alias in node.names:
                    name = (alias.asname or alias.name).split(".")[0]
                    bound[name] = bound.get(name, 0) + 1

    def movable(stmt: ast.stmt) -> bool:
        return (
            isinstance(stmt, ast.FunctionDef)
            and not stmt.decorator_list
            and bound[stmt.name] == 1
            and all(_is_constant_value(d) for d in stmt.args.defaults + [d for d in stmt.args.kw_defaults if d])
        )

    functions = [stmt for stmt in body[start:] if movable(stmt)]
    if not functions:
        return body
    rest = [stmt for stmt in body[start:] if not movable(stmt)]
    # The helper of the radio messages is written with its three lists right after it, before the next function
    # (the blocks write a function of the program after it, #230): they follow it where they were written.
    take = next((i for i, stmt in enumerate(body) if isinstance(stmt, ast.FunctionDef) and stmt.name == "steami_radio_take"), None)
    if take is not None and body[take] in functions:
        lists = []
        for stmt in body[take + 1 :]:
            if not _is_radio_helper_list(stmt):
                break
            lists.append(stmt)
        if lists:
            rest = [stmt for stmt in rest if not any(stmt is item for item in lists)]
            at = next(i for i, stmt in enumerate(functions) if stmt is body[take])
            functions = functions[: at + 1] + lists + functions[at + 1 :]
    # The statements that tell the radio helper which messages are asked for are written after the helpers of the
    # blocks (the radio one and the cipher ones) and before the functions of the program (steamicc/interfaces#231):
    # they stay behind the last helper when a function of the program follows it.
    asks = []
    for stmt in rest:
        if not _is_radio_asked_append(stmt):
            break
        asks.append(stmt)
    if asks and take is not None and body[take] in functions:
        last = max(i for i, stmt in enumerate(functions) if isinstance(stmt, ast.FunctionDef) and stmt.name in BLOCK_HELPER_FUNCTIONS)
        # The lists of the radio helper are written right after it.
        while last + 1 < len(functions) and _is_radio_helper_list(functions[last + 1]):
            last += 1
        rest = rest[len(asks) :]
        functions = functions[: last + 1] + asks + functions[last + 1 :]
    return body[:start] + functions + rest


class _SubstituteNames(ast.NodeTransformer):
    def __init__(self, mapping: dict[str, ast.AST]) -> None:
        self.mapping = mapping

    def visit_Name(self, node: ast.Name) -> ast.AST:
        if isinstance(node.ctx, ast.Load) and node.id in self.mapping:
            return copy.deepcopy(self.mapping[node.id])
        return node


class SteamiNormalizer(ast.NodeTransformer):
    """Deterministic Python AST normalizer for STeaMi Vittascience blocks."""

    def __init__(self, *, keep_diagnostics: bool = False, toolbox: str = "vittascience") -> None:
        self.keep_diagnostics = keep_diagnostics
        # The toolbox of the project: with Scratch, the forever loop is in the start block.
        self.toolbox = toolbox
        self.steami_vars: set[str] = set()
        self.screen_vars: set[str] = set()
        self.buttons_vars: set[str] = set()
        self.radio_vars: set[str] = set()
        self.microphone_vars: set[str] = set()
        # Compass and Magnetometer objects, whose calibrate() has blocks.
        self.calibration_vars: set[str] = set()
        # id() of the calls that are a whole statement (not a value).
        self._statement_calls: set[int] = set()
        # Screens the program starts with a begin() statement of its own.
        self._screens_begun: set[str] = set()
        self.const_sequences: dict[str, list[ast.AST]] = {}
        self.consumed_consts: set[str] = set()
        self.uses_utime = False
        self.uses_math = False
        # Names of the HELPER_SOURCES functions the rewrites call.
        self.helpers: set[str] = set()
        self.list_vars: set[str] = set()
        self.immutable_vars: set[str] = set()
        self.immutable_globals: set[str] = set()
        # id() of the augmented assignments of a variable of the module.
        self._global_augs: set[int] = set()
        self.sequence_tuple_vars: set[str] = set()
        self.indexable_vars: set[str] = set()
        self._zip_shadowed = False
        self._int_shadowed = False
        self.scalar_item_lists: set[str] = set()
        self.description = ""
        self._module_names: set[str] = set()
        self._all_names: set[str] = set()
        # Arguments removed with no block to write them (`color=`): reported with
        # the generic blocks, so that --strict fails.
        self.dropped: list[str] = []
        # id() of the begin() statements put in place of a stripped guard.
        self._guard_begins: set[int] = set()
        self._imported_steami_classes: set[str] = set()
        self._has_steami_mod = False
        self._has_steami_screen_mod = False
        self._shadowed_stack: list[set[str]] = []

    def normalize(self, source: str) -> str:
        tree = ast.parse(source)
        self._module_names = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)}
        self._all_names = set(self._module_names)
        for n in ast.walk(tree):
            if isinstance(n, ast.arg):
                self._all_names.add(n.arg)
            elif isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                self._all_names.add(n.name)
            elif isinstance(n, (ast.Import, ast.ImportFrom)):
                self._all_names.update((a.asname or a.name).split(".")[0] for a in n.names)
            elif isinstance(n, (ast.Global, ast.Nonlocal)):
                self._all_names.update(n.names)
        self.list_vars = _collect_list_vars(tree)
        self.scalar_item_lists = _collect_scalar_item_lists(tree)
        self.immutable_vars = _collect_immutable_vars(tree)
        self.immutable_globals, self._global_augs = _collect_immutable_globals(tree)
        self.sequence_tuple_vars = _collect_sequence_tuple_vars(tree)
        self.indexable_vars = _collect_indexable_vars(tree)
        self._zip_shadowed = _is_name_bound(tree, "zip")
        self._int_shadowed = _is_name_bound(tree, "int")

        # Extract module docstring as project description.
        if (
            tree.body
            and isinstance(tree.body[0], ast.Expr)
            and _is_str_const(tree.body[0].value)
        ):
            doc = tree.body[0].value.value.strip()
            self.description = doc.splitlines()[0].strip() if doc else ""
            tree.body = tree.body[1:]

        # Drop the other bare string statements (function/class docstrings,
        # string "comments"): Blockly cannot represent them, and their triple
        # quotes would end the project header early.
        _strip_string_statements(tree)

        _qualify_tick_imports(tree)
        _canonicalize_steami_names(tree, self._all_names)
        _canonicalize_machine_pins(tree, self._all_names)

        # First pass: collect genuine, single-instance, un-rebound STeaMi variables (#175)
        # and small constant tuple tables.
        self._imported_steami_classes, self._has_steami_mod, self._has_steami_screen_mod = _steami_import_info(tree)
        rebound_vars = _rebound_module_vars(tree)
        ctor_count = _steami_ctor_counts(
            tree, (self._imported_steami_classes, self._has_steami_mod, self._has_steami_screen_mod)
        )
        for stmt in tree.body:
            if isinstance(stmt, ast.Assign) and len(stmt.targets) == 1:
                target = stmt.targets[0]
                if isinstance(target, ast.Name):
                    if isinstance(stmt.value, ast.Call):
                        cls_name = self._call_class_name(stmt.value.func)
                        key = (_steami_block_name(stmt.value, cls_name) or cls_name) if cls_name else None
                        if (
                            cls_name in STEAMI_CLASSES
                            and key is not None
                            and ctor_count.get(key) == 1
                            and not (cls_name == "Pad" and "Pad" in ctor_count)
                            and target.id not in rebound_vars
                        ):
                            self.steami_vars.add(target.id)
                            if cls_name == "Screen":
                                self.screen_vars.add(target.id)
                            elif cls_name == "Buttons":
                                self.buttons_vars.add(target.id)
                            elif cls_name == "Radio":
                                self.radio_vars.add(target.id)
                            elif cls_name == "Microphone":
                                self.microphone_vars.add(target.id)
                            elif cls_name in ("Compass", "Magnetometer"):
                                self.calibration_vars.add(target.id)
                    elif (
                        isinstance(stmt.value, (ast.Tuple, ast.List))
                        and len(stmt.value.elts) <= 16
                        and all(_is_const_expr(e) for e in stmt.value.elts)
                    ):
                        self.const_sequences[target.id] = list(stmt.value.elts)

        # Unwrap top-level `if __name__ == "__main__":` and `try: ... except KeyboardInterrupt:`
        tree.body = self._unwrap_top_level_wrappers(tree.body)

        self._screens_begun = {
            n.value.func.value.id for n in ast.walk(tree) if _is_begin_statement(n, self.screen_vars)
        }

        # Transform statements and expressions recursively.
        tree = self.visit(tree)
        assert isinstance(tree, ast.Module)
        # `sensor.begin()` alone at the top of the program: the sensors start on
        # their first use, so the blocks need no begin() (only the screen block
        # writes its own). It stays when the program reads error(), chip(),
        # is_available() or status() of the sensor: they depend on begin() having
        # run, and the block « démarrer » writes it. It starts the sensor, it is
        # not a diagnostic (--keep-diagnostics keeps the code that tests begin()).
        # A begin() in a loop, a function or a branch restarts the sensor at that
        # point: it stays. The begin() put in place of a stripped guard follows the
        # same rule wherever it is.
        status_read = _status_read_names(tree, self.steami_vars)
        tree.body = [
            stmt
            for stmt in tree.body
            if not (self._is_sensor_begin(stmt) and stmt.value.func.value.id not in status_read)
        ]
        self._drop_guard_begins(tree, status_read)

        # Drop module-level constant tables that were completely unrolled, plus unused
        # color variables (e.g. `GAUGE_COLOR = BLUE if Steami.is_v1c() else ...`) after `color=` removal.
        if not self.keep_diagnostics:
            color_assign_names: set[str] = set()
            for stmt in tree.body:
                if (
                    isinstance(stmt, ast.Assign)
                    and len(stmt.targets) == 1
                    and isinstance(stmt.targets[0], ast.Name)
                    and "COLOR" in stmt.targets[0].id.upper()
                ):
                    color_assign_names.add(stmt.targets[0].id)
            if color_assign_names:
                refs = self._collect_loaded_names(tree, exclude_consts=color_assign_names)
                self.consumed_consts |= {n for n in color_assign_names if n not in refs}
        if self.consumed_consts:
            remaining_refs = self._collect_loaded_names(tree, exclude_consts=self.consumed_consts)
            new_body: list[ast.stmt] = []
            for stmt in tree.body:
                if (
                    isinstance(stmt, ast.Assign)
                    and len(stmt.targets) == 1
                    and isinstance(stmt.targets[0], ast.Name)
                    and stmt.targets[0].id in self.consumed_consts
                    and stmt.targets[0].id not in remaining_refs
                ):
                    continue
                new_body.append(stmt)
            tree.body = new_body

        # Drop `import math` if math is no longer referenced (e.g. after rewriting math.isnan),
        # or add it if FloorDiv rewrite introduced math.floor().
        loaded_names = self._collect_loaded_names(tree)
        cleaned_body: list[ast.stmt] = []
        has_utime_import = False
        has_math_import = False
        for stmt in tree.body:
            if isinstance(stmt, ast.Import):
                kept = []
                for alias in stmt.names:
                    name = alias.asname or alias.name
                    if name == "math":
                        if "math" not in loaded_names and not self.uses_math:
                            continue
                        has_math_import = True
                    if name == "time":
                        # Only sleep/sleep_ms/sleep_us are rewritten to utime;
                        # keep `import time` when other time.* calls remain
                        # (ticks_ms, ticks_diff, time, ...), else NameError.
                        if "time" in loaded_names:
                            kept.append(alias)
                            continue
                        self.uses_utime = True
                        continue
                    if name == "utime":
                        has_utime_import = True
                    kept.append(alias)
                if kept:
                    stmt.names = kept
                    cleaned_body.append(stmt)
                continue
            if isinstance(stmt, ast.ImportFrom) and stmt.module in ("time", "utime"):
                if all(a.name in ("sleep", "sleep_ms", "sleep_us") for a in stmt.names):
                    self.uses_utime = True
                    continue
            if isinstance(stmt, ast.ImportFrom) and stmt.module == "steami_screen":
                kept_aliases = [
                    a
                    for a in stmt.names
                    if not (a.name in STEAMI_SCREEN_COLORS and (a.asname or a.name) not in loaded_names)
                ]
                if not kept_aliases:
                    continue
                for alias in kept_aliases:
                    cleaned_body.append(
                        ast.ImportFrom(module=stmt.module, names=[alias], level=stmt.level)
                    )
                continue
            if isinstance(stmt, ast.ImportFrom) and stmt.module == "steami" and len(stmt.names) > 1:
                for alias in stmt.names:
                    cleaned_body.append(
                        ast.ImportFrom(module=stmt.module, names=[alias], level=stmt.level)
                    )
                continue
            cleaned_body.append(stmt)
        if self.uses_math and not has_math_import:
            cleaned_body.insert(0, ast.Import(names=[ast.alias(name="math", asname=None)]))
        if self.uses_utime and not has_utime_import:
            cleaned_body.insert(0, ast.Import(names=[ast.alias(name="utime", asname=None)]))
        cleaned_body = _hoist_imports(cleaned_body)
        helpers = [source for name, source in HELPER_SOURCES.items() if name in self.helpers]
        insert_at = 0
        while insert_at < len(cleaned_body) and isinstance(
            cleaned_body[insert_at], (ast.Import, ast.ImportFrom)
        ):
            insert_at += 1
        for helper in reversed(helpers):
            cleaned_body.insert(insert_at, ast.parse(helper).body[0])
        import_info = (self._imported_steami_classes, self._has_steami_mod, self._has_steami_screen_mod)
        tree.body = _hoist_steami_objects(cleaned_body, self.screen_vars, self.steami_vars, import_info, self.toolbox)
        tree.body = _hoist_definitions(tree.body, self.screen_vars, self.steami_vars, import_info)
        tree.body = _sort_imports_like_blocks(tree.body, self.screen_vars, self.steami_vars, import_info, self.toolbox)
        self._report_statements_after_loop(tree.body)

        _deduplicate_case_insensitive_vars(tree)
        _rename_reserved_discard(tree)
        _write_whole_floats_as_blocks_do(tree)
        ast.fix_missing_locations(tree)
        _name_repeat_loops(tree)
        ast.fix_missing_locations(tree)
        return ast.unparse(tree) + "\n"

    def _report_statements_after_loop(self, body: list[ast.stmt]) -> None:
        """code2blocks moves every top-level statement into the start block, so one
        written after a forever loop would run before it (#148). Functions stay in
        their own block and the imports and objects are already hoisted: only what
        is left after the first loop changes the order of execution."""
        if self.toolbox == "scratch":
            return
        first = next((i for i, s in enumerate(body) if _is_forever_loop(s)), None)
        if first is None:
            return
        for stmt in body[first + 1 :]:
            if (
                _is_forever_loop(stmt)
                or isinstance(stmt, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Import, ast.ImportFrom))
                or (isinstance(stmt, ast.Expr) and isinstance(stmt.value, ast.Constant))
            ):
                continue
            text = ast.unparse(stmt).splitlines()[0]
            self.dropped.append(
                f"statement_after_loop: {text} is written after a forever loop, "
                "the blocks run it before the first forever loop; put it before the loop"
            )

    def _is_sensor_begin(self, stmt: ast.stmt) -> bool:
        return _is_begin_statement(stmt, self.steami_vars - self.screen_vars)

    def _drop_guard_begins(self, tree: ast.AST, status_read: set[str]) -> None:
        """Remove the begin() put in place of a stripped guard when the program
        reads no status of its sensor: the first use starts it."""
        for node in ast.walk(tree):
            for field in ("body", "orelse", "finalbody"):
                stmts = getattr(node, field, None)
                if isinstance(stmts, list):
                    stmts[:] = [
                        stmt
                        for stmt in stmts
                        if not (id(stmt) in self._guard_begins and stmt.value.func.value.id not in status_read)
                    ]
                    if not stmts and field == "body" and not isinstance(node, ast.Module):
                        stmts.append(ast.Pass())

    def _call_class_name(self, func: ast.AST) -> str | None:
        if isinstance(func, ast.Name):
            return func.id if func.id in self._imported_steami_classes else None
        if isinstance(func, ast.Attribute) and isinstance(func.value, ast.Name):
            if func.value.id == "steami" and self._has_steami_mod and func.attr in STEAMI_CLASSES:
                return func.attr
            if func.value.id == "steami_screen" and self._has_steami_screen_mod and func.attr == "Screen":
                return "Screen"
        return None

    def _is_steami_var(self, name: str, group: set[str]) -> bool:
        return name in group and not any(name in scope for scope in self._shadowed_stack)

    def _active_steami_vars(self, group: set[str]) -> set[str]:
        if not self._shadowed_stack:
            return group
        return {name for name in group if not any(name in scope for scope in self._shadowed_stack)}

    def visit_FunctionDef(self, node: ast.FunctionDef) -> ast.AST:
        self._shadowed_stack.append(_function_local_names(node))
        try:
            return self.generic_visit(node)
        finally:
            self._shadowed_stack.pop()

    def visit_AsyncFunctionDef(self, node: ast.AsyncFunctionDef) -> ast.AST:
        self._shadowed_stack.append(_function_local_names(node))
        try:
            return self.generic_visit(node)
        finally:
            self._shadowed_stack.pop()

    def visit_Lambda(self, node: ast.Lambda) -> ast.AST:
        self._shadowed_stack.append(_function_local_names(node))
        try:
            return self.generic_visit(node)
        finally:
            self._shadowed_stack.pop()

    def _collect_loaded_names(
        self, tree: ast.Module, *, exclude_consts: set[str] | None = None
    ) -> set[str]:
        names: set[str] = set()
        for stmt in tree.body:
            if (
                exclude_consts
                and isinstance(stmt, ast.Assign)
                and len(stmt.targets) == 1
                and isinstance(stmt.targets[0], ast.Name)
                and stmt.targets[0].id in exclude_consts
            ):
                continue
            for node in ast.walk(stmt):
                if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Load):
                    names.add(node.id)
        return names

    def _unwrap_top_level_wrappers(self, stmts: list[ast.stmt]) -> list[ast.stmt]:
        out: list[ast.stmt] = []
        for stmt in stmts:
            if (
                isinstance(stmt, ast.If)
                and isinstance(stmt.test, ast.Compare)
                and isinstance(stmt.test.left, ast.Name)
                and stmt.test.left.id == "__name__"
                and len(stmt.test.comparators) == 1
                and _is_str_const(stmt.test.comparators[0])
                and stmt.test.comparators[0].value == "__main__"
            ):
                out.extend(self._unwrap_top_level_wrappers(stmt.body))
                continue
            if (
                isinstance(stmt, ast.Try)
                and not stmt.orelse
                and not stmt.finalbody
                and len(stmt.handlers) == 1
                and isinstance(stmt.handlers[0].type, ast.Name)
                and stmt.handlers[0].type.id == "KeyboardInterrupt"
                and all(isinstance(h, ast.Pass) for h in stmt.handlers[0].body)
            ):
                out.extend(self._unwrap_top_level_wrappers(stmt.body))
                continue
            out.append(stmt)
        return out

    def visit_Try(self, node: ast.Try) -> ast.AST | list[ast.stmt]:
        if (
            not node.orelse
            and not node.finalbody
            and len(node.handlers) == 1
            and isinstance(node.handlers[0].type, ast.Name)
            and node.handlers[0].type.id == "KeyboardInterrupt"
            and all(isinstance(h, ast.Pass) for h in node.handlers[0].body)
        ):
            unwrapped: list[ast.stmt] = []
            for s in node.body:
                v = self.visit(s)
                if v is None:
                    continue
                if isinstance(v, list):
                    unwrapped.extend(v)
                else:
                    unwrapped.append(v)
            return unwrapped
        return self.generic_visit(node)

    def visit_Assign(self, node: ast.Assign) -> ast.AST | list[ast.stmt]:
        # `a, b = v1, v2` (tuple literal unpacking) -> separate assignments
        if (
            len(node.targets) == 1
            and isinstance(node.targets[0], ast.Tuple)
            and isinstance(node.value, (ast.Tuple, ast.List))
            and len(node.targets[0].elts) == len(node.value.elts)
            and not any(isinstance(e, ast.Starred) for e in node.targets[0].elts + node.value.elts)
        ):
            return self._split_tuple_assign(node.targets[0].elts, node.value.elts)
        # `NAMES = ("A", "B")` only iterated/indexed -> list (blocks have no tuple)
        if (
            len(node.targets) == 1
            and isinstance(node.targets[0], ast.Name)
            and node.targets[0].id in self.sequence_tuple_vars
            and isinstance(node.value, ast.Tuple)
        ):
            node.value = self._tuple_to_list(node.value)
        return self.generic_visit(node)

    def _split_tuple_assign(self, targets: list[ast.expr], values: list[ast.expr]) -> list[ast.stmt]:
        """`t0, t1 = v0, v1` -> `t0 = v0; t1 = v1`, with temporaries when needed.

        Python evaluates every value before assigning: a value that reads a
        name assigned by an earlier target (`a, b = b, a`) is saved first.
        """
        conflicts: list[int] = []
        touched: set[str] = set()
        for index, (target, value) in enumerate(zip(targets, values)):
            reads = {n.id for n in ast.walk(value) if isinstance(n, ast.Name)}
            if reads & touched:
                conflicts.append(index)
            for sub in ast.walk(target):
                root = _root_name(sub)
                if root is not None:
                    touched.add(root)
        if not conflicts:
            return [ast.Assign(targets=[t], value=self.visit(v)) for t, v in zip(targets, values)]
        # Side-effect-free values can be read early in any order: only the
        # conflicting ones get a temporary. Otherwise all of them, in order.
        saved = conflicts if not any(_has_side_effects(v) for v in values) else range(len(values))
        out: list[ast.stmt] = []
        temps: dict[int, str] = {}
        for index in saved:
            root = _root_name(targets[index])
            temps[index] = self._fresh_name(f"new_{root}" if root else "new_value")
            out.append(
                ast.Assign(targets=[ast.Name(id=temps[index], ctx=ast.Store())], value=self.visit(values[index]))
            )
        for index, (target, value) in enumerate(zip(targets, values)):
            if index in temps:
                value = ast.Name(id=temps[index], ctx=ast.Load())
            else:
                value = self.visit(value)
            out.append(ast.Assign(targets=[target], value=value))
        return out

    def _fresh_name(self, base: str) -> str:
        """A name no identifier of the module uses (Blockly ignores case)."""
        used = {n.lower() for n in self._all_names | self._module_names}
        name, suffix = base, 2
        while name.lower() in used:
            name = f"{base}{suffix}"
            suffix += 1
        self._module_names.add(name)
        self._all_names.add(name)
        return name

    @staticmethod
    def _tuple_to_list(node: ast.Tuple) -> ast.List:
        """Same elements as a list literal (visited later with the parent)."""
        return ast.copy_location(ast.List(elts=node.elts, ctx=ast.Load()), node)

    def visit_Global(self, node: ast.Global) -> ast.AST | list[ast.stmt]:
        # The global block holds one name: `global a, b` -> `global a; global b`.
        if len(node.names) > 1:
            return [ast.Global(names=[name]) for name in node.names]
        return node

    def visit_Expr(self, node: ast.Expr) -> ast.AST | None:
        if isinstance(node.value, ast.Call):
            self._statement_calls.add(id(node.value))
        # `Steami.print_info()` stays: the block « afficher l'état de la carte »
        # writes it, and dropping it removed what the program prints (#157).
        # Standalone `buttons.get_presses('A')` used to clear presses has no statement block:
        # bind it to a variable so Blockly emits a clean variables_set + buttonPressCount.
        if (
            isinstance(node.value, ast.Call)
            and isinstance(node.value.func, ast.Attribute)
            and isinstance(node.value.func.value, ast.Name)
            and self._is_steami_var(node.value.func.value.id, self.buttons_vars)
            and node.value.func.attr in ("get_presses", "was_pressed", "was_released", "is_pressed")
        ):
            return ast.Assign(
                targets=[ast.Name(id="_", ctx=ast.Store())],
                value=self.visit(node.value),
            )
        return self.generic_visit(node)

    def visit_Compare(self, node: ast.Compare) -> ast.AST:
        node.comparators = [
            self._tuple_to_list(comp) if isinstance(op, (ast.In, ast.NotIn)) and isinstance(comp, ast.Tuple) else comp
            for op, comp in zip(node.ops, node.comparators)
        ]
        node = self.generic_visit(node)
        assert isinstance(node, ast.Compare)
        # `x is None` -> `x == None`, `x is not None` -> `x != None`
        new_ops = []
        for op, comp in zip(node.ops, node.comparators):
            if isinstance(op, ast.Is) and isinstance(comp, ast.Constant) and comp.value is None:
                new_ops.append(ast.Eq())
            elif (
                isinstance(op, ast.IsNot) and isinstance(comp, ast.Constant) and comp.value is None
            ):
                new_ops.append(ast.NotEq())
            else:
                new_ops.append(op)
        node.ops = new_ops
        return node

    # Blocks have no tuple, but a tuple only becomes a list where both behave
    # the same: iterated (`for`, comprehensions), searched (`in`), passed to
    # SEQUENCE_FUNCS, or a table in sequence_tuple_vars. Elsewhere (`except
    # (A, B)`, `isinstance(x, (int, float))`, `s.startswith(("a", "b"))`, dict
    # keys, `== (0, 0, 0)`...) it stays a tuple, even as an untranslated block.

    def visit_comprehension(self, node: ast.comprehension) -> ast.AST:
        if isinstance(node.iter, ast.Tuple):
            node.iter = self._tuple_to_list(node.iter)
        return self.generic_visit(node)

    def visit_If(self, node: ast.If) -> ast.AST | list[ast.stmt] | None:
        if not self.keep_diagnostics:
            active_steami = self._active_steami_vars(self.steami_vars)
            is_guard, negated = _is_steami_begin_or_avail_test(node.test, active_steami)
            if is_guard:
                ok_branch = node.orelse if negated else node.body
                fail_branch = node.body if negated else node.orelse
                if _is_diagnostic_branch(fail_branch, active_steami):
                    # The guard started the sensor: its begin() stays in its place
                    # while the program reads its status (_drop_guard_begins).
                    test = node.test.operand if negated else node.test
                    kept: list[ast.stmt] = []
                    if test.func.attr == "begin" and not self._is_steami_var(test.func.value.id, self.screen_vars):
                        kept.append(_begin_call(test.func.value.id))
                        self._guard_begins.add(id(kept[0]))
                    elif test.func.attr == "begin" and test.func.value.id not in self._screens_begun:
                        # The screen block writes the begin() right after the screen
                        # (#164): the frame is reserved where the guard reserved it.
                        kept.append(_begin_call(test.func.value.id))
                        self._screens_begun.add(test.func.value.id)
                    for stmt in ok_branch:
                        if _is_diagnostic_print(stmt, active_steami):
                            continue
                        visited = self.visit(stmt)
                        if visited is None:
                            continue
                        if isinstance(visited, list):
                            kept.extend(visited)
                        else:
                            kept.append(visited)
                    return kept if kept else None
        return self.generic_visit(node)

    def visit_AugAssign(self, node: ast.AugAssign) -> ast.AST:
        node = self.generic_visit(node)
        assert isinstance(node, ast.AugAssign)
        # `x += [...]` -> `x.extend([...])` (variables_increment only accepts Number)
        if isinstance(node.op, ast.Add) and isinstance(node.value, ast.List):
            return ast.Expr(
                value=ast.Call(
                    func=ast.Attribute(
                        value=copy.deepcopy(node.target)
                        if not isinstance(node.target, ast.Name)
                        else ast.Name(id=node.target.id, ctx=ast.Load()),
                        attr="extend",
                        ctx=ast.Load(),
                    ),
                    args=[node.value],
                    keywords=[],
                )
            )
        # `arr[i] += delta` -> `arr[i] = arr[i] + delta` when both `arr` and `i`
        # are side-effect-free (list_subscript only supports plain assignment).
        # `int(i)` is the index the list blocks write (steamicc/interfaces#159).
        if (
            isinstance(node.target, ast.Subscript)
            and isinstance(node.target.value, ast.Name)
            and node.target.value.id in self.list_vars
            # only for immutable items: `+=` on a list item extends it in place
            and node.target.value.id in self.scalar_item_lists
            and (
                isinstance(node.target.slice, ast.Name)
                or (isinstance(node.target.slice, ast.Constant) and isinstance(node.target.slice.value, int))
                or (
                    isinstance(node.target.slice, ast.Call)
                    and isinstance(node.target.slice.func, ast.Name)
                    and node.target.slice.func.id == "int"
                    and not self._int_shadowed
                    and len(node.target.slice.args) == 1
                    and not node.target.slice.keywords
                    and isinstance(node.target.slice.args[0], ast.Name)
                )
            )
            and isinstance(node.op, (ast.Add, ast.Sub, ast.Mult, ast.Div))
        ):
            load_target = ast.Subscript(
                value=ast.Name(id=node.target.value.id, ctx=ast.Load()),
                slice=copy.deepcopy(node.target.slice),
                ctx=ast.Load(),
            )
            return ast.Assign(
                targets=[node.target],
                value=ast.BinOp(left=load_target, op=node.op, right=node.value),
            )
        # `s += "abc"` -> `s = str(s) + "abc"` (native text_join_simple)
        if (
            isinstance(node.op, ast.Add)
            and isinstance(node.target, ast.Name)
            and _is_str_expr(node.value)
        ):
            return ast.Assign(
                targets=[ast.Name(id=node.target.id, ctx=ast.Store())],
                value=_flatten_str_concat(
                    ast.BinOp(
                        left=ast.Name(id=node.target.id, ctx=ast.Load()),
                        op=ast.Add(),
                        right=node.value,
                    )
                ),
            )
        # `x += 1` -> `x = x + 1`, as the change and arithmetic blocks write it, only
        # when x always holds a number or a text: `+=` changes a list, a bytearray or a
        # set in place (other names bound to it see the change).
        # A variable of the module counts alone: a parameter or a local variable of
        # the same name in a function is another variable (#164).
        if (
            isinstance(node.target, ast.Name)
            and (
                node.target.id in self.immutable_vars
                or (id(node) in self._global_augs and node.target.id in self.immutable_globals)
            )
            and isinstance(node.op, (ast.Add, ast.Sub, ast.Mult, ast.Div, ast.Mod))
        ):
            return ast.Assign(
                targets=[ast.Name(id=node.target.id, ctx=ast.Store())],
                value=ast.BinOp(left=ast.Name(id=node.target.id, ctx=ast.Load()), op=node.op, right=node.value),
            )
        return node

    def visit_BinOp(self, node: ast.BinOp) -> ast.AST:
        # The tuple operand of `"..." % (a, b)` is turned into a list by the
        # constant-table rewrite below: remember the original shape first.
        percent_tuple = isinstance(node.op, ast.Mod) and isinstance(node.right, ast.Tuple)
        node = self.generic_visit(node)
        assert isinstance(node, ast.BinOp)
        # printf-style `"..." % args` -> concatenation (else code2Blocks emits a
        # math_modulo block with a text operand, which fails Blockly's checks).
        if isinstance(node.op, ast.Mod) and _is_str_const(node.left):
            values = (
                list(node.right.elts)
                if percent_tuple and isinstance(node.right, (ast.Tuple, ast.List))
                else [node.right]
            )
            rewritten = self._rewrite_percent_format(node.left.value, values)
            if rewritten is not None:
                return rewritten
        # String concatenation with a variable (`label + ":"`) -> `str(label) + ":"`
        # so code2Blocks emits text_join_simple instead of math_arithmetic(ADD).
        if isinstance(node.op, ast.Add) and (_is_str_expr(node.left) or _is_str_expr(node.right)):
            return _flatten_str_concat(node)
        # Floor division `a // b` -> `math.floor(a / b)` (native Blockly math_round ROUNDDOWN)
        if isinstance(node.op, ast.FloorDiv):
            self.uses_math = True
            return ast.Call(
                func=ast.Attribute(
                    value=ast.Name(id="math", ctx=ast.Load()), attr="floor", ctx=ast.Load()
                ),
                args=[ast.BinOp(left=node.left, op=ast.Div(), right=node.right)],
                keywords=[],
            )
        # String repetition `"#" * n` or `n * "#"` -> `repeat_text("#", n)`
        if isinstance(node.op, ast.Mult):
            if _is_str_const(node.left):
                self.helpers.add("repeat_text")
                return ast.Call(
                    func=ast.Name(id="repeat_text", ctx=ast.Load()),
                    args=[node.left, node.right],
                    keywords=[],
                )
            if _is_str_const(node.right):
                self.helpers.add("repeat_text")
                return ast.Call(
                    func=ast.Name(id="repeat_text", ctx=ast.Load()),
                    args=[node.right, node.left],
                    keywords=[],
                )
        return node

    def visit_Attribute(self, node: ast.Attribute) -> ast.AST:
        # `Gesture.NONE`, `Gesture.UP`, ... -> string literal `"NONE"`, `"UP"`, ...
        if (
            isinstance(node.value, ast.Name)
            and node.value.id == "Gesture"
            and node.attr in ("NONE", "UP", "DOWN", "LEFT", "RIGHT", "NEAR", "FAR")
        ):
            return ast.Constant(value=node.attr)
        return self.generic_visit(node)

    def visit_For(self, node: ast.For) -> ast.AST | list[ast.stmt] | None:
        # Drop diagnostic `for s in (temperature, humidity, ...): s.begin()` init loops
        if (
            not self.keep_diagnostics
            and isinstance(node.target, ast.Name)
            and isinstance(node.iter, (ast.Tuple, ast.List))
            and node.iter.elts
            and all(isinstance(e, ast.Name) and self._is_steami_var(e.id, self.steami_vars) for e in node.iter.elts)
            and len(node.body) == 1
            and isinstance(node.body[0], ast.Expr)
            and isinstance(node.body[0].value, ast.Call)
            and isinstance(node.body[0].value.func, ast.Attribute)
            and isinstance(node.body[0].value.func.value, ast.Name)
            and node.body[0].value.func.value.id == node.target.id
            and node.body[0].value.func.attr == "begin"
            and not node.orelse
        ):
            return None
        # Unroll small constant tuple-unpacking loops (e.g. `for name, colors in STEPS:`)
        if isinstance(node.iter, ast.Name) and node.iter.id in self.const_sequences:
            seq = self.const_sequences[node.iter.id]
            if isinstance(node.target, ast.Tuple) and all(
                isinstance(t, ast.Name) for t in node.target.elts
            ):
                unrolled = self._try_unroll(node.target.elts, seq, node.body)
                if unrolled is not None:
                    self.consumed_consts.add(node.iter.id)
                    return unrolled

        # Unroll small inline constant tuple loops (e.g. `for c in (Led.RED, Led.GREEN):`)
        if (
            isinstance(node.target, ast.Name)
            and isinstance(node.iter, (ast.Tuple, ast.List))
            and len(node.iter.elts) <= 8
            and all(_is_const_expr(e) for e in node.iter.elts)
            and any(
                isinstance(e, ast.Attribute) and isinstance(e.value, ast.Name) and e.value.id == "Led"
                for e in node.iter.elts
            )
        ):
            unrolled = self._try_unroll([node.target], list(node.iter.elts), node.body)
            if unrolled is not None:
                return unrolled

        # Rewrite `for idx, item in enumerate(seq):` -> `for idx in range(len(seq)): item = seq[idx]`
        if (
            isinstance(node.target, ast.Tuple)
            and len(node.target.elts) == 2
            and all(isinstance(t, ast.Name) for t in node.target.elts)
            and isinstance(node.iter, ast.Call)
            and isinstance(node.iter.func, ast.Name)
            and node.iter.func.id == "enumerate"
            and len(node.iter.args) == 1
            and not node.iter.keywords
        ):
            idx_tgt, item_tgt = node.target.elts
            assert isinstance(idx_tgt, ast.Name) and isinstance(item_tgt, ast.Name)
            seq_arg = node.iter.args[0]
            seq_expr = self.visit(self._tuple_to_list(seq_arg) if isinstance(seq_arg, ast.Tuple) else seq_arg)
            assign_item = ast.Assign(
                targets=[ast.Name(id=item_tgt.id, ctx=ast.Store())],
                value=ast.Subscript(
                    value=copy.deepcopy(seq_expr),
                    slice=ast.Name(id=idx_tgt.id, ctx=ast.Load()),
                    ctx=ast.Load(),
                ),
            )
            new_body: list[ast.stmt] = [assign_item]
            for s in node.body:
                v = self.visit(s)
                if v is None:
                    continue
                if isinstance(v, list):
                    new_body.extend(v)
                else:
                    new_body.append(v)
            # visit() may delete (None) or expand (list) statements: filter and
            # flatten orelse exactly like body, else ast.unparse crashes.
            new_orelse: list[ast.stmt] = []
            for s in node.orelse:
                v = self.visit(s)
                if v is None:
                    continue
                if isinstance(v, list):
                    new_orelse.extend(v)
                else:
                    new_orelse.append(v)
            return ast.For(
                target=ast.Name(id=idx_tgt.id, ctx=ast.Store()),
                iter=ast.Call(
                    func=ast.Name(id="range", ctx=ast.Load()),
                    args=[
                        ast.Call(
                            func=ast.Name(id="len", ctx=ast.Load()),
                            args=[seq_expr],
                            keywords=[],
                        )
                    ],
                    keywords=[],
                ),
                body=new_body,
                orelse=new_orelse,
            )

        # Rewrite `for a, b in zip(seq1, seq2):` over known indexable sequences
        # -> `for i in range(min([len(seq1), len(seq2)])): a = seq1[i]; b = seq2[i]; ...`
        if (
            not self._zip_shadowed
            and isinstance(node.target, (ast.Tuple, ast.List))
            and len(node.target.elts) >= 2
            and all(isinstance(t, ast.Name) for t in node.target.elts)
            and isinstance(node.iter, ast.Call)
            and isinstance(node.iter.func, ast.Name)
            and node.iter.func.id == "zip"
            and not node.iter.keywords
            and len(node.iter.args) == len(node.target.elts)
            and all(
                isinstance(arg, ast.Name) and arg.id in self.indexable_vars
                for arg in node.iter.args
            )
        ):
            target_names = [t.id for t in node.target.elts if isinstance(t, ast.Name)]
            seq_names = [a.id for a in node.iter.args if isinstance(a, ast.Name)]
            if set(target_names).isdisjoint(seq_names):
                used_lower = {n.lower() for n in self._module_names}
                candidates = ["i", "j", "k", "index"] + [
                    f"{v}{n}" for n in range(2, 100) for v in ("i", "j", "k")
                ]
                fresh = next(c for c in candidates if c.lower() not in used_lower)
                self._module_names.add(fresh)
                assigns: list[ast.stmt] = [
                    ast.Assign(
                        targets=[ast.Name(id=tgt, ctx=ast.Store())],
                        value=ast.Subscript(
                            value=ast.Name(id=seq, ctx=ast.Load()),
                            slice=ast.Name(id=fresh, ctx=ast.Load()),
                            ctx=ast.Load(),
                        ),
                    )
                    for tgt, seq in zip(target_names, seq_names)
                ]
                new_body: list[ast.stmt] = list(assigns)
                for s in node.body:
                    v = self.visit(s)
                    if v is None:
                        continue
                    if isinstance(v, list):
                        new_body.extend(v)
                    else:
                        new_body.append(v)
                new_orelse: list[ast.stmt] = []
                for s in node.orelse:
                    v = self.visit(s)
                    if v is None:
                        continue
                    if isinstance(v, list):
                        new_orelse.extend(v)
                    else:
                        new_orelse.append(v)
                len_calls = [
                    ast.Call(
                        func=ast.Name(id="len", ctx=ast.Load()),
                        args=[ast.Name(id=seq, ctx=ast.Load())],
                        keywords=[],
                    )
                    for seq in seq_names
                ]
                return ast.For(
                    target=ast.Name(id=fresh, ctx=ast.Store()),
                    iter=ast.Call(
                        func=ast.Name(id="range", ctx=ast.Load()),
                        args=[
                            ast.Call(
                                func=ast.Name(id="min", ctx=ast.Load()),
                                args=[ast.List(elts=len_calls, ctx=ast.Load())],
                                keywords=[],
                            )
                        ],
                        keywords=[],
                    ),
                    body=new_body,
                    orelse=new_orelse,
                )

        # Replace throwaway `_` target in `for _ in range(N):` with a valid
        # Blockly variable that collides with no name used in the module.
        if isinstance(node.target, ast.Name) and node.target.id == "_":
            candidates = ["i", "j", "k", "index"] + [
                f"{v}{n}" for n in range(2, 100) for v in ("i", "j", "k")
            ]
            fresh = next(c for c in candidates if c not in self._module_names)
            self._module_names.add(fresh)
            node.target = ast.Name(id=fresh, ctx=ast.Store())

        if isinstance(node.iter, ast.Tuple):
            node.iter = self._tuple_to_list(node.iter)
        return self.generic_visit(node)

    def _try_unroll(
        self,
        targets: list[ast.expr],
        elements: list[ast.AST],
        body: list[ast.stmt],
    ) -> list[ast.stmt] | None:
        result: list[ast.stmt] = []
        for elem in elements:
            mapping: dict[str, ast.AST] = {}
            if len(targets) == 1:
                assert isinstance(targets[0], ast.Name)
                mapping[targets[0].id] = elem
            else:
                if not isinstance(elem, (ast.Tuple, ast.List)) or len(elem.elts) != len(targets):
                    return None
                for t, val in zip(targets, elem.elts):
                    assert isinstance(t, ast.Name)
                    mapping[t.id] = val
            sub = _SubstituteNames(mapping)
            for stmt in body:
                cloned = sub.visit(copy.deepcopy(stmt))
                visited = self.visit(cloned)
                if visited is None:
                    continue
                if isinstance(visited, list):
                    result.extend(visited)
                else:
                    result.append(visited)
        return result

    def visit_UnaryOp(self, node: ast.UnaryOp) -> ast.AST:
        # `not math.isnan(x)` -> `x == x`
        if isinstance(node.op, ast.Not) and self._is_math_isnan(node.operand):
            assert isinstance(node.operand, ast.Call)
            arg = self.visit(node.operand.args[0])
            return ast.Compare(left=arg, ops=[ast.Eq()], comparators=[copy.deepcopy(arg)])
        return self.generic_visit(node)

    def _is_math_isnan(self, node: ast.AST) -> bool:
        return (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and node.func.value.id == "math"
            and node.func.attr == "isnan"
            and len(node.args) == 1
        )

    def visit_JoinedStr(self, node: ast.JoinedStr) -> ast.AST:
        specs: list[str | None] = []
        for val in node.values:
            if not isinstance(val, ast.FormattedValue):
                continue
            spec: str | None = ""
            if val.format_spec is not None:
                # A spec with a nested `{...}` field is not a constant.
                pieces = val.format_spec.values if isinstance(val.format_spec, ast.JoinedStr) else []
                spec = "".join(v.value for v in pieces if _is_str_const(v))
                if any(not _is_str_const(v) for v in pieces):
                    spec = None
            # `!s` is str(); `!r` / `!a` add quotes that str() would not.
            if val.conversion not in (-1, ord("s")) or spec is None or _parse_format_spec(spec) is None:
                spec = None
            specs.append(spec)
        if any(spec is None for spec in specs):
            # Keep the f-string: only its embedded expressions are normalized.
            for val in node.values:
                if isinstance(val, ast.FormattedValue):
                    val.value = self.visit(val.value)
            return node
        parts: list[ast.AST] = []
        formatted = iter(specs)
        for val in node.values:
            if isinstance(val, ast.Constant):
                parts.append(ast.Constant(value=str(val.value)))
            elif isinstance(val, ast.FormattedValue):
                part = _format_expr(self.visit(val.value), next(formatted) or "", self.helpers)
                assert part is not None
                parts.append(part)
        return _concat_parts(parts)

    @staticmethod
    def _calibration_like_block(node: ast.Call) -> None:
        """`calibrate(seconds, save=<bool>)` in place of the forms of the same call
        that the calibration result block reads (a save given as a constant)."""
        if any(isinstance(a, ast.Starred) for a in node.args) or any(k.arg is None for k in node.keywords):
            return
        keywords = {k.arg: k.value for k in node.keywords}
        if len(node.args) > 2 or set(keywords) - {"seconds", "save"} or len(keywords) != len(node.keywords):
            return
        if (node.args and "seconds" in keywords) or (len(node.args) == 2 and "save" in keywords):
            return
        seconds = node.args[0] if node.args else keywords.get("seconds", ast.Constant(value=12))
        save = node.args[1] if len(node.args) == 2 else keywords.get("save", ast.Constant(value=False))
        if not (isinstance(save, ast.Constant) and type(save.value) is bool):
            return
        node.args = [seconds]
        node.keywords = [ast.keyword(arg="save", value=save)]

    def visit_Call(self, node: ast.Call) -> ast.AST:
        # `items.count(v)` on a known list -> `count_in_list(items, v)`: code2Blocks
        # maps every `.count()` to text_count (count in a text), which fails on lists.
        if (
            isinstance(node.func, ast.Attribute)
            and node.func.attr == "count"
            and isinstance(node.func.value, ast.Name)
            and node.func.value.id in self.list_vars
            and len(node.args) == 1
            and not node.keywords
        ):
            self.helpers.add("count_in_list")
            return ast.Call(
                func=ast.Name(id="count_in_list", ctx=ast.Load()),
                args=[ast.Name(id=node.func.value.id, ctx=ast.Load()), self.visit(node.args[0])],
                keywords=[],
            )
        # `mic.frequency(min_db=x)`, `mic.is_loud(threshold_db=x)`: the blocks write the
        # threshold by position, the first parameter of both methods (#157).
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and self._is_steami_var(node.func.value.id, self.microphone_vars)
            and not node.args
            and len(node.keywords) == 1
            and (node.func.attr, node.keywords[0].arg) in MICROPHONE_THRESHOLD_KEYWORDS
        ):
            node.args, node.keywords = [node.keywords[0].value], []
        # Radio: the arguments as the Bluetooth blocks write them.
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and self._is_steami_var(node.func.value.id, self.radio_vars)
        ):
            _radio_canonical_args(node)
        # `buttons.wait_for_press(timeout_ms=x)`: the block writes the timeout by
        # position (#164).
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and self._is_steami_var(node.func.value.id, self.buttons_vars)
            and node.func.attr == "wait_for_press"
            and not node.args
            and len(node.keywords) == 1
            and node.keywords[0].arg == "timeout_ms"
        ):
            node.args, node.keywords = [node.keywords[0].value], []
        # The result of `compass.calibrate(...)`: the block « étalonner ... et vérifier
        # le résultat » writes the duration and save=, whose defaults are 12 and False
        # (#164). A calibration statement is another block, which writes them as given.
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and self._is_steami_var(node.func.value.id, self.calibration_vars)
            and node.func.attr == "calibrate"
            and id(node) not in self._statement_calls
        ):
            self._calibration_like_block(node)
        # Preserve tuple literals inside `screen.text(..., at=(x, y))` and `screen.clear((r, g, b))`
        # before generic_visit converts other tuples to lists, and drop color kwargs on Screen blocks.
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and self._is_steami_var(node.func.value.id, self.screen_vars)
        ):
            method = node.func.attr
            # `screen.u(expr)` is kept: the shape blocks write it around their
            # coordinates, and a coordinate without it is a real pixel.
            if method in SCREEN_DRAW_METHODS:
                new_kw = []
                for kw in node.keywords:
                    if kw.arg == "color" and method not in SCREEN_COLOUR_METHODS:
                        # No block of this method writes a colour: the drawing would
                        # be white without a word. Reported as an untranslated part.
                        self.dropped.append(
                            f"dropped_argument: color={ast.unparse(kw.value)} of {node.func.value.id}.{method}() has no block"
                        )
                        continue
                    if method == "text" and kw.arg == "at" and isinstance(kw.value, ast.Tuple):
                        kw.value = ast.Tuple(
                            elts=[self.visit(e) for e in kw.value.elts], ctx=ast.Load()
                        )
                        new_kw.append(kw)
                    else:
                        kw.value = self.visit(kw.value)
                        new_kw.append(kw)
                new_args = []
                for idx, a in enumerate(node.args):
                    if method == "text" and idx == 1 and isinstance(a, ast.Tuple):
                        new_args.append(
                            ast.Tuple(elts=[self.visit(e) for e in a.elts], ctx=ast.Load())
                        )
                    else:
                        new_args.append(self.visit(a))
                node.args = new_args
                node.keywords = new_kw
                return _screen_call_like_blocks(node)
            if method == "clear" and len(node.args) == 1 and isinstance(node.args[0], ast.Tuple):
                node.args[0] = ast.Tuple(
                    elts=[self.visit(e) for e in node.args[0].elts], ctx=ast.Load()
                )
                return node

        # Keep `min(max(val, lo), hi)` intact so code2Blocks maps it to native
        # `math_constrain`. Leave `max(lo, min(hi, val))` as written: the two
        # forms differ when `val` is NaN or when `lo > hi` (steamicc/interfaces#162).
        if isinstance(node.func, ast.Name) and not node.keywords and len(node.args) == 2:
            if (
                node.func.id == "min"
                and isinstance(node.args[0], ast.Call)
                and isinstance(node.args[0].func, ast.Name)
                and node.args[0].func.id == "max"
                and len(node.args[0].args) == 2
                and not node.args[0].keywords
            ):
                inner_a = self.visit(node.args[0].args[0])
                inner_b = self.visit(node.args[0].args[1])
                outer_hi = self.visit(node.args[1])
                return ast.Call(
                    func=ast.Name(id="min", ctx=ast.Load()),
                    args=[
                        ast.Call(
                            func=ast.Name(id="max", ctx=ast.Load()),
                            args=[inner_a, inner_b],
                            keywords=[],
                        ),
                        outer_hi,
                    ],
                    keywords=[],
                )

        if isinstance(node.func, ast.Name) and node.func.id in SEQUENCE_FUNCS:
            node.args = [self._tuple_to_list(a) if isinstance(a, ast.Tuple) else a for a in node.args]
        node = self.generic_visit(node)
        assert isinstance(node, ast.Call)

        # Multi-argument `max(a, b, ...)` / `min(a, b, ...)` -> `max([a, b, ...])` / `min([a, b, ...])`
        # so code2Blocks `math_on_list` receives a valid Array input instead of crashing on reload.
        if (
            isinstance(node.func, ast.Name)
            and node.func.id in ("max", "min")
            and len(node.args) >= 2
            and not node.keywords
            and not any(isinstance(a, ast.Starred) for a in node.args)
        ):
            node.args = [ast.List(elts=node.args, ctx=ast.Load())]
            return node

        # `Gesture.name(direction)` -> `direction` (already a gesture name string)
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and node.func.value.id == "Gesture"
            and node.func.attr == "name"
            and len(node.args) == 1
        ):
            return node.args[0]

        # `math.isnan(x)` -> `x != x`
        if self._is_math_isnan(node):
            arg = node.args[0]
            return ast.Compare(left=arg, ops=[ast.NotEq()], comparators=[copy.deepcopy(arg)])

        # `sleep(x)` / `time.sleep(x)` -> `utime.sleep(x)` (same for sleep_ms, sleep_us)
        if isinstance(node.func, ast.Name) and node.func.id in ("sleep", "sleep_ms", "sleep_us"):
            self.uses_utime = True
            node.func = ast.Attribute(
                value=ast.Name(id="utime", ctx=ast.Load()), attr=node.func.id, ctx=ast.Load()
            )
            return node
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and node.func.value.id == "time"
            and node.func.attr in ("sleep", "sleep_ms", "sleep_us")
        ):
            self.uses_utime = True
            node.func.value = ast.Name(id="utime", ctx=ast.Load())
            return node
        # `time.ticks_ms()` -> `utime.ticks_ms()`, as the timing blocks write it.
        if (
            isinstance(node.func, ast.Attribute)
            and isinstance(node.func.value, ast.Name)
            and node.func.value.id == "time"
            and node.func.attr in ("ticks_ms", "ticks_us", "ticks_diff", "ticks_add")
        ):
            self.uses_utime = True
            node.func.value = ast.Name(id="utime", ctx=ast.Load())
            return self.generic_visit(node)

        # `"...".format(...)` -> concatenation + round()
        if (
            isinstance(node.func, ast.Attribute)
            and node.func.attr == "format"
            and _is_str_const(node.func.value)
            and not node.keywords
        ):
            rewritten = self._rewrite_str_format(node.func.value.value, node.args)
            if rewritten is not None:
                return rewritten

        # `print(a if c else b)`: the print block writes str() around a value that
        # is not a text block, as print() itself does.
        if (
            isinstance(node.func, ast.Name)
            and node.func.id == "print"
            and len(node.args) == 1
            and not node.keywords
            and isinstance(node.args[0], ast.IfExp)
        ):
            node.args = [_call("str", node.args[0])]
            return node
        # Multi-argument `print(a, b, c)` -> `print(str(a) + " " + str(b) + " " + str(c))`
        if (
            isinstance(node.func, ast.Name)
            and node.func.id == "print"
            and len(node.args) > 1
            and not node.keywords
        ):
            parts: list[ast.AST] = []
            for idx, arg in enumerate(node.args):
                if idx > 0:
                    parts.append(ast.Constant(value=" "))
                if _is_str_const(arg):
                    parts.append(arg)
                else:
                    parts.append(
                        ast.Call(func=ast.Name(id="str", ctx=ast.Load()), args=[arg], keywords=[])
                    )
            node.args = [_concat_parts(parts)]
            return node

        return node

    def _rewrite_str_format(self, template: str, args: list[ast.expr]) -> ast.AST | None:
        """`"{} {:.1f}".format(a, b)` -> concatenation, or None to keep the call.

        string.Formatter parses like str.format (`{{` / `}}` are literal
        braces). Named or indexed fields (`{x}`, `{0[1]}`), `!r`, nested
        specs and specs blocks cannot express keep the original call.
        """
        if any(isinstance(a, ast.Starred) for a in args):
            return None
        try:
            fields = list(string.Formatter().parse(template))
        except ValueError:
            return None
        parts: list[ast.AST] = []
        helpers: set[str] = set()
        used: list[int] = []
        auto_index = 0
        for literal, field, spec, conversion in fields:
            if literal:
                parts.append(ast.Constant(value=literal))
            if field is None:
                continue
            if conversion not in (None, "s") or "{" in (spec or ""):
                return None
            if field == "":
                idx = auto_index
                auto_index += 1
            elif field.isdigit():
                idx = int(field)
            else:
                return None
            if idx >= len(args):
                return None
            part = _format_expr(copy.deepcopy(args[idx]) if idx in used else args[idx], spec or "", helpers)
            if part is None:
                return None
            used.append(idx)
            parts.append(part)
        # Mixing `{}` and `{0}` is an error in Python; a value used twice
        # would also run its calls twice once concatenated.
        if auto_index and len(used) != auto_index:
            return None
        if any(used.count(i) > 1 and _has_side_effects(args[i]) for i in set(used)):
            return None
        self.helpers |= helpers
        return _concat_parts(parts)

    def _rewrite_percent_format(self, template: str, args: list[ast.expr]) -> ast.AST | None:
        """`"a %s b %d" % (x, y)` -> `'a ' + str(x) + ' b ' + str(int(y))`.

        Returns None (leave the expression unchanged) for unsupported
        placeholders or when the number of values does not match.
        """
        parts: list[ast.AST] = []
        literal = ""
        pos = 0
        used = 0
        while pos < len(template):
            char = template[pos]
            if char != "%":
                literal += char
                pos += 1
                continue
            if template.startswith("%%", pos):
                literal += "%"
                pos += 2
                continue
            match = PERCENT_PLACEHOLDER_RE.match(template, pos + 1)
            if match is None or used >= len(args):
                return None
            if literal:
                parts.append(ast.Constant(value=literal))
                literal = ""
            arg = args[used]
            used += 1
            if match.group(3) in ("d", "i"):
                parts.append(
                    ast.Call(
                        func=ast.Name(id="str", ctx=ast.Load()),
                        args=[ast.Call(func=ast.Name(id="int", ctx=ast.Load()), args=[arg], keywords=[])],
                        keywords=[],
                    )
                )
            else:
                spec = f".{match.group(1)}f" if match.group(2) == "f" else ""
                part = _format_expr(arg, spec, self.helpers)
                assert part is not None  # both specs are always supported
                parts.append(part)
            pos = match.end()
        if used != len(args):
            return None
        if literal:
            parts.append(ast.Constant(value=literal))
        return _concat_parts(parts)


def find_chrome() -> str:
    env_bin = os.environ.get("CHROME_BIN")
    if env_bin and Path(env_bin).is_file():
        return env_bin
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        found = shutil.which(name)
        if found:
            return found
    home = Path.home()
    patterns = [
        str(home / ".cache/ms-playwright/chromium-*/chrome-linux*/chrome"),
        str(home / ".cache/puppeteer/chrome/*/chrome-linux*/chrome"),
    ]
    for pattern in patterns:
        matches = sorted(glob.glob(pattern), reverse=True)
        for m in matches:
            if Path(m).is_file():
                return m
    raise RuntimeError(
        "No Chrome/Chromium binary found. Install chromium/google-chrome or set CHROME_BIN."
    )


def find_free_ports(count: int) -> list[int]:
    """Distinct free local ports: all the sockets stay bound until every port is picked."""
    with contextlib.ExitStack() as stack:
        sockets = [stack.enter_context(socket.socket(socket.AF_INET, socket.SOCK_STREAM)) for _ in range(count)]
        for s in sockets:
            s.bind(("127.0.0.1", 0))
        return [s.getsockname()[1] for s in sockets]


_BLOCK_TAG_RE = re.compile(r"<(?:block|shadow)\b[^>]*>")
_FIELD_TAG_RE = re.compile(r"<(?:field|arg)\b[^>]*>")
_VARIABLE_RE = re.compile(r'(<variable\b[^>]*?\bid=")([^"]*)("[^>]*>)([^<]*)(</variable>)')
_ID_ATTR_RE = re.compile(r'\s+id="[^"]*"')


_IMPORT_LINE_RE = re.compile(r"(import\s+.+|from\s+\S+\s+import\s+.+)")


def code_equal(normalized: str, regenerated: str) -> bool:
    """True when both programs are identical once trailing spaces and blank
    lines are ignored. The leading run of top-level import lines (up to the
    first other line) is compared as a multiset, so its order does not count.
    Nothing else is normalized: indentation, quotes and spelling of the code
    all count."""

    def split(code: str) -> tuple[list[str], list[str]]:
        lines = [line.rstrip() for line in code.split("\n") if line.strip()]
        n = 0
        while n < len(lines) and _IMPORT_LINE_RE.fullmatch(lines[n]):
            n += 1
        return sorted(lines[:n]), lines[n:]

    return split(normalized) == split(regenerated)


def stable_xml(xml: str) -> str:
    """Blockly XML without what changes from one run to the next.

    Block ids are random, so they are dropped. Variable ids are random too but
    fields refer to them, so they become ids derived from the variable name
    (the XML still reloads). The first top block is moved to (20, 20)."""
    var_ids: dict[str, str] = {}

    def variable(m: re.Match) -> str:
        name = m.group(4)
        stable = "var_" + re.sub(r"\W", lambda c: f"_{ord(c.group()):x}_", name)
        var_ids[m.group(2)] = stable
        return f"{m.group(1)}{stable}{m.group(3)}{name}{m.group(5)}"

    xml = _VARIABLE_RE.sub(variable, xml)

    param_ids: dict[str, str] = {}

    def field(m: re.Match) -> str:
        tag = m.group(0)
        arg = re.match(r'<arg\b[^>]*?\bname="([^"]*)"', tag)

        def ref(a: re.Match) -> str:
            known = var_ids.get(a.group(2))
            if known is None and arg and a.group(1) == "varid":
                # A procedure parameter whose variable is not declared above.
                known = "var_" + re.sub(r"\W", lambda c: f"_{ord(c.group()):x}_", arg.group(1))
            return a.group(1) + '="' + (known or a.group(2)) + '"'

        tag = re.sub(r'\b(id|varid)="([^"]*)"', ref, tag)
        if arg:
            # paramId is random and names the <field> that carries the
            # parameter's label in the procedure definition.
            def param(a: re.Match) -> str:
                param_ids[a.group(1)] = "param_" + arg.group(1)
                return f'paramId="{param_ids[a.group(1)]}"'

            tag = re.sub(r'paramId="([^"]*)"', param, tag)
        elif tag.startswith("<field"):
            tag = re.sub(r'(<field\b[^>]*?\bname=")([^"]*)(")', lambda a: a.group(1) + param_ids.get(a.group(2), a.group(2)) + a.group(3), tag, count=1)
        return tag

    xml = _FIELD_TAG_RE.sub(field, xml)
    xml = _BLOCK_TAG_RE.sub(lambda m: _ID_ATTR_RE.sub("", m.group(0)), xml)

    first = _BLOCK_TAG_RE.search(xml)
    if first:
        tag = re.sub(r'\b([xy])="[^"]*"', r'\1="20"', first.group(0))
        xml = xml[: first.start()] + tag + xml[first.end() :]
    return xml


NODE_CDP_RUNNER = r'''
import {readFile, writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';

const jobs = JSON.parse(await readFile(process.argv[2], 'utf8'));
const pageUrl = new URL(process.env.STEAMI_URL);
const devtoolsUrl = new URL(process.env.CHROME_DEVTOOLS_URL);
pageUrl.searchParams.set('mode', 'mixed');
pageUrl.searchParams.delete('simu');

async function until(desc, pred, timeout = 25000) {
  const end = Date.now() + timeout;
  do {
    try {
      const val = await pred();
      if (val) return val;
    } catch {}
    await delay(120);
  } while (Date.now() < end);
  throw new Error(desc + ' timed out');
}

await until('Chrome DevTools ready', async () => {
  const r = await fetch(new URL('/json/version', devtoolsUrl), {signal: AbortSignal.timeout(1000)});
  return r.ok;
});

const tabUrl = new URL('/json/new', devtoolsUrl);
tabUrl.search = 'about:blank';
const tab = await (await fetch(tabUrl, {method: 'PUT', signal: AbortSignal.timeout(5000)})).json();
const socket = new WebSocket(tab.webSocketDebuggerUrl);
const pending = new Map();
let nextId = 0;
socket.addEventListener('message', ev => {
  const msg = JSON.parse(ev.data);
  pending.get(msg.id)?.(msg);
});
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('WebSocket timeout')), 5000);
  socket.addEventListener('open', () => {clearTimeout(t); resolve();}, {once: true});
  socket.addEventListener('error', () => {clearTimeout(t); reject(new Error('WebSocket error'));}, {once: true});
});

function req(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => {pending.delete(id); reject(new Error(method + ' timeout'));}, 25000);
    pending.set(id, msg => {
      clearTimeout(t);
      pending.delete(id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    });
    socket.send(JSON.stringify({id, method, params}));
  });
}

async function evalJs(expression) {
  const res = await req('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description ?? res.exceptionDetails.text);
  }
  return res.result.value;
}

try {
  await req('Page.enable');
  await req('Page.navigate', {url: pageUrl.toString()});
  await until('Vittascience STeaMi ready', () => evalJs(`
    Boolean(window.Blockly && Blockly.getMainWorkspace && Blockly.getMainWorkspace() && window.Python2Blocks && typeof CodeManager !== 'undefined')
  `));
  await evalJs('window.Python2Blocks.initParser()');

  // Two phases, because the project header must carry the stable XML, which
  // Python builds (see stable_xml): "convert" turns code into blocks, "verify"
  // reloads the finished project file the way Vittascience opens it.
  const phase = process.argv[3];
  const results = [];
  for (const job of jobs) {
   // One failing job must not abort the batch (results are printed at the end).
   try {
    if (phase === 'verify') {
      // Verify round-trip reload via Vittascience's own project header parser!
      results.push(await evalJs(`(() => {
        const content = ${JSON.stringify(job.projectFile)};
        const headerRegExp = /"{3}([\\s\\S]*?)"{3}/;
        const header = content.match(headerRegExp)[1].trim();
        const blocksMatch = header.match(/Blocks:\\s*([\\s\\S]*?<\\/xml>)/);
        const xml = blocksMatch ? blocksMatch[1].trim() : '';
        const codeText = content.replace(headerRegExp, '').trim() + '\\n';
        const ws = Blockly.getMainWorkspace();
        ws.clear();
        try {
          CodeManager.getSharedInstance()._xmlToWorkspace(xml);
          const codeBlock = Blockly.Python.workspaceToCode(ws);
          // Line-based comparison: whitespace inside string literals matters (a
          // fully whitespace-insensitive check hid indentation leaking into a
          // triple-quoted subtitle). Trailing spaces and blank lines are ignored.
          const norm = (s) => s.split('\\n').map((l) => l.replace(/\\s+$/, '')).filter((l) => l !== '').join('\\n');
          const normA = norm(codeBlock);
          const normB = norm(codeText);
          const synced = normA === normB;
          let diffHint = null;
          if (!synced) {
            let i = 0;
            while (i < normA.length && i < normB.length && normA[i] === normB[i]) i++;
            diffHint = 'at ' + i + ': reload=' + JSON.stringify(normA.slice(Math.max(0, i - 20), i + 40)) +
              ' vs saved=' + JSON.stringify(normB.slice(Math.max(0, i - 20), i + 40));
          }
          return {
            parsedXml: Boolean(xml),
            reloadedBlocks: ws.getAllBlocks(false).length,
            synced,
            diffHint,
          };
        } catch (e) {
          return { parsedXml: Boolean(xml), reloadedBlocks: 0, synced: false, error: String(e) };
        }
      })()`));
      continue;
    }
    const conv = await evalJs(`(() => {
      const p2b = window.Python2Blocks;
      const ws = Blockly.getMainWorkspace();
      const cm = CodeManager.getSharedInstance();
      ws.clear();
      p2b.storedDisabledBlocks = [];
      p2b.code = ${JSON.stringify(job.normalizedCode)};
      const injectErrors = [];
      const origErr = console.error;
      console.error = (...args) => {
        injectErrors.push(args.map(a => (a && a.stack) ? a.stack : String(a)).join(' '));
        origErr.apply(console, args);
      };
      try {
        p2b.injectBlocks();
      } finally {
        console.error = origErr;
      }
      // Lay out top-level blocks into clean non-overlapping columns using real bounding boxes.
      const topBlocks = ws.getTopBlocks(true);
      if (topBlocks.length > 1) {
        const primary = [];
        const secondary = [];
        for (const b of topBlocks) {
          if (b.type === 'on_start' || b.type === 'forever') {
            primary.push(b);
          } else {
            secondary.push(b);
          }
        }
        // The start block, then the forever blocks in source order (#146). code2blocks
        // creates the forever blocks in source order, and ws.getTopBlocks(false) keeps the
        // creation order. ws.getTopBlocks(true) sorts by position: organizePrototypeBlocks
        // only moves the first forever block, so the others would come before it.
        const created = ws.getTopBlocks(false);
        const rank = (b) => (b.type === 'on_start' ? -1 : created.indexOf(b));
        primary.sort((a, b) => rank(a) - rank(b));
        let yLeft = 20;
        let maxLeftWidth = 0;
        for (const b of primary) {
          b.render?.();
          const rect = b.getBoundingRectangle();
          const width = rect ? (rect.right - rect.left) : b.getHeightWidth().width;
          const height = rect ? (rect.bottom - rect.top) : b.getHeightWidth().height;
          const pos = b.getRelativeToSurfaceXY();
          b.moveBy(20 - pos.x, yLeft - pos.y);
          maxLeftWidth = Math.max(maxLeftWidth, width);
          yLeft += Math.ceil(height) + 60;
        }
        const xRight = primary.length ? Math.round(20 + maxLeftWidth + 80) : 20;
        let yRight = 20;
        for (const b of secondary) {
          b.render?.();
          const rect = b.getBoundingRectangle();
          const height = rect ? (rect.bottom - rect.top) : b.getHeightWidth().height;
          const pos = b.getRelativeToSurfaceXY();
          b.moveBy(xRight - pos.x, yRight - pos.y);
          yRight += Math.ceil(height) + 60;
        }
        // The code is generated in the order of ws.getTopBlocks(true): by y + x * sin(3°)
        // of each block's bounding box. The forever blocks go down until they come after
        // the last function, so the order is always: start block, functions, forever
        // blocks, the order py2vitta's normalizer gives the objects (#145).
        const scan = Math.sin(3 * Math.PI / 180);
        const key = (b) => {
          const rect = b.getBoundingRectangle();
          return rect.top + scan * rect.left;
        };
        const forevers = primary.filter((b) => b.type === 'forever');
        if (forevers.length && secondary.length) {
          const last = Math.max(...secondary.map(key));
          if (key(forevers[0]) <= last) {
            const shift = Math.ceil(last - key(forevers[0])) + 20;
            for (const b of forevers) b.moveBy(0, shift);
          }
        }
      }
      const allBlocks = ws.getAllBlocks(false);
      const generic = allBlocks
        .filter(b => /^(call_expression|untranslatable_)/.test(b.type))
        .map(b => b.type + ': ' + (b.getFieldValue('NAME') || b.getFieldValue('CODE') || ''));
      const xml = cm._workspaceToXml();
      let regenCode = '';
      let regenError = injectErrors.length && allBlocks.length === 0 ? injectErrors.join(' | ') : null;
      try {
        // Reload from serialized XML so generated code matches the exact order Vittascience produces on open.
        ws.clear();
        cm._xmlToWorkspace(xml);
        regenCode = Blockly.Python.workspaceToCode(ws);
      } catch (e) {
        regenError = String(e);
        regenCode = ${JSON.stringify(job.normalizedCode)};
      }
      return {
        blockCount: allBlocks.length,
        generic,
        xml,
        regenCode,
        regenError,
      };
    })()`);

    results.push(conv);
   } catch (e) {
    const message = String(e && e.message || e);
    results.push(phase === 'verify'
      ? {parsedXml: false, reloadedBlocks: 0, synced: false, error: message}
      : {error: 'conversion failed: ' + message});
   }
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  socket.close();
  await fetch(new URL('/json/close/' + tab.id, devtoolsUrl), {signal: AbortSignal.timeout(5000)}).catch(() => {});
}
'''


def run_runner_phase(command: list[str], env: dict, phase: str, attempts: int = 2) -> list[dict]:
    """The results of one phase of the Node runner.

    The runner records the failure of a job in its result and goes on: it only
    exits with an error when it could not start (Chrome DevTools or the editor page
    not ready in time, a lost tab), before any result. Such a failure is transient
    (the same batch passes on a new run), so the phase is run once more. Its error
    output is written to stderr either way.
    """
    for attempt in range(1, attempts + 1):
        proc = subprocess.run(command, env=env, capture_output=True, text=True, check=False)
        if proc.returncode == 0:
            return json.loads(proc.stdout)
        sys.stderr.write(proc.stderr)
        if attempt < attempts:
            sys.stderr.write(f"\npy2vitta: {phase} phase failed (exit {proc.returncode}), running it once more\n")
    raise RuntimeError(f"Conversion failed (exit {proc.returncode})")


def _project_file(job: dict, xml: str, regen_code: str) -> str:
    """Vittascience project file: docstring header with the blocks, then the code."""
    return "\n".join(
        [
            '"""',
            "Interface: steami",
            f"Nom du projet: {job['name']}",
            f"Description: {job['description']}",
            f"Toolbox: {job['toolbox']}",
            f"Mode: {job['mode']}",
            "",
            f"Blocks: {xml}",
            "",
            "Projet généré par Vittascience.",
            "Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau",
            "sur l'interface http://vittascience.com/steami",
            "",
            '"""',
            "",
            regen_code.rstrip(),
            "",
        ]
    )


def convert_files(
    inputs: list[Path],
    *,
    output: Path | None,
    out_dir: Path | None,
    interfaces_dir: Path,
    name_override: str | None,
    mode: str,
    toolbox: str,
    keep_diagnostics: bool,
    dump_normalized: bool,
) -> list[dict]:
    if len(inputs) > 1 and output is not None:
        raise ValueError("Use --out-dir (not -o) when converting multiple files.")

    jobs = []
    # One unreadable or unparsable file must not cost the whole batch: it gets
    # an error result and the other files are still converted.
    failures: list[dict] = []
    for src in inputs:
        try:
            raw = src.read_text(encoding="utf-8")
            normalizer = SteamiNormalizer(keep_diagnostics=keep_diagnostics, toolbox=toolbox)
            normalized = normalizer.normalize(raw)
        except (OSError, SyntaxError, ValueError, RecursionError) as exc:
            failures.append(_error_result(src, None, f"normalization failed: {type(exc).__name__}: {exc}"))
            continue
        if dump_normalized:
            print(f"=== Normalized: {src.name} ===\n{normalized}", file=sys.stderr)
        if output is not None:
            out_path = output
        elif out_dir is not None:
            out_dir.mkdir(parents=True, exist_ok=True)
            out_path = out_dir / f"{src.stem}_vitta.py"
        else:
            out_path = src.with_name(f"{src.stem}_vitta.py")
        out_path.parent.mkdir(parents=True, exist_ok=True)
        jobs.append(
            {
                "inputPath": str(src.resolve()),
                "outputPath": str(out_path.resolve()),
                "name": name_override or src.stem,
                "description": normalizer.description,
                "mode": mode,
                "toolbox": toolbox,
                "normalizedCode": normalized,
                "dropped": normalizer.dropped,
            }
        )

    if not jobs:
        return failures

    chrome_bin = find_chrome()
    http_port, debug_port = find_free_ports(2)

    with tempfile.TemporaryDirectory(prefix="py2vitta-", ignore_cleanup_errors=True) as tmp_str:
        tmp = Path(tmp_str)
        jobs_file = tmp / "jobs.json"
        runner_file = tmp / "runner.mjs"
        jobs_file.write_text(json.dumps(jobs), encoding="utf-8")
        runner_file.write_text(NODE_CDP_RUNNER, encoding="utf-8")

        http_log = (tmp / "http.log").open("w", encoding="utf-8")
        chrome_log = (tmp / "chrome.log").open("w", encoding="utf-8")
        http_proc = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "http.server",
                str(http_port),
                "--bind",
                "127.0.0.1",
                "--directory",
                str(interfaces_dir),
            ],
            stdout=http_log,
            stderr=http_log,
        )
        chrome_proc = subprocess.Popen(
            [
                chrome_bin,
                "--headless",
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-background-timer-throttling",
                "--disable-renderer-backgrounding",
                "--remote-debugging-address=127.0.0.1",
                f"--remote-debugging-port={debug_port}",
                "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1",
                f"--user-data-dir={tmp / 'chrome'}",
                "about:blank",
            ],
            stdout=chrome_log,
            stderr=chrome_log,
        )
        try:
            env = dict(os.environ)
            env["STEAMI_URL"] = f"http://127.0.0.1:{http_port}/steami/"
            env["CHROME_DEVTOOLS_URL"] = f"http://127.0.0.1:{debug_port}"
            def run_phase(phase: str, phase_jobs: list[dict]) -> list[dict]:
                jobs_file.write_text(json.dumps(phase_jobs), encoding="utf-8")
                try:
                    return run_runner_phase(["node", str(runner_file), str(jobs_file), phase], env, phase)
                except RuntimeError:
                    http_log.close()
                    chrome_log.close()
                    sys.stderr.write("\n--- chrome.log ---\n" + (tmp / "chrome.log").read_text())
                    raise

            converted = run_phase("convert", jobs)
            to_verify: list[tuple[dict, dict]] = []
            results = list(failures)
            for job, conv in zip(jobs, converted):
                if conv.get("error"):
                    results.append(_error_result(Path(job["inputPath"]), None, conv["error"]))
                    continue
                xml = stable_xml(conv["xml"])
                project_file = _project_file(job, xml, conv["regenCode"])
                Path(job["outputPath"]).write_text(project_file, encoding="utf-8")
                job["projectFile"] = project_file
                result = {
                    "input": job["inputPath"],
                    "output": job["outputPath"],
                    "blockCount": conv["blockCount"],
                    "generic": conv["generic"] + job["dropped"],
                    "regenError": conv["regenError"],
                    "normalizedCode": job["normalizedCode"],
                    "regenCode": conv["regenCode"],
                    "xml": xml,
                    # A failed regeneration falls back to the normalized code in the
                    # runner: it must not count as equal.
                    "equal": not conv["regenError"] and code_equal(job["normalizedCode"], conv["regenCode"]),
                }
                to_verify.append((job, result))
            if to_verify:
                verified = run_phase("verify", [{"projectFile": j["projectFile"]} for j, _ in to_verify])
                for (_, result), verify in zip(to_verify, verified):
                    result["verify"] = verify
                    results.append(result)
            order = {str(Path(p).resolve()): i for i, p in enumerate(inputs)}
            return sorted(results, key=lambda r: order.get(r["input"], len(order)))
        finally:
            chrome_proc.terminate()
            http_proc.terminate()
            try:
                chrome_proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                chrome_proc.kill()
            try:
                http_proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                http_proc.kill()
            http_log.close()
            chrome_log.close()


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Convert MicroPython STeaMi scripts into Vittascience block project files (.py)."
    )
    parser.add_argument("inputs", nargs="+", type=Path, help="Input MicroPython .py file(s)")
    parser.add_argument("-o", "--output", type=Path, help="Output file path (single input)")
    parser.add_argument("--out-dir", type=Path, help="Output directory (single or multiple inputs)")
    parser.add_argument("--name", help="Project name stored in Vittascience header")
    parser.add_argument(
        "--mode", choices=("blocks", "mixed", "code"), default="blocks", help="Opening mode"
    )
    parser.add_argument(
        "--toolbox",
        choices=("vittascience", "scratch"),
        default="vittascience",
        help="Toolbox style",
    )
    parser.add_argument(
        "--interfaces-dir",
        type=Path,
        default=INTERFACES_ROOT,
        help="Path to local Vittascience interfaces checkout",
    )
    parser.add_argument(
        "--keep-diagnostics",
        action="store_true",
        help="Keep `if sensor.begin(): ... else: ...` diagnostic blocks",
    )
    parser.add_argument(
        "--dump-normalized",
        action="store_true",
        help="Print normalized intermediate Python code to stderr",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Exit non-zero if any generic/untranslatable block remains",
    )
    parser.add_argument(
        "--require-equal",
        action="store_true",
        help="Exit non-zero if the regenerated code differs from the normalized code",
    )
    parser.add_argument(
        "--report",
        type=Path,
        help="Write a JSON report (input, output, blockCount, generic, equal, error per file)",
    )
    args = parser.parse_args()

    results = convert_files(
        args.inputs,
        output=args.output,
        out_dir=args.out_dir,
        interfaces_dir=args.interfaces_dir,
        name_override=args.name,
        mode=args.mode,
        toolbox=args.toolbox,
        keep_diagnostics=args.keep_diagnostics,
        dump_normalized=args.dump_normalized,
    )

    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        report = [
            {
                "input": r["input"],
                "output": r["output"],
                "blockCount": r["blockCount"],
                "generic": r["generic"],
                "equal": r["equal"],
                "error": r.get("error"),
            }
            for r in results
        ]
        args.report.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    any_generic = False
    any_failure = False
    any_unequal = False
    for r in results:
        if r.get("error"):
            any_failure = True
            print(f"[ERROR] {Path(r['input']).name}: {r['error']}")
            continue
        has_error = bool(r.get("regenError") or r["verify"].get("error"))
        status = "OK" if not r["generic"] and not has_error and r["verify"]["synced"] else "WARN"
        if r["generic"] or has_error or not r["verify"]["synced"]:
            any_generic = True
        print(
            f"[{status}] {Path(r['input']).name} -> {r['output']} "
            f"({r['blockCount']} blocks, generic={len(r['generic'])}, synced={r['verify']['synced']}, "
            f"equal={r['equal']})"
        )
        if not r["equal"]:
            any_unequal = True
            print("    ! regenerated code differs from the normalized code:")
            diff = difflib.unified_diff(
                r["normalizedCode"].splitlines(),
                r["regenCode"].splitlines(),
                "normalized",
                "regenerated",
                lineterm="",
            )
            for line in diff:
                print(f"      {line}")
        for g in r["generic"]:
            print(f"    ! {g}")
        if r.get("regenError"):
            print(f"    ! regen error: {r['regenError']}")
        if r["verify"].get("error"):
            print(f"    ! reload error: {r['verify']['error']}")
        if r["verify"].get("diffHint"):
            print(f"    ! sync diff: {r['verify']['diffHint']}")

    # A file that could not be converted at all always fails the run;
    # generic blocks or unsynced code only with --strict.
    return 1 if any_failure or (args.strict and any_generic) or (args.require_equal and any_unequal) else 0


if __name__ == "__main__":
    sys.exit(main())
