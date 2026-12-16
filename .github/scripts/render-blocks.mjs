// Render Vittascience block projects (py2vitta output) as standalone SVG images.
// Run via:
//   .github/scripts/with-steami-browser.sh . node .github/scripts/render-blocks.mjs --out-dir DIR PROJECT_vitta.py...
// Writes DIR/<project name without _vitta>.svg. Exit code 1 if a render fails.
// The SVG is byte-reproducible (ids that Blockly generates at random are renamed) and
// has no external CSS or font, so that it displays correctly in an <img>.
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {basename} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const page = new URL(process.env.STEAMI_URL ?? 'http://127.0.0.1:8000/steami/');
const devtools = new URL(process.env.CHROME_DEVTOOLS_URL ?? 'http://127.0.0.1:9222');
page.searchParams.set('mode', 'blocks');
page.searchParams.delete('simu');

const args = process.argv.slice(2);
let outDir = null;
const projects = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out-dir') outDir = args[++i];
  else projects.push(args[i]);
}
if (!outDir || projects.length === 0) {
  console.error('Usage: render-blocks.mjs --out-dir DIR PROJECT_vitta.py...');
  process.exit(2);
}

async function until(description, predicate, timeout = 30000) {
  const end = Date.now() + timeout;
  do {
    const value = await predicate();
    if (value) return value;
    await delay(120);
  } while (Date.now() < end);
  throw new Error(description + ' timed out');
}

async function openTab() {
  await until('Chrome DevTools ready', async () => {
    try {
      const r = await fetch(new URL('/json/version', devtools), {signal: AbortSignal.timeout(1000)});
      return r.ok;
    } catch {
      return false;
    }
  });
  const url = new URL('/json/new', devtools);
  url.search = 'about:blank';
  const response = await fetch(url, {method: 'PUT', signal: AbortSignal.timeout(5000)});
  if (!response.ok) throw new Error('Cannot create Chrome tab: ' + response.status);
  const tab = await response.json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  const pending = new Map();
  let lastId = 0;
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    const handler = pending.get(message.id);
    if (handler) handler(message);
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Chrome websocket timed out')), 5000);
    socket.addEventListener('open', () => {clearTimeout(timer); resolve();}, {once: true});
    socket.addEventListener('error', () => {clearTimeout(timer); reject(new Error('Chrome websocket failed'));}, {once: true});
  });
  function request(method, params = {}) {
    const id = ++lastId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {pending.delete(id); reject(new Error(method + ' timed out'));}, 30000);
      pending.set(id, message => {
        clearTimeout(timer);
        pending.delete(id);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
      });
      socket.send(JSON.stringify({id, method, params}));
    });
  }
  async function evaluate(expression) {
    const result = await request('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  }
  async function close() {
    socket.close();
    await fetch(new URL('/json/close/' + tab.id, devtools), {signal: AbortSignal.timeout(5000)}).catch(() => {});
  }
  return {request, evaluate, close};
}

// Blockly gives some elements an id made of random characters (clip paths, patterns,
// filters) and each block a random id. Rename them in order of appearance.
function normalize(svg) {
  const ids = new Map();
  const attrId = /\b(id|data-id)="([^"]*)"/g;
  for (const match of svg.matchAll(attrId)) {
    if (!ids.has(match[2])) ids.set(match[2], `b${ids.size + 1}`);
  }
  let out = svg.replace(attrId, (_, name, id) => `${name}="${ids.get(id)}"`);
  out = out.replace(/url\(#([^)]*)\)/g, (m, id) => ids.has(id) ? `url(#${ids.get(id)})` : m);
  out = out.replace(/\b(xlink:href|href)="#([^"]*)"/g, (m, name, id) => ids.has(id) ? `${name}="#${ids.get(id)}"` : m);
  // Blockly computes the aria labels of blocks and fields lazily: depending on
  // the timing, a text field reads `Son` or `“, Son, ”`, a dropdown `opérateur:
  // arrondir` or `grille de choix: arrondir`. They are not drawn: drop them.
  out = out.replace(/ aria-label="[^"]*"/g, '');
  return out;
}

function blocksXml(text, file) {
  const match = text.match(/^Blocks:\s*(<xml[\s\S]*?<\/xml>)/m);
  if (!match) throw new Error(`${file}: no "Blocks: <xml>" in the header`);
  return match[1];
}

await mkdir(outDir, {recursive: true});
const tab = await openTab();
let failed = 0;
try {
  await tab.request('Page.enable');
  // Fixed viewport and pixel ratio: the layout must not depend on the machine.
  await tab.request('Emulation.setDeviceMetricsOverride', {width: 1400, height: 900, deviceScaleFactor: 1, mobile: false});
  await tab.request('Page.navigate', {url: page.toString()});
  await until('Blockly and CodeManager loaded', () => tab.evaluate(`
    Boolean(window.Blockly && Blockly.getMainWorkspace && Blockly.getMainWorkspace()
      && typeof CodeManager !== "undefined" && Blockly.VittaScreenshot && Blockly.VittaScreenshot.workspaceSvg)
  `));
  for (const file of projects) {
    const name = basename(file).replace(/\.py$/, '').replace(/_vitta$/, '');
    try {
      const xml = blocksXml(await readFile(file, 'utf8'), file);
      const svg = await tab.evaluate(`(async () => {
        const cm = CodeManager.getSharedInstance();
        const ws = Blockly.getMainWorkspace();
        ws.clear();
        cm._xmlToWorkspace(${JSON.stringify(xml)});
        ws.cleanUp();
        // let the renderer finish (block sizes depend on the text measures)
        await new Promise(resolve => setTimeout(resolve, 300));
        if (ws.getAllBlocks(false).length === 0) throw new Error('no block loaded');
        return Blockly.VittaScreenshot.workspaceSvg(ws, '');
      })()`);
      await writeFile(`${outDir}/${name}.svg`, normalize(svg));
      console.log(`[OK] ${file} -> ${outDir}/${name}.svg`);
    } catch (error) {
      failed += 1;
      console.error(`[FAIL] ${file}: ${error.message}`);
    }
  }
} finally {
  await tab.close();
}
process.exit(failed ? 1 : 0);
