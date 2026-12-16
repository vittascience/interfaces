// Run: node --test openInterface/steami/assets/js/serial/SteamiInterfaceConnection.test.js
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { test } = require('node:test');

const firmwareVersionHelper = require('./SteamiFirmwareVersion.js');
const usbFlasher = require('./SteamiUsbFlasher.js');
const { enhanceSteamiConnection } = require('./SteamiInterfaceConnection.js');

const init = fs.readFileSync(path.resolve(__dirname, '../constants/main/init.js'), 'utf8');
const firmwareVersion = init.match(/^const STEAMI_FIRMWARE_VERSION = ["']([^"']+)["'];$/m)[1];
const firmwareFile = init.match(/^const STEAMI_FIRMWARE_FILE = ["']([^"']+)["'];$/m)[1];

const FS_CMD = "os.chdir('/flash')";
const MAIN_CHECK = "open('main.py','a')";

function createFakeDom() {
	const ids = [
		'steami-firmware-message',
		'steami-firmware-no-webusb',
		'steami-firmware-install-btn',
		'steami-firmware-install-label',
		'steami-firmware-download-btn',
		'steami-firmware-continue-btn',
		'steami-firmware-cancel-btn'
	];
	const elements = {};
	for (const id of ids) {
		elements[id] = { id, textContent: '', style: { display: '' }, onclick: null };
	}
	return { elements, getElementById: (id) => elements[id] || null };
}

/**
 * Mock of the shared MicroPython InterfaceConnection, its Serial and its REPL.
 * Every observable step is recorded in `events`, in order.
 */
function createContext({
	mode = 'up-to-date',
	version = firmwareVersion,
	fsMode = 'ok',
	connected = true,
	readerStarted = true,
	globalModal = false,
	resetMode = 'ok'
} = {}) {
	const events = [];
	const consoleMessages = [];
	const notifications = [];
	const dom = createFakeDom();
	const state = { mode, version, fsMode, resetMode, raw: false, writeError: null, connectError: null, uploadError: null, uploadAborted: false, onConnect: null };

	const modalApi = {
		openModal(id) { events.push(`modal.open:${id}`); },
		closeModal(id) { events.push(`modal.close:${id}`); }
	};

	const progressBar = {
		displayProgressBar() { events.push('progress.show'); },
		updateProgressBar(p) { events.push(`progress.update:${p}`); },
		hideProgressBar() { events.push('progress.hide'); }
	};

	function printResponseOnConsole(resp) {
		events.push(`repl.print:${resp}`);
	}

	const makeRepl = () => ({
		END_MPY_CMD: '\r\n',
		isOpen: false,
		isRawOpen: false,
		isLoopClosed: false,
		isCommand: false,
		buffer: '',
		Queue: { reset() {} },
		progressBar,
		setRepl(v) { this.isOpen = v; },
		libDownloaderReady: false,
		readingStatus: { isError: false, isFirmware13: false },
		runFile() { events.push('repl.runFile'); },
		_printResponseOnConsole: printResponseOnConsole,
		async write(cmd) {
			if (state.writeError) throw state.writeError;
			events.push(`repl.write:${JSON.stringify(cmd)}`);
			await new Promise((resolve) => setTimeout(resolve, 1));
			if (cmd === '\x01') {
				// Raw REPL: the shared reader leaves the friendly REPL on its first line
				if (state.resetMode !== 'noraw') {
					state.raw = true;
					this.isOpen = false;
					this._printResponseOnConsole('raw REPL; CTRL-B to exit\r\n');
				}
			} else if (cmd === '\x04') {
				if (!state.raw) {
					events.push('board.runMain');
				} else if (state.resetMode === 'hang') {
					state.mode = 'hung';
				} else {
					events.push('board.softReset');
					this._printResponseOnConsole('MPY: soft reboot\r\n');
					this._printResponseOnConsole('raw REPL; CTRL-B to exit\r\n');
				}
			} else if (cmd === '\x02' && state.raw) {
				state.raw = false;
				if (state.mode !== 'hung') {
					this._printResponseOnConsole('MicroPython v0.71.0 on 2026-12-07; STEAM32-WB55\r\n');
					this.isOpen = true;
				}
			} else if (cmd.includes('\x03')) {
				if (['up-to-date', 'outdated', 'dev'].includes(state.mode)) {
					this.isOpen = true;
				} else if (state.mode === 'busy') {
					this._printResponseOnConsole('MicroPython v1.29.0 on 2026-12-01; STEAM32-WB55\r\n');
				}
			} else if (cmd.includes('__STEAMI_FS__')) {
				this.isCommand = true;
				this._printResponseOnConsole(cmd);
				this.isOpen = false;
				if (state.fsMode === 'ok') {
					this._printResponseOnConsole('__STEAMI_FS__ OK\r\n');
				} else if (state.fsMode === 'error') {
					this._printResponseOnConsole('__STEAMI_FS__ ERR OSError(19,)\r\n');
				}
				this.isOpen = true;
			} else if (cmd.includes('steami.version')) {
				this.isCommand = true;
				this._printResponseOnConsole(cmd);
				this.isOpen = false;
				this._printResponseOnConsole(`__STEAMI_V__ ${state.version}\r\n`);
				this.isOpen = true;
			}
		}
	});

	const makeFileSystem = () => ({
		isOpen: false,
		async refresh() { events.push('fs.refresh'); },
		reset() { events.push('fs.reset'); }
	});

	const port = {
		async close() { events.push('port.close'); }
	};

	const conn = {
		initialized: true,
		serial: {
			isConnected: false,
			isDownloading: false,
			hasToClose: false,
			port: null,
			reader: null,
			readableStreamClosed: null,
			// Same steps as the shared Serial.close()
			async close() {
				try { this.reader.cancel(); } catch (e) { /* no reader */ }
				await this.readableStreamClosed.catch(() => {});
				await this.port.close();
				this.reset();
			},
			reset() {
				events.push('serial.reset');
				this.isConnected = false;
				this.port = null;
				this.reader = null;
				this.readableStreamClosed = null;
				this.isDownloading = false;
			}
		},
		repl: null,
		varPanel: null,
		FileSystem: null,
		async waitInitialization() {},
		async connectBoard() {
			events.push('connectBoard');
			if (state.onConnect) state.onConnect();
			if (state.connectError) throw state.connectError;
			this.serial.isConnected = true;
			this.serial.port = port;
			this.serial.readableStreamClosed = readerStarted ? Promise.resolve() : null;
			this.repl = makeRepl();
			this.FileSystem = makeFileSystem();
		},
		// Same variables panel steps as the shared uploadPython()
		async uploadPython() {
			events.push('baseUploadPython');
			if (state.uploadError) throw state.uploadError;
			// The preparation failed on the board: the shared upload stops before main.py
			if (state.uploadAborted) return;
			const varPanelWasActive = Boolean(this.varPanel?.getterActive);
			if (varPanelWasActive) await this.varPanel.close(true);
			if (varPanelWasActive) this.varPanel.launchGetterCommands();
			this.repl.runFile();
		},
		async openRepl(runningMain = true) {
			events.push(`baseOpenRepl:${runningMain}`);
		},
		// Same steps as the shared toggleFileSystem()
		async toggleFileSystem() {
			events.push('baseToggleFileSystem');
			if (!this.FileSystem.isOpen) {
				events.push('modal.open:modal-micropython-fs');
				await this.openRepl(false);
				await this.FileSystem.refresh();
				this.FileSystem.isOpen = true;
			} else {
				events.push('modal.close:modal-micropython-fs');
				this.FileSystem.isOpen = false;
			}
		},
		async doDisconnect() {
			events.push('baseDoDisconnect');
			this.serial.isConnected = false;
			this.serial.port = null;
			this.repl = null;
		},
		reset() {
			events.push('baseReset');
			this.serial.reset();
		}
	};

	enhanceSteamiConnection(conn, {
		firmwareVersion: firmwareVersionHelper,
		usbFlasher: {
			...usbFlasher,
			isWebUsbAvailable: () => true,
			requestSteamiUsbDevice: async () => {
				events.push('webusb.requestDevice');
				return { fakeUsb: true };
			},
			fetchFirmwareBinary: async () => {
				events.push('fetchFirmware');
				return new Uint8Array([1, 2, 3, 4]).buffer;
			},
			flashDevice: async (dev, buf, { onProgress }) => {
				events.push('webusb.flashDevice');
				onProgress?.(0.5);
				onProgress?.(1.0);
				state.mode = 'up-to-date';
				state.version = firmwareVersion;
			}
		},
		monitor: {
			setup() {},
			writeConsole(msg, color) {
				consoleMessages.push({ msg, color });
			}
		},
		pseudoModal: globalModal ? undefined : modalApi,
		vittaInterface: { downloadFirmware() {} },
		document: dom,
		getFirmwareVersion: () => firmwareVersion,
		getFirmwareFile: () => firmwareFile,
		getFirmwareUrl: () => `/openInterface/steami/assets/firmware/${firmwareFile}`,
		notifyError: (m) => notifications.push(m),
		createProgressBar: () => progressBar,
		probeAttemptMs: 30,
		probeRetryMs: 30,
		probePostFlashMs: 80,
		versionTimeoutMs: 100,
		fsCheckTimeoutMs: 100,
		bootWaitMs: 5,
		pollIntervalMs: 2,
		interruptDelayMs: 2,
		rawReplTimeoutMs: 40,
		softResetTimeoutMs: 80
	});

	return { conn, events, consoleMessages, notifications, dom, state, printResponseOnConsole, port, modalApi };
}

async function connected(options) {
	const ctx = createContext(options);
	await ctx.conn.connectBoard();
	ctx.events.length = 0;
	return ctx;
}

const count = (events, name) => events.filter((e) => e === name).length;
const indexOfWrite = (events, needle, from = 0) =>
	events.findIndex((e, i) => i >= from && e.startsWith('repl.write:') && e.includes(needle));
const warnings = (ctx) => ctx.consoleMessages.filter((m) => m.color === 'warning');

test('the progress bar stays visible while flashing a connected board', async () => {
	const ctx = await connected({ mode: 'missing' });
	const ok = await ctx.conn.flashFirmware();
	assert.strictEqual(ok, true);
	const firstUpdate = ctx.events.findIndex((e) => e.startsWith('progress.update:'));
	assert.ok(ctx.events.indexOf('port.close') < firstUpdate, 'the serial port is released before flashing');
	const shown = ctx.events.slice(0, firstUpdate).filter((e) => e === 'progress.show' || e === 'progress.hide');
	assert.strictEqual(shown[shown.length - 1], 'progress.show', 'the bar must not be hidden before the first update');
	assert.deepStrictEqual(
		ctx.events.filter((e) => e.startsWith('progress.update:')),
		['progress.update:50', 'progress.update:100']
	);
	assert.strictEqual(ctx.events[ctx.events.length - 1], 'progress.hide');
});

test('"Later" on an outdated firmware uploads to /flash', async () => {
	const ctx = await connected({ mode: 'outdated', version: 'v0.29.0' });
	await ctx.conn.uploadPython();
	assert.ok(ctx.events.includes('modal.open:modal-steami-firmware'));
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 0);

	const clickAt = ctx.events.length;
	await ctx.dom.elements['steami-firmware-continue-btn'].onclick();
	const fsAt = indexOfWrite(ctx.events, FS_CMD, clickAt);
	assert.ok(fsAt > 0, 'the /flash preparation runs after "Later"');
	assert.ok(ctx.events[fsAt].includes(MAIN_CHECK));
	assert.ok(ctx.events.indexOf('baseUploadPython') > fsAt);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 1);
	// The version is not asked again
	assert.strictEqual(indexOfWrite(ctx.events, 'steami.version', clickAt), -1);
});

test('"Later" reconnects a board unplugged while the dialog was open', async () => {
	const ctx = await connected({ mode: 'outdated', version: 'v0.29.0' });
	await ctx.conn.uploadPython();
	// Board unplugged: the shared code resets the serial state
	ctx.conn.serial.reset();
	ctx.conn.repl = null;

	const clickAt = ctx.events.length;
	await ctx.dom.elements['steami-firmware-continue-btn'].onclick();
	const reconnectAt = ctx.events.indexOf('connectBoard', clickAt);
	assert.ok(reconnectAt > 0, 'the board is reconnected');
	assert.ok(indexOfWrite(ctx.events, FS_CMD, reconnectAt) > reconnectAt);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 1);
});

test('"Later" from the REPL keeps the REPL behaviour', async () => {
	const ctx = await connected({ mode: 'outdated', version: 'v0.29.0' });
	await ctx.conn.openRepl();
	assert.ok(ctx.events.includes('modal.open:modal-steami-firmware'));
	assert.strictEqual(ctx.events.some((e) => e.startsWith('baseOpenRepl')), false);
	await ctx.dom.elements['steami-firmware-continue-btn'].onclick();
	assert.deepStrictEqual(ctx.events.filter((e) => e.startsWith('baseOpenRepl')), ['baseOpenRepl:true']);
});

test('after flashing, the resumed upload goes to /flash once the board answers', async () => {
	const ctx = await connected({ mode: 'missing' });
	let flashingDuringReconnect = null;
	ctx.state.onConnect = () => { flashingDuringReconnect = ctx.conn._isFlashingFirmware; };
	await ctx.conn.uploadPython();
	assert.ok(ctx.events.includes('modal.open:modal-steami-firmware'));

	const ok = await ctx.dom.elements['steami-firmware-install-btn'].onclick();
	assert.strictEqual(ok, true);
	assert.strictEqual(flashingDuringReconnect, true, 'no other action can start during the reconnection');
	const reconnectAt = ctx.events.indexOf('connectBoard');
	const fsAt = indexOfWrite(ctx.events, FS_CMD, reconnectAt);
	assert.ok(reconnectAt > ctx.events.indexOf('webusb.flashDevice'));
	assert.ok(fsAt > reconnectAt);
	assert.ok(ctx.events.indexOf('baseUploadPython') > fsAt);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 1);
	assert.strictEqual(ctx.conn._isFlashingFirmware, false);
});

test('after flashing, a /flash failure stops the resumed upload with a clear message', async () => {
	const ctx = await connected({ mode: 'missing', fsMode: 'error' });
	await ctx.conn.uploadPython();
	const ok = await ctx.dom.elements['steami-firmware-install-btn'].onclick();
	assert.strictEqual(ok, true);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 0);
	assert.ok(warnings(ctx).some((m) => m.msg.includes('/flash') && m.msg.includes('OSError(19,)')));
	assert.deepStrictEqual(ctx.notifications, []);
});

test('errors after a successful flash are not reported as an installation failure', async () => {
	for (const failure of ['connect', 'upload']) {
		const ctx = await connected({ mode: 'missing' });
		await ctx.conn.uploadPython();
		if (failure === 'connect') {
			ctx.state.connectError = new Error('port picker closed');
		} else {
			ctx.state.uploadError = new Error('upload interrupted');
		}
		const original = console.error;
		console.error = () => {};
		let ok;
		try {
			ok = await ctx.dom.elements['steami-firmware-install-btn'].onclick();
		} finally {
			console.error = original;
		}
		assert.strictEqual(ok, true, `${failure}: the firmware is installed`);
		assert.deepStrictEqual(ctx.notifications, [], `${failure}: no "installation failed" notification`);
		const messages = warnings(ctx).map((m) => m.msg);
		assert.ok(messages.some((m) => m.includes('after installation')), `${failure}: ${messages}`);
		assert.strictEqual(messages.some((m) => /failed to install/i.test(m)), false);
		assert.strictEqual(ctx.conn._isFlashingFirmware, false);
		assert.strictEqual(ctx.conn._steamiLock, null);
	}
});

test('two uploads started during the probes run once and restore the REPL output', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	await Promise.all([ctx.conn.uploadPython(), ctx.conn.uploadPython()]);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 1);
	assert.strictEqual(ctx.conn.repl._printResponseOnConsole, ctx.printResponseOnConsole);
	// The lock is released: a later upload runs
	await ctx.conn.uploadPython();
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 2);
	assert.strictEqual(ctx.conn.repl._printResponseOnConsole, ctx.printResponseOnConsole);
});

test('the REPL button is ignored while an upload prepares the board', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	const upload = ctx.conn.uploadPython();
	await new Promise((resolve) => setTimeout(resolve, 3)); // during the probe
	assert.notStrictEqual(ctx.conn._steamiLock, null);
	assert.strictEqual(await ctx.conn.openRepl(), false);
	await upload;
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 1);
	assert.strictEqual(ctx.events.some((e) => e.startsWith('baseOpenRepl')), false);
	assert.strictEqual(ctx.conn.repl._printResponseOnConsole, ctx.printResponseOnConsole);
	await ctx.conn.openRepl();
	assert.deepStrictEqual(ctx.events.filter((e) => e.startsWith('baseOpenRepl')), ['baseOpenRepl:true']);
});

test('the lock is released when the upload throws', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	ctx.state.uploadError = new Error('boom');
	await assert.rejects(() => ctx.conn.uploadPython(), /boom/);
	ctx.state.uploadError = null;
	await ctx.conn.uploadPython();
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 2);
});

test('a disconnection releases a lock left by a flow that never ended', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	ctx.conn._steamiLock = {};
	assert.strictEqual(await ctx.conn.uploadPython(), false);
	await ctx.conn.doDisconnect();
	assert.strictEqual(ctx.conn._steamiLock, null);
	await ctx.conn.uploadPython();
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 1);
});

test('the file panel lists /flash without creating main.py', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	await ctx.conn.toggleFileSystem();
	const fsAt = indexOfWrite(ctx.events, FS_CMD);
	assert.ok(fsAt >= 0);
	assert.strictEqual(ctx.events[fsAt].includes(MAIN_CHECK), false);
	assert.ok(ctx.events.indexOf('fs.refresh') > fsAt);
	assert.strictEqual(ctx.conn.FileSystem.isOpen, true);
	assert.deepStrictEqual(ctx.events.filter((e) => e.startsWith('baseOpenRepl')), ['baseOpenRepl:false']);
	assert.strictEqual(ctx.conn.repl._printResponseOnConsole, ctx.printResponseOnConsole);

	// Closing goes straight to the shared code
	const closeAt = ctx.events.length;
	await ctx.conn.toggleFileSystem();
	assert.deepStrictEqual(ctx.events.slice(closeAt), ['baseToggleFileSystem', 'modal.close:modal-micropython-fs']);
	assert.strictEqual(ctx.conn.FileSystem.isOpen, false);
});

test('the file panel does not open when MicroPython is missing or busy', async () => {
	for (const mode of ['missing', 'busy']) {
		const ctx = await connected({ mode });
		await ctx.conn.toggleFileSystem();
		assert.strictEqual(ctx.events.includes('fs.refresh'), false, mode);
		assert.strictEqual(ctx.events.includes('modal.open:modal-micropython-fs'), false, mode);
		assert.strictEqual(ctx.conn.FileSystem.isOpen, false, mode);
		assert.strictEqual(ctx.events.includes('modal.open:modal-steami-firmware'), mode === 'missing');
	}
});

test('"Later" from the file panel opens it without running main.py', async () => {
	const ctx = await connected({ mode: 'outdated', version: 'v0.29.0' });
	await ctx.conn.toggleFileSystem();
	assert.ok(ctx.events.includes('modal.open:modal-steami-firmware'));
	assert.strictEqual(ctx.events.includes('fs.refresh'), false);

	await ctx.dom.elements['steami-firmware-continue-btn'].onclick();
	assert.strictEqual(ctx.conn.FileSystem.isOpen, true);
	assert.ok(ctx.events.includes('fs.refresh'));
	assert.deepStrictEqual(ctx.events.filter((e) => e.startsWith('baseOpenRepl')), ['baseOpenRepl:false']);
});

test('after flashing from the file panel, the panel opens on /flash', async () => {
	const ctx = await connected({ mode: 'missing' });
	await ctx.conn.toggleFileSystem();
	const ok = await ctx.dom.elements['steami-firmware-install-btn'].onclick();
	assert.strictEqual(ok, true);
	const reconnectAt = ctx.events.indexOf('connectBoard');
	assert.ok(indexOfWrite(ctx.events, FS_CMD, reconnectAt) > reconnectAt);
	assert.ok(ctx.events.indexOf('fs.refresh') > reconnectAt);
	assert.strictEqual(ctx.conn.FileSystem.isOpen, true);
	assert.deepStrictEqual(ctx.events.filter((e) => e.startsWith('baseOpenRepl')), ['baseOpenRepl:false']);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 0);
});

test('the shared variables panel call openRepl(false) keeps runningMain after flashing', async () => {
	const ctx = await connected({ mode: 'missing' });
	await ctx.conn.openRepl(false);
	await ctx.dom.elements['steami-firmware-install-btn'].onclick();
	assert.deepStrictEqual(ctx.events.filter((e) => e.startsWith('baseOpenRepl')), ['baseOpenRepl:false']);
});

test('the serial port is closed before flashing even if the reading loop never started', async () => {
	const ctx = await connected({ mode: 'missing', readerStarted: false });
	assert.strictEqual(ctx.conn.serial.readableStreamClosed, null);
	const ok = await ctx.conn.flashFirmware();
	assert.strictEqual(ok, true);
	assert.ok(ctx.events.indexOf('port.close') >= 0, 'the port is closed');
	assert.ok(ctx.events.indexOf('port.close') < ctx.events.indexOf('webusb.flashDevice'));
	assert.strictEqual(ctx.conn.serial.port, null);
	assert.strictEqual(ctx.conn.repl, null);
});

test('a serial write error during the probe never offers to install the firmware', async () => {
	const ctx = await connected({ mode: 'missing' });
	ctx.state.writeError = new Error('The port is closed.');
	const original = console.error;
	console.error = () => {};
	let result;
	try {
		result = await ctx.conn.uploadPython();
	} finally {
		console.error = original;
	}
	assert.strictEqual(result, false);
	assert.strictEqual(ctx.events.includes('modal.open:modal-steami-firmware'), false);
	assert.strictEqual(warnings(ctx).length, 1);
	assert.strictEqual(ctx.conn.repl._printResponseOnConsole, ctx.printResponseOnConsole);
	assert.strictEqual(ctx.conn._steamiLock, null);
});

test('the firmware dialog opens when pseudoModal is defined after the connection is enhanced', async () => {
	// modal.js is a module script: it defines pseudoModal after SteamiInterfaceConnection.js has run.
	const ctx = await connected({ mode: 'missing', globalModal: true });
	globalThis.pseudoModal = ctx.modalApi;
	try {
		const ok = await ctx.conn.uploadPython();
		assert.strictEqual(ok, false);
		assert.strictEqual(count(ctx.events, 'modal.open:modal-steami-firmware'), 1);
		assert.notStrictEqual(ctx.dom.elements['steami-firmware-message'].textContent, '');
		await ctx.dom.elements['steami-firmware-install-btn'].onclick();
		assert.ok(ctx.events.includes('modal.close:modal-steami-firmware'));
		assert.ok(ctx.events.includes('webusb.flashDevice'));
	} finally {
		delete globalThis.pseudoModal;
	}
});

test('translated messages keep their version numbers', async () => {
	// Like the real i18next: t(key) without variables empties {{...}}, and values are HTML-escaped unless told not to.
	const resources = {
		'modals.steamiFirmware.messages.outdatedWithVersion': 'MicroPython {{currentVersion}}, version {{version}} recommended.',
		'modals.steamiFirmware.buttons.installVersion': 'Install MicroPython {{version}}'
	};
	const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	globalThis.i18next = {
		language: 'en',
		store: { data: { en: { translation: {} } } },
		t(key, options = {}) {
			if (!(key in resources)) return key;
			const raw = options.interpolation?.escapeValue === false;
			return resources[key].replace(/\{\{(\w+)\}\}/g, (_, name) => (name in options ? (raw ? String(options[name]) : escape(options[name])) : ''));
		}
	};
	globalThis.jsonPath = (key) => globalThis.i18next.t(key);
	try {
		const current = 'v0.29.0-4593a9e1b6-dirty';
		const ctx = await connected({ mode: 'outdated', version: current });
		await ctx.conn.uploadPython();
		assert.ok(ctx.events.includes('modal.open:modal-steami-firmware'));
		assert.strictEqual(
			ctx.dom.elements['steami-firmware-message'].textContent,
			`MicroPython ${current}, version ${firmwareVersion} recommended.`
		);
		assert.strictEqual(ctx.dom.elements['steami-firmware-install-label'].textContent, `Install MicroPython ${firmwareVersion}`);
	} finally {
		delete globalThis.i18next;
		delete globalThis.jsonPath;
	}
});

test('an upload soft-resets the board from the raw REPL before writing /flash', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	await ctx.conn.uploadPython();
	const rawAt = indexOfWrite(ctx.events, '\\u0001');
	const resetAt = indexOfWrite(ctx.events, '\\u0004');
	const backAt = indexOfWrite(ctx.events, '\\u0002', resetAt);
	const fsAt = indexOfWrite(ctx.events, FS_CMD);
	assert.ok(rawAt >= 0 && rawAt < resetAt && resetAt < backAt && backAt < fsAt, 'Ctrl-A, Ctrl-D, Ctrl-B, then /flash');
	assert.strictEqual(count(ctx.events, 'board.softReset'), 1);
	assert.strictEqual(count(ctx.events, 'board.runMain'), 0, 'main.py is not started again');
	assert.ok(ctx.events.indexOf('baseUploadPython') > fsAt);
	// The reset output stays out of the console, and the console output is given back
	assert.ok(!ctx.events.some((e) => e.startsWith('repl.print:') && /soft reboot|raw REPL/.test(e)));
	assert.strictEqual(ctx.conn.repl._printResponseOnConsole, ctx.printResponseOnConsole);
});

test('a board that never enters the raw REPL is not reset and still gets the upload', async () => {
	const ctx = await connected({ mode: 'up-to-date', resetMode: 'noraw' });
	await ctx.conn.uploadPython();
	assert.strictEqual(indexOfWrite(ctx.events, '\\u0004'), -1, 'no Ctrl-D outside the raw REPL');
	assert.strictEqual(count(ctx.events, 'board.runMain'), 0);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 1);
});

test('a board that stops answering after the soft reset stops the upload without offering the firmware', async () => {
	const ctx = await connected({ mode: 'up-to-date', resetMode: 'hang' });
	const ok = await ctx.conn.uploadPython();
	assert.strictEqual(ok, false);
	assert.strictEqual(count(ctx.events, 'baseUploadPython'), 0);
	assert.ok(!ctx.events.includes('modal.open:modal-steami-firmware'));
	assert.strictEqual(warnings(ctx).length, 1);
	assert.strictEqual(ctx.conn.repl._printResponseOnConsole, ctx.printResponseOnConsole);
});

test('the soft reset starts from an empty REPL line and forgets the helpers the board lost', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	ctx.conn.repl.libDownloaderReady = true;
	ctx.conn.repl.readingStatus.isError = true;
	await ctx.conn.uploadPython();
	const rawAt = indexOfWrite(ctx.events, '\\u0001');
	const before = ctx.events.slice(0, rawAt).filter((e) => e.startsWith('repl.write:')).pop();
	assert.ok(before.includes('\\u0003'), 'Ctrl-C clears the REPL line before Ctrl-A');
	assert.strictEqual(ctx.conn.repl.libDownloaderReady, false);
	assert.strictEqual(ctx.conn.repl.readingStatus.isError, false);
});

test('an active variables panel is relaunched after the soft reset without asking the fresh board to stop it', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	ctx.conn.varPanel = {
		getterActive: true,
		// On the fresh board variables_getter is gone: the shared close() would wait forever
		async close() { ctx.events.push('varPanel.close'); },
		launchGetterCommands() { ctx.events.push('varPanel.launch'); }
	};
	const runFile = ctx.conn.repl.runFile;
	await ctx.conn.uploadPython();
	assert.strictEqual(count(ctx.events, 'board.softReset'), 1);
	assert.strictEqual(count(ctx.events, 'varPanel.close'), 0);
	assert.strictEqual(ctx.conn.varPanel.getterActive, false);
	const launchAt = ctx.events.indexOf('varPanel.launch');
	assert.ok(launchAt >= 0 && launchAt < ctx.events.indexOf('repl.runFile'), 'getter relaunched before main.py');
	assert.strictEqual(count(ctx.events, 'varPanel.launch'), 1);
	assert.strictEqual(ctx.conn.repl.runFile, runFile, 'runFile is given back');
});

test('an aborted upload leaves the getter relaunch to the next upload', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	ctx.conn.varPanel = {
		getterActive: true,
		async close() { ctx.events.push('varPanel.close'); },
		launchGetterCommands() { ctx.events.push('varPanel.launch'); }
	};
	const runFile = ctx.conn.repl.runFile;
	ctx.state.uploadAborted = true;
	await ctx.conn.uploadPython();
	assert.strictEqual(count(ctx.events, 'varPanel.launch'), 0, 'no main.py, no getter');
	assert.strictEqual(ctx.conn.repl.runFile, runFile, 'runFile is given back');

	ctx.state.uploadAborted = false;
	ctx.events.length = 0;
	await ctx.conn.uploadPython();
	const launchAt = ctx.events.indexOf('varPanel.launch');
	assert.ok(launchAt >= 0 && launchAt < ctx.events.indexOf('repl.runFile'), 'getter relaunched with the next main.py');
	assert.strictEqual(count(ctx.events, 'varPanel.launch'), 1);
});

test('the variables panel drops the previous program variables after the soft reset', async () => {
	const ctx = await connected({ mode: 'up-to-date' });
	ctx.conn.varPanel = {
		getterActive: true,
		isOpen: true,
		variables: [{ name: 'compteur', value: '26', type: 'int' }],
		async close() { ctx.events.push('varPanel.close'); },
		launchGetterCommands() { ctx.events.push('varPanel.launch'); },
		empty() { this.variables = []; ctx.events.push('varPanel.empty'); }
	};
	await ctx.conn.uploadPython();
	assert.deepStrictEqual(ctx.conn.varPanel.variables, []);
	assert.ok(ctx.events.indexOf('varPanel.empty') > ctx.events.indexOf('board.softReset'));
	assert.ok(ctx.events.indexOf('varPanel.empty') < ctx.events.indexOf('baseUploadPython'));
});
