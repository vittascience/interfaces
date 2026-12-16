'use strict';

/**
 * Pure STeaMi MicroPython firmware banner detection, version parsing and
 * update decision helpers (no browser or WebUSB dependencies).
 */
(function (root) {
	// MicroPython startup banner (release tag or local git hash).
	const MICROPYTHON_BANNER_RE = /MicroPython (?:v\d+\.\d+\S*|[0-9a-f]{7,40}(?:-[\w.]+)?) on /;
	const VERSION_MARKER = '__STEAMI_V__';

	// Numeric core of "vX.Y.Z[-suffix][+build]": the suffix ("-dirty", "-rc1",
	// "-3-gabc1234") is dropped, so it never turns a component into NaN.
	function _versionCore(version) {
		const core = String(version).trim().replace(/^v/i, '').split(/[-+]/)[0];
		return core.split('.').map((part) => parseInt(part, 10) || 0);
	}

	/**
	 * Compare two semantic versions ("vX.Y.Z" or "X.Y.Z") numerically.
	 * Only the numeric core is compared: "v0.63.1-dirty" equals "v0.63.1" and
	 * "v0.63.2-rc1" is newer than "v0.63.1".
	 *
	 * @param {string} a
	 * @param {string} b
	 * @returns {-1|0|1}
	 */
	function compareVersions(a, b) {
		const pa = _versionCore(a);
		const pb = _versionCore(b);
		const len = Math.max(pa.length, pb.length);
		for (let i = 0; i < len; i++) {
			const x = pa[i] || 0;
			const y = pb[i] || 0;
			if (x !== y) return x < y ? -1 : 1;
		}
		return 0;
	}

	/**
	 * Decide firmware state compared to the interface's target version.
	 * Local "dev" firmwares are never flagged as outdated.
	 *
	 * @param {{ micropython: boolean, version?: string|null }} boardState
	 * @param {string} targetVersion
	 * @returns {'absent'|'outdated'|'dev'|'up-to-date'}
	 */
	function decideFirmwareAction(boardState, targetVersion) {
		if (!boardState || !boardState.micropython) return 'absent';
		if (boardState.version === null || boardState.version === undefined || boardState.version === '') {
			return 'outdated';
		}
		if (boardState.version === 'dev') return 'dev';
		return compareVersions(boardState.version, targetVersion) < 0 ? 'outdated' : 'up-to-date';
	}

	/**
	 * Detect a MicroPython startup banner in serial output.
	 *
	 * @param {string} text
	 * @returns {boolean}
	 */
	function isMicroPythonBanner(text) {
		return typeof text === 'string' && MICROPYTHON_BANNER_RE.test(text);
	}

	/**
	 * Parse the output of the version probe command ("__STEAMI_V__ v0.62.2" or "__STEAMI_V__ None").
	 *
	 * @param {string} text
	 * @returns {{ found: boolean, version: string|null }}
	 */
	function parseVersionOutput(text) {
		if (typeof text !== 'string') return { found: false, version: null };
		const match = text.match(/__STEAMI_V__\s+([^\r\n]+)/);
		if (!match) return { found: false, version: null };
		const raw = match[1].trim();
		if (!raw || raw === 'None') return { found: true, version: null };
		return { found: true, version: raw };
	}

	/**
	 * Decide the firmware action from a board answer (either a parsed
	 * `{ micropython, version }` object or raw serial output) and the bundled version.
	 *
	 * @param {{ micropython: boolean, version?: string|null }|string|null} boardAnswer
	 * @param {string} bundledVersion
	 * @returns {{ action: 'absent'|'outdated'|'dev'|'up-to-date', current: string|null, bundled: string }}
	 */
	function decide(boardAnswer, bundledVersion) {
		let state;
		if (typeof boardAnswer === 'string') {
			const parsed = parseVersionOutput(boardAnswer);
			state = parsed.found
				? { micropython: true, version: parsed.version }
				: { micropython: isMicroPythonBanner(boardAnswer), version: null };
		} else {
			state = boardAnswer || { micropython: false, version: null };
		}
		const current = state.version ?? null;
		return {
			action: decideFirmwareAction(state, bundledVersion),
			current,
			bundled: bundledVersion
		};
	}

	const api = {
		VERSION_MARKER,
		compareVersions,
		decideFirmwareAction,
		isMicroPythonBanner,
		parseVersionOutput,
		decide
	};

	if (typeof module !== 'undefined' && module.exports) {
		module.exports = api;
	}
	if (root) {
		root.SteamiFirmwareVersion = api;
	}
})(typeof window !== 'undefined' ? window : globalThis);
