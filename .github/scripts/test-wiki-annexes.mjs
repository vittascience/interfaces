// Checks the cleanup, on the board, of the annex modules sent with a program
// opened from the address (#files=, ProgramFromAddress.js of the STeaMi interface;
// MicropythonRepl._wikiAnnexCleanupCommands, manifest .vitta-wiki-annexes).
// The commands sent before an upload run with python3 in a temporary folder that
// stands for the board file system. Run with: node --test .github/scripts/test-wiki-annexes.mjs
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

const replPath = path.resolve(import.meta.dirname,
  '../../openInterface/interfaces/assets/js/serial/micropython/MicropythonRepl.js');
const MANIFEST = '.vitta-wiki-annexes';

// Commands sent by MicropythonRepl._removeLibrariesFromFS for a program and its
// state, on a board holding `files` (as listed by the libraries collection)
async function cleanupCommands({code, libraries = {}, annexes, requestedLibs}, files) {
  const sandbox = {
    console, Promise, JSON, RegExp, Set, Object, Array, setInterval, clearInterval,
    INTERFACE_NAME: 'steami',
    AnsiUp: class {},
    jsonPath: (key) => key,
    Main: {getInterface: () => 'steami'},
    VittaInterface: {externalLibraries: libraries, wikiAnnexFiles: annexes},
  };
  vm.runInNewContext(fs.readFileSync(replPath, 'utf8') + '\nthis.MicropythonRepl = MicropythonRepl;',
    sandbox, {filename: replPath});
  const repl = new sandbox.MicropythonRepl({}, {progressBar: null, libraries});
  repl._code = code;
  repl._filesInFS = Object.keys(files);
  let sent = null;
  repl.sendPasteCommand = async (commands) => {
    sent = commands;
    setImmediate(() => repl._FSlibrariesRemovedResolve());
  };
  await repl._removeLibrariesFromFS(requestedLibs ?? repl._getRequestedLibraries(code));
  return sent;
}

// Runs the commands on a "board" holding `files` and returns the files left on it
function runOnBoard(commands, files) {
  const board = fs.mkdtempSync(path.join(os.tmpdir(), 'wiki-annexes-'));
  try {
    for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(board, name), content);
    execFileSync('python3', ['-c', commands.join('\n')], {cwd: board, encoding: 'utf8'});
    const left = {};
    for (const name of fs.readdirSync(board).sort()) left[name] = fs.readFileSync(path.join(board, name), 'utf8');
    return left;
  } finally {
    fs.rmSync(board, {recursive: true, force: true});
  }
}

const a = 'from b import helper\n';
const b = 'import c as other, time  # comment: import d\nhelper = 1\n';
const c = 'VALUE = 1\n';
const program = 'from a import *\nprint(helper)\n';

test('a wiki upload tracks every annex module the program needs', async () => {
  const libraries = {a, b, c, unused: 'x = 1\n'};
  const files = {'main.py': 'old\n', 'notes.txt': 'kept\n'};
  const commands = await cleanupCommands({code: program, libraries, annexes: ['a.py', 'b.py', 'c.py', 'unused.py']}, files);
  const left = runOnBoard(commands, files);
  assert.deepEqual(Object.keys(left), [MANIFEST, 'notes.txt']);
  assert.deepEqual(left[MANIFEST].split('\n').sort(), ['a.py', 'b.py', 'c.py']);
});

test('after a reload, the modules imported by a kept annex stay on the board', async () => {
  // the page no longer knows the annexes: only the program is sent
  const files = {
    'main.py': program, 'a.py': a, 'b.py': b, 'c.py': c, 'stale.py': 'x = 1\n', 'user.py': 'untracked\n',
    [MANIFEST]: 'a.py\nb.py\nc.py\nstale.py',
  };
  const commands = await cleanupCommands({code: program}, files);
  const left = runOnBoard(commands, files);
  assert.deepEqual(Object.keys(left), [MANIFEST, 'a.py', 'b.py', 'c.py', 'user.py']);
  assert.deepEqual(left[MANIFEST].split('\n').sort(), ['a.py', 'b.py', 'c.py']);
});

test('a program that no longer imports the annexes removes them and the manifest', async () => {
  const files = {'a.py': a, 'b.py': b, 'user.py': 'untracked\n', [MANIFEST]: 'a.py\nb.py'};
  const commands = await cleanupCommands({code: 'print(1)\n'}, files);
  const left = runOnBoard(commands, files);
  assert.deepEqual(Object.keys(left), ['user.py']);
});

test('without manifest nor annex to send, the removal leaves the annex cleanup out', async () => {
  const files = {'main.py': 'old\n', 'user.py': 'untracked\n'};
  const commands = await cleanupCommands({code: 'print(1)\n'}, files);
  assert.ok(!commands.some((line) => line.includes(MANIFEST)), 'no annex cleanup pasted');
  assert.deepEqual(Object.keys(runOnBoard(commands, files)), ['user.py']);
});

test('a missing program or library source does not break the cleanup', async () => {
  for (const code of [undefined, null]) {
    const files = {'b.py': b, [MANIFEST]: 'b.py'};
    const commands = await cleanupCommands({code, requestedLibs: [{filename: 'a.py', code: null}]}, files);
    const left = runOnBoard(commands, files);
    assert.deepEqual(Object.keys(left), []);
  }
});
