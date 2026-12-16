/**
 * The Arduino board compilator class
 * Manage the code compilation for Arduino based boards
 */

import Observable from '/public/js/utils/Observable.js';

class ArduinoCompilator extends Observable {
    constructor() {
        super();
        if (ArduinoCompilator._instance) return ArduinoCompilator
        ArduinoCompilator._instance = this;
        this._debugSerial = false; // Turn this on true to display V86 serial output
        this._debugEmulatorScreen = false; // Turn this on true to display the V86 emulator screen
        // Timeout for commands. Large libraries take minutes in the emulator (U8g2lib, IRremote: ~3 min)
        this._commandTimeout = 300000;
        // v86 reports no download error: the download is given up when nothing arrives for this long
        this._downloadStallTimeout = 60000;
        // The kernel boots in a few seconds once the image is downloaded
        this._bootTimeout = 60000;
        this._arduinoLibs = {
            debug: false, // Turn this on true to display V86 debug logs
            libv86: {
                path: `/public/js/scripts/vittaCompilation/build/libv86`,
                extension: `js`
            },
            wasm: {
                path: `/public/js/scripts/vittaCompilation/build/v86`,
                extension: `wasm`
            },
            seaBios: {
                path: `/public/js/scripts/vittaCompilation/bios/seabios`,
                extension: `bin`
            },
            vgaBios: {
                path: `/public/js/scripts/vittaCompilation/bios/vgabios`,
                extension: `bin`
            },
            // Minimal Linux images built by docker/arduino-compiler/build.sh: one kernel, one initrd per board
            // family (avr-gcc, or arm-none-eabi-gcc for the Uno R4), listed in the manifest
            imageFolder: {
                path: `/public/js/scripts/vittaCompilation/image`
            },
            bzImage: {
                path: `/public/js/scripts/vittaCompilation/image/bzImage`,
                extension: `bin`
            },
            imageManifest: {
                path: `/public/js/scripts/vittaCompilation/image/manifest`,
                extension: `json`
            }
        }
        this._debugString = this._arduinoLibs.debug ? '-debug' : '';
        this._emulator = null;
        this._imageManifest = null;
        this._family = null; // Board family of the running image (see _familyOf), null when none is running
        this._serialHistory = [''];
        this._serialDebug = [];
        this._loaded = false;
        this._currentCommand = null;
        this._lastCommandError = null;
        this._commands = {
            // arduino-build is part of the image (docker/arduino-compiler/arduino-build). It prints nothing on success.
            compileObjectFile: {
                command: () => this._arduinoBuildCommand('object'),
                expectedOutput: ['arduino-build object ']
            },
            compileElfFile: {
                command: () => this._arduinoBuildCommand('elf'),
                expectedOutput: ['arduino-build elf ']
            },
            compileHexFile: {
                command: () => this._arduinoBuildCommand('hex'),
                expectedOutput: ['arduino-build hex ']
            },
            getHexFileContent: {
                command: () => { 
                    return 'cat /root/main.hex';
                },
                expectedOutput: [
                    ':'
                ]
            }
        };
        this._loadingResolve = null;
        this._commandCheckResolve = null;
        this._commandCheckReject = null;
        this._expectedCommandOutput = null;
        this._compilationParameters = null;
    }

    /**
     * Download and load the V86 libraries, then boot the AVR image. Can be called again after a failure.
     * @public
     * @returns {Promise} true in success case, false otherwise
     */
    async init() {
        try {
            if (typeof V86 === 'undefined') await this._loadV86Lib();
            if (!this._imageManifest) this._imageManifest = await this._loadImageManifest();
            return this._family !== null || await this._boot('avr');
        } catch(error) {
            console.error(error);
            return false;
        }
    }

    /**
     * Boot the image of a board family, in place of the running one
     * @private
     * @param {String} family - avr or renesas
     * @returns {Promise} true when the shell is ready, false if the image could not be downloaded or booted
     */
    async _boot(family) {
        if (this._emulator) this._emulator.destroy();
        this._family = family;
        this._loaded = false;
        this._clearSerialHistory();
        this._emulator = null;
        let urls = [];
        try {
            const image = this._imageManifest[family];
            const { wasm, seaBios, vgaBios, bzImage, imageFolder } = this._arduinoLibs;
            urls = await Promise.all([
                this._loadFile(`${wasm.path}${this._debugString}.${wasm.extension}`),
                this._loadFile(`${seaBios.path}.${seaBios.extension}`),
                this._loadFile(`${vgaBios.path}.${vgaBios.extension}`),
                this._loadFile(`${bzImage.path}.${bzImage.extension}`),
                this._loadFile(`${imageFolder.path}/${image.initrd}`, image.initrdHash)
            ]);
            this._emulator = this._loadEmulator(image, urls);
            await this._setupSerialOutputManagement();
            if (await this._awaitDowload() && await this._awaitLoading()) return true;
        } catch (error) {
            console.error(error);
        } finally {
            urls.forEach((url) => URL.revokeObjectURL(url.split('#')[0]));
        }
        console.error(`The ${family} compiler image could not be downloaded or booted`);
        if (this._emulator) this._emulator.destroy();
        this._emulator = null;
        this._family = null;
        return false;
    }

    /**
     * Load the V86 main library (libv86.js)
     * @private
     * @returns {Promise} rejected if it cannot be loaded (offline and not cached), see init
     */
    async _loadV86Lib() {
        const V86Script = document.createElement('script');
        V86Script.src = await this._loadFile(`${this._arduinoLibs.libv86.path}${this._debugString}.${this._arduinoLibs.libv86.extension}`);
        await new Promise((resolve, reject) => {
            V86Script.onload = resolve;
            V86Script.onerror = () => reject(new Error('libv86 could not be loaded'));
            document.head.appendChild(V86Script);
        });
    }

    /**
     * Load the image manifest written by docker/arduino-compiler/build.sh
     * @private
     * @returns {Promise<Object<string, {initrd: string, initrdHash: string, initrdSize: number, memoryMB: number}>>} the images by board family
     */
    async _loadImageManifest() {
        const response = await fetch(await this._loadFile(`${this._arduinoLibs.imageManifest.path}.${this._arduinoLibs.imageManifest.extension}`));
        return response.json();
    }

    /**
     * Load a file of the compiler, kept in its own cache: the HTTP cache may drop it at any time, and the
     * localStorage is limited to 5 MB
     * @private
     * @param {string} url
     * @param {string|null} hash - for the initrd (20 to 30 MB): downloaded only if the cached one has another hash, with
     * the downloadProgress events. Without hash, the cached file is only used when the server cannot be reached.
     * @returns {Promise<string>} its blob URL, rejected if the file cannot be loaded
     */
    async _loadFile(url, hash = null) {
        const key = hash ? `${url}?hash=${hash}` : url;
        // No cache on http:// or when the browser blocks the storage: downloaded each time
        const cache = typeof caches === 'undefined' ? null : await caches.open('vitta-compiler').catch(() => null);
        const cached = cache && await cache.match(key).catch(() => null);
        let blob;
        if (cached && hash) {
            blob = await cached.blob();
        } else {
            try {
                blob = await this._download(url, hash !== null);
                if (cache) {
                    // Remove the previous version. Quota exceeded: downloaded again next time
                    await cache.delete(url, { ignoreSearch: true }).catch(() => {});
                    await cache.put(key, new Response(blob)).catch((error) => console.warn(error));
                }
            } catch (error) {
                if (!cached) throw error;
                blob = await cached.blob();
            }
        }
        // v86 decompresses the URLs that end with .zst
        return `${URL.createObjectURL(blob)}#${url.split('/').pop()}`;
    }

    /**
     * Download a file. Given up when nothing arrives for _downloadStallTimeout
     * @private
     * @param {string} url
     * @param {boolean} showProgress - trigger the downloadProgress events
     * @returns {Promise<Blob>}
     */
    async _download(url, showProgress) {
        const abortController = new AbortController();
        let stallTimer;
        const watchStall = () => {
            clearTimeout(stallTimer);
            stallTimer = setTimeout(() => abortController.abort(), this._downloadStallTimeout);
        };
        watchStall();
        try {
            // no-cache: the copy of the HTTP cache is only used if it is still the one of the server
            const response = await fetch(url, { cache: 'no-cache', signal: abortController.signal });
            if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
            const total = Number(response.headers.get('Content-Length'));
            const reader = response.body.getReader();
            const chunks = [];
            let loaded = 0;
            for (let part = await reader.read(); !part.done; part = await reader.read()) {
                watchStall();
                chunks.push(part.value);
                loaded += part.value.length;
                if (showProgress && total) this.trigger('downloadProgress', Math.min(100, Math.round((loaded / total) * 100)));
            }
            return new Blob(chunks, { type: response.headers.get('Content-Type') });
        } finally {
            clearTimeout(stallTimer);
        }
    }

    /**
     * Load the V86 emulator
     * @private
     * @param {object} image - the image of the board family in the manifest
     * @param {string[]} urls - blob URLs of the files, see _boot
     * @returns the V86 object
     */
    _loadEmulator(image, [wasmUrl, seaBiosUrl, vgaBiosUrl, bzImageUrl, initrdUrl]) {
        const v86Parameters = {
            wasm_path: wasmUrl,
            // The root filesystem lives in RAM: the manifest gives what the image needs
            memory_size: image.memoryMB * 1024 * 1024,
            vga_memory_size: 2 * 1024 * 1024,
            bzimage: { url: bzImageUrl },
            // v86 decompresses .zst files itself and needs the decompressed size to do so
            initrd: { url: initrdUrl, size: image.initrdSize },
            autostart: true,
            bios: { url: seaBiosUrl },
            vga_bios: { url: vgaBiosUrl },
            disable_keyboard: true,
            disable_mouse: true,
            // No sound needed, and closing its audio context in destroy() could freeze the page (board family change)
            disable_speaker: true,
            cmdline: "rdinit=/sbin/init console=ttyS0,115200 quiet"
        };
        /* To enable the emulator screen, you need to have the relevant dom elements:
            <div id="screen_container">
                <div style="white-space: pre; font: 14px monospace; line-height: 14px"></div>
                <canvas style="display: none"></canvas>
            </div>
        */
        if (this._debugEmulatorScreen) v86Parameters.screen_container = document.getElementById("screen_container");
        return new V86(v86Parameters);
    }

    /**
     * Await the V86 assets download completion, from the blobs of _loadFile
     * @private
     * @returns {Promise} true once downloaded, false if the download stalls
     */
    async _awaitDowload() {
        return new Promise((resolve) => {
            let stallTimer;
            const watchStall = () => {
                clearTimeout(stallTimer);
                stallTimer = setTimeout(() => resolve(false), this._downloadStallTimeout);
            };
            watchStall();
            this._emulator.bus.register("download-progress", watchStall);
            this._emulator.bus.register("emulator-ready", () => {
                clearTimeout(stallTimer);
                this.trigger('downloadComplete');
                resolve(true);
            });
        });
    }

    /**
     * Manage V86 serial output
     * @private
     * @returns {Promise} true
     */
    async _setupSerialOutputManagement() {
        this._emulator.add_listener("serial0-output-byte", (byte) => {
            this._addCharToSerialHistory(byte);
        });
        return true;
    }

    /**
     * Convert a byte to the relevant character, process it and add it to the serial history. Also trigger events relative to emulator loading and command processing
     * @private
     * @param {number} byte - The byte provided by the serial output
     * @returns {undefined} Early return when a new line is detected
     */
    _addCharToSerialHistory(byte) {
        const currentChar = String.fromCharCode(byte);
        this._serialDebug.push(currentChar);
        if (currentChar === '\r') return;
        if (currentChar === '\n') {
            if (this._debugSerial) console.log(this._serialHistory[this._serialHistory.length-1]);
            this._serialHistory.push('');
            return;
        }
        this._serialHistory[this._serialHistory.length-1] += currentChar;
        this._cleanANSISequences();
        this._checkLoaded();
        this._checkCommandResolve();
    }

    /**
     * Remove the ANSI Sequences from the last serial line
     * @private
     */
    _cleanANSISequences() {
        this._serialHistory[this._serialHistory.length-1] = this._serialHistory[this._serialHistory.length-1].replace(/\x1B\[[0-9;]*[A-Za-z]/g, "")
    }

    /**
     * Check if the emulator is fully loaded. Trigger the loaded events when the emulator is loaded
     * @private
     * @returns {undefined} false if the emulator is loaded, false otherwise
     */
    _checkLoaded() {
        if (this._loaded) return true;
        if (this._serialHistory[this._serialHistory.length-1] !== '~ # ') return false;
        if (this._loadingResolve) this._loadingResolve();
        this._loadingResolve = null;
        this._loaded = true;
        this.trigger('emulatorLoaded');
        return true;
    }

    /**
     * Await the full load of V86 emulator
     * @private
     * @returns {Promise} true when the emulator is fully loaded, false if it did not boot in time
     */
    async _awaitLoading() {
        return new Promise((resolve) => {
            const bootTimer = setTimeout(() => {
                this._loadingResolve = null;
                resolve(false);
            }, this._bootTimeout);
            this._loadingResolve = () => {
                clearTimeout(bootTimer);
                resolve(true);
            };
        });
    }

    /**
     * Run all the commands to compile the code
     * @param {String} code - The code to be compiled
     * @param {object|null} compilationParameters - see setCompilationParameters
     * @param {Array<{filename: string, content: string}>} otherFiles - files included by the code (WebPageScripts.h)
     * @returns {Promise<object|null>} {success, message, output, stderr}, null if the compiler image could not start
     */
    async compile(code, compilationParameters, otherFiles = []) {
        const compileCode = `#include <Arduino.h>\n${code}`;
        this.setCompilationParameters(compilationParameters);
        const family = this._familyOf(this._compilationParameters.mcu);
        if (family !== this._family && !(await this._boot(family))) return null;
        this._lastCommandError = null;
        let cppFileCreated = true;
        for (const { filename, content } of [...otherFiles, { filename: 'main.cpp', content: compileCode }]) {
            cppFileCreated = cppFileCreated && await this._createFile(filename, content);
        }
        if (cppFileCreated) this.trigger('cppFileCreated');
        const compilationResponse = {
            success: false,
            message: null,
            output: null
        }
        if (!cppFileCreated) {
            return this._manageError('Error while creating cpp file, aborting compilation...', compilationResponse);
        }
        const objectFileCompiled = await this._compileObjectFile();
        if (!objectFileCompiled) {
            return this._manageError('Error while compiling object file, aborting compilation...', compilationResponse);
        }
        const elfFileCompiled = await this._compileElfFile();
        if (!elfFileCompiled) {
            return this._manageError('Error while compiling elf file, aborting compilation...', compilationResponse);
        }
        const hexFileCompiled = await this._compileHexFile();
        if (!hexFileCompiled) {
            return this._manageError('Error while compiling hex file, aborting compilation...', compilationResponse);
        }
        const hexFileContent = await this._getHexFileContent();
        if (!hexFileContent) {
            return this._manageError('Error while retrieving hex file content, aborting compilation...', compilationResponse);
        }
        compilationResponse.success = true;
        compilationResponse.output = hexFileContent;
        return compilationResponse;
    }

    /**
     * Display an error and add it to the compilation response
     * @private
     * @param {String} errorMessage - The error message to be displayed in the response
     * @param {object} compilationResponse - The compilation response
     * @returns {object} the compilation response
     */
    _manageError(errorMessage, compilationResponse) {
        console.error(errorMessage);
        compilationResponse.message = errorMessage;
        compilationResponse.stderr = this._lastCommandError;
        return compilationResponse;
    }

    /**
     * Send the command to the emulator. Clear the serial history beforehand. Await the command process(es) to end and check if the output is correct 
     * @private
     * @param {String} command - The command to be executed in the emulator
     * @param {Array} expectedOutput - The expected serial output relative to the command
     * @returns {Promise} The serial history if the command has succeded, false otherwise
     */
    async _sendCommand(command, expectedOutput) {
        this._clearSerialHistory();
        if (this._commands[command]) {
            expectedOutput = this._commands[command].expectedOutput;
            command = this._commands[command].command();
        }
        command = [
            command,
            `echo jobs done!\n`
        ].join("\n");
        this._currentCommand = command;
        let timer;
        try {
            await new Promise((resolve, reject) => {
                timer = setTimeout(() => reject('timeout'), this._commandTimeout);
                this._commandCheckResolve = resolve;
                this._commandCheckReject = reject;
                this._expectedCommandOutput = expectedOutput;
                this._emulator.serial0_send(command);
            });
        } catch (error) {
            let formattedError = this._formatError();
            if (error === 'timeout') {
                // The shell is still busy with the command: stop this emulator, the next compilation boots a new one
                this._emulator.destroy();
                this._emulator = null;
                this._family = null;
                formattedError += `\n${typeof i18next !== 'undefined' ? i18next.t('code.errorMsg.localCompilerTimeout') : 'timeout'}`;
            }
            this._lastCommandError = formattedError;
            this.trigger('commandError', formattedError);
            this._clearCurrentCommand();
            return false;
        } finally {
            clearTimeout(timer);
        }
        return this._serialHistory;
    }

    /**
     * Format the serial history to keep the error only
     * @private
     * @param {string} command - The current command that triggered an error
     * @returns {string} The formatted error
     */
    _formatError() {
        const command = this._currentCommand;
        const lastCommandChars = command.slice(command.length - 35).replace(/\n/g, '').replace('echo jobs done!', '');

        const preventiveIndex = this._serialHistory.findIndex(element => element === 'echo jobs done!');
        const preventiveCleanedHistory = preventiveIndex !== -1 ? this._serialHistory.slice(preventiveIndex + 1) : this._serialHistory;

        const index = preventiveCleanedHistory.findIndex(element => element.includes(lastCommandChars));
        const croppedHistory = index !== -1 ? preventiveCleanedHistory.slice(index + 1) : preventiveCleanedHistory;

        const cleanedSerialHistory = croppedHistory.filter((line) => {
            if (line.includes('/root # ') || line.includes('jobs done!')) return false;
            return true;
        });
        return cleanedSerialHistory.join("\n");
    }

    /**
     * Clear the serial history (reset)
     * @private
     */
    _clearSerialHistory() {
        this._serialHistory = [''];
    }

    /**
     * Check if the current command has finished and succeeded. Trigger the command success event when relevant
     * @private
     * @returns {boolean} true if the command has finished and succeeded, false otherwise
     */
    _checkCommandResolve() {
        if (this._expectedCommandOutput === null) return false;
        // We only check the command output if the process has ended (user prompt)
        const lastSerialLine = this._serialHistory[this._serialHistory.length - 1];
        if (lastSerialLine !== 'jobs done!') return false;
        if (this._expectedCommandOutput !== false) {
            const expectedLinesLastIndex = this._expectedCommandOutput.length - 1;
            for (let i = expectedLinesLastIndex; i >= 0; i--) {
                const reverseIndex = expectedLinesLastIndex - i,
                    lastSerialHistoryIndex = this._serialHistory.length - 1;
                if (!this._serialHistory[lastSerialHistoryIndex - reverseIndex - 2] || !(this._serialHistory[lastSerialHistoryIndex - reverseIndex - 2].includes(this._expectedCommandOutput[i]))) {
                    this._commandCheckReject();
                    return false;
                }
            }
        }
        this._commandCheckResolve();
        this._clearCurrentCommand();
        return true;
    }

    /**
     * Reset all temporary parameters for the current command
     * @private
     */
    _clearCurrentCommand() {
        this._currentCommand = null;
        this._commandCheckReject = null;
        this._commandCheckResolve = null;
        this._expectedCommandOutput = null;
    }

    /**
     * Create and fill a file of the sketch, in /root
     * @private
     * @param {String} filename
     * @param {String} content
     * @returns {Promise} true in success, false otherwise
     */
    async _createFile(filename, content) {
        // Sent in base64: the shell would interpret $, ` and \ in the code, its line editing the tabs,
        // and the serial line sends one byte per character (UTF-8 is kept this way)
        const bytes = new TextEncoder().encode(content);
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        const base64Lines = btoa(binary).match(/.{1,76}/g) || [];
        const command = [
            `cd /root`,
            `base64 -d > /root/${filename} <<'EOF'\n${base64Lines.join('\n')}\nEOF`
        ].join("\n"),
        expectedOutput = ['> EOF'];
        return Boolean(await this._sendCommand(command, expectedOutput));
    }

    /**
     * Compile the object file (main.o) from the main.cpp file
     * @private
     * @returns {Promise} true in success, false otherwise
     */
    async _compileObjectFile() {
        const commandSuccess = await this._sendCommand('compileObjectFile');
        if (!commandSuccess) return false;
        this.trigger('objectFileCreated');
        return true;
    }

    /**
     * Compile the elf file (main.elf) from the main.o file
     * @private
     * @returns {Promise} true in success, false otherwise
     */
    async _compileElfFile() {
        const commandSuccess = await this._sendCommand('compileElfFile');
        if (!commandSuccess) return false;
        this.trigger('elfFileCreated');
        return true;
    }

    /**
     * Compile the hex file (main.hex) from the main.elf file
     * @private
     * @returns {Promise} true in success, false otherwise
     */
    async _compileHexFile() {
        const commandSuccess = await this._sendCommand('compileHexFile');
        if (!commandSuccess) return false;
        this.trigger('hexFileCreated');
        return true;
    }

    /**
     * Get the main.hex file content and return it
     * @private
     * @returns {Promise} the compiled hex code, false otherwise
     */
    async _getHexFileContent() {
        const commandSuccess = await this._sendCommand('getHexFileContent');
        if (!commandSuccess) return false;
        const filteredHexFileLines = this._serialHistory.filter((line) => {
            if (line.split('')[0] === ':') return true;
            return false;
        });
        return `${filteredHexFileLines.join("\r\n")}\r\n`;
    }

    /**
     * The image command for a compilation step. Kept short: the serial console wraps lines at 80 columns
     * @private
     * @param {String} step - object, elf or hex
     * @returns {String} the command
     */
    _arduinoBuildCommand(step) {
        const { mcu, fcpu, variant } = this._compilationParameters;
        return `arduino-build ${step} ${mcu} ${fcpu}${variant ? ` ${variant}` : ''}`;
    }

    /**
     * The board family of an MCU: each family has its own image (compiler and Arduino core)
     * @private
     * @param {String} mcu - the board MCU
     * @returns {String} renesas for the Uno R4, avr otherwise
     */
    _familyOf(mcu) {
        return mcu === 'ra4m1' ? 'renesas' : 'avr';
    }

    setCompilationParameters(parameters) {
        let mcu = 'atmega328p';
        let fcpu = '16000000L';
        let variant = null;
        if (parameters !== null) {
            mcu = parameters.mcu ? parameters.mcu : mcu;
            if (mcu === 'ra4m1') fcpu = '48000000L';
            // The interface gives no frequency: the 8 MHz boards (Pro Mini 3.3 V) say it in their fqbn
            if (parameters.fqbn && parameters.fqbn.includes('8MHz')) fcpu = '8000000L';
            fcpu = parameters.fcpu ? parameters.fcpu : fcpu;
            variant = parameters.variant ? parameters.variant : variant;
        }
        this._compilationParameters = {
            mcu: mcu,
            fcpu: fcpu,
            variant: variant
        }
    }
}

export default ArduinoCompilator;