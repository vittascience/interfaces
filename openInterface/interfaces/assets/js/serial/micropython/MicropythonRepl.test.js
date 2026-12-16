'use strict';

// Self-contained checks of the MicroPython REPL upload helpers.
// Run with: node --test openInterface/interfaces/assets/js/serial/micropython/MicropythonRepl.test.js

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadRepl(options = {}) {
	const replPath = path.join(__dirname, 'MicropythonRepl.js');
	const sandbox = {
		console,
		TextEncoder,
		TextDecoder,
		INTERFACE_NAME: 'test',
		jsonPath: (k) => k,
		AnsiUp: class {},
		InterfaceMonitor: { writeConsole() {}, scrollToBottom() {} },
		document: { querySelector: () => null }
	};
	vm.runInNewContext(fs.readFileSync(replPath, 'utf8') + '\nthis.MicropythonRepl = MicropythonRepl;', sandbox, { filename: replPath });
	const serial = { isConnected: true, isDownloading: false, async write() {} };
	return new sandbox.MicropythonRepl(serial, Object.assign({ progressBar: null }, options));
}

// Decode the Python string literals produced by _asciiPythonString.
function decodePythonLiteral(literal) {
	assert.ok(literal.startsWith('"') && literal.endsWith('"'), literal);
	const simple = { '\\': '\\', '"': '"', '/': '/', n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };
	return literal.slice(1, -1).replace(/\\(x[0-9a-f]{2}|u[0-9a-f]{4}|U[0-9a-f]{8}|.)/g, (_, esc) => {
		if (esc.length === 1) {
			assert.ok(esc in simple, 'unexpected escape \\' + esc);
			return simple[esc];
		}
		return String.fromCodePoint(parseInt(esc.slice(1), 16));
	});
}

function writtenChunks(commands) {
	assert.match(commands[0], /^f = open\(/);
	assert.strictEqual(commands[commands.length - 1], 'f.close(); del f');
	return commands.slice(1, -1).map((cmd) => {
		const match = /^f\.write\((".*")\)$/.exec(cmd);
		assert.ok(match, cmd);
		return match[1];
	});
}

test('ASCII sources are cut every chunk length, as before escaping existed', () => {
	const repl = loadRepl({ writeChunkSize: 0.03125 }); // 32 characters
	const source = 'import time\n\tprint("a\\\\b")\r\nx = \'y\'\n'.repeat(7);
	const commands = Array.from(repl._scriptUploaderCommands('main.py', source));
	const expected = [];
	for (let i = 0; i < source.length; i += 32) {
		expected.push('f.write(' + JSON.stringify(source.slice(i, i + 32)) + ')');
	}
	assert.deepStrictEqual(commands, ['f = open("main.py", "w")', ...expected, 'f.close(); del f']);
});

test('escaped chunks never exceed the chunk length nor split an escape', () => {
	for (const size of [1, 3, 4, 5, 6, 9, 10, 11, 32, 256]) {
		const repl = loadRepl({ writeChunkSize: size / 1024 });
		const source = 'é—😀a\x7f€ü✓😀zz'.repeat(5);
		const literals = writtenChunks(repl._scriptUploaderCommands('m.py', source));
		const decoded = literals.map(decodePythonLiteral);
		assert.strictEqual(decoded.join(''), source, `size ${size}: chunks must rebuild the source`);
		for (const literal of literals) {
			assert.match(literal, /^[\x20-\x7e]*$/, 'commands must be printable ASCII');
			const escapedLength = literal.length - 2;
			const singleChar = [...decodePythonLiteral(literal)].length === 1;
			assert.ok(escapedLength <= size || singleChar, `size ${size}: ${literal} is ${escapedLength} long`);
		}
	}
});

test('DEL is escaped, other ASCII is unchanged', () => {
	const repl = loadRepl();
	assert.strictEqual(repl._asciiPythonString('a\x7fb'), '"a\\x7fb"');
	const ascii = Array.from({ length: 0x7f }, (_, i) => String.fromCharCode(i)).join('');
	assert.strictEqual(repl._asciiPythonString(ascii), JSON.stringify(ascii));
	assert.strictEqual(repl._asciiPythonString('é—😀'), '"\\xe9\\u2014\\U0001f600"');
});

test('_chunk terminates on a size of zero, negative or NaN', () => {
	const repl = loadRepl();
	for (const size of [0, -4, NaN, 0.4]) {
		assert.deepStrictEqual(Array.from(repl._chunk('abc', size)), ['a', 'b', 'c']);
		assert.deepStrictEqual(Array.from(repl._chunkEscaped('abc', size)), ['a', 'b', 'c']);
	}
	assert.deepStrictEqual(Array.from(repl._chunk('abcde', 2)), ['ab', 'cd', 'e']);
});

test('_normalizePythonSource decodes bytes', () => {
	const repl = loadRepl();
	const source = '# température\r\nx = 1   \n';
	assert.strictEqual(
		repl._normalizePythonSource(new TextEncoder().encode(source)),
		repl._normalizePythonSource(source)
	);
	assert.strictEqual(repl._normalizePythonSource(source), '# température\nx = 1');
});

test('a partial hex chunk does not leak into the next library', () => {
	const repl = loadRepl();
	const collect = (line) => repl._manageLibrariesCollector(line);
	collect(repl.CMDS.LIB_GETTER_START);
	collect(`${repl.CMDS.LIB_START}a.py:2`);
	collect(`${repl.CMDS.LIB_CHUNK}616`);
	collect(`${repl.CMDS.LIB_END}a.py`);
	collect(`${repl.CMDS.LIB_START}b.py:2`);
	collect(`${repl.CMDS.LIB_CHUNK}6869`);
	collect(`${repl.CMDS.LIB_END}b.py`);
	collect(repl.CMDS.LIB_GETTER_END);
	assert.strictEqual(repl.internalLibraries['b.py'], 'hi');
});

// A MicroPython board on a fake serial port, for the real readingLoop: friendly
// REPL, paste mode, and `run(code)` giving what a pasted script prints (null:
// the board stops answering, as after a fatal error).
function fakeBoard(run) {
	const output = [];
	const writes = [];
	let paste = null;
	let line = '';
	const serial = {
		isConnected: true,
		isDownloading: false,
		hasToClose: false,
		writes,
		async sleep(ms) { await new Promise((resolve) => setTimeout(resolve, Math.min(ms, 5))); },
		async read() { return { value: output.shift(), done: false }; },
		async write(bytes) {
			for (const ch of new TextDecoder().decode(bytes)) {
				writes.push(ch);
				if (ch === '\x03') {
					paste = null;
					line = '';
					output.push('\r\n>>> ');
				} else if (ch === '\x05') {
					paste = [];
					output.push('\r\npaste mode; Ctrl-C to cancel, Ctrl-D to finish\r\n=== ');
				} else if (ch === '\x04' && paste) {
					const printed = run(paste.join('\n'));
					paste = null;
					if (printed !== null) output.push('\r\n' + printed + '>>> ');
				} else if (ch === '\n') {
					if (paste) {
						paste.push(line);
						output.push(line + '\r\n=== ');
					} else {
						output.push(line + '\r\n>>> ');
					}
					line = '';
				} else if (ch !== '\r') {
					line += ch;
				}
			}
		}
	};
	return serial;
}

const TRACEBACK = 'Traceback (most recent call last):\r\n  File "<stdin>", line 9, in <module>\r\n' +
	'MemoryError: memory allocation failed, allocating 2840 bytes\r\n';

// What the preparation scripts print on a board where all goes well, unless
// `fail` gives another output for the script that contains it.
function preparation(fail = {}) {
	return (code) => {
		for (const [marker, printed] of Object.entries(fail)) {
			if (code.includes(marker)) return printed;
		}
		if (code.includes('runLibrariesGetter()')) return '[CMD_LIB_GETTER_START]\r\n[CMD_LIB_GETTER_END]\r\n';
		if (code.includes('mpy_removeLibrariesFromFS()')) return "['main.py']\r\n[CMD_FS_LIB_REMOVED]\r\n";
		return '';
	};
}

function loadUploadingRepl(run, options = {}, externalLibraries = {}) {
	const replPath = path.join(__dirname, 'MicropythonRepl.js');
	const consoleMessages = [];
	const sandbox = {
		console,
		TextEncoder,
		TextDecoder,
		setTimeout,
		clearTimeout,
		setInterval,
		clearInterval,
		INTERFACE_NAME: 'steami',
		jsonPath: (k) => k + (k === 'code.repl.uploadPreparationError' ? ' (%1)' : ''),
		AnsiUp: class {},
		$: () => ({ addClass() {}, removeClass() {} }),
		InterfaceMonitor: { writeConsole(message) { consoleMessages.push(message); }, scrollToBottom() {}, playMusicMessage() {} },
		InterfaceConnection: { varPanel: { isOpen: false } },
		Main: { getInterface: () => 'steami' },
		VittaInterface: { externalLibraries, loadExternalLibraries: async () => {} },
		sleep_ms: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
		document: { querySelector: () => null }
	};
	vm.runInNewContext(fs.readFileSync(replPath, 'utf8') + '\nthis.MicropythonRepl = MicropythonRepl;', sandbox, { filename: replPath });
	const serial = fakeBoard(run);
	const repl = new sandbox.MicropythonRepl(serial, Object.assign({ progressBar: null, libraries: {}, boardStepSilenceMs: 300 }, options));
	const progress = [];
	repl.progressBar = {
		displayProgressBar() { progress.push('show'); },
		updateProgressBar() {},
		hideProgressBar() { progress.push('hide'); }
	};
	// The console is a DOM element: keep only the error state it tracks.
	repl._printResponseOnConsole = function (response) { this._getStreamStyle(response); };
	repl.readingDelay = 1;
	return { repl, serial, consoleMessages, progress };
}

// Upload as InterfaceConnection.uploadPython does, up to the end of the preparation.
async function prepareUpload(repl, serial) {
	const loop = repl.readingLoop();
	await repl.open();
	const deadline = Date.now() + 2000;
	while (!repl.isOpen && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 5));
	serial.isDownloading = true;
	try {
		await repl.uploadUserCode('print(1)\n');
		return null;
	} catch (error) {
		return error;
	} finally {
		serial.isConnected = false;
		await loop;
	}
}

test('a preparation that goes well queues main.py', { timeout: 5000 }, async () => {
	const { repl, serial } = loadUploadingRepl(preparation());
	assert.strictEqual(await prepareUpload(repl, serial), null);
	assert.ok(repl.Queue.length() > 0, 'main.py commands are queued');
	assert.ok(!repl._boardStep, 'no step left waiting');
});

test('the libraries removal pastes only the names of the files to remove', { timeout: 5000 }, async () => {
	// 43 known libraries, as LIBRARIES_PATH_STM32: the removal used to paste
	// all their names, on one line, inside its os.listdir() loop.
	const known = Array.from({ length: 43 }, (_, i) => 'library_number_' + i);
	const externalLibraries = Object.fromEntries(known.map((name) => [name, '']));
	const files = ['boot.py', 'main.py', 'library_number_7.py', 'mine.py', 'data.txt'];
	const pasted = [];
	const run = (code) => {
		pasted.push(code);
		if (code.includes('runLibrariesGetter()')) {
			return '[CMD_LIB_GETTER_START]\r\n' + files.map((name) => `[CMD_FS_FILE]${name}\r\n`).join('') + '[CMD_LIB_GETTER_END]\r\n';
		}
		return preparation()(code);
	};
	const { repl, serial } = loadUploadingRepl(run, {}, externalLibraries);
	assert.strictEqual(await prepareUpload(repl, serial), null);
	const getter = pasted.find((code) => code.includes('runLibrariesGetter()'));
	assert.match(getter, /^ {4}print\('\[CMD_FS_FILE\]' \+ f\)$/m, 'the collection lists the board files');
	const removal = pasted.find((code) => code.includes('mpy_removeLibrariesFromFS()'));
	assert.match(removal, /^ {2}for i in \("main\.py","library_number_7\.py",\):$/m);
	assert.doesNotMatch(removal, /library_number_0/, 'no name of a library absent from the board');
	assert.ok(removal.length < 300, `removal script of ${removal.length} bytes`);
});

test('a removal with nothing to remove leaves every file', { timeout: 5000 }, async () => {
	const pasted = [];
	const run = (code) => {
		pasted.push(code);
		if (code.includes('runLibrariesGetter()')) return '[CMD_LIB_GETTER_START]\r\n[CMD_FS_FILE]mine.py\r\n[CMD_LIB_GETTER_END]\r\n';
		return preparation()(code);
	};
	const { repl, serial } = loadUploadingRepl(run, {}, { ssd1327: '' });
	assert.strictEqual(await prepareUpload(repl, serial), null);
	const removal = pasted.find((code) => code.includes('mpy_removeLibrariesFromFS()'));
	assert.match(removal, /^ {2}for i in \(\):$/m);
});

test('a Traceback in the libraries removal rejects the upload with its error', { timeout: 5000 }, async () => {
	const { repl, serial } = loadUploadingRepl(preparation({ 'mpy_removeLibrariesFromFS()': TRACEBACK }));
	const error = await prepareUpload(repl, serial);
	assert.ok(error, 'the upload must not wait forever');
	assert.strictEqual(error.name, 'BoardStepError');
	assert.strictEqual(error.step, 'libraries removal');
	assert.strictEqual(error.boardError, 'MemoryError: memory allocation failed, allocating 2840 bytes');
	assert.strictEqual(error.silent, false);
	assert.strictEqual(repl._FSlibrariesRemovedResolve, null);
});

test('a Traceback in the libraries collection rejects and stops collecting', { timeout: 5000 }, async () => {
	const { repl, serial } = loadUploadingRepl(preparation({ 'runLibrariesGetter()': '[CMD_LIB_GETTER_START]\r\n' + TRACEBACK }));
	const error = await prepareUpload(repl, serial);
	assert.ok(error, 'the upload must not wait forever');
	assert.strictEqual(error.step, 'libraries collection');
	assert.match(error.boardError, /^MemoryError/);
	assert.strictEqual(repl._collectingLibs, false, 'later lines must reach the console again');
	assert.strictEqual(repl.libDownloaderReady, false, '_readFileFromFS may not exist on the board');
});

test('a board that stops answering rejects the upload after the silence delay', { timeout: 5000 }, async () => {
	const { repl, serial } = loadUploadingRepl(preparation({ 'mpy_removeLibrariesFromFS()': null }));
	const started = Date.now();
	const error = await prepareUpload(repl, serial);
	assert.ok(error, 'the upload must not wait forever');
	assert.strictEqual(error.silent, true);
	assert.ok(Date.now() - started >= 300, 'not before the silence delay');
});

test('abortUpload frees the page, and interrupts a board that went silent', { timeout: 5000 }, async () => {
	const { repl, serial, consoleMessages, progress } = loadUploadingRepl(preparation());
	serial.isDownloading = true;
	repl.isOpen = true; // back at the prompt after the Traceback
	repl.enqueueCommand('f = open("main.py", "w")');
	const sandboxError = Object.assign(new Error('x'), { name: 'BoardStepError', boardError: 'MemoryError: no memory', silent: false });
	await repl.abortUpload(sandboxError);
	assert.strictEqual(serial.isDownloading, false);
	assert.ok(repl.Queue.isEmpty());
	assert.deepStrictEqual(progress, ['hide']);
	assert.deepStrictEqual(consoleMessages, ['code.repl.uploadPreparationError (MemoryError: no memory)', '>>> '],
		'a new prompt after the message: typed text does not stick to it');
	assert.deepStrictEqual(serial.writes, [], 'a board that raised is already at its prompt');

	consoleMessages.length = 0;
	await repl.abortUpload(Object.assign(new Error('y'), { silent: true }));
	assert.deepStrictEqual(consoleMessages, ['code.repl.uploadPreparationSilent']);
	assert.deepStrictEqual(serial.writes, ['\x03'], 'CTRL-C leaves a paste mode still open');
});

// The shared InterfaceConnection.uploadPython over the real REPL and the fake board.
function loadConnection(run) {
	const consoleMessages = [];
	const sandbox = {
		console: { error() {}, log: console.log, warn() {} },
		TextEncoder,
		TextDecoder,
		setTimeout,
		clearTimeout,
		setInterval,
		clearInterval,
		INTERFACE_NAME: 'steami',
		jsonPath: (k) => k,
		AnsiUp: class {},
		$: () => ({ addClass() {}, removeClass() {} }),
		InterfaceMonitor: { writeConsole(message) { consoleMessages.push(message); }, scrollToBottom() {}, playMusicMessage() {}, setup() {} },
		Main: { getInterface: () => 'steami' },
		VittaInterface: { externalLibraries: {}, loadExternalLibraries: async () => {} },
		CodeManager: { getSharedInstance: () => ({ getCode: () => 'print(1)\n' }) },
		sleep_ms: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
		waitFor: async (condition) => { while (!condition()) await new Promise((resolve) => setTimeout(resolve, 5)); },
		document: { querySelector: () => null }
	};
	vm.createContext(sandbox);
	for (const file of ['MicropythonRepl.js', 'InterfaceConnection.js']) {
		const filename = path.join(__dirname, file);
		vm.runInContext(fs.readFileSync(filename, 'utf8'), sandbox, { filename });
	}
	vm.runInContext('this.InterfaceConnection = InterfaceConnection; this.MicropythonRepl = MicropythonRepl;', sandbox);
	const conn = sandbox.InterfaceConnection;
	const serial = fakeBoard(run);
	const repl = new sandbox.MicropythonRepl(serial, { progressBar: null, libraries: {}, boardStepSilenceMs: 300 });
	repl.progressBar = { displayProgressBar() {}, updateProgressBar() {}, hideProgressBar() {} };
	repl._printResponseOnConsole = function (response) { this._getStreamStyle(response); };
	repl.readingDelay = 1;
	let ranMain = 0;
	repl.runFile = () => { ranMain += 1; };
	Object.assign(conn, {
		initialized: true,
		serial,
		repl,
		options: {},
		varPanel: { isOpen: false, getterActive: false },
		FileSystem: { isOpen: false }
	});
	return { conn, repl, serial, consoleMessages, ranMain: () => ranMain };
}

test('a failed preparation leaves the page ready for the next upload', { timeout: 5000 }, async () => {
	let failures = 1;
	const removal = (code) => (code.includes('mpy_removeLibrariesFromFS()') && failures-- > 0 ? TRACEBACK : preparation()(code));
	const { conn, repl, serial, consoleMessages, ranMain } = loadConnection(removal);
	const loop = repl.readingLoop();
	try {
		await conn.uploadPython();
		assert.strictEqual(serial.isDownloading, false, 'Upload, REPL and Files must answer again');
		assert.strictEqual(ranMain(), 0, 'main.py was not written: do not run it');
		assert.deepStrictEqual(consoleMessages.filter((m) => /uploadPreparation/.test(m)), ['code.repl.uploadPreparationError']);

		await conn.uploadPython();
		assert.strictEqual(ranMain(), 1, 'the next upload goes through');
	} finally {
		serial.isConnected = false;
		await loop;
	}
});

test('a disconnection during the preparation stops the step without touching the port', { timeout: 5000 }, async () => {
	// The board never answers the removal; the port is closed meanwhile.
	const { repl, serial, consoleMessages } = loadUploadingRepl(preparation({ 'mpy_removeLibrariesFromFS()': null }), { boardStepSilenceMs: 60000 });
	const loop = repl.readingLoop();
	await repl.open();
	while (!repl.isOpen) await new Promise((resolve) => setTimeout(resolve, 5));
	const upload = repl.uploadUserCode('print(1)\n').then(() => null, (error) => error);
	while (!repl._boardStep?.armed) await new Promise((resolve) => setTimeout(resolve, 5));
	serial.isConnected = false;
	await loop;
	const error = await upload;
	assert.ok(error?.disconnected, 'not left waiting, nor taken for a silent board');

	// A new REPL may already use the same port: no CTRL-C, no flag, no message.
	serial.isConnected = true;
	serial.isDownloading = true;
	const written = serial.writes.length;
	await repl.abortUpload(error);
	assert.strictEqual(serial.writes.length, written);
	assert.strictEqual(serial.isDownloading, true);
	assert.deepStrictEqual(consoleMessages, []);
});

test('abortUpload does not blame the board for an error of the page', { timeout: 5000 }, async () => {
	const { repl, consoleMessages } = loadUploadingRepl(preparation());
	await repl.abortUpload(new TypeError('x is undefined'));
	assert.deepStrictEqual(consoleMessages, ['code.repl.commandError']);
});

test('uploadUserCode prints gc.mem_free as a [HELP] line and _manageGraphData ignores upload output (#83)', { timeout: 5000 }, async () => {
	const replPath = path.join(__dirname, 'MicropythonRepl.js');
	const chartMessages = [];
	const sandbox = {
		console,
		TextEncoder,
		TextDecoder,
		INTERFACE_NAME: 'test',
		jsonPath: (k) => k,
		AnsiUp: class {},
		InterfaceMonitor: {
			writeConsole() {},
			scrollToBottom() {},
			sendDataToChart(msg) { chartMessages.push(msg); }
		},
		document: { querySelector: () => null }
	};
	vm.runInNewContext(fs.readFileSync(replPath, 'utf8') + '\nthis.MicropythonRepl = MicropythonRepl;', sandbox, { filename: replPath });
	const serial = { isConnected: true, isDownloading: false, async write() {} };
	const repl = new sandbox.MicropythonRepl(serial, { progressBar: null });

	// During download, nothing goes to the chart (not even bare numbers).
	serial.isDownloading = true;
	repl._manageGraphData('133664');
	repl._manageGraphData('@Graph:Temp:25.0|');
	assert.deepStrictEqual(chartMessages, []);

	// After download, [HELP] lines are never plotted, while program data is.
	serial.isDownloading = false;
	repl._manageGraphData('[HELP] 133664');
	repl._manageGraphData('@Graph:Temp:25.0|');
	repl._manageGraphData('25.5');
	assert.deepStrictEqual(chartMessages, ['@Graph:Temp:25.0|', '@Graph:Console:25.5|']);

	// uploadUserCode queues gc.mem_free() wrapped in print("[HELP] ...").
	const { repl: uploadingRepl, serial: uploadSerial } = loadUploadingRepl(preparation());
	assert.strictEqual(await prepareUpload(uploadingRepl, uploadSerial), null);
	const items = [];
	while (!uploadingRepl.Queue.isEmpty()) items.push(uploadingRepl.Queue.dequeue());
	const queued = items.join('\n');
	assert.match(queued, /print\("\[HELP\] " \+ str\(gc\.mem_free\(\)\)\)/);
	assert.doesNotMatch(queued, /import gc;\s*gc\.mem_free\(\)\s*$/m);
});

test('uploadUserCode deletes its temporary globals and variables_getter skips dunder names (#89)', { timeout: 5000 }, async () => {
	const { repl, serial } = loadUploadingRepl(preparation());
	assert.strictEqual(await prepareUpload(repl, serial), null);
	const items = [];
	while (!repl.Queue.isEmpty()) items.push(repl.Queue.dequeue());
	const queued = items.join('\n');
	assert.match(queued, /^f\.close\(\); del f$/m);
	assert.match(queued, /;\s*del s, total_bytes, used_bytes\b/);

	const getterPath = path.resolve(__dirname, '../../../lib/variables_getter.py');
	const getterSrc = fs.readFileSync(getterPath, 'utf8');
	assert.match(getterSrc, /name\.startswith\('__'\)/);
	assert.match(getterSrc, /'variablesGetter'/);
});
