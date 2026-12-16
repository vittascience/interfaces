#!/usr/bin/env python3
"""Check the STeaMi autocompletion tree against micropython-steami-lib.

Usage: check-steami-autocomplete.py LIBRARY [TREE]

LIBRARY is a checkout of micropython-steami-lib (the directory that holds
lib/). TREE defaults to openInterface/steami/assets/js/autocomplete/tree.js;
it is evaluated with Node, and every module it lists (steami, ssd1327,
mcp23009e...) is compared with the Python sources, read with ast:

- the names of a module are exactly its public names (the lazy _SUBMODULES
  table of steami, else __all__, else its public top-level names);
- a class lists exactly the public members of its class and of its bases,
  through the "extends" links of the tree as the editor resolves them;
- the title of a function or constructor is its signature, parameter names
  and defaults included, and its snippet asks for the required parameters;
- every description is the key of a message of en.js.

Nothing is imported from the library, so MicroPython modules are not needed.
"""

import ast
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TREE = ROOT / "openInterface/steami/assets/js/autocomplete/tree.js"
MESSAGES = ROOT / "openInterface/steami/assets/js/autocomplete/en.js"

DUMP_TREE = """
const fs = require("fs");
const vm = require("vm");
const context = {};
vm.runInNewContext(fs.readFileSync(process.argv[1], "utf8")
    + "\\n;this.__trees = getSpecificCompleterTrees();", context);
// A function left in an entry (a description, say) would vanish from JSON.
process.stdout.write(JSON.stringify(context.__trees,
    (key, value) => typeof value === "function" ? "<function>" : value));
"""


def load_tree(path):
    out = subprocess.run(["node", "-e", DUMP_TREE, str(path)], check=True, capture_output=True, text=True)
    return json.loads(out.stdout)


# --------------------------------------------------------------------------
# Library side
# --------------------------------------------------------------------------


def is_public(name):
    return not name.startswith("_")


def render_params(fn, drop_first, source):
    """Parameters of a def as written, without self, e.g. 'x, y, color=WHITE'."""

    def text(node):
        return ast.get_source_segment(source, node) or ast.unparse(node)

    a = fn.args
    pos = a.posonlyargs + a.args
    defaults = [None] * (len(pos) - len(a.defaults)) + list(a.defaults)
    params = list(zip(pos, defaults))
    if drop_first:
        params = params[1:]
    out = [p.arg if d is None else f"{p.arg}={text(d)}" for p, d in params]
    if a.vararg:
        out.append("*" + a.vararg.arg)
    elif a.kwonlyargs:
        out.append("*")
    for p, d in zip(a.kwonlyargs, a.kw_defaults):
        out.append(p.arg if d is None else f"{p.arg}={text(d)}")
    if a.kwarg:
        out.append("**" + a.kwarg.arg)
    return ", ".join(out)


def expected_snippet(name, params):
    """Snippet asking for the required parameters, as the editor should insert it."""
    required = []
    for param in split_params(params):
        if "=" in param or param == "*" or param.startswith("**"):
            continue
        required.append(param.lstrip("*"))
    holes = ["${" + f"{i + 1}:{p}" + "}" for i, p in enumerate(required)]
    return f"{name}({', '.join(holes)})"


def split_params(params):
    """Split 'a, b=(1, 2), *c' at the top-level commas."""
    out, depth, current = [], 0, ""
    for ch in params:
        if ch in "([{":
            depth += 1
        elif ch in ")]}":
            depth -= 1
        if ch == "," and depth == 0:
            out.append(current.strip())
            current = ""
        else:
            current += ch
    if current.strip():
        out.append(current.strip())
    return out


def decorator_names(fn):
    names = set()
    for d in fn.decorator_list:
        if isinstance(d, ast.Name):
            names.add(d.id)
        elif isinstance(d, ast.Attribute):
            names.add(d.attr)
    return names


class Library:
    def __init__(self, root):
        self.packages = {}
        for init in sorted(Path(root, "lib").glob("*/*/__init__.py")):
            self.packages[init.parent.name] = init.parent
        if not self.packages:
            raise SystemExit(f"no package found under {root}/lib")
        self._modules = {}

    def module(self, dotted):
        """The ast of a library module, or None when it is not in the library."""
        if dotted in self._modules:
            return self._modules[dotted]
        parts = dotted.split(".")
        base = self.packages.get(parts[0])
        tree = None
        if base is not None:
            path = base.joinpath(*parts[1:])
            source = path / "__init__.py" if path.is_dir() else path.with_suffix(".py")
            if source.is_file():
                text = source.read_text(encoding="utf-8")
                tree = ast.parse(text, str(source))
                tree.source = text
        self._modules[dotted] = tree
        return tree

    @staticmethod
    def _lazy_table(tree):
        for node in tree.body:
            if (
                isinstance(node, ast.Assign)
                and any(isinstance(t, ast.Name) and t.id == "_SUBMODULES" for t in node.targets)
                and isinstance(node.value, ast.Dict)
            ):
                return {ast.literal_eval(k): ast.literal_eval(v) for k, v in zip(node.value.keys, node.value.values)}
        return None

    def exports(self, dotted):
        """Public names of a module: _SUBMODULES keys, else __all__, else top-level names."""
        tree = self.module(dotted)
        lazy = self._lazy_table(tree)
        if lazy is not None:
            return set(lazy)
        for node in tree.body:
            if isinstance(node, ast.Assign) and any(
                isinstance(t, ast.Name) and t.id == "__all__" for t in node.targets
            ):
                return set(ast.literal_eval(node.value))
        names = set()
        for node in tree.body:
            if isinstance(node, (ast.ClassDef, ast.FunctionDef)):
                names.add(node.name)
            elif isinstance(node, (ast.Assign, ast.AnnAssign)):
                targets = node.targets if isinstance(node, ast.Assign) else [node.target]
                names.update(t.id for t in targets if isinstance(t, ast.Name))
            elif isinstance(node, ast.ImportFrom) and self.module(node.module or "") is not None:
                names.update(a.asname or a.name for a in node.names)
        return {n for n in names if is_public(n)}

    def resolve(self, dotted, name, seen=None):
        """What a name of a module is: ('class', module, ClassDef), ('function', ...),
        ('instance', module, ClassDef), ('namedtuple', fields), ('constant',),
        ('module', dotted), or None when it comes from outside the library."""
        seen = seen or set()
        if (dotted, name) in seen:
            return None
        seen.add((dotted, name))
        tree = self.module(dotted)
        if tree is None:
            return None
        lazy = self._lazy_table(tree)
        if lazy is not None and name in lazy:
            return self.resolve(dotted + "." + lazy[name], name, seen)
        for node in tree.body:
            if isinstance(node, ast.ClassDef) and node.name == name:
                return ("class", dotted, node)
            if isinstance(node, ast.FunctionDef) and node.name == name:
                return ("function", dotted, node)
            if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == name for t in node.targets):
                value = node.value
                if isinstance(value, ast.Call) and isinstance(value.func, ast.Name):
                    if value.func.id == "namedtuple":
                        fields = ast.literal_eval(value.args[1])
                        if isinstance(fields, str):
                            fields = fields.replace(",", " ").split()
                        return ("namedtuple", tuple(fields))
                    target = self.resolve(dotted, value.func.id, seen)
                    if target and target[0] == "class":
                        return ("instance", target[1], target[2])
                return ("constant",)
            if isinstance(node, ast.ImportFrom) and node.level == 0:
                for alias in node.names:
                    if (alias.asname or alias.name) == name:
                        if self.module(node.module + "." + alias.name) is not None:
                            return ("module", node.module + "." + alias.name)
                        return self.resolve(node.module, alias.name, seen)
        if self.module(dotted + "." + name) is not None:
            return ("module", dotted + "." + name)
        return None

    def class_api(self, dotted, cls):
        """(constructor params or None, {member: kind}).

        kind is ('function', params), ('attribute',), or ('optional',) for an
        attribute set by a constructor (the tree may leave those out).
        """
        order, queue, seen = [], [(dotted, cls)], set()
        while queue:  # depth first, left to right: the MRO of these classes
            mod, node = queue.pop(0)
            if (mod, node.name) in seen:
                continue
            seen.add((mod, node.name))
            order.append((mod, node))
            bases = []
            for base in node.bases:
                if isinstance(base, ast.Name) and base.id != "object":
                    target = self.resolve(mod, base.id)
                    if target and target[0] == "class":
                        bases.append((target[1], target[2]))
            queue[0:0] = bases
        constructor, members, optional = None, {}, set()
        for mod, node in order:
            source = self.module(mod).source
            methods = {}
            for stmt in node.body:
                if not isinstance(stmt, ast.FunctionDef):
                    continue
                decorators = decorator_names(stmt)
                if stmt.name == "__init__":
                    if constructor is None:
                        constructor = render_params(stmt, True, source)
                    # Attributes set by the constructor: may be listed, need not be.
                    for sub in ast.walk(stmt):
                        if (
                            isinstance(sub, ast.Attribute)
                            and isinstance(sub.ctx, ast.Store)
                            and isinstance(sub.value, ast.Name)
                            and sub.value.id == "self"
                            and is_public(sub.attr)
                        ):
                            optional.add(sub.attr)
                elif "setter" in decorators:
                    continue
                elif "property" in decorators:
                    methods[stmt.name] = ("attribute",)
                else:
                    params = render_params(stmt, "staticmethod" not in decorators, source)
                    methods[stmt.name] = ("function", params)
            for stmt in node.body:
                if isinstance(stmt, ast.FunctionDef):
                    if is_public(stmt.name) and stmt.name in methods:
                        members.setdefault(stmt.name, methods[stmt.name])
                elif isinstance(stmt, (ast.Assign, ast.AnnAssign)):
                    targets = stmt.targets if isinstance(stmt, ast.Assign) else [stmt.target]
                    value = stmt.value
                    for t in targets:
                        if isinstance(t, ast.Name) and is_public(t.id):
                            # "interrupt_on_raising = interrupt_on_rising" is a method.
                            alias = isinstance(value, ast.Name) and methods.get(value.id)
                            members.setdefault(t.id, alias or ("attribute",))
        for name in optional:
            members.setdefault(name, ("optional",))
        return constructor, members


# --------------------------------------------------------------------------
# Tree side
# --------------------------------------------------------------------------


def canonical(value):
    value = value or ""
    return value.removesuffix("()")


def is_function_entry(entry):
    return "(" in (entry.get("title") or entry.get("snippet") or "") or "function" in (entry.get("meta") or "")


class Checker:
    def __init__(self, library, trees):
        self.library = library
        self.tree = trees["tree"]
        self.type_tree = trees.get("typeTree", {})
        self.errors = []
        self.parents = {}
        self._collect_parents(self.tree)

    def _collect_parents(self, node):
        items = node.values() if isinstance(node, dict) else [node]
        for group in items:
            for entry in group:
                ext = entry.get("extends")
                child = entry.get("returns") or (entry.get("value") if entry.get("kind") == "class" else None)
                if ext and child:
                    self.parents[child] = ext if isinstance(ext, list) else [ext]
                if isinstance(entry.get("content"), list):
                    self._collect_parents(entry["content"])

    def error(self, where, message):
        self.errors.append(f"{where}: {message}")

    def members_of(self, type_name, stack=()):
        """Members of a type as the editor resolves them: own first, then parents."""
        out = {}
        for entry in self.type_tree.get(type_name, []):
            out.setdefault(canonical(entry.get("value")), entry)
        for parent in self.parents.get(type_name, []):
            if parent in stack:
                continue
            for key, entry in self.members_of(parent, stack + (type_name,)).items():
                out.setdefault(key, entry)
        return out

    def check_function(self, where, entry, name, params):
        title = f"{name}({params})"
        if entry.get("title") != title:
            self.error(where, "title is {!r}, the library has {!r}".format(entry.get("title"), title))
        snippet = expected_snippet(name, params)
        if entry.get("snippet") != snippet:
            self.error(where, "snippet is {!r}, expected {!r}".format(entry.get("snippet"), snippet))

    def check_members(self, where, type_name, members):
        tree_members = self.members_of(type_name)
        required = {n for n, kind in members.items() if kind[0] != "optional"}
        for name in sorted(required - set(tree_members)):
            self.error(where, f"missing member {name!r}")
        for name in sorted(set(tree_members) - set(members)):
            self.error(where, f"member {name!r} is not in the library")
        for name in sorted(set(members) & set(tree_members)):
            entry, kind = tree_members[name], members[name]
            here = f"{where}.{name}"
            if kind[0] == "function":
                if not is_function_entry(entry):
                    self.error(here, "is a method in the library, not in the tree")
                else:
                    self.check_function(here, entry, name, kind[1])
            elif is_function_entry(entry):
                self.error(here, "is an attribute in the library, a method in the tree")

    def check_module(self, dotted, items):
        if self.library.module(dotted) is None:
            self.error(dotted, "module not found in the library")
            return
        exports = self.library.exports(dotted)
        entries, constructors = {}, {}
        for entry in items:
            value = entry.get("value") or ""
            if value.startswith("__"):
                continue
            if entry.get("meta") == "constructor":
                constructors[canonical(value)] = entry
            else:
                entries[canonical(value)] = entry
        for name in sorted(exports - set(entries)):
            self.error(dotted, f"missing name {name!r}")
        # A submodule (mcp23009e.const) can be listed without being exported.
        exports |= {n for n, e in entries.items() if e.get("kind") == "submodule"}
        for name in sorted(set(entries) - exports):
            self.error(dotted, f"name {name!r} is not exported by the library")
        for name in sorted(set(constructors) - set(entries)):
            self.error(dotted, f"constructor {name!r} without its class")
        for name in sorted(exports & set(entries)):
            self.check_name(dotted, name, entries[name], constructors.get(name))

    def check_name(self, dotted, name, entry, constructor):
        where = f"{dotted}.{name}"
        symbol = self.library.resolve(dotted, name)
        kind = symbol[0] if symbol else "constant"
        if kind == "module":
            if entry.get("kind") != "submodule":
                self.error(where, "is a module: kind must be 'submodule'")
            self.check_module(symbol[1], entry.get("content") or [])
            return
        if kind == "function":
            source = self.library.module(symbol[1]).source
            self.check_function(where, entry, name, render_params(symbol[2], False, source))
            return
        if kind == "instance":
            type_name = entry.get("returns")
            if not type_name:
                self.error(where, "an instance needs 'returns' to complete its members")
                return
            self.check_members(where, type_name, self.library.class_api(symbol[1], symbol[2])[1])
            return
        if kind in ("class", "namedtuple"):
            if entry.get("kind") != "class":
                self.error(where, "is a class: kind must be 'class'")
            if kind == "class":
                params, members = self.library.class_api(symbol[1], symbol[2])
            else:
                params, members = ", ".join(symbol[1]), {f: ("attribute",) for f in symbol[1]}
            if params is None:
                if constructor is not None:
                    self.error(where, "has no __init__: remove its constructor entry")
            elif constructor is None:
                self.error(where, "missing constructor entry {!r}".format(name + "()"))
            else:
                self.check_function(where + "()", constructor, name, params)
            self.check_members(where, entry.get("value"), members)
            return
        if is_function_entry(entry) or entry.get("kind") in ("class", "submodule"):
            self.error(where, "is a constant in the library")

    def check_descriptions(self, messages):
        """Every description is the key of an English message."""

        def walk(where, items):
            for entry in items:
                key = entry.get("description")
                if key is not None and key not in messages:
                    self.error(f"{where}.{entry.get('value')}", f"description {key!r} is not in en.js")
                walk(where, entry.get("content") or [])

        for module, items in self.tree.items():
            walk(module, items)
        for type_name, items in self.type_tree.items():
            walk(type_name, items)

    def run(self):
        messages = re.findall(r"^ACMsg\.(\w+)\s*=", MESSAGES.read_text(encoding="utf-8"), re.MULTILINE)
        self.check_descriptions(set(messages))
        for module in sorted(self.tree):
            self.check_module(module, self.tree[module])
        return self.errors


def main(argv):
    if len(argv) not in (2, 3):
        print(__doc__.strip().splitlines()[2], file=sys.stderr)
        return 2
    library = Library(argv[1])
    tree_path = Path(argv[2]) if len(argv) == 3 else TREE
    trees = load_tree(tree_path)
    errors = Checker(library, trees).run()
    for line in errors:
        print("ERROR " + line)
    if errors:
        print(f"{len(errors)} difference(s) between {tree_path} and the library.")
        return 1
    print("Autocompletion matches the library for: {}.".format(", ".join(sorted(trees["tree"]))))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
