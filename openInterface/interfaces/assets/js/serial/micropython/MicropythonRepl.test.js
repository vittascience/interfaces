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
	assert.strictEqual(commands[commands.length - 1], 'f.close()');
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
	assert.deepStrictEqual(commands, ['f = open("main.py", "w")', ...expected, 'f.close()']);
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
