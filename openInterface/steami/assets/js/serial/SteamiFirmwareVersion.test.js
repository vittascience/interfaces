// Run: node --test openInterface/steami/assets/js/serial/SteamiFirmwareVersion.test.js
'use strict';

const assert = require('assert');
const { test } = require('node:test');

const firmwareVersion = require('./SteamiFirmwareVersion.js');

test('compareVersions compares only the numeric core', () => {
	assert.strictEqual(firmwareVersion.compareVersions('v0.28.9', 'v0.28.10'), -1);
	assert.strictEqual(firmwareVersion.compareVersions('v0.62.2', 'v0.62.2'), 0);
	assert.strictEqual(firmwareVersion.compareVersions('v1.0.0', 'v0.62.2'), 1);
	// A suffix never makes a component NaN: only the numeric core is compared.
	assert.strictEqual(firmwareVersion.compareVersions('v0.63.1-dirty', 'v0.63.1'), 0);
	assert.strictEqual(firmwareVersion.compareVersions('v0.63.2-rc1', 'v0.63.1'), 1);
	assert.strictEqual(firmwareVersion.compareVersions('v0.63.0-3-gabc1234', 'v0.63.1'), -1);
});

test('decideFirmwareAction classifies absent, outdated, dev and up-to-date states', () => {
	assert.strictEqual(firmwareVersion.decideFirmwareAction({ micropython: false }, 'v0.62.2'), 'absent');
	assert.strictEqual(firmwareVersion.decideFirmwareAction({ micropython: true, version: null }, 'v0.62.2'), 'outdated');
	assert.strictEqual(firmwareVersion.decideFirmwareAction({ micropython: true, version: 'dev' }, 'v0.62.2'), 'dev');
	assert.strictEqual(firmwareVersion.decideFirmwareAction({ micropython: true, version: 'v0.29.0' }, 'v0.62.2'), 'outdated');
	assert.strictEqual(firmwareVersion.decideFirmwareAction({ micropython: true, version: 'v0.62.2' }, 'v0.62.2'), 'up-to-date');
	assert.strictEqual(firmwareVersion.decideFirmwareAction({ micropython: true, version: 'v0.63.1-dirty' }, 'v0.63.1'), 'up-to-date');
});

test('isMicroPythonBanner recognizes release tags and local git hashes', () => {
	assert.strictEqual(
		firmwareVersion.isMicroPythonBanner('MicroPython v1.29.0 on 2026-12-01; STEAM32-WB55 with STM32WB55RGV6'),
		true
	);
	assert.strictEqual(
		firmwareVersion.isMicroPythonBanner('MicroPython c0ed7d70da-dirty on 2026-11-27; STEAM32-WB55'),
		true
	);
	assert.strictEqual(firmwareVersion.isMicroPythonBanner('Hello from Arduino sketch'), false);
});

test('parseVersionOutput extracts the marker value or null', () => {
	assert.deepStrictEqual(firmwareVersion.parseVersionOutput('__STEAMI_V__ v0.62.2\r\n'), {
		found: true,
		version: 'v0.62.2'
	});
	assert.deepStrictEqual(firmwareVersion.parseVersionOutput('__STEAMI_V__ None\r\n'), {
		found: true,
		version: null
	});
	assert.deepStrictEqual(firmwareVersion.parseVersionOutput('unrelated output'), {
		found: false,
		version: null
	});
});

test('decide returns {action, current, bundled} from raw board output or parsed state', () => {
	assert.deepStrictEqual(firmwareVersion.decide('__STEAMI_V__ v0.63.11\r\n', 'v0.64.0'), {
		action: 'outdated',
		current: 'v0.63.11',
		bundled: 'v0.64.0'
	});
	assert.deepStrictEqual(firmwareVersion.decide('__STEAMI_V__ v0.64.0\r\n', 'v0.64.0'), {
		action: 'up-to-date',
		current: 'v0.64.0',
		bundled: 'v0.64.0'
	});
	assert.deepStrictEqual(firmwareVersion.decide('__STEAMI_V__ dev\r\n', 'v0.64.0'), {
		action: 'dev',
		current: 'dev',
		bundled: 'v0.64.0'
	});
	assert.deepStrictEqual(firmwareVersion.decide('MicroPython v1.29.0 on 2026-12-01; STEAM32', 'v0.64.0'), {
		action: 'outdated',
		current: null,
		bundled: 'v0.64.0'
	});
	assert.deepStrictEqual(firmwareVersion.decide('Arduino sketch', 'v0.64.0'), {
		action: 'absent',
		current: null,
		bundled: 'v0.64.0'
	});
	assert.deepStrictEqual(firmwareVersion.decide({ micropython: true, version: 'v0.64.0' }, 'v0.64.0'), {
		action: 'up-to-date',
		current: 'v0.64.0',
		bundled: 'v0.64.0'
	});
});
