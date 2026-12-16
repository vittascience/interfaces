// Checks that a program given in the address of the STeaMi interface, as the
// STeaMi wiki does (#code=<base64url of the UTF-8 source>, #files= for its annex
// modules), opens in the editor (ProgramFromAddress.js).
// Run with with-steami-browser.sh (Node 22+, local HTTP site and Chrome DevTools).
import {setTimeout as delay} from 'node:timers/promises';

const page = new URL(process.env.STEAMI_URL ?? 'http://127.0.0.1:8000/steami/');
const devtools = new URL(process.env.CHROME_DEVTOOLS_URL ?? 'http://127.0.0.1:9222');
for (const url of [page, devtools]) {
  if (url.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error('The program-from-address test requires local HTTP services');
  }
}
page.searchParams.set('mode', 'code');

async function openTab(url) {
  const created = new URL('/json/new', devtools);
  // encoded: DevTools cuts the address at the first "&" (#code=...&files=...)
  created.search = encodeURIComponent(url);
  const response = await fetch(created, {method: 'PUT', signal: AbortSignal.timeout(5000)});
  if (!response.ok) throw new Error('Cannot create Chrome tab: ' + response.status);
  const tab = await response.json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, {once: true});
    socket.addEventListener('error', () => reject(new Error('Chrome websocket failed')), {once: true});
  });
  const pending = new Map();
  let lastId = 0;
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    pending.get(message.id)?.(message);
  });
  async function evaluate(expression) {
    const id = ++lastId;
    const message = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Runtime.evaluate timed out')), 12000);
      pending.set(id, reply => {
        clearTimeout(timer);
        pending.delete(id);
        resolve(reply);
      });
      socket.send(JSON.stringify({
        id, method: 'Runtime.evaluate', params: {expression, awaitPromise: true, returnByValue: true},
      }));
    });
    if (message.error) throw new Error(message.error.message);
    if (message.result.exceptionDetails) throw new Error(message.result.exceptionDetails.text);
    return message.result.result.value;
  }
  async function close() {
    socket.close();
    await fetch(new URL('/json/close/' + tab.id, devtools), {signal: AbortSignal.timeout(5000)});
  }
  return {evaluate, close};
}

async function until(description, predicate, timeout = 60000) {
  const end = Date.now() + timeout;
  do {
    const value = await predicate().catch(() => undefined);
    if (value) return value;
    await delay(200);
  } while (Date.now() < end);
  throw new Error(description + ' timed out');
}

// Chrome may still be starting
await until('Chrome DevTools', async () =>
  (await fetch(new URL('/json/version', devtools), {signal: AbortSignal.timeout(2000)})).ok, 60000);

// Interface loaded: loader removed and editor created (the program, if any, is
// imported just after).
const state = `(() => {
  const loader = document.querySelector('#index-loader');
  const editor = typeof Main !== 'undefined' && Main.getCodeEditor()?.container;
  if (!editor || (loader && getComputedStyle(loader).display !== 'none')) return '';
  return JSON.stringify({
    text: Main.getTextCode(),
    editor: editor.getValue(),
    hash: location.hash,
    path: location.pathname,
    codingMode: Main.getCodingMode(),
    readOnly: editor.getReadOnly(),
    blocksWidth: document.querySelector('.ide-block')?.getBoundingClientRect().width ?? null,
    blocks: Main.getWorkSpace().getAllBlocks(false).map((block) => block.type),
    overlaps: (() => {
      const boxes = Main.getWorkSpace().getTopBlocks(true).map((block) => block.getBoundingRectangle());
      return boxes.some((a, i) => boxes.slice(i + 1).some((b) =>
        a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    })(),
  });
})()`;

async function open(fragment, simulate = false, base = page, probe = null) {
  const url = new URL(base);
  url.hash = fragment;
  const tab = await openTab(url.href);
  try {
    await until('interface loading', () => tab.evaluate(state));
    await delay(5000);
    const result = JSON.parse(await tab.evaluate(state));
    if (simulate) {
      // the simulator runs the program of the editor
      await tab.evaluate('document.querySelector("#run_simulator").click()');
      result.simulated = await until('simulator start', () =>
        tab.evaluate('Simulator.isOpen && Simulator.code ? Simulator.code : ""'), 20000).catch(() => null);
    }
    if (probe) {
      await delay(2000);
      result.probe = JSON.parse(await tab.evaluate(probe));
    }
    return result;
  } finally {
    await tab.close();
  }
}

const program = '# Température en °C — essai\nfrom steami import Screen\n\nprint("été ✓ 🌡")\n';
const loaded = await open('code=' + Buffer.from(program, 'utf8').toString('base64url'), true);
const failures = [];
if (loaded.text !== program) failures.push('program not in the code manager: ' + JSON.stringify(loaded.text));
if (loaded.editor !== program) failures.push('program not in the editor: ' + JSON.stringify(loaded.editor));
if (loaded.hash !== '') failures.push('fragment not removed: ' + loaded.hash);
// opened as with the mixed mode button after an edit in code mode: program
// translated into blocks, still in the editor, which stays writable
if (loaded.codingMode !== 'mixed') failures.push('interface not in mixed mode: ' + loaded.codingMode);
if (loaded.readOnly) failures.push('editor read-only');
if (!(loaded.blocksWidth > 0)) failures.push('blocks workspace hidden: width ' + loaded.blocksWidth);
// the default project only has on_start and forever
if (!loaded.blocks.includes('text_comment') || loaded.blocks.includes('forever')) {
  failures.push('program not translated into blocks: ' + loaded.blocks.join(', '));
}
if (!loaded.simulated?.includes('été ✓ 🌡')) {
  failures.push('simulator does not run the program: ' + JSON.stringify(loaded.simulated));
}

// Longer than 400 characters: the interface defers its translation into blocks
// (Python2Blocks.prepareInjection), after the switch to mixed mode has shown the
// previous generated code (example of the ISM330DL accelerometer in the wiki)
const longProgram = "from time import sleep_ms\n\nfrom ism330dl import ISM330DL\nfrom machine import I2C\n\ni2c = I2C(\"I2CINT\")\n\nimu = ISM330DL(i2c)\n\nprint(\"ISM330DL example: basic read\")\nprint()\n\nwhile True:\n\n    ax, ay, az = imu.acceleration_g()\n    gx, gy, gz = imu.gyroscope_dps()\n    temp = imu.temperature()\n\n    print(\n        \"A[g]=({:+.2f},{:+.2f},{:+.2f})  \"\n        \"G[dps]=({:+.1f},{:+.1f},{:+.1f})  \"\n        \"T={:.1f}°C\".format(\n            ax, ay, az,\n            gx, gy, gz,\n            temp\n        )\n    )\n\n    sleep_ms(500)";
const long = await open('code=' + Buffer.from(longProgram, 'utf8').toString('base64url'));
if (long.codingMode !== 'mixed' || long.editor !== longProgram || long.text !== longProgram) {
  failures.push('long program not shown in mixed mode: ' + JSON.stringify({mode: long.codingMode, editor: long.editor.slice(0, 60)}));
}
if (long.overlaps) failures.push('top blocks of the long program overlap');
if (!long.blocks.includes('untranslatable_block') || long.blocks.length < 10) {
  failures.push('long program not translated into blocks: ' + long.blocks.join(', '));
}

// Annex modules (#files=): imported by the simulator, selected by the upload as the
// libraries of the interface, and kept after the interface loads its own libraries
const encode = (text) => Buffer.from(text, 'utf8').toString('base64url');
const annexProgram = 'from wiki_annex import greet\n\nprint(greet())\n';
const annexFiles = {'wiki_annex.py': "def greet():\n    return 'annexe ✓ ' + str(6 * 7)\n"};
const annexProbe = `(async () => {
  const libraries = VittaInterface.externalLibraries;
  libraries.wiki_annex = 'overwritten';
  await VittaInterface.loadExternalLibraries().catch(() => {});
  const repl = {_CUSTOM_LIB: libraries, variablesGetterRequested: false, builtinLibrariesByInterface: {},
    _isBuiltinLibrary: MicropythonRepl.prototype._isBuiltinLibrary,
    _getRequestedLibraries: MicropythonRepl.prototype._getRequestedLibraries};
  return JSON.stringify({
    library: libraries.wiki_annex ?? null,
    requested: repl._getRequestedLibraries(Main.getTextCode()).map((lib) => lib.filename),
    output: document.getElementById('console')?.textContent ?? '',
  });
})()`;
const annex = await open('code=' + encode(annexProgram) + '&files=' + encode(JSON.stringify(annexFiles)), true, page, annexProbe);
if (annex.text !== annexProgram) failures.push('program with annex modules not loaded: ' + JSON.stringify(annex.text));
if (!annex.probe.output.includes('annexe ✓ 42')) failures.push('simulator did not import the annex module: ' + JSON.stringify(annex.probe.output));
if (annex.probe.library !== annexFiles['wiki_annex.py']) failures.push('annex module not kept as a library: ' + JSON.stringify(annex.probe));
if (!annex.probe.requested.includes('wiki_annex.py')) failures.push('upload would not send the annex module: ' + JSON.stringify(annex.probe.requested));

// An invalid #files fragment is ignored, the program still opens
const badFiles = await open('code=' + encode(annexProgram) + '&files=' + encode('{"../x.py": "y"}'), false, page,
  'JSON.stringify({library: VittaInterface.externalLibraries["../x"] ?? null})');
if (badFiles.text !== annexProgram || badFiles.probe.library !== null) {
  failures.push('invalid #files fragment not ignored: ' + JSON.stringify({text: badFiles.text, probe: badFiles.probe}));
}

// ?mode=blocks: once translated, the program is shown in block mode
const blocksPage = new URL(page);
blocksPage.searchParams.set('mode', 'blocks');
const inBlocks = await open('code=' + encode("print('ok')"), false, blocksPage);
if (inBlocks.codingMode !== 'blocks') failures.push('mode=blocks: interface not in block mode: ' + inBlocks.codingMode);
if (inBlocks.blocks.length < 1 || inBlocks.blocks.includes('forever')) {
  failures.push('mode=blocks: program not translated into blocks: ' + inBlocks.blocks.join(', '));
}

const invalid = await open('code=%%%not-base64');
if (invalid.editor === program || invalid.hash !== '') {
  failures.push('invalid fragment not ignored: ' + JSON.stringify(invalid));
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('program-from-address: program loaded from #code with its annex modules (#files), invalid fragments ignored');
