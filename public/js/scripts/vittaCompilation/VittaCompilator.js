/**
 * The board compilator main class
 * Manage the code compilation for Arduino and Aseba (python) based boards
 *  
 * Automatically instanciated and append to global window object
 */

import Observable from '/public/js/utils/Observable.js';
import ArduinoCompilator from "/public/js/scripts/vittaCompilation/assets/js/ArduinoCompilator.js";

class VittaCompilator extends Observable {
    constructor() {
        super();
        if (VittaCompilator._instance) return VittaCompilator._instance;
        VittaCompilator._instance = this;
        this._compilator = null;
        this._initialization = null; // Promise of the compilator start: true when ready
        this._isCompiling = false;
        if (this.isEnabled()) this._init();
    }

    /**
     * Whether the code is compiled in the browser: ?compiler=local, or the choice saved by the general settings
     * @public
     * @returns {boolean}
     */
    isEnabled() {
        if (typeof $_GET !== 'undefined' && $_GET('compiler') === 'local') return true;
        if (this._enabled !== undefined) return this._enabled;
        try {
            return localStorage.getItem('localCompilation') === 'on';
        } catch (e) {
            return false; // storage blocked by the browser
        }
    }

    /**
     * Save the choice of the general settings (modal-settings), for all the projects of this browser
     * @public
     * @param {boolean} enabled
     */
    setEnabled(enabled) {
        this._enabled = enabled; // kept for this page when the browser blocks the storage
        try {
            localStorage.setItem('localCompilation', enabled ? 'on' : 'off');
        } catch (e) { /* storage blocked by the browser */ }
        // Download the compiler now rather than at the first compilation
        if (enabled && !this._compilator) this._init();
    }
    
    /**
     * Load compilator and listeners depending on the environment
     * @private
     */
    _init() {
        this._compilator = new ArduinoCompilator();
        this._addListeners();
        this._initialization = this._compilator.init();
    }

    /**
     * Compile the provided code using the current compilator
     * @public
     * @param {String} code - The code to be compiled
     * @param {object|null} compilationParameters - the board: mcu, fqbn, variant...
     * @param {Array<{filename: string, content: string}>} otherFiles - files included by the code
     * @returns {Promise<object|null|false>} {success, message, output, stderr}, null if the compiler could not start
     * (the next call tries again), false if a compilation is already running
     */
    async compileCode(code, compilationParameters = null, otherFiles = []) {
        if (this._isCompiling) return false;
        this._isCompiling = true;
        if (!this._compilator) this._init();
        if (!(await this._initialization)) this._initialization = this._compilator.init();
        const compiledCode = await this._initialization ? await this._compilator.compile(code, compilationParameters, otherFiles) : null;
        this._isCompiling = false;
        return compiledCode;
    }

    /**
     * Add all the listeners
     * @private
     */
    _addListeners() {
        this._compilator.on('downloadProgress', 'passingDownloadProgress', (percentage) => {
            this.trigger('downloadProgress', percentage);
        });
        this._compilator.on('downloadComplete', 'passingdownloadComplete', () => {
            this.trigger('downloadComplete');
        });
        this._compilator.on('emulatorLoaded', 'passingEmulatorLoaded', () => {
            this.trigger('emulatorLoaded');
        });
        this._compilator.on('commandError', 'passingEmulatorError', (errorOutput) => {
            this.trigger('commandError', errorOutput);
            console.warn(errorOutput);
        });
        const eventList = ['cppFileCreated', 'objectFileCreated', 'elfFileCreated', 'hexFileCreated'];
		eventList.map((eventName) => {
			this._compilator.on(eventName, `${eventName}VittaCompilator`, () => {
                this.trigger(eventName);
			});
		});
    }
}

window.vittaCompilator = new VittaCompilator();
export default VittaCompilator;