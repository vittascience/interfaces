// Run: node openInterface/steami/assets/js/serial/SteamiUsbFlasher.test.js
'use strict';

const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const firmwareVersionHelper = require('./SteamiFirmwareVersion.js');
const flasher = require('./SteamiUsbFlasher.js');
const { enhanceSteamiConnection } = require('./SteamiInterfaceConnection.js');

const init = fs.readFileSync(path.resolve(__dirname, '../constants/main/init.js'), 'utf8');
const readFirmwareConstant = (name) => {
	const match = init.match(new RegExp(`^const ${name} = ["']([^"']+)["'];$`, 'm'));
	assert.ok(match, `Missing ${name} in the STeaMi configuration`);
	return match[1];
};
const firmwareVersion = readFirmwareConstant('STEAMI_FIRMWARE_VERSION');
const firmwareFile = readFirmwareConstant('STEAMI_FIRMWARE_FILE');
const firmwareDeps = {
	getFirmwareVersion: () => firmwareVersion,
	getFirmwareFile: () => firmwareFile,
	getFirmwareUrl: () => `/openInterface/steami/assets/firmware/${firmwareFile}`,
};

function hexRecord(byteCount, address, recordType, bytes) {
	const all = [byteCount, (address >> 8) & 0xff, address & 0xff, recordType, ...bytes];
	const sum = all.reduce((a, b) => a + b, 0);
	const checksum = (-sum) & 0xff;
	return ':' + [...all, checksum].map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join('');
}

async function testParseIntelHex() {
	// 1. Synthetic multi-segment Intel HEX with gap filled with 0xFF
	const lines = [
		hexRecord(2, 0x0000, 0x04, [0x08, 0x00]), // upper = 0x08000000
		hexRecord(4, 0x0000, 0x00, [0x11, 0x22, 0x33, 0x44]),
		hexRecord(2, 0x0006, 0x00, [0xaa, 0xbb]), // 2-byte gap at 0x04..0x05
		hexRecord(0, 0x0000, 0x01, [])
	];
	const bin = flasher.parseIntelHexToBinary(lines.join('\r\n'));
	assert.deepStrictEqual([...bin], [0x11, 0x22, 0x33, 0x44, 0xff, 0xff, 0xaa, 0xbb]);

	// 2. Corrupt checksum rejected
	assert.throws(() => {
		flasher.parseIntelHexToBinary(':0400000011223344FF\n:00000001FF\n');
	}, /checksum/i);

	// 3. Empty input rejected
	assert.throws(() => flasher.parseIntelHexToBinary('   '), /Empty/);

	// 3b. Truncated file without the end-of-file record (type 01) rejected
	assert.throws(() => flasher.parseIntelHexToBinary(lines.slice(0, -1).join('\r\n')), /end-of-file/);

	// 4. Real bundled STeaMi MicroPython .bin firmware
	assert.strictEqual(firmwareFile, `steami-micropython-firmware-${firmwareVersion}.bin`);
	const firmware = fs.readFileSync(path.resolve(__dirname, '../../firmware', firmwareFile));
	assert.ok(firmware.length > 8, 'Firmware must contain a vector table and program data');
	const initialSp = firmware.readUInt32LE(0);
	const resetVector = firmware.readUInt32LE(4);
	const flashStart = 0x08000000;
	assert.ok(initialSp > 0x20000000 && initialSp <= 0x20030000 && initialSp % 8 === 0,
		'Initial stack pointer must be aligned in STM32WB55 SRAM');
	assert.ok((resetVector & 1) === 1 && resetVector > flashStart && resetVector < flashStart + firmware.length,
		'Thumb reset vector must point inside the bundled firmware');
}

async function testFlashErrorClassificationAndFlow() {
	assert.strictEqual(flasher.classifyFlashError({ name: 'NotFoundError', message: 'No device selected.' }), 'noDevice');
	assert.strictEqual(flasher.classifyFlashError({ name: 'SecurityError', message: 'Access denied.' }), 'accessDenied');
	assert.strictEqual(flasher.classifyFlashError(new Error('Unable to claim interface.')), 'claimed');
	assert.strictEqual(flasher.classifyFlashError(Object.assign(new Error('nope'), { code: 'WEBUSB_UNAVAILABLE' })), 'webusbUnavailable');

	// High-level flash() returns { ok: true } on success and { ok: false, reason } on failure.
	const events = [];
	const device = { vendorId: 0x0d28, productId: 0x0204, productName: 'STeaMi', async close() { events.push('close'); } };
	const usb = { async getDevices() { return [device]; } };
	const fetchImpl = async () => ({ ok: true, status: 200, arrayBuffer: async () => new Uint8Array([1, 2, 3, 4]).buffer });
	const dapjs = {
		WebUSB: class {
			async open() {}
			async write() {}
			async read() { return new DataView(new Uint8Array([0x00, 0x01]).buffer); }
			async close() {}
		},
		DAPLink: class {
			static EVENT_PROGRESS = 'progress';
			on(ev, fn) { this._fn = fn; }
			removeListener() {}
			async connect() { events.push('connect'); }
			async flash() { this._fn?.(1); events.push('flash'); }
			async disconnect() { events.push('disconnect'); }
		}
	};
	const progress = [];
	const ok = await flasher.flash('fw.bin', {
		usb,
		fetchImpl,
		dapjs,
		beforeFlash: async () => { events.push('beforeFlash'); },
		onProgress: (p) => progress.push(p)
	});
	assert.deepStrictEqual(ok, { ok: true });
	assert.deepStrictEqual(progress, [1]);
	assert.strictEqual(events[0], 'beforeFlash');

	const cancelled = await flasher.flash('fw.bin', {
		usb: { async getDevices() { return []; }, async requestDevice() { const e = new Error('No device selected.'); e.name = 'NotFoundError'; throw e; } }
	});
	assert.strictEqual(cancelled.ok, false);
	assert.strictEqual(cancelled.reason, 'noDevice');
}

async function testFetchFirmwareBinary() {
	const bytes = new Uint8Array([1, 2, 3]);
	const okResponse = { ok: true, status: 200, arrayBuffer: async () => bytes.buffer };
	const buf = await flasher.fetchFirmwareBinary('fw.bin', async () => okResponse);
	assert.deepStrictEqual([...new Uint8Array(buf)], [1, 2, 3]);

	// Network error ("Failed to fetch"), HTTP error and body cut mid-download
	// are all reported as fetchFailed, not as the generic WebUSB error.
	const failures = [
		async () => {
			throw new TypeError('Failed to fetch');
		},
		async () => ({ ok: false, status: 404 }),
		async () => ({ ok: true, status: 200, arrayBuffer: async () => { throw new TypeError('network error'); } })
	];
	for (const fetchImpl of failures) {
		await assert.rejects(flasher.fetchFirmwareBinary('fw.bin', fetchImpl), (err) => {
			assert.strictEqual(err.code, 'FIRMWARE_FETCH_FAILED');
			assert.strictEqual(flasher.classifyFlashError(err), 'fetchFailed');
			return true;
		});
	}

	// A malformed .hex is a firmware error, not a download error.
	await assert.rejects(
		flasher.fetchFirmwareBinary('fw.hex', async () => ({ ok: true, status: 200, text: async () => ':00000001FF' })),
		(err) => err.code === undefined && /no data records/.test(err.message)
	);
}

async function testResyncDaplink() {
	// 1. Discards 2 orphan responses before DAP_Info (0x00)
	const replies = [0x83, 0x11, 0x00].map((byte) => new DataView(new Uint8Array([byte, 0x01]).buffer));
	let closed = false;
	const transport = {
		async open() {},
		async write(buf) {
			assert.deepStrictEqual([...buf], [0x00, 0x04]);
		},
		async read() {
			return replies.shift();
		},
		async close() {
			closed = true;
		}
	};
	const res = await flasher.resyncDaplink(transport, { timeoutMs: 50 });
	assert.deepStrictEqual(res, { synced: true, discarded: 2 });
	assert.strictEqual(closed, true);

	// 2. Times out cleanly on silent DAPLink and still closes transport
	let silentClosed = false;
	const silentTransport = {
		async open() {},
		async write() {},
		read() {
			return new Promise(() => {}); // never resolves
		},
		async close() {
			silentClosed = true;
		}
	};
	const res2 = await flasher.resyncDaplink(silentTransport, { timeoutMs: 20 });
	assert.deepStrictEqual(res2, { synced: false, discarded: 0 });
	assert.strictEqual(silentClosed, true);

	// 3. Zero-length packets are discarded instead of throwing RangeError
	const zlpReplies = [new DataView(new ArrayBuffer(0)), new DataView(new Uint8Array([0x00, 0x01]).buffer)];
	const zlpTransport = {
		async open() {},
		async write() {},
		async read() {
			return zlpReplies.shift();
		},
		async close() {}
	};
	assert.deepStrictEqual(await flasher.resyncDaplink(zlpTransport, { timeoutMs: 50 }), { synced: true, discarded: 1 });

	// 4. Like WebUSB, close() cancels the read still pending after the timeout:
	// that late rejection must not surface as an unhandled rejection.
	const unhandled = [];
	const onUnhandled = (reason) => unhandled.push(reason);
	process.on('unhandledRejection', onUnhandled);
	try {
		let rejectRead;
		const cancelTransport = {
			async open() {},
			async write() {},
			read() {
				return new Promise((resolve, reject) => {
					rejectRead = reject;
				});
			},
			async close() {
				rejectRead(new Error('The transfer was cancelled.'));
			}
		};
		const res4 = await flasher.resyncDaplink(cancelTransport, { timeoutMs: 20 });
		assert.deepStrictEqual(res4, { synced: false, discarded: 0 });
		await new Promise((resolve) => setTimeout(resolve, 20));
		assert.deepStrictEqual(unhandled, []);
	} finally {
		process.off('unhandledRejection', onUnhandled);
	}
}

async function testFlashDevice() {
	const log = [];
	const progressValues = [];
	let deviceClosed = false;

	class FakeWebUSB {
		constructor(device) {
			this.device = device;
		}
		async open() {
			log.push('usb.open');
		}
		async write() {
			log.push('usb.write');
		}
		async read() {
			return new DataView(new Uint8Array([0x00, 0x01]).buffer);
		}
		async close() {
			log.push('usb.close');
		}
	}

	class FakeDAPLink {
		constructor() {
			this.listeners = {};
		}
		on(ev, fn) {
			this.listeners[ev] = fn;
		}
		removeListener(ev) {
			delete this.listeners[ev];
		}
		async connect() {
			log.push('dap.connect');
		}
		async flash(buf) {
			log.push(`dap.flash(${buf.byteLength})`);
			this.listeners.progress?.(0.25);
			this.listeners.progress?.(1.0);
		}
		async disconnect() {
			log.push('dap.disconnect');
		}
	}
	FakeDAPLink.EVENT_PROGRESS = 'progress';

	const device = {
		async close() {
			deviceClosed = true;
		}
	};

	await flasher.flashDevice(device, new Uint8Array([1, 2, 3, 4]), {
		dapjs: { WebUSB: FakeWebUSB, DAPLink: FakeDAPLink },
		onProgress: (p) => progressValues.push(p)
	});

	assert.deepStrictEqual(log, ['usb.open', 'usb.write', 'usb.close', 'dap.connect', 'dap.flash(4)', 'dap.disconnect']);
	assert.deepStrictEqual(progressValues, [0.25, 1.0]);
	assert.strictEqual(deviceClosed, true);

	// Failure path still disconnects and closes USB device
	let errClosed = false;
	let errDisconnected = false;
	class FailingDAPLink extends FakeDAPLink {
		async flash() {
			throw new Error('Flash error');
		}
		async disconnect() {
			errDisconnected = true;
		}
	}
	FailingDAPLink.EVENT_PROGRESS = 'progress';
	await assert.rejects(
		() =>
			flasher.flashDevice(
				{
					async close() {
						errClosed = true;
					}
				},
				new Uint8Array([1, 2]),
				{ dapjs: { WebUSB: FakeWebUSB, DAPLink: FailingDAPLink } }
			),
		/Flash error/
	);
	assert.strictEqual(errDisconnected, true);
	assert.strictEqual(errClosed, true);
}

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
	return {
		elements,
		getElementById(id) {
			return elements[id] || null;
		}
	};
}

function createMockConnection({ mode = 'up-to-date', version = firmwareVersion, webUsbAvailable = true, fsMode = 'ok' } = {}) {
	const events = [];
	const dom = createFakeDom();
	const openedModals = [];
	const closedModals = [];
	const consoleMessages = [];
	const progressUpdates = [];
	let currentMode = mode;

	const fakeReplFactory = () => {
		const repl = {
			END_MPY_CMD: '\r\n',
			isOpen: false,
			isRawOpen: false,
			isLoopClosed: false,
			isCommand: false,
			buffer: '',
			Queue: { reset() {} },
			progressBar: {
				displayProgressBar(d) {
					events.push(`progress.show:${d}`);
				},
				updateProgressBar(p) {
					progressUpdates.push(p);
				},
				hideProgressBar() {
					events.push('progress.hide');
				}
			},
			setRepl(v) {
				this.isOpen = v;
			},
			_printResponseOnConsole(resp) {
				events.push(`repl.print:${resp}`);
			},
			async write(cmd) {
				events.push(`repl.write:${JSON.stringify(cmd)}`);
				if (cmd.includes('\x03')) {
					if (currentMode === 'up-to-date' || currentMode === 'outdated' || currentMode === 'dev') {
						this.isOpen = true;
					} else if (currentMode === 'busy') {
						this._printResponseOnConsole('MicroPython v1.29.0 on 2026-12-01; STEAM32-WB55\r\n');
					}
				} else if (cmd.includes('__STEAMI_FS__')) {
					// Answer of the /flash preparation command sent before an upload
					this.isCommand = true;
					this._printResponseOnConsole(cmd);
					this.isOpen = false;
					if (fsMode === 'ok') {
						this._printResponseOnConsole('__STEAMI_FS__ OK\r\n');
					} else if (fsMode === 'error') {
						this._printResponseOnConsole("__STEAMI_FS__ ERR OSError(19,)\r\n");
					}
					this.isOpen = true;
				} else if (cmd.includes('steami.version')) {
					this.isCommand = true;
					this._printResponseOnConsole(cmd);
					this.isOpen = false;
					this._printResponseOnConsole(`__STEAMI_V__ ${version === null ? 'None' : version}\r\n`);
					this.isOpen = true;
				}
			}
		};
		return repl;
	};

	const conn = {
		initialized: true,
		serial: {
			isConnected: false,
			isDownloading: false,
			hasToClose: false,
			port: null,
			async close() {
				events.push('serial.close');
				this.isConnected = false;
				this.port = null;
			},
			reset() {
				this.isConnected = false;
				this.port = null;
			}
		},
		repl: null,
		varPanel: null,
		FileSystem: null,
		async waitInitialization() {},
		async connectBoard() {
			events.push('connectBoard');
			this.serial.isConnected = true;
			this.serial.port = { fake: true };
			this.repl = fakeReplFactory();
		},
		async uploadPython() {
			events.push('baseUploadPython');
		},
		async openRepl() {
			events.push('baseOpenRepl');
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

	const mockFlasher = {
		...flasher,
		isWebUsbAvailable: () => webUsbAvailable,
		requestSteamiUsbDevice: async () => {
			events.push('webusb.requestDevice');
			return { fakeUsb: true };
		},
		fetchFirmwareBinary: async (url) => {
			events.push(`fetchFirmware:${url}`);
			return new Uint8Array([0xde, 0xad, 0xbe, 0xef]).buffer;
		},
		flashDevice: async (dev, buf, { onProgress }) => {
			events.push(`webusb.flashDevice(${buf.byteLength})`);
			onProgress?.(0.5);
			onProgress?.(1.0);
			// After flashing, the board now runs up-to-date MicroPython!
			currentMode = 'up-to-date';
			version = firmwareVersion;
		}
	};

	const downloadedFiles = [];
	enhanceSteamiConnection(conn, {
		firmwareVersion: firmwareVersionHelper,
		usbFlasher: mockFlasher,
		monitor: {
			setup() {},
			writeConsole(msg, color) {
				consoleMessages.push({ msg, color });
			}
		},
		pseudoModal: {
			openModal(id) {
				openedModals.push(id);
			},
			closeModal(id) {
				closedModals.push(id);
			}
		},
		vittaInterface: {
			downloadFirmware(file) {
				downloadedFiles.push(file);
			}
		},
		document: dom,
		...firmwareDeps,
		notifyError: (m) => events.push(`notifyError:${m}`),
		probeAttemptMs: 30,
		probeRetryMs: 30,
		probePostFlashMs: 80,
		versionTimeoutMs: 100,
		fsCheckTimeoutMs: 100,
		bootWaitMs: 10,
		pollIntervalMs: 5,
		interruptDelayMs: 5
	});

	return { conn, events, dom, openedModals, closedModals, consoleMessages, progressUpdates, downloadedFiles };
}

async function testConnectionFlows() {
	// 1. Happy path: up-to-date MicroPython uploads directly; 2nd upload skips version check
	{
		const ctx = createMockConnection({ mode: 'up-to-date', version: firmwareVersion });
		await ctx.conn.uploadPython();
		assert.deepStrictEqual(ctx.openedModals, []);
		assert.strictEqual(ctx.events.filter((e) => e === 'baseUploadPython').length, 1);
		assert.strictEqual(ctx.conn.repl.isCommand, false);

		await ctx.conn.uploadPython();
		assert.strictEqual(ctx.events.filter((e) => e === 'baseUploadPython').length, 2);
		assert.strictEqual(ctx.events.filter((e) => e.includes('steami.version')).length, 1);
	}

	// 1b. The upload first moves to /flash, whatever the current directory, then writes
	{
		const ctx = createMockConnection({ mode: 'up-to-date' });
		await ctx.conn.uploadPython();
		const fsIndex = ctx.events.findIndex((e) => e.startsWith('repl.write:') && e.includes("os.chdir('/flash')"));
		const uploadIndex = ctx.events.indexOf('baseUploadPython');
		assert.ok(fsIndex >= 0, 'os.chdir(\'/flash\') must be sent');
		assert.ok(uploadIndex > fsIndex, 'the chdir must precede the upload');
		assert.ok(ctx.events[fsIndex].includes("open('main.py','a')"), 'main.py must be opened for writing');
		// The command, its echo and its answer stay out of the console
		assert.strictEqual(ctx.events.some((e) => e.startsWith('repl.print:') && e.includes('__STEAMI_FS__')), false);
		assert.strictEqual(ctx.conn.repl.isCommand, false);
		assert.strictEqual(ctx.consoleMessages.length, 0);
	}

	// 1c. /flash not writable -> clear error, upload never started
	for (const fsMode of ['error', 'silent']) {
		const ctx = createMockConnection({ mode: 'up-to-date', fsMode });
		await ctx.conn.uploadPython();
		assert.strictEqual(ctx.events.includes('baseUploadPython'), false);
		const errors = ctx.consoleMessages.filter((m) => m.color === 'warning');
		assert.strictEqual(errors.length, 1);
		assert.ok(errors[0].msg.includes('/flash'));
		if (fsMode === 'error') {
			assert.ok(errors[0].msg.includes('OSError(19,)'));
		}
		assert.strictEqual(ctx.consoleMessages.some((m) => m.color === 'success'), false);
		// The REPL print hook is restored
		assert.strictEqual(ctx.conn.repl._printResponseOnConsole.name, '_printResponseOnConsole');
	}

	// 2. Missing firmware -> opens modal -> user clicks Install -> flashes via WebUSB -> reconnects & resumes upload
	{
		const ctx = createMockConnection({ mode: 'missing' });
		await ctx.conn.uploadPython();
		assert.deepStrictEqual(ctx.openedModals, ['modal-steami-firmware']);
		assert.strictEqual(ctx.events.includes('baseUploadPython'), false);
		assert.strictEqual(ctx.dom.elements['steami-firmware-continue-btn'].style.display, 'none');
		assert.strictEqual(ctx.dom.elements['steami-firmware-install-btn'].style.display, '');

		// User clicks "Install MicroPython"
		const ok = await ctx.dom.elements['steami-firmware-install-btn'].onclick();
		assert.strictEqual(ok, true);
		assert.ok(ctx.events.includes('webusb.requestDevice'));
		assert.ok(ctx.events.includes('serial.close'));
		assert.ok(ctx.events.includes('webusb.flashDevice(4)'));
		assert.deepStrictEqual(ctx.progressUpdates, [50, 100]);
		assert.strictEqual(ctx.events.filter((e) => e === 'baseUploadPython').length, 1);
	}

	// 3. Busy MicroPython (banner seen without >>>) -> warning only, NEVER opens flash modal
	{
		const ctx = createMockConnection({ mode: 'busy' });
		await ctx.conn.uploadPython();
		assert.deepStrictEqual(ctx.openedModals, []);
		assert.strictEqual(ctx.events.includes('baseUploadPython'), false);
		assert.ok(ctx.consoleMessages.some((m) => m.color === 'warning'));
	}

	// 4. Outdated firmware -> modal shows "Later" -> clicking "Later" defers update and uploads
	{
		const ctx = createMockConnection({ mode: 'outdated', version: 'v0.29.0' });
		await ctx.conn.uploadPython();
		assert.deepStrictEqual(ctx.openedModals, ['modal-steami-firmware']);
		assert.strictEqual(ctx.dom.elements['steami-firmware-continue-btn'].style.display, '');
		assert.ok(ctx.dom.elements['steami-firmware-message'].textContent.includes('v0.29.0'));

		await ctx.dom.elements['steami-firmware-continue-btn'].onclick();
		assert.strictEqual(ctx.events.filter((e) => e === 'baseUploadPython').length, 1);
	}

	// 5. Dev firmware -> uploads directly without prompting
	{
		const ctx = createMockConnection({ mode: 'dev', version: 'dev' });
		await ctx.conn.uploadPython();
		assert.deepStrictEqual(ctx.openedModals, []);
		assert.strictEqual(ctx.events.filter((e) => e === 'baseUploadPython').length, 1);
	}

	// 6. Browser without WebUSB -> shows manual download fallback button
	{
		const ctx = createMockConnection({ mode: 'missing', webUsbAvailable: false });
		await ctx.conn.uploadPython();
		assert.deepStrictEqual(ctx.openedModals, ['modal-steami-firmware']);
		assert.strictEqual(ctx.dom.elements['steami-firmware-install-btn'].style.display, 'none');
		assert.strictEqual(ctx.dom.elements['steami-firmware-download-btn'].style.display, '');
		assert.strictEqual(ctx.dom.elements['steami-firmware-no-webusb'].style.display, 'block');

		ctx.dom.elements['steami-firmware-download-btn'].onclick();
		assert.deepStrictEqual(ctx.downloadedFiles, [firmwareFile]);
	}

	// 7. Manual install from dropdown without Web Serial connected
	{
		const ctx = createMockConnection({ mode: 'missing' });
		ctx.conn.openInstallFirmwareModal();
		assert.deepStrictEqual(ctx.openedModals, ['modal-steami-firmware']);
		assert.strictEqual(ctx.dom.elements['steami-firmware-continue-btn'].style.display, 'none');
		const ok = await ctx.conn.flashFirmware({ resumeUpload: false });
		assert.strictEqual(ok, true);
		assert.ok(ctx.events.includes('webusb.flashDevice(4)'));
		assert.strictEqual(ctx.events.includes('baseUploadPython'), false);
		assert.strictEqual(ctx.conn._isFlashingFirmware, false);
	}

	// 8. Flash error (user cancels WebUSB picker) resets state and does not show danger toast
	{
		const events = [];
		const dom = createFakeDom();
		const conn = {
			initialized: true,
			serial: { isConnected: false, isDownloading: false, port: null, reset() {} },
			repl: null,
			async waitInitialization() {},
			async connectBoard() {},
			async uploadPython() {},
			async openRepl() {},
			async doDisconnect() {},
			reset() {}
		};
		enhanceSteamiConnection(conn, {
			firmwareVersion: firmwareVersionHelper,
			usbFlasher: {
				...flasher,
				isWebUsbAvailable: () => true,
				requestSteamiUsbDevice: async () => {
					const err = new Error('No device selected.');
					err.name = 'NotFoundError';
					throw err;
				}
			},
			monitor: { setup() {}, writeConsole(msg, color) { events.push(`console:${color}:${msg}`); } },
			pseudoModal: { openModal() {}, closeModal() {} },
			document: dom,
			...firmwareDeps,
			notifyError: (m) => events.push(`notify:${m}`)
		});
		const ok = await conn.flashFirmware({ resumeUpload: true });
		assert.strictEqual(ok, false);
		assert.strictEqual(conn._isFlashingFirmware, false);
		assert.strictEqual(events.some((e) => e.startsWith('notify:')), false);
		assert.ok(events.some((e) => e.startsWith('console:warning:')));
	}

	// 9. Network error while downloading the firmware -> fetchFailed message, not the generic one
	{
		const conn = {
			initialized: true,
			serial: { isConnected: false, isDownloading: false, port: null, reset() {} },
			repl: null,
			async waitInitialization() {},
			async connectBoard() {},
			async uploadPython() {},
			async openRepl() {},
			async doDisconnect() {},
			reset() {}
		};
		const events = [];
		enhanceSteamiConnection(conn, {
			firmwareVersion: firmwareVersionHelper,
			usbFlasher: {
				...flasher,
				isWebUsbAvailable: () => true,
				requestSteamiUsbDevice: async () => ({ fakeUsb: true }),
				fetchFirmwareBinary: (url) => flasher.fetchFirmwareBinary(url, async () => {
					throw new TypeError('Failed to fetch');
				}),
				flashDevice: async () => {
					events.push('flashDevice');
				}
			},
			monitor: { setup() {}, writeConsole(msg, color) { events.push(`console:${color}:${msg}`); } },
			pseudoModal: { openModal() {}, closeModal() {} },
			document: createFakeDom(),
			...firmwareDeps,
			notifyError: (m) => events.push(`notify:${m}`)
		});
		// Make translate() show the i18n key so the error kind is visible.
		globalThis.jsonPath = (key) => `[${key}]`;
		let ok;
		try {
			ok = await conn.flashFirmware({ resumeUpload: false });
		} finally {
			delete globalThis.jsonPath;
		}
		assert.strictEqual(ok, false);
		assert.strictEqual(events.includes('flashDevice'), false);
		assert.ok(events.some((e) => e.startsWith('notify:') && e.includes('errors.fetchFailed')), events.join('\n'));
	}
}

async function testUsbDeviceSelection() {
	const VID = flasher.STEAMI_USB_VENDOR_ID;
	const PID = flasher.STEAMI_USB_PRODUCT_ID;
	// micro:bit's DAPLink shares the STeaMi VID/PID (0x0d28:0x0204); only the
	// USB product string tells them apart ("STeaMi" vs "BBC micro:bit CMSIS-DAP").
	const microbit = { vendorId: VID, productId: PID, productName: 'BBC micro:bit CMSIS-DAP' };
	const steami = { vendorId: VID, productId: PID, productName: 'STeaMi' };
	const makeUsb = (authorized, picked) => {
		const calls = [];
		return {
			calls,
			async getDevices() { return authorized; },
			async requestDevice() { calls.push('picker'); return picked; }
		};
	};

	// A lone authorized micro:bit must NOT be auto-selected: fall back to the picker.
	const usbMicrobit = makeUsb([microbit], steami);
	const pickedAfterMicrobit = await flasher.requestSteamiUsbDevice(usbMicrobit);
	assert.deepStrictEqual(usbMicrobit.calls, ['picker']);
	assert.strictEqual(pickedAfterMicrobit, steami);

	// A lone authorized STeaMi is auto-selected without the picker.
	const usbSteami = makeUsb([steami], null);
	assert.strictEqual(await flasher.requestSteamiUsbDevice(usbSteami), steami);
	assert.deepStrictEqual(usbSteami.calls, []);

	// An unnamed authorized device cannot be identified: use the picker.
	const usbUnnamed = makeUsb([{ vendorId: VID, productId: PID }], steami);
	await flasher.requestSteamiUsbDevice(usbUnnamed);
	assert.deepStrictEqual(usbUnnamed.calls, ['picker']);

	// If the user picks a micro:bit in the picker, refuse it with a clear error.
	const usbPickedMicrobit = makeUsb([], microbit);
	await assert.rejects(
		() => flasher.requestSteamiUsbDevice(usbPickedMicrobit),
		(err) => err.code === 'NOT_STEAMI_DEVICE'
	);
	assert.strictEqual(flasher.classifyFlashError({ code: 'NOT_STEAMI_DEVICE' }), 'notSteami');

	// Defense in depth: flashDevice itself refuses a named non-STeaMi device
	// before any DAP traffic, even if a caller bypassed the selection helper.
	let dapTouched = false;
	const fakeDapjs = {
		WebUSB: class { constructor() { dapTouched = true; } },
		DAPLink: class { async connect() { dapTouched = true; } }
	};
	await assert.rejects(
		() => flasher.flashDevice(microbit, new Uint8Array([1, 2, 3, 4]), { dapjs: fakeDapjs }),
		(err) => err.code === 'NOT_STEAMI_DEVICE'
	);
	assert.strictEqual(dapTouched, false);
}

async function testMicropythonReplUtf8Upload() {
	const replPath = path.resolve(__dirname, '../../../../interfaces/assets/js/serial/micropython/MicropythonRepl.js');
	const replSource = fs.readFileSync(replPath, 'utf8');
	const consoleMessages = [];
	const sandbox = {
		console,
		TextEncoder,
		TextDecoder,
		Uint8Array,
		RegExp,
		Math,
		JSON,
		Date,
		Promise,
		setTimeout,
		clearTimeout,
		INTERFACE_NAME: 'steami',
		jsonPath: (k) => k,
		AnsiUp: class {},
		InterfaceMonitor: {
			writeConsole(msg) { consoleMessages.push(msg); },
			scrollToBottom() {}
		},
		document: { querySelector: () => null }
	};
	vm.runInNewContext(replSource + '\nthis.MicropythonRepl = MicropythonRepl;', sandbox, { filename: replPath });

	const writtenFrames = [];
	const fakeSerial = {
		isConnected: true,
		isDownloading: false,
		async write(bytes) {
			assert.ok(bytes instanceof Uint8Array, 'serial.write must receive a Uint8Array');
			writtenFrames.push(Buffer.from(bytes));
		}
	};
	const repl = new sandbox.MicropythonRepl(fakeSerial, {
		boardName: 'STeaMi',
		writeChunkSize: 0.03125, // 32 UTF-16 code units per chunk to stress chunk boundaries
		progressBar: null
	});
	repl.progressBar = { displayProgressBar() {}, updateProgressBar() {}, hideProgressBar() {} };

	// Include U+0080..U+00FF accents/symbols, raw string, literal \xe9 bytes escape,
	// BMP non-ASCII, and a 4-byte emoji placed across a 32-unit chunk boundary.
	const source = [
		'# Lignes centrées en mémoire (°C, à, è, ç, ù)',
		'raw = r"é"',
		'esc = b"\\xe9"',
		'marks = "— ✓ €"',
		'pad = "0😀fin"',
		''
	].join('\n');
	assert.strictEqual((source.indexOf('😀') + 1) % 32, 0, 'Test fixture must place a surrogate pair across a chunk boundary');

	const commands = repl._scriptUploaderCommands('show_lines.py', source);
	for (const cmd of commands) {
		await repl.write(cmd + repl.END_MPY_CMD);
	}

	const wire = Buffer.concat(writtenFrames);
	const wireText = wire.toString('utf8');
	// The line editor of the normal REPL (shared/readline) drops every byte from 0x80:
	// the commands must be pure ASCII, with each non-ASCII character escaped once.
	assert.ok(wire.every((byte) => byte < 0x80), 'upload commands must be ASCII only');
	assert.ok(wireText.includes('centr\\xe9es'), 'U+0080..U+00FF must be sent as a single \\xNN escape');
	assert.ok(!wireText.includes('centr\\\\xe9es'), 'U+0080..U+00FF must not be written as the text \\xNN');
	assert.ok(wireText.includes('\\u2014') && wireText.includes('\\U0001f600'), 'BMP and astral characters must be escaped');

	// Execute the transmitted commands with Python, as the REPL line editor would
	// receive them, to verify byte-for-byte UTF-8 output.
	const typed = Buffer.from(wire.filter((byte) => byte < 0x80)).toString('ascii');
	const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'steami-repl-utf8-'));
	try {
		execFileSync('python3', ['-c', typed.replace(/\r\n/g, '\n')], { cwd: tmpDir });
		const actual = fs.readFileSync(path.join(tmpDir, 'show_lines.py'));
		const expected = Buffer.from(source, 'utf8');
		assert.deepStrictEqual(actual, expected, 'Uploaded file must match source UTF-8 byte for byte');
	} finally {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	}

	// The storage message sent after an upload goes through the normal REPL too:
	// it must be ASCII and print its accents once run.
	const enqueued = [];
	sandbox.VittaInterface = { loadExternalLibraries: async () => {} };
	sandbox.Main = { getInterface: () => 'steami' };
	const uploader = Object.create(repl);
	uploader.defaultFsPath = '.';
	uploader._getRequestedLibraries = () => [];
	uploader.downloadLibrariesFromFS = async () => {};
	uploader._removeLibrariesFromFS = async () => {};
	uploader._uploadExternalLibraries = () => {};
	uploader.enqueueCommandList = (list) => enqueued.push(...list);
	await uploader.uploadUserCode('print(1)\n');
	const storageCommand = enqueued.find((cmd) => cmd.includes('statvfs'));
	assert.ok(storageCommand && /^[\x00-\x7f]*$/.test(storageCommand), 'storage message must be sent as ASCII');
	const printed = execFileSync('python3', ['-c', storageCommand], { encoding: 'utf8' });
	assert.match(printed, /L'espace de stockage est utilisé à \d+ %/);

	// Verify chunked library download decodes multi-byte UTF-8 even when split across chunks.
	const libSource = '# température : 20 °C — ✓ 😀\n';
	const libHex = Buffer.from(libSource, 'utf8').toString('hex');
	// Split right inside the two-byte UTF-8 sequence for 'é' (c3 | a9).
	const splitAt = libHex.indexOf('c3a9') + 2;
	repl._manageLibrariesCollector(repl.CMDS.LIB_GETTER_START);
	repl._manageLibrariesCollector(`${repl.CMDS.LIB_START}helper.py:${libHex.length / 2}`);
	repl._manageLibrariesCollector(`${repl.CMDS.LIB_CHUNK}${libHex.slice(0, splitAt)}`);
	repl._manageLibrariesCollector(`${repl.CMDS.LIB_CHUNK}${libHex.slice(splitAt)}`);
	repl._manageLibrariesCollector(`${repl.CMDS.LIB_END}helper.py`);
	repl._manageLibrariesCollector(repl.CMDS.LIB_GETTER_END);
	assert.strictEqual(repl.internalLibraries['helper.py'], libSource);

	// Verify _decodeHexChunk decodes UTF-8 (used by @GlobalVarsHex).
	assert.strictEqual(
		repl._decodeHexChunk(Buffer.from('Température — 20 °C 😀', 'utf8').toString('hex')),
		'Température — 20 °C 😀'
	);

	// Verify an old corrupted library containing literal \xe9 does NOT match clean UTF-8 source.
	assert.notStrictEqual(
		repl._normalizePythonSource('# centr\\xe9es\n'),
		repl._normalizePythonSource('# centrées\n')
	);
}

(async () => {
	await testParseIntelHex();
	await testFlashErrorClassificationAndFlow();
	await testFetchFirmwareBinary();
	await testResyncDaplink();
	await testFlashDevice();
	await testUsbDeviceSelection();
	await testConnectionFlows();
	await testMicropythonReplUtf8Upload();
	console.log('SteamiUsbFlasher & SteamiInterfaceConnection OK');
})().catch((err) => {
	console.error(err);
	process.exit(1);
});
