#!/usr/bin/env python3
"""Unit tests for the pure-Python normalization step of py2vitta.

Run: python3 .github/scripts/test_py2vitta_normalize.py
"""

import ast
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import py2vitta
from py2vitta import SteamiNormalizer, code_equal, stable_xml


def normalize(source: str) -> str:
    return SteamiNormalizer().normalize(source)


def run(source: str) -> str:
    """What a script prints under CPython."""
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        exec(compile(source, "<test>", "exec"), {})  # noqa: S102 - test sources only
    return out.getvalue()


class TimeImportTests(unittest.TestCase):
    def test_sleep_only_replaces_time_with_utime(self):
        out = normalize("import time\ntime.sleep(1)\n")
        self.assertNotIn("import time", out)
        self.assertIn("import utime", out)
        self.assertIn("utime.sleep(1)", out)

    def test_ticks_use_utime_like_the_blocks(self):
        # steamicc/interfaces#130: the timing blocks write utime.ticks_*; on
        # MicroPython time and utime are the same module.
        src = (
            "import time\n"
            "t0 = time.ticks_ms()\n"
            "time.sleep(1)\n"
            "print(time.ticks_diff(time.ticks_ms(), t0))\n"
        )
        out = normalize(src)
        self.assertNotIn("import time", out)
        self.assertIn("import utime", out)
        self.assertIn("utime.ticks_diff(utime.ticks_ms(), t0)", out)
        self.assertIn("utime.sleep(1)", out)

    def test_other_time_functions_keep_time_import(self):
        # Without a utime equivalent written by the blocks (time.time()):
        # dropping `import time` would leave the project with a NameError.
        out = normalize("import time\nprint(time.time())\ntime.sleep(1)\n")
        self.assertIn("import time", out)
        self.assertIn("time.time()", out)

    def test_from_time_import_sleep(self):
        out = normalize("from time import sleep\nsleep(1)\n")
        self.assertIn("import utime", out)
        self.assertIn("utime.sleep(1)", out)

    def test_supported_mixed_import_is_qualified(self):
        src = ("from time import sleep_ms, ticks_diff, ticks_ms\n"
               "start = ticks_ms()\nsleep_ms(1)\n"
               "print(ticks_diff(ticks_ms(), start))\n")
        self.assertEqual(normalize(src), "import utime\nstart = utime.ticks_ms()\n"
                         "utime.sleep_ms(1)\nprint(utime.ticks_diff(utime.ticks_ms(), start))\n")

    def test_mixed_import_with_shadowed_tick_stays_bound(self):
        src = ("from time import sleep_ms, ticks_ms\n"
               "def run(ticks_ms):\n    return ticks_ms()\n"
               "start = ticks_ms()\n")
        self.assertIn("from time import sleep_ms, ticks_ms", normalize(src))

    def test_ticks_import_is_preserved_when_utime_is_rebound(self):
        src = "from time import ticks_ms\nutime = 5\nstart = ticks_ms()\n"
        self.assertEqual(normalize(src), src)


class ExceptionTests(unittest.TestCase):
    def test_keyboard_interrupt_wrapper_with_cleanup_is_preserved(self):
        src = ("try:\n    run()\nexcept KeyboardInterrupt:\n    pass\n"
               "finally:\n    cleanup()\n")
        self.assertEqual(normalize(src), src)


class PercentFormatTests(unittest.TestCase):
    # `"..." % x` would otherwise become a math_modulo block with a text
    # operand (Blockly type check failure when regenerating the code).
    def test_single_s(self):
        out = normalize('d = 5\nprint("range: %s mm " % d)\n')
        self.assertNotIn("%", out)
        self.assertIn("'range: ' + str(d) + ' mm '", out)

    def test_tuple_d(self):
        out = normalize('a = 1\nb = 2\nprint("Results: %d passed, %d failed" % (a, b))\n')
        self.assertNotIn("%", out)
        self.assertIn("'Results: ' + str(int(a)) + ' passed, ' + str(int(b)) + ' failed'", out)

    def test_precision_f_and_literal_percent(self):
        out = normalize('t = 21.456\nprint("T=%.1f C, 100%%" % t)\n')
        self.assertIn("'T=' + str(round(t, 1)) + ' C, 100%'", out)

    def test_unsupported_spec_left_unchanged(self):
        out = normalize('x = 3\nprint("%05d" % x)\n')
        self.assertIn("'%05d' % x", out)

    def test_arity_mismatch_left_unchanged(self):
        out = normalize('x = 3\nprint("%d %d" % x)\n')
        self.assertIn("'%d %d' % x", out)

    def test_numeric_modulo_untouched(self):
        out = normalize('x = 7\nprint(x % 3)\n')
        self.assertIn("x % 3", out)


class StringConcatTests(unittest.TestCase):
    # code2blocks recognizes a concatenation only when every operand is a
    # string literal or str(...): a parenthesized sub-concatenation on the
    # right becomes math_arithmetic(ADD) with a text operand.
    def test_augassign_format_is_flattened(self):
        src = 'line = "a"\nname = "b"\nr = 3\nline += "{}={}dBm".format(name, r)\n'
        out = normalize(src)
        self.assertIn("line = str(line) + str(name) + '=' + str(r) + 'dBm'", out)
        self.assertNotIn("+ (", out)

    def test_nested_concat_flattened(self):
        out = normalize('a = "x"\nb = 1\nprint(a + ("=" + str(b)))\n')
        self.assertIn("str(a) + '=' + str(b)", out)

    def test_numeric_parentheses_untouched(self):
        out = normalize("a = 1\nb = 2\nc = 3\nprint(a + (b + c))\n")
        self.assertIn("a + (b + c)", out)


class DocstringTests(unittest.TestCase):
    # A function docstring ends up in the Blockly XML; its triple quotes then
    # close the project header early (truncated XML on reload).
    def test_function_docstring_removed(self):
        src = 'def f():\n    """Doc."""\n    return 1\n'
        out = normalize(src)
        self.assertNotIn('"""', out)
        self.assertNotIn("Doc.", out)
        self.assertIn("return 1", out)

    def test_docstring_only_function_keeps_pass(self):
        out = normalize('def f():\n    """Doc."""\n')
        self.assertIn("pass", out)

    def test_class_and_bare_string_statements_removed(self):
        src = 'class A:\n    """Doc."""\n    x = 1\n"""Commentaire."""\nprint(1)\n'
        out = normalize(src)
        self.assertNotIn("Doc.", out)
        self.assertNotIn("Commentaire.", out)

    def test_module_docstring_still_used_as_description(self):
        normalizer = SteamiNormalizer()
        normalizer.normalize('"""Titre du projet.\n\nDétails."""\nprint(1)\n')
        self.assertEqual(normalizer.description, "Titre du projet.")


class ListCountTests(unittest.TestCase):
    # code2blocks maps every `.count(...)` to text_count (count in a text):
    # on a list it fails Blockly's type checks.
    def test_list_count_uses_helper(self):
        out = normalize("seen = [False] * 3\nprint(seen.count(True))\n")
        self.assertIn("count_in_list(seen, True)", out)
        self.assertIn("def count_in_list(items, value):", out)
        self.assertNotIn(".count(", out)

    def test_list_literal_and_comprehension(self):
        out = normalize("a = [1, 2, 1]\nb = [x for x in a]\nprint(a.count(1), b.count(2))\n")
        self.assertIn("count_in_list(a, 1)", out)
        self.assertIn("count_in_list(b, 2)", out)

    def test_string_count_untouched(self):
        out = normalize('s = "banana"\nprint(s.count("a"))\n')
        self.assertIn("s.count('a')", out)
        self.assertNotIn("count_in_list", out)

    def test_unknown_receiver_untouched(self):
        out = normalize("def f(items):\n    return items.count(1)\n")
        self.assertIn("items.count(1)", out)
        self.assertNotIn("def count_in_list", out)


class ForLoopRewriteTests(unittest.TestCase):
    def test_enumerate_with_deleted_else_statement(self):
        # visit() can return None (deleted diagnostic) or a list (expanded
        # statement); orelse must be filtered/flattened like body, else
        # ast.unparse crashes on a None entry.
        src = (
            "from steami import Distance\n"
            "d = Distance()\n"
            "for i, x in enumerate([1, 2]):\n"
            "    print(x)\n"
            "else:\n"
            "    if not d.is_available():\n"
            "        print('No distance sensor')\n"
        )
        out = normalize(src)  # must not raise
        self.assertIn("range(len(", out)
        self.assertNotIn("is_available", out)

    def test_throwaway_target_avoids_existing_name(self):
        # `for _ in range(3)` renamed to `i` must not shadow an existing `i`.
        src = "i = 5\nfor _ in range(3):\n    print(i)\n"
        out = normalize(src)
        self.assertNotIn("for i in range(3)", out)
        self.assertIn("print(i)", out)

    def test_throwaway_target_avoids_name_used_after_loop(self):
        src = "i = 5\nfor _ in range(3):\n    pass\nprint(i)\n"
        out = normalize(src)
        self.assertNotIn("for i in range(3)", out)

    def test_throwaway_target_uses_the_name_of_the_repeat_block(self):
        src = "for _ in range(3):\n    print(1)\n"
        out = normalize(src)
        self.assertIn("for count in range(3)", out)

    def test_zip_over_indexable_sequences_rewrites_with_min_len(self):
        src = (
            "notes = (262, 294)\n"
            "beats = (1, 2)\n"
            "for note, beat in zip(notes, beats):\n"
            "    print(note, beat)\n"
        )
        out = normalize(src)
        self.assertNotIn("zip(", out)
        self.assertIn("for i in range(min([len(notes), len(beats)])):", out)
        self.assertIn("note = notes[i]", out)
        self.assertIn("beat = beats[i]", out)

    def test_zip_avoids_existing_index_name(self):
        src = (
            "i = 99\n"
            "a = [1, 2]\n"
            "b = [3, 4]\n"
            "for x, y in zip(a, b):\n"
            "    print(i, x, y)\n"
        )
        out = normalize(src)
        self.assertNotIn("for i in range(", out)
        self.assertIn("for j in range(min([len(a), len(b)])):", out)

    def test_zip_leaves_non_indexable_or_shadowed_zip_unchanged(self):
        src_unknown = "def f(xs, ys):\n    for a, b in zip(xs, ys):\n        print(a, b)\n"
        self.assertIn("zip(xs, ys)", normalize(src_unknown))
        src_shadowed = (
            "def zip(a, b):\n    return []\n"
            "xs = [1]\nys = [2]\n"
            "for a, b in zip(xs, ys):\n    print(a, b)\n"
        )
        self.assertIn("zip(xs, ys)", normalize(src_shadowed))

    def test_zip_leaves_target_shadowing_sequence_unchanged(self):
        src = "xs = [1, 2]\nys = [3, 4]\nfor xs, y in zip(xs, ys):\n    print(xs, y)\n"
        self.assertIn("zip(xs, ys)", normalize(src))

    def test_list_subscript_augassign_rewrites_to_assign(self):
        src = "totals = [0] * 3\nk = 0\npresses = 2\ntotals[k] += presses\n"
        out = normalize(src)
        self.assertIn("totals[k] = totals[k] + presses", out)
        self.assertNotIn("+=", out)

    def test_subscript_augassign_with_call_index_untouched(self):
        src = "totals = [0] * 3\ntotals[next_idx()] += 1\n"
        out = normalize(src)
        self.assertIn("totals[next_idx()] += 1", out)

    def test_list_subscript_augassign_at_int_index_rewrites_to_assign(self):
        # steamicc/interfaces#159: int(name) is the index the list blocks write.
        src = "totals = [0] * 3\nk = 1.0\ntotals[int(k)] += 2\nprint(totals)\n"
        out = normalize(src)
        self.assertIn("totals[int(k)] = totals[int(k)] + 2", out)
        self.assertEqual(run(out), run(src))

    def test_subscript_augassign_of_mutable_items_untouched(self):
        # `+=` on a list item extends that list in place: every alias sees it.
        # `g[k] = g[k] + b` builds a new list instead (review of #159).
        for index in ("int(i)", "i", "0"):
            for op in ("+= b", "*= 2"):
                with self.subTest(index=index, op=op):
                    src = f"a = [1]\nb = [9]\ng = [a, [2]]\ni = 0\ng[{index}] {op}\nprint(a)\n"
                    out = normalize(src)
                    self.assertIn(f"g[{index}] {op}", out)
                    self.assertEqual(run(out), run(src))

    def test_subscript_augassign_untouched_when_items_are_not_provably_immutable(self):
        cases = {
            # an item assigned a value that may be a list
            "read": "def f():\n    return [1]\nt = [0, 0]\nt[0] = f()\ny = [2]\nt[0] += y\nprint(t)\n",
            # an item appended from a name that may hold a list
            "append": "x = [1]\nt = [0]\nt.append(x)\ni = 1\ny = [2]\nt[i] += y\nprint(x)\n",
            # the list itself is shared with another name
            "alias": "t = [0, 0]\nu = t\nt[1] += 1\nprint(u)\n",
            # the added value may be a list: 3 * [1] makes the item a list
            "mult": "t = [3]\nv = [1]\nt[0] *= v\nprint(t)\n",
        }
        for name, src in cases.items():
            with self.subTest(name=name):
                out = normalize(src)
                self.assertRegex(out, r"t\[\w+\] [+*]=")
                self.assertEqual(run(out), run(src))

    def test_subscript_augassign_of_numbers_from_scalar_names_rewrites(self):
        src = "t = [0] * 3\nn = 0\nfor k in range(3):\n    n = n + 1\n    t[k] += n * 2\nprint(t)\n"
        out = normalize(src)
        self.assertIn("t[k] = t[k] + n * 2", out)
        self.assertEqual(run(out), run(src))

    def test_subscript_augassign_at_int_index_untouched_when_int_is_bound(self):
        src = "def int(v):\n    return 0\ntotals = [0] * 3\nk = 1\ntotals[int(k)] += 2\n"
        self.assertIn("totals[int(k)] += 2", normalize(src))


class TupleAssignTests(unittest.TestCase):
    # `a, b = x, y` is split into one assignment per target; Python evaluates
    # every value first, so a value reading an earlier target needs a copy.
    def test_swap_keeps_values(self):
        src = "a = 1\nb = 2\na, b = b, a\nprint(a, b)\n"
        out = normalize(src)
        self.assertNotIn("a, b", out)
        self.assertEqual(run(out), run(src))

    def test_subscript_swap_keeps_values(self):
        src = "arr = [1, 2, 3]\ni = 0\nj = 2\narr[i], arr[j] = arr[j], arr[i]\nprint(arr)\n"
        self.assertEqual(run(normalize(src)), run(src))

    def test_values_with_calls_keep_their_order(self):
        src = (
            "log = []\n"
            "def f(v):\n    log.append(v)\n    return v\n"
            "x = 1\ny = 2\n"
            "x, y = f(y), f(x)\n"
            "print(x, y, log)\n"
        )
        self.assertEqual(run(normalize(src)), run(src))

    def test_independent_values_need_no_temporary(self):
        self.assertEqual(normalize("x, y = 1, 2\n"), "x = 1\ny = 2\n")

    def test_temporary_avoids_existing_names(self):
        src = "new_b = 9\na = 1\nb = 2\na, b = b, a\nprint(a, b, new_b)\n"
        self.assertEqual(run(normalize(src)), run(src))


class TupleTests(unittest.TestCase):
    # Blocks only know lists, but a tuple keeps its type wherever a list
    # would change what the program does.
    def test_isinstance_tuple_kept(self):
        out = normalize("def f(x):\n    return isinstance(x, (int, float))\n")
        self.assertIn("isinstance(x, (int, float))", out)

    def test_except_tuple_kept(self):
        out = normalize("try:\n    g()\nexcept (OSError, ValueError):\n    pass\n")
        self.assertIn("except (OSError, ValueError):", out)

    def test_startswith_tuple_kept(self):
        out = normalize("s = 'abc'\nprint(s.startswith(('a', 'b')))\n")
        self.assertIn("s.startswith(('a', 'b'))", out)

    def test_dict_key_tuple_kept(self):
        src = "d = {(1, 2): 3}\nprint(d[1, 2])\n"
        self.assertEqual(run(normalize(src)), run(src))

    def test_compared_tuple_kept(self):
        out = normalize("c = read()\nif c == (0, 0, 0):\n    print('off')\n")
        self.assertIn("c == (0, 0, 0)", out)

    def test_unsupported_percent_tuple_kept(self):
        out = normalize("x = 3\nprint('%05d %d' % (x, x))\n")
        self.assertIn("'%05d %d' % (x, x)", out)

    def test_table_used_as_sequence_becomes_list(self):
        src = (
            "NAMES = ('A', 'B')\n"
            "for k in range(len(NAMES)):\n    print(NAMES[k])\n"
            "for n in NAMES:\n    print(n)\n"
        )
        out = normalize(src)
        self.assertIn("NAMES = ['A', 'B']", out)
        self.assertEqual(run(out), run(src))

    def test_table_used_otherwise_stays_tuple(self):
        out = normalize("P = (1, 2)\nprint(P == (1, 2))\n")
        self.assertIn("P = (1, 2)", out)

    def test_iterated_and_searched_literals_become_lists(self):
        out = normalize("x = 2\nif x in (1, 2):\n    for v in (3, 4):\n        print(v)\n")
        self.assertIn("x in [1, 2]", out)
        self.assertIn("for v in [3, 4]", out)


class HelperTests(unittest.TestCase):
    def test_repeat_text_locals_do_not_reuse_program_names(self):
        # Blockly variables are workspace-wide: helper locals named `out` or
        # `i` would be the program's `out` and `i` in the block editor.
        out = normalize("out = 'x'\nfor i in range(3):\n    print('#' * i)\nprint(out)\n")
        helper = next(
            n for n in ast.parse(out).body if isinstance(n, ast.FunctionDef) and n.name == "repeat_text"
        )
        stored = {n.id for n in ast.walk(helper) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
        self.assertTrue(stored)
        self.assertTrue(all(name.startswith("repeat_text_") for name in stored), stored)


class FormatSpecTests(unittest.TestCase):
    def test_hex_fstring_kept(self):
        out = normalize("addr = 16\nprint(f'0x{addr:02x}')\n")
        self.assertIn("f'0x{addr:02x}'", out)

    def test_hex_format_kept(self):
        out = normalize("addr = 16\nprint('0x{:02x}'.format(addr))\n")
        self.assertIn("'0x{:02x}'.format(addr)", out)

    def test_repr_conversion_kept(self):
        out = normalize("s = 'a'\nprint(f'{s!r}')\n")
        self.assertIn("f'{s!r}'", out)

    def test_escaped_braces(self):
        src = "print('{{ {} }}'.format(1))\nprint('{{}} {}'.format(2))\nprint(f'{{x}} {3}')\n"
        out = normalize(src)
        self.assertNotIn(".format", out)
        self.assertEqual(run(out), run(src))

    def test_zero_padded_and_width_integers(self):
        src = "m = -5\nv = 42\nprint('{:02d}|{:3d}|{:04d}|{:03d}|{:5d}'.format(m, v, v, m, m))\n"
        out = normalize(src)
        self.assertNotIn(".format", out)
        self.assertIn("def zero_pad(number, width):", out)
        self.assertIn("def pad_left(value, width):", out)
        self.assertEqual(run(out), run(src))

    def test_plain_f_has_six_decimals(self):
        self.assertIn("round(x, 6)", normalize("x = 1.5\nprint(f'{x:f}')\n"))

    def test_width_f_is_padded(self):
        self.assertIn("pad_left(round(x, 2), 6)", normalize("x = 1.5\nprint('{:6.2f}'.format(x))\n"))

    def test_repeated_call_argument_kept(self):
        out = normalize("print('{0} {0}'.format(f()))\n")
        self.assertIn("'{0} {0}'.format(f())", out)

    def test_mixed_numbering_kept(self):
        out = normalize("print('{} {0}'.format(1))\n")
        self.assertIn("'{} {0}'.format(1)", out)


class FloatLiteralTests(unittest.TestCase):
    # steamicc/interfaces#153: the number block writes 0 for 0.0, which is an
    # int: a whole float is written float(n), the block « convertir … en flottant (float) ».
    def test_whole_float_is_written_float_of_an_integer(self):
        src = "x = 0.0\nm = -3.0\nk = 1e3\nprint(x, m, k, str(x))\n"
        out = normalize(src)
        self.assertIn("x = float(0)", out)
        self.assertIn("m = -float(3)", out)
        self.assertIn("k = float(1000)", out)
        self.assertEqual(run(out), run(src))

    def test_other_floats_and_integers_are_kept(self):
        out = normalize("x = 2.5\nn = 3\ny = 0.1\nprint(x, n, y)\n")
        self.assertIn("x = 2.5", out)
        self.assertIn("n = 3", out)
        self.assertIn("y = 0.1", out)
        self.assertNotIn("float(", out)

    def test_whole_floats_out_of_an_assignment_are_kept(self):
        # The trigonometry blocks write `/ 180.0` themselves.
        out = normalize("import math\na = 30\ns = math.sin(a / 180.0 * math.pi)\nprint(s > 0.0)\n")
        self.assertIn("math.sin(a / 180.0 * math.pi)", out)
        self.assertIn("s > 0.0", out)


class FloatRebindingTests(unittest.TestCase):
    # The float(n) rewrite calls the builtin: not when the program rebinds it.
    def test_whole_float_kept_when_the_program_rebinds_float(self):
        for binding in ("def float(x):\n    return x\n", "float = int\n", "from math import floor as float\n",
                        "def f(float):\n    return float\n", "import float\n"):
            out = normalize(binding + "x = 0.0\nprint(x)\n")
            self.assertIn("x = 0.0", out, binding)


class MicrophoneKeywordTests(unittest.TestCase):
    # steamicc/interfaces#157: the blocks write the threshold by position.
    def test_threshold_keywords_are_written_by_position(self):
        src = ("from steami import Microphone\nm = Microphone()\n"
               "print(m.frequency(min_db=55))\nprint(m.is_loud(threshold_db=80))\n")
        out = normalize(src)
        self.assertIn("steami_microphone.frequency(55)", out)
        self.assertIn("steami_microphone.is_loud(80)", out)

    def test_other_receivers_keep_their_keywords(self):
        src = "class C:\n    def frequency(self, min_db=0):\n        return min_db\nc = C()\nprint(c.frequency(min_db=55))\n"
        self.assertIn("c.frequency(min_db=55)", normalize(src))


class RadioArgumentTests(unittest.TestCase):
    # The Bluetooth blocks: Radio calls written as the blocks write them, same meaning.
    def normalized(self, *calls):
        src = "from steami import Radio\nr = Radio()\n" + "".join(c + "\n" for c in calls)
        return normalize(src)

    def test_advertise_is_written_as_its_block(self):
        out = self.normalized(
            "r.advertise(name='A', value=3)",
            "r.advertise(None, 'texte')",
            "r.advertise('A', None)",
            "r.advertise('A', 7, size=2)",
            "r.advertise(value=-5, size=1)",
            "r.advertise(name=None)",
        )
        for call in ("steami_radio.advertise('A', 3)", "steami_radio.advertise(value='texte')",
                     "steami_radio.advertise('A')\n", "steami_radio.advertise('A', 7)\n",
                     "steami_radio.advertise(value=-5, size=1)", "steami_radio.advertise()\n"):
            self.assertIn(call, out)

    def test_advertise_keeps_what_its_block_cannot_write(self):
        out = self.normalized("r.advertise('A', 3, size=n)", "r.advertise('A', size=1)", "r.advertise(*args)")
        for call in ("steami_radio.advertise('A', 3, size=n)", "steami_radio.advertise('A', size=1)",
                     "steami_radio.advertise(*args)"):
            self.assertIn(call, out)

    def test_advertise_keeps_the_order_of_two_calls(self):
        # value=f(), name=g(): f() runs first; the block would call g() first.
        out = self.normalized("r.advertise(value=f(), name=g())", "r.advertise(value=3, name=g())",
                              "r.advertise(value=f(), name=NOM)")
        self.assertIn("steami_radio.advertise(value=f(), name=g())", out)
        self.assertIn("steami_radio.advertise(g(), 3)", out)
        self.assertIn("steami_radio.advertise(NOM, f())", out)

    def test_listen_and_one_parameter_methods(self):
        out = self.normalized(
            "r.listen(True)", "r.listen(on=False)", "r.listen(x)",
            "r.scan(duration_ms=500)", "print(r.value(name='B'))", "print(r.devices(prefix='S'))",
        )
        for call in ("steami_radio.listen()\n", "steami_radio.listen(False)", "steami_radio.listen(x)",
                     "steami_radio.scan(500)", "steami_radio.value('B')", "steami_radio.devices('S')"):
            self.assertIn(call, out)


class PwmClampTests(unittest.TestCase):
    # steamicc/interfaces#156: the clamp the PWM block writes is kept as written.
    def test_pwm_clamp_is_kept(self):
        src = ("import machine\npwm_p10 = machine.PWM(machine.Pin('P10'), freq=100, duty_u16=0)\n"
               "p = 50\npwm_p10.duty_u16(int(min(max(p, 0), 100) * 65535 / 100))\n")
        self.assertIn("pwm_p10.duty_u16(int(min(max(p, 0), 100) * 65535 / 100))", normalize(src))

    # steamicc/interfaces#162: max(lo, min(hi, v)) differs from min(max(v, lo), hi)
    # on NaN and when lo > hi; do not rewrite it into min(max(...)).
    def test_max_min_clamp_is_not_rewritten_to_min_max(self):
        src = "x = 50\na = max(0, min(100, x))\nb = max(100, min(0, x))\nc = max(lo, min(hi, x))\n"
        out = normalize(src)
        self.assertNotIn("min(max(", out)
        self.assertIn("a = max([0, min([100, x])])", out)
        self.assertIn("b = max([100, min([0, x])])", out)
        self.assertIn("c = max([lo, min([hi, x])])", out)

    def test_min_max_clamp_stays_constrain_shape(self):
        src = "x = 50\na = min(max(x, 0), 100)\n"
        self.assertIn("a = min(max(x, 0), 100)", normalize(src))


class ScreenUnitTests(unittest.TestCase):
    # steamicc/interfaces#124: the shape blocks write screen.u() around their
    # coordinates, and a coordinate without it is a real pixel: keep the call.
    def test_screen_u_is_kept_in_shapes(self):
        out = normalize(
            "from steami import Screen\n"
            "steami_screen = Screen()\n"
            "steami_screen.circle(steami_screen.u(64), steami_screen.u(64), steami_screen.u(40))\n"
            "steami_screen.text('a', at=(steami_screen.u(8), steami_screen.u(16)))\n"
        )
        self.assertIn("steami_screen.circle(steami_screen.u(64), steami_screen.u(64), steami_screen.u(40))", out)
        self.assertIn("steami_screen.text('a', at=(steami_screen.u(8), steami_screen.u(16)))", out)

    def test_screen_u_is_kept_as_a_value(self):
        out = normalize("from steami import Screen\nsteami_screen = Screen()\nm = steami_screen.u(10)\n")
        self.assertIn("m = steami_screen.u(10)", out)

    # steamicc/interfaces#152: screen.center, width, height, radius and k depend
    # on the board revision (128 px on V1a/V1b, 240 px on V1c); do not rewrite
    # them into 128-px constants.
    def test_screen_geometry_properties_are_kept(self):
        out = normalize(
            "from steami import Screen\n"
            "s = Screen()\n"
            "cx, cy = s.center\n"
            "w = s.width\n"
            "h = s.height\n"
            "r = s.radius\n"
            "k = s.k\n"
        )
        self.assertIn("cx, cy = steami_screen.center", out)
        self.assertIn("w = steami_screen.width", out)
        self.assertIn("h = steami_screen.height", out)
        self.assertIn("r = steami_screen.radius", out)
        self.assertIn("k = steami_screen.k", out)


class EqualityTests(unittest.TestCase):
    def test_code_equal_ignores_blank_lines_and_trailing_spaces(self):
        self.assertTrue(code_equal("a\n\nb  \n", "a\nb\n"))

    def test_code_equal_sees_indent(self):
        self.assertFalse(code_equal("if x:\n    y", "if x:\n  y"))

    def test_code_equal_ignores_leading_import_order(self):
        self.assertTrue(code_equal("import utime\nfrom steami import Screen\nx = 1", "from steami import Screen\nimport utime\nx = 1"))

    def test_code_equal_sees_different_leading_imports(self):
        self.assertFalse(code_equal("import time as t\nx = 1", "from steami import Steami\nx = 1"))

    def test_code_equal_sees_import_order_after_code(self):
        self.assertFalse(code_equal("x = 1\nimport utime\nimport time as t", "x = 1\nimport time as t\nimport utime"))

    def test_code_equal_counts_duplicate_leading_imports(self):
        self.assertFalse(code_equal("import utime\nimport utime\nx = 1", "import utime\nx = 1"))

    def test_stable_xml_drops_ids(self):
        one = '<xml><block type="on_start" id="a?b" x="20" y="20"><field name="X">1</field></block></xml>'
        two = '<xml><block type="on_start" id="zz{" x="164" y="7"><field name="X">1</field></block></xml>'
        self.assertEqual(stable_xml(one), stable_xml(two))
        self.assertNotIn("id=", stable_xml(one))

    def test_stable_xml_keeps_variables_reloadable(self):
        def xml(vid, bid):
            return (
                f'<xml><variables><variable id="{vid}">n</variable></variables>'
                f'<block type="variables_set" id="{bid}" x="3" y="4">'
                f'<field name="VAR" id="{vid}">n</field></block></xml>'
            )

        out = stable_xml(xml("q!w", "b1"))
        self.assertEqual(out, stable_xml(xml("e@r", "b2")))
        self.assertEqual(out.count("var_n"), 2)

    def test_stable_xml_maps_procedure_parameters(self):
        def xml(vid, pid, bid):
            return (
                f'<xml><variables><variable id="{vid}">x</variable></variables>'
                f'<block type="procedures_defnoreturn" id="{bid}" x="9" y="9">'
                f'<mutation name="f"><arg name="x" varid="{vid}" paramId="{pid}"></arg></mutation>'
                f'<field name="{pid}">x</field>'
                f'<value name="V"><shadow type="text" id="{bid}s"></shadow></value></block></xml>'
            )

        out = stable_xml(xml("q!w", "p?1", "b1"))
        self.assertEqual(out, stable_xml(xml("e@r", "p?2", "b2")))
        self.assertIn('varid="var_x"', out)
        self.assertNotIn("p?", out)


class CanonicalNamesTests(unittest.TestCase):
    def test_single_instance_renamed(self):
        out = normalize("from steami import Screen\necran = Screen()\necran.begin()\necran.title('a')\necran.show()\n")
        self.assertIn("steami_screen = Screen()", out)
        self.assertIn("steami_screen.title('a')", out)
        self.assertNotIn("ecran", out)

    def test_two_screens_not_renamed(self):
        out = normalize("from steami import Screen\na = Screen()\nb = Screen()\na.clear()\nb.clear()\n")
        self.assertIn("a = Screen()", out)
        self.assertIn("b = Screen()", out)
        self.assertNotIn("steami_screen", out)

    def test_taken_target_not_renamed(self):
        out = normalize("from steami import Screen\nsteami_screen = 1\necran = Screen()\necran.clear()\n")
        self.assertIn("ecran = Screen()", out)

    def test_attribute_and_string_untouched(self):
        out = normalize("from steami import Screen\necran = Screen()\nx = 'ecran'\nprint(x, other.ecran)\n")
        self.assertIn("steami_screen = Screen()", out)
        self.assertIn("'ecran'", out)
        self.assertIn("other.ecran", out)

    def test_non_steami_object_untouched(self):
        out = normalize("from machine import Pin\nled = Pin(2)\nled.on()\n")
        self.assertIn("led = Pin(2)", out)

    def test_grouped_import_split(self):
        out = normalize("from steami import Screen, Buttons\nfrom steami import Led\n")
        self.assertEqual(
            out.splitlines()[:3],
            ["from steami import Screen", "from steami import Buttons", "from steami import Led"],
        )

    def test_import_in_middle_hoisted(self):
        out = normalize("x = 1\nfrom steami import Screen\nimport utime\nprint(x)\nimport utime\n")
        self.assertEqual(out.splitlines()[:3], ["from steami import Screen", "import utime", "x = 1"])
        self.assertEqual(out.count("import utime"), 1)


class RadioHelperListsTests(unittest.TestCase):
    """The lists of the radio helper stay right after it when another function is hoisted (steamicc/interfaces#230)."""

    HELPER = (
        "def steami_radio_take(want):\n    return None\n\n"
        "steami_radio_pending = []\nsteami_radio_asked = []\nsteami_radio_seen = []\n"
    )

    def test_lists_stay_between_the_helper_and_the_next_function(self):
        out = normalize(
            "from steami import Radio\nsteami_radio = Radio()\n" + self.HELPER
            + "def double(x):\n    return x * 2\n\nsteami_radio_asked.append(2)\nprint(double(2))\n"
        )
        lines = out.splitlines()
        self.assertLess(lines.index("steami_radio_seen = []"), lines.index("def double(x):"))
        self.assertLess(lines.index("def steami_radio_take(want):"), lines.index("steami_radio_pending = []"))

    def test_lists_written_elsewhere_are_left_alone(self):
        out = normalize(
            "def double(x):\n    return x * 2\n\nsteami_radio_pending = []\nprint(double(2))\n"
        )
        lines = out.splitlines()
        self.assertLess(lines.index("def double(x):"), lines.index("steami_radio_pending = []"))


class PwmInitTests(unittest.TestCase):
    """The PWM object of a servo or PWM block is an initialization, like a pin: a function goes below it (steamicc/interfaces#231)."""

    SERVO = "servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)"

    def test_functions_go_below_the_servo_object(self):
        out = normalize(
            "from steami import Radio\nimport machine\nsteami_radio = Radio()\n"
            + self.SERVO + "\n\ndef show(x):\n    print(x)\n\nservo_p10.duty_u16(0)\nshow(1)\n"
        )
        lines = out.splitlines()
        self.assertLess(lines.index(self.SERVO), lines.index("def show(x):"))
        self.assertLess(lines.index("def show(x):"), lines.index("servo_p10.duty_u16(0)"))

    def test_servo_written_after_a_function_comes_back_up(self):
        out = normalize(
            "import machine\n\ndef show(x):\n    print(x)\n\n" + self.SERVO + "\nservo_p10.duty_u16(0)\nshow(1)\n"
        )
        lines = out.splitlines()
        self.assertLess(lines.index(self.SERVO), lines.index("def show(x):"))

    def test_pwm_object_of_the_pwm_blocks(self):
        pwm = "pwm_p7 = machine.PWM(machine.Pin('P7'), freq=100, duty_u16=0)"
        out = normalize("import machine\n\ndef show(x):\n    print(x)\n\n" + pwm + "\npwm_p7.duty_u16(0)\n")
        lines = out.splitlines()
        self.assertLess(lines.index(pwm), lines.index("def show(x):"))

    def test_other_pwm_assignments_are_left_alone(self):
        # A frequency, a name or a pin that the blocks do not write: ordinary code, which stays where it is.
        for line in (
            "servo_p10 = machine.PWM(machine.Pin('P10'), freq=100, duty_u16=0)",
            "servo_p7 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)",
            "motor = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)",
            "servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=1000)",
        ):
            with self.subTest(line=line):
                out = normalize("import machine\n\ndef show(x):\n    print(x)\n\n" + line + "\n")
                lines = out.splitlines()
                self.assertLess(lines.index("def show(x):"), lines.index(line))


class RadioAskedTests(unittest.TestCase):
    """`steami_radio_asked.append(n)` follows the helpers of the blocks and precedes the functions of the program (#231)."""

    HELPER = (
        "def steami_radio_take(want):\n    return None\n\n"
        "steami_radio_pending = []\nsteami_radio_asked = []\nsteami_radio_seen = []\n"
    )

    def test_asks_stay_above_a_function_of_the_program(self):
        out = normalize(
            "from steami import Radio\nsteami_radio = Radio()\n" + self.HELPER
            + "def show(x):\n    print(x)\n\nsteami_radio_asked.append(0)\nprint(show(2))\n"
        )
        lines = out.splitlines()
        self.assertLess(lines.index("steami_radio_seen = []"), lines.index("steami_radio_asked.append(0)"))
        self.assertLess(lines.index("steami_radio_asked.append(0)"), lines.index("def show(x):"))

    def test_asks_stay_below_a_helper_cipher_function(self):
        out = normalize(
            "from steami import Radio\nsteami_radio = Radio()\n" + self.HELPER
            + "def caesar_cipher(text, shift, mode):\n    return text\n\nsteami_radio_asked.append(2)\n"
        )
        lines = out.splitlines()
        self.assertLess(lines.index("def caesar_cipher(text, shift, mode):"), lines.index("steami_radio_asked.append(2)"))


class PadNameTests(unittest.TestCase):
    """The pad blocks name their object after the pin: `steami_pad_p24` (steamicc/interfaces#130)."""

    def test_pad_named_after_its_pin(self):
        for name in ("pad_p24", "pad", "steami_pad"):
            with self.subTest(name=name):
                out = normalize(f"from steami import PAD_P24, Pad\n{name} = Pad(PAD_P24)\nprint({name}.read())\n")
                self.assertIn("steami_pad_p24 = Pad(PAD_P24)", out)
                self.assertIn("print(steami_pad_p24.read())", out)

    def test_two_pads_on_two_pins_are_both_named(self):
        out = normalize(
            "import steami\na = steami.Pad(steami.PAD_P24)\nb = steami.Pad(steami.PAD_P25)\nprint(a.read(), b.read())\n"
        )
        self.assertIn("steami_pad_p24 = steami.Pad(steami.PAD_P24)", out)
        self.assertIn("steami_pad_p25 = steami.Pad(steami.PAD_P25)", out)

    def test_two_pads_on_one_pin_are_not_renamed(self):
        out = normalize("from steami import PAD_P24, Pad\na = Pad(PAD_P24)\nb = Pad(PAD_P24)\nprint(a.read(), b.read())\n")
        self.assertIn("a = Pad(PAD_P24)", out)
        self.assertNotIn("steami_pad", out)

    def test_pad_with_a_computed_pin_is_not_renamed(self):
        out = normalize("from steami import Pad\np = 24\npad = Pad(p)\nprint(pad.read())\n")
        self.assertIn("pad = Pad(p)", out)


class CanonicalNamesGuardTests(unittest.TestCase):
    def test_global_declaration_blocks_rename(self):
        out = normalize("from steami import Screen\necran = Screen()\ndef f():\n    global ecran\n    ecran = 3\nf()\necran.clear()\n")
        self.assertIn("ecran = Screen()", out)
        self.assertNotIn("steami_screen", out)

    def test_nonlocal_declaration_blocks_rename(self):
        out = normalize("from steami import Led\nled = Led()\ndef f():\n    def g():\n        nonlocal led\n    led = 1\nf()\nled.on()\n")
        self.assertNotIn("steami_led", out)

    def test_parameter_with_same_name_is_skipped_by_the_rename(self):
        # The parameter is local to f: the rename leaves f alone (#188).
        out = normalize("from steami import Screen\necran = Screen()\ndef f(ecran):\n    return ecran\nf(1)\necran.clear()\n")
        self.assertIn("steami_screen = Screen()", out)
        self.assertIn("def f(ecran):\n    return ecran\n", out)
        self.assertIn("steami_screen.clear()", out)

    def test_module_attribute_constructor_two_instances(self):
        out = normalize("import steami\na = steami.Screen()\nb = steami.Screen()\na.clear()\nb.clear()\n")
        self.assertIn("a = steami.Screen()", out)
        self.assertNotIn("steami_screen", out)

    def test_module_attribute_constructor_single_instance(self):
        out = normalize("import steami\na = steami.Screen()\na.clear()\n")
        self.assertIn("steami_screen = steami.Screen()", out)

    def test_import_after_side_effect_stays_in_place(self):
        out = normalize("import sys\nsys.path.append('x')\nimport foo\nprint(foo)\n")
        self.assertEqual(out.splitlines()[:3], ["import sys", "sys.path.append('x')", "import foo"])


class ImportOrderTests(unittest.TestCase):
    def test_imports_follow_first_use(self):
        out = normalize("import time\nfrom steami import Temperature\nt = Temperature()\nwhile True:\n    print(t.read())\n    time.sleep(1)\n")
        self.assertEqual(out.splitlines()[:2], ["from steami import Temperature", "import utime"])


class SampleGapTests(unittest.TestCase):
    """Gaps between the samples and the code the blocks regenerate (steamicc/interfaces#130)."""

    def test_augmented_assignment_is_written_out(self):
        # The blocks write `x = x + 1` (change block, arithmetic block).
        src = "x = 7\ny = 2\nx += 1\nx += y + 1\nx -= y\nx *= 3\nx /= 2\nx %= 4\nprint(x)\n"
        out = normalize(src)
        for line in ("x = x + 1", "x = x + (y + 1)", "x = x - y", "x = x * 3", "x = x / 2", "x = x % 4"):
            self.assertIn(line + "\n", out)
        self.assertEqual(run(out), run(src))

    def test_augmented_assignment_of_a_parameter_is_kept(self):
        # The caller's list is extended in place: `liste = liste + autre` would not.
        src = "def ajoute(liste, autre):\n    liste += autre\nL = [1]\najoute(L, [2])\nprint(L)\n"
        out = normalize(src)
        self.assertIn("liste += autre", out)
        self.assertEqual(run(out), run(src))

    def test_augmented_assignment_of_a_bytearray_is_kept(self):
        src = "buf = bytearray(2)\nB = buf\nbuf += b'x'\nprint(B)\n"
        out = normalize(src)
        self.assertIn("buf += b'x'", out)
        self.assertEqual(run(out), run(src))

    def test_augmented_assignment_of_a_set_is_kept(self):
        src = "s = {1, 2}\nt = s\ns -= {1}\ns |= {3}\nprint(sorted(t))\n"
        out = normalize(src)
        self.assertIn("s -= {1}", out)
        self.assertEqual(run(out), run(src))

    def test_augmented_assignment_of_an_unknown_value_is_kept(self):
        out = normalize("x = foo()\nx += 1\n")
        self.assertIn("x += 1", out)

    def test_augmented_assignment_of_a_list_variable_is_kept(self):
        # A list grows in place: other names bound to it see the change.
        out = normalize("L = [1]\nM = L\nL += M\nprint(M)\n")
        self.assertIn("L += M", out)

    def test_repeat_loop_uses_the_name_of_the_repeat_block(self):
        # `for i in range(n)` without i in the loop is a repeat block: `for count in range(int(n))`.
        src = "n = 3\nfor i in range(n):\n    for j in range(2):\n        print('x')\nfor k in range(4):\n    print(n)\n"
        out = normalize(src)
        self.assertIn("for count2 in range(int(n)):\n    for count in range(2):\n", out)
        self.assertIn("for count3 in range(4):\n", out)
        self.assertEqual(run(out), run(src))

    def test_repeat_loop_name_avoids_the_names_of_the_program(self):
        out = normalize("count = 1\nfor i in range(2):\n    print(count)\n")
        self.assertIn("for count2 in range(2):", out)

    def test_repeat_loop_already_named_count_keeps_its_name(self):
        # The loop's own name is not a variable of the blocks: `count` stays `count`.
        out = normalize("for count in range(3):\n    print('x')\n")
        self.assertIn("for count in range(3):", out)
        self.assertNotIn("count2", out)

    def test_successive_repeat_loops_named_count_are_numbered_in_order(self):
        src = "for count in range(2):\n    print('a')\nfor i in range(3):\n    print('b')\n"
        out = normalize(src)
        self.assertIn("for count in range(2):", out)
        self.assertIn("for count2 in range(3):", out)

    def test_nested_repeat_loops_named_count_number_the_inner_one_first(self):
        # The generator writes the body before the name: the inner loop is `count`.
        src = "for count2 in range(2):\n    for count in range(3):\n        print('x')\n"
        out = normalize(src)
        self.assertIn("for count2 in range(2):\n    for count in range(3):\n", out)
        src = "for count in range(2):\n    for count2 in range(3):\n        print('x')\n"
        self.assertIn("for count2 in range(2):\n    for count in range(3):\n", normalize(src))

    def test_user_variable_named_count_pushes_the_loop_to_count2(self):
        out = normalize("count = 1\nfor count2 in range(2):\n    print(count)\n")
        self.assertIn("for count2 in range(2):", out)

    def test_loop_variable_used_after_the_loop_is_kept(self):
        out = normalize("for i in range(2):\n    print('x')\nprint(i)\n")
        self.assertIn("for i in range(2):", out)

    def test_discarded_value_uses_the_name_of_the_blocks(self):
        # `_` is reserved by the blocks, which write `_2`.
        out = normalize("from steami import Buttons\nb = Buttons()\nb.get_presses('A')\n_ = 3\n")
        self.assertIn("_2 = steami_buttons.get_presses('A')", out)
        self.assertIn("_2 = 3", out)
        self.assertNotIn("_ =", out)

    def test_discard_name_is_kept_when_it_names_a_function(self):
        out = normalize("def _():\n    return 1\n_ = _()\nprint(_)\n")
        self.assertIn("def _():", out)
        self.assertNotIn("_2", out)

    def test_global_with_several_names_is_split(self):
        # The global block holds one name.
        src = "a = 0\nb = 0\n\ndef f():\n    global a, b\n    a = 1\n    b = 2\nf()\nprint(a, b)\n"
        out = normalize(src)
        self.assertIn("    global a\n    global b\n", out)
        self.assertEqual(run(out), run(src))


class SteamiInitTests(unittest.TestCase):
    """The blocks create the STeaMi objects first, the screen first (steamicc/interfaces#130)."""

    def test_begin_statement_of_a_sensor_is_dropped(self):
        out = normalize("from steami import Distance\nd = Distance()\nd.begin()\nprint(d.read())\n")
        self.assertNotIn("begin()", out)

    def test_begin_of_the_screen_is_kept(self):
        out = normalize("from steami import Screen\ns = Screen()\ns.begin()\ns.clear()\n")
        self.assertIn("steami_screen = Screen()\nsteami_screen.begin()\n", out)

    def test_begin_used_as_a_value_is_kept(self):
        out = normalize("from steami import Distance\nd = Distance()\nwhile not d.begin():\n    pass\n")
        self.assertIn("steami_distance.begin()", out)

    def test_objects_follow_the_imports_screen_first_then_by_first_use(self):
        src = (
            "from steami import Light, Color, Screen\n"
            "import utime\n"
            "PAUSE = 10\n"
            "l = Light()\n"
            "c = Color()\n"
            "s = Screen()\n"
            "s.begin()\n"
            "while True:\n"
            "    r, v, b = c.read()\n"
            "    print(l.read(), r)\n"
            "    s.clear()\n"
            "    utime.sleep_ms(PAUSE)\n"
        )
        lines = normalize(src).splitlines()
        start = lines.index("steami_screen = Screen()")
        self.assertEqual(
            lines[start:start + 5],
            ["steami_screen = Screen()", "steami_screen.begin()", "steami_color = Color()", "steami_light = Light()", "PAUSE = 10"],
        )

    def test_objects_are_not_moved_above_a_board_call(self):
        # The screen depends on the release probed by Steami.begin().
        src = "from steami import Screen, Steami\nSteami.begin('V1b')\ns = Screen()\ns.begin()\ns.clear()\n"
        lines = normalize(src).splitlines()
        self.assertLess(lines.index("Steami.begin('V1b')"), lines.index("steami_screen = Screen()"))

    def test_objects_are_not_moved_above_a_statement_with_effects(self):
        src = "import gc\nfrom steami import Screen\ngc.collect()\ns = Screen()\ns.begin()\ns.clear()\n"
        lines = normalize(src).splitlines()
        self.assertLess(lines.index("gc.collect()"), lines.index("steami_screen = Screen()"))

    def test_objects_move_above_constants_and_functions(self):
        src = "from steami import Screen\nN = 2 * 3\n\ndef f():\n    return N\ns = Screen()\ns.begin()\ns.clear()\nprint(f())\n"
        lines = normalize(src).splitlines()
        # The blocks write the functions right after the objects (steamicc/interfaces#134).
        self.assertEqual(
            lines[1:7], ["steami_screen = Screen()", "steami_screen.begin()", "", "def f():", "    return N", "N = 2 * 3"]
        )

    def test_objects_are_ordered_as_the_blocks_generate_them(self):
        # steamicc/interfaces#145: the blocks generate the start block, then the
        # functions, then the forever loops; each object is declared at its first use.
        src = (
            "from steami import Battery, Led\nled = Led()\nbat = Battery()\n\n"
            "def allumer():\n    led.on(Led.RED)\n"
            "if not bat.begin():\n    print(str(bat.error()))\n    while True:\n        pass\n"
            "while True:\n    allumer()\n"
        )
        lines = normalize(src).splitlines()
        self.assertLess(lines.index("steami_battery = Battery()"), lines.index("steami_led = Led()"))

    def test_objects_of_the_forever_loop_come_after_those_of_the_functions(self):
        src = (
            "from steami import Battery, Led\nled = Led()\nbat = Battery()\n\n"
            "def mesurer():\n    return bat.current()\n"
            "while True:\n    led.on(Led.RED)\n    print(str(mesurer()))\n"
        )
        lines = normalize(src).splitlines()
        self.assertLess(lines.index("steami_battery = Battery()"), lines.index("steami_led = Led()"))
        # Scratch toolbox: the forever loop is inside the start block, before the functions.
        lines = SteamiNormalizer(toolbox="scratch").normalize(src).splitlines()
        self.assertLess(lines.index("steami_led = Led()"), lines.index("steami_battery = Battery()"))

    def test_several_forever_loops_keep_their_order(self):
        # steamicc/interfaces#146: py2vitta lays the forever blocks out in source order,
        # so the loops are generated in that order and the objects of the first loop
        # are declared first.
        src = (
            "from steami import Battery, Led\nbat = Battery()\nled = Led()\n"
            "while True:\n    led.on(Led.RED)\n    break\n"
            "while True:\n    print(str(bat.current()))\n"
        )
        lines = normalize(src).splitlines()
        self.assertLess(lines.index("steami_led = Led()"), lines.index("steami_battery = Battery()"))
        self.assertLess(lines.index("    steami_led.on(Led.RED)"), lines.index("    print(str(steami_battery.current()))"))

    def test_begin_in_a_loop_or_a_function_is_kept(self):
        src = "from steami import Distance\nd = Distance()\n\ndef f():\n    d.begin()\nwhile True:\n    d.begin()\n    f()\n"
        out = normalize(src)
        self.assertEqual(out.count("steami_distance.begin()"), 2)

    def test_begin_statement_is_dropped_with_keep_diagnostics(self):
        # A bare begin() is the start of the sensor, not a diagnostic.
        out = SteamiNormalizer(keep_diagnostics=True).normalize("from steami import Distance\nd = Distance()\nd.begin()\nprint(d.read())\n")
        self.assertNotIn("begin()", out)

    def test_begin_statement_is_kept_when_the_program_reads_the_error(self):
        # steamicc/interfaces#134: without begin(), error() says "not started".
        src = (
            "from steami import Microphone\nm = Microphone()\nm.begin()\n"
            "if m.error() != '':\n    print('pas de micro')\nprint(m.read())\n"
        )
        out = normalize(src)
        self.assertIn("steami_microphone = Microphone()\nsteami_microphone.begin()\nif steami_microphone.error() != '':", out)

    def test_begin_statement_is_kept_for_chip_and_is_available(self):
        for read in ("print(h.chip())", "print(h.is_available())", "print(h.status())"):
            out = normalize(f"from steami import Humidity\nh = Humidity()\nh.begin()\n{read}\n")
            self.assertIn("steami_humidity.begin()", out, read)

    def test_kept_begin_statement_keeps_the_objects_after_it_in_place(self):
        # begin() starts the sensor: an object after it is not created before it.
        src = (
            "from steami import Microphone, Screen\nm = Microphone()\nm.begin()\n"
            "s = Screen()\ns.begin()\ns.title(m.error())\n"
        )
        self.assertEqual(
            normalize(src).splitlines()[2:6],
            ["steami_microphone = Microphone()", "steami_microphone.begin()", "steami_screen = Screen()", "steami_screen.begin()"],
        )

    def test_objects_are_not_moved_above_a_wait(self):
        # The screen lights up after the press, not before.
        for wait in ("b.wait_for_press()", "c.calibrate()", "g.read(1000)"):
            src = (
                "from steami import Buttons, Compass, Gesture, Screen\nb = Buttons()\nc = Compass()\ng = Gesture()\n"
                f"{wait}\ns = Screen()\ns.begin()\ns.clear()\n"
            )
            lines = normalize(src).splitlines()
            wait_line = next(line for line in lines if wait.split(".")[1] in line)
            self.assertLess(lines.index(wait_line), lines.index("steami_screen = Screen()"), wait)

    def test_begin_statement_is_kept_when_a_status_is_read_through_another_name(self):
        # The object may reach error() under any name: a parameter, an element...
        src = (
            "from steami import Microphone\nm = Microphone()\nm.begin()\n"
            "def montrer(c):\n    print(c.error())\nmontrer(m)\n"
        )
        self.assertIn("steami_microphone.begin()", normalize(src))
        src = "from steami import Humidity\ncapteurs = [Humidity()]\nh = Humidity()\nh.begin()\nprint(capteurs[0].chip())\n"
        self.assertIn("h.begin()", normalize(src))

    def test_begin_statement_is_kept_when_the_board_reports_errors(self):
        # Steami.last_error(), print_info() and calibrated() tell what begin() found.
        for read in ("print(Steami.last_error())", "print(Steami.calibrated('lis2mdl'))"):
            src = f"from steami import Distance, Steami\nd = Distance()\nd.begin()\n{read}\nprint(d.read())\n"
            self.assertIn("steami_distance.begin()", normalize(src), read)
        # print_info() has its block (steamicc/interfaces#157): it stays, with its begin.
        src = "from steami import Distance, Steami\nd = Distance()\nd.begin()\nSteami.print_info()\nprint(d.read())\n"
        self.assertIn("steami_distance.begin()\nSteami.print_info()", normalize(src))

    def test_print_info_is_kept_as_its_block_writes_it(self):
        # Dropping it removed what the program prints (stockage/calibration-appliquee).
        for src in ("from steami import Steami\nSteami.print_info()\n",
                    "import steami\nsteami.Steami.print_info()\n"):
            self.assertIn("Steami.print_info()", normalize(src), src)

    def test_begin_statement_is_dropped_when_another_sensor_reads_its_status(self):
        src = (
            "from steami import Distance, Microphone\nd = Distance()\nd.begin()\nm = Microphone()\nm.begin()\n"
            "print(m.error(), d.read())\n"
        )
        out = normalize(src)
        self.assertNotIn("steami_distance.begin()", out)
        self.assertIn("steami_microphone.begin()", out)

    def test_stripped_begin_guard_keeps_the_start_when_the_error_is_read(self):
        src = (
            "from steami import Microphone\nm = Microphone()\n"
            "if not m.begin():\n    print('pas de micro')\n"
            "while True:\n    print(m.error())\n"
        )
        out = normalize(src)
        self.assertIn("steami_microphone.begin()\nwhile True:", out)
        self.assertNotIn("pas de micro", out)

    def test_stripped_begin_guard_without_status_read_leaves_no_begin(self):
        src = "from steami import Microphone\nm = Microphone()\nif not m.begin():\n    print('pas de micro')\nprint(m.read())\n"
        self.assertNotIn("begin()", normalize(src))

    def test_begin_result_is_kept_in_an_assignment(self):
        # `ok = g.begin()` is False on a board without the sensor: not True.
        out = normalize("from steami import Gesture\ng = Gesture()\nok = g.begin()\nprint(ok)\n")
        self.assertIn("ok = steami_gesture.begin()", out)

    def test_objects_go_above_the_method_calls_of_the_objects(self):
        # steamicc/interfaces#134: creating an object touches no hardware.
        src = (
            "from steami import Led, Microphone, Screen\ns = Screen()\ns.begin()\nl = Led()\n"
            "l.off(Led.BLUE)\nm = Microphone()\nm.set_window(10)\nprint(m.read())\n"
        )
        lines = normalize(src).splitlines()
        self.assertEqual(
            lines[3:8],
            ["steami_screen = Screen()", "steami_screen.begin()", "steami_led = Led()",
             "steami_microphone = Microphone()", "steami_led.off(Led.BLUE)"],
        )

    def test_functions_follow_the_objects_as_the_blocks_write_them(self):
        src = (
            "from steami import Screen\nN = 3\ns = Screen()\ns.begin()\nprint(N)\n"
            "def f(a, b=2, c=None):\n    return N + a\nprint(f(1))\n"
        )
        lines = normalize(src).splitlines()
        self.assertEqual(lines[1:4], ["steami_screen = Screen()", "steami_screen.begin()", ""])
        self.assertEqual(lines[4], "def f(a, b=2, c=None):")
        self.assertIn("N = 3\nprint(N)\nprint(f(1))", normalize(src))

    def test_function_whose_default_is_a_variable_stays_in_place(self):
        src = "X = 1\nprint(X)\ndef f(a=X):\n    return a\nprint(f())\n"
        self.assertEqual(normalize(src), src.replace("\ndef", "\n\ndef"))

    def test_function_defined_twice_stays_in_place(self):
        src = "def f():\n    return 1\nprint(f())\n\ndef f():\n    return 2\nprint(f())\n"
        self.assertEqual(normalize(src), src)

    def test_decorated_function_stays_in_place(self):
        src = "import micropython\nprint(1)\n\n@micropython.native\ndef f():\n    return 1\n"
        self.assertEqual(normalize(src), src)

    def test_object_on_a_computed_argument_stays_in_place(self):
        out = normalize("from steami import Pad\np = 24\npad = Pad(p)\nprint(pad.read())\n")
        self.assertEqual(out.splitlines()[1:3], ["p = 24", "pad = Pad(p)"])


class ScreenCallTests(unittest.TestCase):
    """Screen calls written as the blocks write them (steamicc/interfaces#130)."""

    HEAD = "from steami import Screen\ns = Screen()\nh = 3\n"

    def screen(self, line: str) -> str:
        return normalize(self.HEAD + line + "\n").splitlines()[-1]

    def test_gauge_and_graph_bounds_are_positional(self):
        self.assertEqual(self.screen("s.gauge(h, min_val=0, max_val=100)"), "steami_screen.gauge(h, 0, 100)")
        self.assertEqual(self.screen("s.gauge(h)"), "steami_screen.gauge(h, 0, 100)")
        self.assertEqual(self.screen("s.gauge(h, max_val=50, color=1)"), "steami_screen.gauge(h, 0, 50, color=1)")
        self.assertEqual(self.screen("s.graph([h], min_val=950, max_val=1050)"), "steami_screen.graph([h], 950, 1050)")
        self.assertEqual(self.screen("s.graph([h], 5)"), "steami_screen.graph([h], 5, 100)")

    def test_bar_maximum_is_written(self):
        self.assertEqual(self.screen("s.bar(h)"), "steami_screen.bar(h, 100)")
        self.assertEqual(self.screen("s.bar(h, max_val=50)"), "steami_screen.bar(h, 50)")
        self.assertEqual(self.screen("s.bar(h, y_offset=4)"), "steami_screen.bar(h, y_offset=4)")

    def test_gauge_with_an_option_without_block_is_kept(self):
        self.assertEqual(self.screen("s.gauge(h, arc_width=4)"), "steami_screen.gauge(h, arc_width=4)")

    def test_dynamic_subtitle_is_split_into_lines(self):
        self.assertEqual(self.screen("s.subtitle(str(h))"), "steami_screen.subtitle(*str(str(h)).split('\\n'))")
        # A text drawn on one line (with its line break) stays one line.
        self.assertEqual(self.screen("s.subtitle('a\\nb')"), "steami_screen.subtitle('a\\nb')")
        self.assertEqual(self.screen("s.subtitle('ab')"), "steami_screen.subtitle('ab')")

    def test_subtitle_of_several_lines_is_one_text_split_into_lines(self):
        # steamicc/interfaces#134: the block draws one text, line by line.
        self.assertEqual(self.screen("s.subtitle('a', 'b')"), "steami_screen.subtitle(*str('a\\nb').split('\\n'))")
        self.assertEqual(
            self.screen("s.subtitle('Pas de jauge', s.error())"),
            "steami_screen.subtitle(*str('Pas de jauge\\n' + str(steami_screen.error())).split('\\n'))",
        )
        self.assertEqual(
            self.screen("s.subtitle(h, 'b', str(h))"),
            "steami_screen.subtitle(*str(str(h) + '\\nb\\n' + str(h)).split('\\n'))",
        )

    def test_subtitle_line_that_is_a_concatenation_is_chained_flat(self):
        # steamicc/interfaces#144: `'a\n' + ('b' + str(h))` makes a math_arithmetic block
        # with text operands, which Blockly refuses; the chain is written flat.
        self.assertEqual(
            self.screen("s.subtitle('a', 'b: ' + str(h) + ' u')"),
            "steami_screen.subtitle(*str('a\\nb: ' + str(h) + ' u').split('\\n'))",
        )
        self.assertEqual(
            self.screen("s.subtitle('x' + str(h), 'y' + str(h))"),
            "steami_screen.subtitle(*str('x' + str(h) + '\\ny' + str(h)).split('\\n'))",
        )

    def test_subtitle_with_a_line_break_in_a_text_is_left_as_written(self):
        # Each argument is one line: 'a\\nb' is drawn on one line, not split.
        self.assertEqual(self.screen("s.subtitle('a\\nb', 'c')"), "steami_screen.subtitle('a\\nb', 'c')")
        self.assertEqual(self.screen("s.subtitle(h, 'a\\nb')"), "steami_screen.subtitle(h, 'a\\nb')")

    def test_subtitle_of_several_lines_draws_the_same_lines(self):
        # The screen draws each line as a text.
        src = "lines = []\nh = 3\ndef subtitle(*a):\n    lines.extend(str(x) for x in a)\n"
        for call in ("subtitle('a', 'b')", "subtitle('Pas de jauge', h)", "subtitle(h, 'b', str(h))",
                     "subtitle('a', 'b: ' + str(h) + ' u', 'x' + str(h))"):
            out = SteamiNormalizer().normalize(
                "from steami import Screen\ns = Screen()\nh = 3\ns." + call + "\n"
            ).splitlines()[-1].replace("steami_screen.", "")
            self.assertEqual(run(src + "subtitle(" + out.split("(", 1)[1] + "\nprint(lines)\n"),
                             run(src + call + "\nprint(lines)\n"), call)

    def test_value_unit_is_a_keyword_as_the_block_writes_it(self):
        # The screen draws no unit for None as for '' (steamicc/interfaces#134).
        self.assertEqual(self.screen("s.value('ON')"), "steami_screen.value('ON', unit='')")
        self.assertEqual(self.screen("s.value(h, 'C')"), "steami_screen.value(h, unit='C')")
        self.assertEqual(self.screen("s.value(h, unit='C')"), "steami_screen.value(h, unit='C')")
        # The label has an input of the block since steamicc/interfaces#164.
        self.assertEqual(self.screen("s.value(h, label='T')"), "steami_screen.value(h, unit='', label='T')")
        self.assertEqual(self.screen("s.value(h, scale=3)"), "steami_screen.value(h, scale=3)")

    def test_menu_selection_is_a_keyword(self):
        self.assertEqual(self.screen("s.menu(['a', 'b'], h)"), "steami_screen.menu(['a', 'b'], selected=h)")
        self.assertEqual(self.screen("s.menu(['a', 'b'], selected=h)"), "steami_screen.menu(['a', 'b'], selected=h)")
        self.assertEqual(self.screen("s.menu(['a', 'b'])"), "steami_screen.menu(['a', 'b'], selected=0)")


class ScreenColorTests(unittest.TestCase):
    """The colour input and the « plein » box of the drawing blocks: color= and fill=
    written as the blocks write them, by keyword, colour first (steamicc/interfaces#151)."""

    HEAD = "from steami import Screen\nfrom steami_screen import RED, WHITE\ns = Screen()\nh = 3\n"

    def screen(self, line: str) -> str:
        normalizer = SteamiNormalizer()
        out = normalizer.normalize(self.HEAD + line + "\n").splitlines()[-1]
        self.assertEqual(normalizer.dropped, [], line)
        return out

    def test_shape_colour_and_fill_are_keywords(self):
        self.assertEqual(self.screen("s.rect(1, 2, 3, 4, RED, fill=True)"),
                         "steami_screen.rect(1, 2, 3, 4, color=RED, fill=True)")
        self.assertEqual(self.screen("s.rect(1, 2, 3, 4, RED, True)"),
                         "steami_screen.rect(1, 2, 3, 4, color=RED, fill=True)")
        self.assertEqual(self.screen("s.rect(1, 2, 3, 4, fill=True, color=RED)"),
                         "steami_screen.rect(1, 2, 3, 4, color=RED, fill=True)")
        self.assertEqual(self.screen("s.circle(1, 2, 3, RED)"), "steami_screen.circle(1, 2, 3, color=RED)")
        self.assertEqual(self.screen("s.circle(1, 2, 3, fill=True)"), "steami_screen.circle(1, 2, 3, fill=True)")
        self.assertEqual(self.screen("s.line(1, 2, 3, 4, RED)"), "steami_screen.line(1, 2, 3, 4, color=RED)")

    def test_fill_false_is_the_default_of_rect_and_circle(self):
        # The box unticked writes nothing: fill=False is the library default.
        self.assertEqual(self.screen("s.rect(1, 2, 3, 4, fill=False)"), "steami_screen.rect(1, 2, 3, 4)")
        self.assertEqual(self.screen("s.circle(1, 2, 3, WHITE, False)"), "steami_screen.circle(1, 2, 3, color=WHITE)")

    def test_triangle_always_writes_fill(self):
        # The triangle block writes fill= whatever its choice (vide or plein).
        self.assertEqual(self.screen("s.triangle(1, 2, 3, 4, 5, 6)"),
                         "steami_screen.triangle(1, 2, 3, 4, 5, 6, fill=False)")
        self.assertEqual(self.screen("s.triangle(1, 2, 3, 4, 5, 6, RED, True)"),
                         "steami_screen.triangle(1, 2, 3, 4, 5, 6, color=RED, fill=True)")
        self.assertEqual(self.screen("s.triangle(1, 2, 3, 4, 5, 6, fill=h > 2, color=RED)"),
                         "steami_screen.triangle(1, 2, 3, 4, 5, 6, color=RED, fill=h > 2)")

    def test_rgb_colour_stays_a_tuple(self):
        self.assertEqual(self.screen("s.rect(1, 2, 3, 4, (255, 165, 0), fill=True)"),
                         "steami_screen.rect(1, 2, 3, 4, color=(255, 165, 0), fill=True)")
        out = normalize(self.HEAD + "ORANGE = (255, 165, 0)\ns.circle(1, 2, 3, ORANGE)\n")
        self.assertIn("ORANGE = (255, 165, 0)", out)

    def test_text_position_and_colour_are_keywords(self):
        self.assertEqual(self.screen("s.text('a')"), "steami_screen.text('a', at='CENTER')")
        self.assertEqual(self.screen("s.text('a', 'N')"), "steami_screen.text('a', at='N')")
        self.assertEqual(self.screen("s.text('a', 'N', WHITE)"), "steami_screen.text('a', at='N', color=WHITE)")
        self.assertEqual(self.screen("s.text('a', color=RED)"), "steami_screen.text('a', at='CENTER', color=RED)")
        self.assertEqual(self.screen("s.text('a', (1, 2), RED)"), "steami_screen.text('a', at=(1, 2), color=RED)")
        # A scale has no block: the call is left as written.
        self.assertEqual(self.screen("s.text('a', 'N', RED, 2)"), "steami_screen.text('a', 'N', RED, 2)")

    def test_value_and_gauge_colour_is_a_keyword(self):
        self.assertEqual(self.screen("s.value('ON', color=RED)"), "steami_screen.value('ON', unit='', color=RED)")
        self.assertEqual(self.screen("s.value(h, 'C', color=RED)"), "steami_screen.value(h, unit='C', color=RED)")
        self.assertEqual(self.screen("s.gauge(h, 0, 10, RED)"), "steami_screen.gauge(h, 0, 10, color=RED)")
        self.assertEqual(self.screen("s.gauge(h, color=RED)"), "steami_screen.gauge(h, 0, 100, color=RED)")

    def test_keywords_with_side_effects_keep_their_order(self):
        # Reordering would change which call runs first.
        self.assertEqual(self.screen("s.rect(1, 2, 3, 4, fill=f(), color=g())"),
                         "steami_screen.rect(1, 2, 3, 4, fill=f(), color=g())")
        self.assertEqual(self.screen("s.gauge(h, color=g(), max_val=f())"),
                         "steami_screen.gauge(h, color=g(), max_val=f())")
        self.assertEqual(self.screen("s.value(h, color=g(), unit=f())"), "steami_screen.value(h, color=g(), unit=f())")

    def test_calls_without_colour_are_unchanged(self):
        for line, out in (
            ("s.rect(1, 2, 3, 4)", "steami_screen.rect(1, 2, 3, 4)"),
            ("s.circle(1, 2, 3)", "steami_screen.circle(1, 2, 3)"),
            ("s.line(1, 2, 3, 4)", "steami_screen.line(1, 2, 3, 4)"),
            ("s.value(h, 'C')", "steami_screen.value(h, unit='C')"),
            ("s.gauge(h, 0, 10)", "steami_screen.gauge(h, 0, 10)"),
            ("s.text('a', at=(s.u(1), s.u(2)))", "steami_screen.text('a', at=(steami_screen.u(1), steami_screen.u(2)))"),
        ):
            self.assertEqual(self.screen(line), out)

    def test_named_colour_draws_the_same(self):
        # Keyword or position: the library receives the same colour and fill.
        src = ("calls = []\ndef rect(x, y, w, h, color=(255, 255, 255), fill=False):\n"
               "    calls.append((x, y, w, h, color, fill))\nRED = (255, 85, 85)\n")
        for call in ("rect(1, 2, 3, 4, RED, True)", "rect(1, 2, 3, 4, fill=False)", "rect(1, 2, 3, 4, RED)"):
            out = SteamiNormalizer().normalize(self.HEAD + "s." + call + "\n").splitlines()[-1]
            out = out.replace("steami_screen.", "")
            self.assertEqual(run(src + out + "\nprint(calls)\n"), run(src + call + "\nprint(calls)\n"), call)


class MachinePinTests(unittest.TestCase):
    """`from machine import Pin` written as the pin blocks write it (steamicc/interfaces#134)."""

    def test_output_pin_is_named_after_its_pin(self):
        out = normalize("from machine import Pin\nled = Pin('P0', Pin.OUT)\nled.on()\nled.off()\n")
        self.assertEqual(out, "import machine\np0 = machine.Pin('P0', machine.Pin.OUT)\np0.on()\np0.off()\n")

    def test_input_pin_with_pull_up(self):
        out = normalize("from machine import Pin\ncontact = Pin('P1', Pin.IN, Pin.PULL_UP)\nprint(contact.value())\n")
        self.assertIn("p1 = machine.Pin('P1', machine.Pin.IN, machine.Pin.PULL_UP)\nprint(p1.value())", out)

    def test_other_names_of_machine_stay_imported(self):
        out = normalize("from machine import PWM, Pin\nled = Pin('P0', Pin.OUT)\npwm = PWM(led)\n")
        self.assertIn("from machine import PWM\n", out)
        self.assertIn("import machine\n", out)
        self.assertIn("pwm = PWM(p0)", out)

    def test_taken_name_or_shared_pin_keeps_the_variable(self):
        out = normalize("from machine import Pin\np0 = 3\nled = Pin('P0', Pin.OUT)\nled.on()\n")
        self.assertIn("led = machine.Pin('P0', machine.Pin.OUT)", out)
        out = normalize("from machine import Pin\na = Pin('P0', Pin.OUT)\nb = Pin('P0', Pin.IN)\n")
        self.assertIn("a = machine.Pin('P0', machine.Pin.OUT)", out)
        self.assertIn("b = machine.Pin('P0', machine.Pin.IN)", out)

    def test_pin_name_used_otherwise_is_left_alone(self):
        src = "from machine import Pin\nP = Pin\nled = P('P0', Pin.OUT)\n"
        self.assertEqual(normalize(src), src)

    def test_pins_are_declared_in_the_order_of_first_use(self):
        src = "from machine import Pin\nled = Pin('P0', Pin.OUT)\ncontact = Pin('P1', Pin.IN)\nprint(contact.value())\nled.on()\n"
        self.assertIn("p1 = machine.Pin('P1', machine.Pin.IN)\np0 = machine.Pin('P0', machine.Pin.OUT)\n", normalize(src))

    def test_conditional_print_is_a_text(self):
        # The print block writes str() around a value that is not a text block.
        self.assertIn("print(str('a' if x == 0 else 'b'))", normalize("x = 1\nprint('a' if x == 0 else 'b')\n"))


class StatementAfterLoopTests(unittest.TestCase):
    """code2blocks moves every top-level statement into the start block: one written
    after a forever loop would run before it. --strict reports it (steamicc/interfaces#148)."""

    LOOP = "while True:\n    led.toggle(Led.RED)\n    n = n + 1\n    if n >= 3:\n        break\n"
    HEAD = "from steami import Led\nimport utime\nled = Led()\nn = 0\n"

    def reported(self, source, toolbox="vittascience"):
        normalizer = SteamiNormalizer(toolbox=toolbox)
        normalizer.normalize(source)
        return normalizer.dropped

    def test_statement_between_loops_is_reported(self):
        got = self.reported(self.HEAD + self.LOOP + "print('fin')\n" + self.LOOP)
        self.assertEqual(len(got), 1)
        self.assertIn("statement_after_loop: print('fin')", got[0])
        self.assertIn("run it before the first forever loop", got[0])

    def test_statement_after_the_last_loop_is_reported(self):
        got = self.reported(self.HEAD + self.LOOP + "print('fin')\n")
        self.assertEqual(len(got), 1)

    def test_nothing_after_the_loop_stays_ok(self):
        self.assertEqual(self.reported(self.HEAD + self.LOOP), [])
        self.assertEqual(self.reported(self.HEAD + self.LOOP + self.LOOP), [])

    def test_statement_before_the_loop_stays_ok(self):
        self.assertEqual(self.reported(self.HEAD + "print('debut')\n" + self.LOOP), [])

    def test_function_and_import_after_the_loop_stay_ok(self):
        got = self.reported(self.HEAD + self.LOOP + "def f():\n    print(1)\n")
        self.assertEqual(got, [])
        got = self.reported(self.HEAD + self.LOOP + "import math\n")
        self.assertEqual(got, [])

    def test_scratch_toolbox_keeps_the_loop_in_the_start_block(self):
        self.assertEqual(self.reported(self.HEAD + self.LOOP + "print('fin')\n", toolbox="scratch"), [])


class DroppedArgumentTests(unittest.TestCase):
    """A screen colour that no block writes: py2vitta says so instead of drawing in
    white without a word (steamicc/interfaces#134)."""

    def test_color_of_a_screen_call_without_colour_input_is_reported(self):
        normalizer = SteamiNormalizer()
        normalizer.normalize(
            "from steami import Screen\nfrom steami_screen import BLUE\ns = Screen()\n"
            "s.title('a', color=BLUE)\ns.bar(3, 10, color=BLUE)\ns.value('ON', color=BLUE)\n"
        )
        self.assertEqual(
            normalizer.dropped,
            [
                "dropped_argument: color=BLUE of steami_screen.title() has no block",
                "dropped_argument: color=BLUE of steami_screen.bar() has no block",
            ],
        )

    def test_call_without_color_reports_nothing(self):
        normalizer = SteamiNormalizer()
        normalizer.normalize("from steami import Screen\ns = Screen()\ns.value(3, unit='C')\n")
        self.assertEqual(normalizer.dropped, [])

    def test_dropped_argument_fails_strict(self):
        result = {
            "input": "a.py", "output": "o.py", "blockCount": 1,
            "generic": ["dropped_argument: color=BLUE of steami_screen.value() has no block"],
            "regenError": None, "verify": {"synced": True}, "normalizedCode": "a", "regenCode": "a",
            "xml": "", "equal": True,
        }
        out = io.StringIO()
        with mock.patch.object(py2vitta, "convert_files", return_value=[result]), \
                mock.patch.object(sys, "argv", ["py2vitta", "a.py", "--strict"]), contextlib.redirect_stdout(out):
            self.assertEqual(py2vitta.main(), 1)
        self.assertIn("[WARN] a.py", out.getvalue())
        self.assertIn("! dropped_argument: color=BLUE", out.getvalue())


class RunnerRetryTests(unittest.TestCase):
    """A Node runner that fails before any result (Chrome not ready) is run once more:
    the CI of the samples once lost a whole batch to it (steamicc/interfaces#130)."""

    @staticmethod
    def completed(code, stdout="", stderr=""):
        return mock.Mock(returncode=code, stdout=stdout, stderr=stderr)

    def test_failed_phase_is_run_once_more(self):
        runs = [self.completed(1, stderr="Vittascience STeaMi ready timed out"), self.completed(0, stdout="[1]")]
        err = io.StringIO()
        with mock.patch.object(py2vitta.subprocess, "run", side_effect=runs) as run, contextlib.redirect_stderr(err):
            self.assertEqual(py2vitta.run_runner_phase(["node", "r.mjs"], {}, "convert"), [1])
        self.assertEqual(run.call_count, 2)
        self.assertIn("ready timed out", err.getvalue())
        self.assertIn("convert phase failed (exit 1), running it once more", err.getvalue())

    def test_server_and_devtools_ports_differ(self):
        # Two ports picked one after the other may be the same one: the editor's
        # server would then answer the DevTools requests (404) until the timeout.
        for _ in range(50):
            http_port, debug_port = py2vitta.find_free_ports(2)
            self.assertNotEqual(http_port, debug_port)

    def test_phase_failing_twice_stops_the_conversion(self):
        runs = [self.completed(1, stderr="a"), self.completed(1, stderr="b")]
        with mock.patch.object(py2vitta.subprocess, "run", side_effect=runs), \
                contextlib.redirect_stderr(io.StringIO()), self.assertRaises(RuntimeError) as raised:
            py2vitta.run_runner_phase(["node", "r.mjs"], {}, "convert")
        self.assertIn("Conversion failed (exit 1)", str(raised.exception))


class LastSamplesTests(unittest.TestCase):
    """The last gaps of the samples (steamicc/interfaces#164)."""

    def test_module_augmented_assignment_is_written_out_beside_a_parameter_of_the_same_name(self):
        # The parameter is a local name of its function: the variable of the module
        # only ever holds a number (activites/clap-led).
        src = ("def dessiner(n):\n    print('n = ' + str(n))\n"
               "n = 0\nfor i in range(3):\n    n += 1\n    dessiner(n)\nprint(n)\n")
        out = normalize(src)
        self.assertIn("    n = n + 1\n", out)
        self.assertEqual(run(out), run(src))

    def test_augmented_assignment_of_a_parameter_is_still_kept(self):
        src = ("def ajoute(n, autre):\n    n += autre\n    return n\n"
               "n = 0\nn += 1\nprint(ajoute([1], [2]), n)\n")
        out = normalize(src)
        self.assertIn("    n += autre\n", out)
        self.assertIn("\nn = n + 1\n", out)
        self.assertEqual(run(out), run(src))

    def test_module_augmented_assignment_is_kept_when_a_function_binds_the_global(self):
        src = ("def f():\n    global n\n    n = [1]\n"
               "def g(n):\n    return n\n"
               "n = 0\nf()\nm = n\nn += m\nprint(m, g(1))\n")
        out = normalize(src)
        self.assertIn("\nn += m\n", out)
        self.assertEqual(run(out), run(src))

    def test_imports_follow_the_order_the_blocks_generate(self):
        # The start block, then the functions, then the forever loops; creating an
        # object is not a use: its block imports the class where it is first used.
        src = (
            "from steami import Led, Microphone, Screen\n"
            "ecran = Screen()\necran.begin()\nleds = Led()\nmicro = Microphone()\n"
            "def dessiner():\n    ecran.clear()\n    ecran.show()\n"
            "leds.off(Led.BLUE)\n"
            "while True:\n    if micro.is_loud():\n        dessiner()\n"
        )
        out = normalize(src)
        self.assertEqual(out.splitlines()[:3],
                         ["from steami import Led", "from steami import Screen", "from steami import Microphone"])

    def test_imports_of_objects_used_in_the_loop_follow_the_loop(self):
        src = (
            "from steami import Buttons, Compass\n"
            "boussole = Compass()\nboutons = Buttons()\n"
            "while True:\n    if boutons.was_pressed('MENU'):\n        print('x')\n"
            "    print(boussole.heading())\n"
        )
        out = normalize(src)
        self.assertEqual(out.splitlines()[:2], ["from steami import Buttons", "from steami import Compass"])

    def assert_imports_kept_in_order(self, src):
        out = normalize(src)
        imports = [line for line in out.splitlines() if line.startswith(("import ", "from "))]
        self.assertEqual(imports, [line for line in src.splitlines() if line.startswith(("import ", "from "))])
        return out

    def test_imports_binding_the_same_name_keep_their_order(self):
        # The last import of pi wins: reordering them would change which pi is used.
        out = self.assert_imports_kept_in_order(
            "from math import sqrt\nfrom cmath import pi\nfrom math import pi\n"
            "from steami import Led\nleds = Led()\nprint(pi)\nprint(sqrt(4))\nleds.on(Led.RED)\n"
        )
        self.assertIn("from math import pi\nfrom steami import Led", out.replace("\n\n", "\n"))

    def test_star_import_keeps_the_imports_in_order(self):
        self.assert_imports_kept_in_order(
            "from math import pi\nfrom cmath import *\nfrom steami import Led\nleds = Led()\n"
            "print(pi)\nleds.on(Led.RED)\n"
        )

    def test_user_modules_keep_the_imports_in_order(self):
        # Importing a module of the program runs it: its side effects keep their order.
        self.assert_imports_kept_in_order(
            "import capteurs\nfrom steami import Led\nleds = Led()\nleds.on(Led.RED)\nprint(capteurs.x)\n"
        )

    def test_screen_guard_leaves_the_begin_the_blocks_write(self):
        src = (
            "from steami import Screen\nscreen = Screen()\n"
            "if screen.begin():\n    screen.clear()\n    screen.show()\n"
            "else:\n    print('Pas d ecran :', screen.error())\n"
        )
        out = normalize(src)
        self.assertIn("steami_screen = Screen()\nsteami_screen.begin()\nsteami_screen.clear()\n", out)
        self.assertNotIn("error()", out)

    def test_screen_value_keeps_its_label(self):
        src = (
            "from steami import Screen\ns = Screen()\ns.begin()\n"
            "s.value(21.5, unit='°C', label='TEMP')\n"
            "s.value(3, 'V', label='U')\n"
            "s.value(4, label='N', color=(1, 2, 3))\n"
        )
        out = normalize(src)
        self.assertIn("steami_screen.value(21.5, unit='°C', label='TEMP')", out)
        self.assertIn("steami_screen.value(3, unit='V', label='U')", out)
        self.assertIn("steami_screen.value(4, unit='', label='N', color=(1, 2, 3))", out)

    def test_wait_for_press_timeout_is_written_by_position(self):
        src = "from steami import Buttons\nb = Buttons()\nprint(b.wait_for_press(timeout_ms=500))\n"
        self.assertIn("steami_buttons.wait_for_press(500)", normalize(src))

    def test_calibration_result_writes_the_default_save(self):
        # Compass.calibrate(seconds=12, save=False): the block writes both.
        src = (
            "from steami import Compass, Magnetometer\nc = Compass()\nm = Magnetometer()\n"
            "if c.calibrate(12):\n    print('a')\n"
            "ok = m.calibrate()\nok2 = c.calibrate(seconds=8)\nok3 = c.calibrate(5, True)\n"
            "c.calibrate(10)\n"
        )
        out = normalize(src)
        self.assertIn("if steami_compass.calibrate(12, save=False):", out)
        self.assertIn("ok = steami_magnetometer.calibrate(12, save=False)", out)
        self.assertIn("ok2 = steami_compass.calibrate(8, save=False)", out)
        self.assertIn("ok3 = steami_compass.calibrate(5, save=True)", out)
        # A calibration statement is another block, which writes no save=False.
        self.assertIn("\nsteami_compass.calibrate(10)\n", out)

    def test_non_steami_import_not_treated_as_steami_class(self):
        # steamicc/interfaces#175: bare class names from another module must stay untouched.
        src = (
            "from radiolib import Radio\n"
            "r = Radio()\n"
            "r.advertise('A', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("from radiolib import Radio", out)
        self.assertIn("r = Radio()", out)
        self.assertIn("r.advertise('A', 200, size=2)", out)
        self.assertNotIn("steami_radio", out)
        self.assertNotIn("from steami import", out)

    def test_user_defined_class_not_treated_as_steami_class(self):
        src = (
            "class Distance:\n"
            "    def begin(self):\n"
            "        pass\n"
            "    def read(self):\n"
            "        return 1\n"
            "d = Distance()\n"
            "d.begin()\n"
            "print(d.read())\n"
        )
        out = normalize(src)
        self.assertIn("d = Distance()", out)
        self.assertIn("d.begin()", out)
        self.assertNotIn("steami_distance", out)

    def test_function_shadowing_keeps_local_calls_raw(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f(r):\n"
            "    r.advertise('A', 200, size=2)\n"
            "r.advertise('B', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("def f(r):\n    r.advertise('A', 200, size=2)", out)
        # The parameter is local to f: the module object is renamed around it (#188).
        self.assertIn("steami_radio.advertise('B', 200)\n", out)

    def test_reassigned_steami_var_stays_unrenamed_and_unrewritten(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "r = other\n"
            "r.advertise('A', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("r = other", out)
        self.assertIn("r.advertise('A', 200, size=2)", out)
        self.assertNotIn("steami_radio", out)

    def test_multiple_instances_of_same_class_stay_raw(self):
        src = (
            "from steami import Radio\n"
            "a = Radio()\n"
            "b = Radio()\n"
            "a.advertise('A', 200, size=2)\n"
            "b.advertise('B', 300, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("a = Radio()", out)
        self.assertIn("b = Radio()", out)
        self.assertIn("a.advertise('A', 200, size=2)", out)
        self.assertIn("b.advertise('B', 300, size=2)", out)
        self.assertNotIn("steami_radio", out)


class ScopeAgreementTests(unittest.TestCase):
    """steamicc/interfaces#188: the normalizer takes the decisions of code2blocks
    (test-steami-code2blocks.mjs, cases `scope-188-*`) on STeaMi objects."""

    def test_distance_meters_on_a_parameter_stays_raw(self):
        out = normalize(
            "from steami import Distance\n"
            "d = Distance()\n"
            "def f(d):\n"
            "    x = d.cm() / 100\n"
            "    return d.cm() / 100 + x\n"
            "print(d.cm())\n"
        )
        self.assertIn("def f(d):\n    x = d.cm() / 100\n    return d.cm() / 100 + x\n", out)
        self.assertIn("steami_distance = Distance()", out)
        self.assertIn("print(steami_distance.cm())", out)

    def test_import_in_try_is_a_steami_import(self):
        out = normalize(
            "try:\n"
            "    from steami import Radio\n"
            "except ImportError:\n"
            "    pass\n"
            "r = Radio()\n"
            "r.advertise('A', 200, size=2)\n"
        )
        self.assertIn("steami_radio = Radio()", out)
        self.assertIn("steami_radio.advertise('A', 200)\n", out)

    def test_import_steami_in_if_is_a_steami_import(self):
        out = normalize(
            "import sys\n"
            "if sys.platform:\n"
            "    import steami\n"
            "r = steami.Radio()\n"
            "r.advertise('A', 200, size=2)\n"
        )
        self.assertIn("steami_radio = steami.Radio()", out)
        self.assertIn("steami_radio.advertise('A', 200)\n", out)

    def test_constructor_under_a_shadowed_name_still_counts(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f(Radio):\n"
            "    x = Radio()\n"
            "    return x\n"
            "r.advertise('A', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("r.advertise('A', 200, size=2)", out)
        self.assertNotIn("steami_radio", out)

    def test_local_variable_of_the_same_name_does_not_block_the_rename(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f():\n"
            "    r = 3\n"
            "    return r\n"
            "r.advertise('A', 200, size=2)\n"
            "print(f())\n"
        )
        out = normalize(src)
        self.assertIn("steami_radio = Radio()", out)
        self.assertIn("def f():\n    r = 3\n    return r\n", out)
        self.assertIn("steami_radio.advertise('A', 200)\n", out)

    def test_parameter_and_default_value_after_the_rename(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f(r, s=r):\n"
            "    return r is s\n"
            "print(f(r))\n"
        )
        out = normalize(src)
        self.assertIn("def f(r, s=steami_radio):\n    return r is s\n", out)
        self.assertIn("print(f(steami_radio))", out)
        self.assertNotIn("r = Radio()", out)

    def test_class_body_binding_keeps_the_object_raw(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "class K:\n"
            "    r = other\n"
            "    r.advertise('A', 200, size=2)\n"
            "r.advertise('B', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("class K:\n    r = other\n    r.advertise('A', 200, size=2)\n", out)
        self.assertIn("r.advertise('B', 200, size=2)", out)
        self.assertNotIn("steami_radio", out)

    def test_class_body_reading_the_object_is_renamed(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "class K:\n"
            "    x = r\n"
            "    def m(self):\n"
            "        return r\n"
            "r.advertise('B', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("class K:\n    x = steami_radio\n\n    def m(self):\n        return steami_radio\n", out)
        self.assertIn("steami_radio.advertise('B', 200)\n", out)

    def test_lambda_parameter_does_not_block_the_rename(self):
        out = normalize(
            "from steami import Radio\n"
            "r = Radio()\n"
            "g = lambda r: r.advertise('A', 200, size=2)\n"
            "r.advertise('B', 200, size=2)\n"
        )
        self.assertIn("steami_radio = Radio()", out)
        self.assertIn("lambda r: r.advertise('A', 200, size=2)", out)
        self.assertIn("steami_radio.advertise('B', 200)\n", out)

    def test_comprehension_variable_keeps_the_object_raw(self):
        out = normalize(
            "from steami import Distance\n"
            "d = Distance()\n"
            "values = [d.cm() for d in range(3)]\n"
            "print(d.cm())\n"
        )
        self.assertIn("d = Distance()", out)
        self.assertIn("[d.cm() for d in range(3)]", out)
        self.assertNotIn("steami_distance", out)

    def test_comprehension_variable_in_a_function_blocks_the_rename(self):
        # The comprehension has its own scope: the `r` before it is the module's.
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f():\n"
            "    r.advertise('A', 200, size=2)\n"
            "    return [r for r in range(3)]\n"
            "f()\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("    r.advertise('A', 200, size=2)\n", out)
        self.assertNotIn("steami_radio", out)

    def test_global_rebinding_keeps_the_object_raw(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f():\n"
            "    global r\n"
            "    r = 3\n"
            "r.advertise('A', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("global r", out)
        self.assertIn("r.advertise('A', 200, size=2)", out)
        self.assertNotIn("steami_radio", out)

    def test_global_read_is_renamed(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f():\n"
            "    global r\n"
            "    r.advertise('A', 200, size=2)\n"
            "f()\n"
        )
        out = normalize(src)
        self.assertIn("steami_radio = Radio()", out)
        self.assertIn("global steami_radio\n    steami_radio.advertise('A', 200)\n", out)
        self.assertNotIn("r = Radio()", out)

    FAKE_STEAMI = (
        "class Radio:\n"
        "    def advertise(self, *args, **kwargs):\n"
        "        print('advertise', args, kwargs)\n"
        "class Distance:\n"
        "    def cm(self):\n"
        "        return 42\n"
    )

    def run_with_fake_steami(self, source: str) -> str:
        fake = type(sys)("steami")
        exec(self.FAKE_STEAMI, fake.__dict__)  # noqa: S102 - test module only
        with mock.patch.dict(sys.modules, {"steami": fake}):
            return run(source)

    def test_global_under_a_function_where_the_name_is_local_blocks_the_rename(self):
        # g's `global r` is the module's r, inside f where r is a parameter.
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f(r):\n"
            "    def g():\n"
            "        global r\n"
            "        r.advertise('A', 200, size=2)\n"
            "    return g\n"
            "f(0)()\n"
            "r.advertise('B', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("        global r\n        r.advertise('A', 200, size=2)\n", out)
        self.assertNotIn("steami_radio", out)
        self.assertEqual(self.run_with_fake_steami(out).splitlines()[0], "advertise ('A', 200) {'size': 2}")

    def test_class_in_a_function_binding_the_name_keeps_the_object_raw(self):
        src = (
            "from steami import Distance\n"
            "d = Distance()\n"
            "def f():\n"
            "    class K:\n"
            "        d = 3\n"
            "    return K.d\n"
            "print(f(), d.cm())\n"
        )
        out = normalize(src)
        self.assertIn("        d = 3\n", out)
        self.assertNotIn("steami_distance", out)
        self.assertEqual(self.run_with_fake_steami(out), self.run_with_fake_steami(src))

    def test_match_capture_keeps_the_object_raw(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "def f(x):\n"
            "    match x:\n"
            "        case r:\n"
            "            return r\n"
            "r.advertise('A', 200, size=2)\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("r.advertise('A', 200, size=2)", out)
        self.assertNotIn("steami_radio", out)

    def test_del_keeps_the_object_raw(self):
        src = (
            "from steami import Radio\n"
            "r = Radio()\n"
            "r.advertise('A', 200, size=2)\n"
            "del r\n"
        )
        out = normalize(src)
        self.assertIn("r = Radio()", out)
        self.assertIn("r.advertise('A', 200, size=2)", out)
        self.assertIn("del r", out)
        self.assertNotIn("steami_radio", out)


class ReportTests(unittest.TestCase):
    def run_main(self, results, *args):
        report = Path(tempfile.mkdtemp()) / "r.json"
        argv = ["py2vitta", "a.py", "--report", str(report), *args]
        with mock.patch.object(py2vitta, "convert_files", return_value=results), \
                mock.patch.object(sys, "argv", argv), contextlib.redirect_stdout(io.StringIO()):
            code = py2vitta.main()
        return code, json.loads(report.read_text(encoding="utf-8"))

    @staticmethod
    def result(equal):
        return {
            "input": "a.py", "output": "o.py", "blockCount": 1, "generic": [], "regenError": None,
            "verify": {"synced": True}, "normalizedCode": "a", "regenCode": "b", "xml": "", "equal": equal,
        }

    def test_unequal_fails_only_with_require_equal(self):
        code, report = self.run_main([self.result(False)])
        self.assertEqual(code, 0)
        self.assertEqual(list(report[0]), ["input", "output", "blockCount", "generic", "equal", "error"])
        self.assertFalse(report[0]["equal"])
        code, _ = self.run_main([self.result(False)], "--require-equal")
        self.assertEqual(code, 1)

    def test_equal_passes_with_require_equal(self):
        code, report = self.run_main([self.result(True)], "--require-equal")
        self.assertEqual(code, 0)
        self.assertTrue(report[0]["equal"])


if __name__ == "__main__":
    unittest.main()
