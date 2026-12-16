#!/usr/bin/env python3
"""The STeaMi copies of the Caesar cipher helpers give what the common helpers give (steamicc/interfaces#230).

The copies (steami/assets/js/constants/generators/functions.js) are written in the form the Python to blocks
translation recognizes: this runs both versions on a grid of texts and shifts (accents, digits, punctuation, negative
and large shifts, both modes) and compares the results and what the brute force prints.

Run: python3 .github/scripts/test_caesar_helpers.py
"""
import io, contextlib, re, sys, json
from pathlib import Path
root = str(Path(__file__).resolve().parents[2])
def templates(path, names):
    src = open(path, encoding='utf-8').read()
    out = {}
    for n in names:
        m = re.search(n + r':\s*`(.*?)`[,\n]', src, re.S)
        out[n] = m.group(1).replace('\\\\', '\\')
    return out
old = templates(root + '/openInterface/interfaces/assets/js/constants/generators/functions.js', ['DEF_TEXT_CAESAR_CIPHER', 'DEF_TEXT_CAESAR_CIPHER_BRUTE_FORCE'])
new = templates(root + '/openInterface/steami/assets/js/constants/generators/functions.js', ['CAESAR_CIPHER', 'CAESAR_CIPHER_BRUTE_FORCE'])
go, gn = {}, {}
exec(old['DEF_TEXT_CAESAR_CIPHER'] + '\n\n' + old['DEF_TEXT_CAESAR_CIPHER_BRUTE_FORCE'], go)
exec(new['CAESAR_CIPHER'] + '\n\n' + new['CAESAR_CIPHER_BRUTE_FORCE'], gn)
texts = ['', 'Bonjour', 'HELLO world', 'été', 'À la Française, çà et là', 'ÉCOLE', 'ñandú', 'abc 123 !?.', '0123456789', 'Zz Aa', 'le chat et la souris', 'Ere', 'ß', 'İstanbul', 'ΑΒΓ αβγ', '漢字 abc', 'a\nb\tc', "l'été", 'The quick brown fox', 'Salut tu es là ?']
shifts = [-100, -27, -26, -25, -3, -1, 0, 1, 2, 3, 13, 25, 26, 27, 52, 53, 100, 1000]
n = 0
for t in texts:
    for s in shifts:
        for m in ('ENCODE', 'DECODE', 'other'):
            a = go['caesar_cipher'](t, s, m); b = gn['caesar_cipher'](t, s, m)
            assert a == b, (t, s, m, a, b); n += 1
def run(g, t):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        r = g['caesar_cipher_brute_force'](t)
    return r, buf.getvalue()
for t in texts + ['Ere ' * 3, 'Khoor Zruog', 'Ghlfh txh wx hv oà']:
    assert run(go, t) == run(gn, t), t; n += 1
assert n > 1000
print('Caesar helpers: identical on', n, 'cases')
