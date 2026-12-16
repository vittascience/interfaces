const InterfaceMonitor = {

    MAX_CONSOLE_LINES: 500,
    AUTO_SCROLL: true,
    TEXT_COLOR: {
        "default": "var(--text-0)",
        "warning": "var(--vitta-red)",
        "neutral": "var(--text-1)",
        "success": "var(--vitta-green)",
        "interrupt": "var(--vitta-orange)",
        "pasting": "var(--vitta-blue)"
    },
    history: [],
    historyCursor: null,
    tooltips: {
        graphButton: false,
        monitorToggler: false
    },
    heightMemory: 280,

    /**
     * Initialize interface monitor.
     */
    init: function () {
        $("#serial-input").on('keydown', (e) => {
            if ($('input#serial-input').is(':focus')) {
                const keyCode = e.keyCode || e.which;
                if (keyCode == '38') {
                    e.preventDefault();
                    this.navigateHistory(-1);
                } else if (keyCode == '40') {
                    e.preventDefault();
                    this.navigateHistory(1);
                } else if (keyCode == '13') {
                    $('#serial-send').click();
                }
            }
        });

        setTimeout(() => {
            var _this = this;
            $("#auto-scroll-toggle").click(function () {
                if (_this.AUTO_SCROLL) {
                    _this.AUTO_SCROLL = false;
                } else {
                    _this.AUTO_SCROLL = true;
                }
            });
        }, 1000);

        this.addMonitorToolsToDom();
        this.console = $('#console');
        this.monitor = document.querySelector("#console");
        // Mode buttons (console, graph, music): pressed state for the screen readers
        $('.monitor-view-btn').each((i, btn) => btn.setAttribute('aria-pressed', String(btn.classList.contains('activated'))));

        if (this.hasTracerExportBtn()) {
            // (UNIHIKER K10: with the buttons of the serial port)
            if (['codey', 'cyberpi', 'thymio', 'raspberrypi', 'buddy', 'sphero', 'lotibot', 'spike', 'legoprime', 'photon', 'alphai', 'unihiker'].includes(INTERFACE_NAME)
                && !(INTERFACE_NAME === 'unihiker' && IS_UNIHIKER_K10)) {
                this.addTracerExportBtnToDom('ide-btn ide-btn-alone');
            } else {
                this.addTracerExportBtnToDom();
            }
        }
        if (this.hasMonitorDebugger()) {
            this.addToggleVariablesPanelBtnToDom();
        }
        if (this.hasMonitorFS()) {
            if (INTERFACE_NAME === 'arduinoq') {
                // Arduino Q: "start the app", "stop the app" and "files" buttons grouped in the bar
                this.addLaunchAppBtnToDom();
                this.addStopAppBtnToDom('ide-btn');
                this.addToggleFSBtnToDom('ide-btn ide-btn-right');
            } else {
                this.addToggleFSBtnToDom('ide-btn');
            }
        }
        if (this.hasToggleReplOvertureBtn()) {
            this.addToggleReplOvertureBtnToDom();
        }
        if (this.hasToggleSerialConsoleBtn()) {
            this.addToggleSerialConsoleBtnToDom();
        }
        if(this.hasMonitorDebugger()) {
            this.addMonitorDebuggerToDom();
        }
    },

    setup() {
        if ($('#monitor').hasClass('monitor-closed')) {
            this.toggle();
        }
        if ($('#monitor-btn-console').length > 0 && !$('#monitor-btn-console').hasClass('activated')) {
            this.managePanel('console');
        }
    },

    addMonitorToolsToDom() {
        const monitorTools = document.createElement('div');
        monitorTools.id = "monitor-tools";
        monitorTools.innerHTML =
            `
        <button
            id="monitor-resizer"
            class="btn"
            data-i18n="[title]code.console.buttons.monitorTool.monitorResizer;[aria-label]code.console.buttons.monitorTool.monitorResizer"
            data-toggle="tooltip"
            data-placement="top"
            title="Resize console"
            aria-label="Resize console"
        >
            <i class="fas fa-arrows-alt-v"></i>
        </button>
        <button id="monitor-toggler" class="btn" onclick="InterfaceMonitor.toggle();"
            data-i18n="[title]code.console.buttons.monitorTool.monitorToggler;[aria-label]code.console.buttons.monitorTool.monitorToggler" data-toggle="tooltip"
            data-placement="top" title="Toggle console" aria-label="Toggle console"
        >
            <i class="fas fa-chevron-down"></i>
        </button>
        <div id="monitor-toggler-tooltip" class="interface-tooltip" style="display: none;width: 9em;">
            <div class="interface-tooltip__header">
                <div>
                    <i class="fas fa-info-circle"></i>
                    <b data-i18n="code.simulator.buttons.multi-mode.tooltip.title">Info</b>
                </div>
                <button class="btn v-btn-basic interface-tooltip__header-close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <span data-i18n="[html]code.monitor.controls.tooltips.monitorToggler">
                Pour visualiser les données reçues, cliquer sur le bouton
                <b><i class="fas fa-chevron-up"></i></b>
            </span>
        </div>
        `;
        const monitor = document.querySelector("#monitor");
        monitor.insertBefore(monitorTools, monitor.firstChild);
        $('[data-toggle="tooltip"]').tooltip();
    },

    addTracerExportBtnToDom(style = 'ide-btn ide-btn-left') {
        const button = {
            id: "tracer-export",
            classes: style,
            fontAwesome: 'fas fa-file-export',
            onclick: "openExportProjectWindow()",
            title: 'code.monitor.controls.tooltips.export',
            label: {
                value: "code.monitor.controls.text.export"
            }
        };
        const monitorDivBtn = document.getElementById("monitor-div-btn");
        if (monitorDivBtn && !monitorDivBtn.querySelector("#tracer-export")) {
            monitorDivBtn.insertAdjacentHTML('beforeend', Button(button));
            $(monitorDivBtn).find('.tracer-export').localize();
        }
    },

    addToggleVariablesPanelBtnToDom() {
        const button = {
            id: "repl-variables",
            classes: 'ide-btn',
            fontAwesome: 'fas fa-table',
            onclick: "InterfaceConnection.toggleVariablesPanel()",
            title: 'code.monitor.controls.tooltips.openVariables',
            label: {
                value: "code.monitor.controls.text.openVariables"
            }
        };
        const monitorDivBtn = document.getElementById("monitor-div-btn");
        if (monitorDivBtn && !monitorDivBtn.querySelector("#repl-variables")) {
            monitorDivBtn.insertAdjacentHTML('beforeend', Button(button));
        }
    },

    addLaunchAppBtnToDom() {
        const button = {
            id: "launch-app",
            classes: 'ide-btn ide-btn-left',
            fontAwesome: 'fas fa-play',
            onclick: "InterfaceConnection.launchApp()",
            title: 'code.monitor.controls.tooltips.launchApp',
            label: {
                value: "code.monitor.controls.text.launchApp"
            }
        };
        const monitorDivBtn = document.getElementById("monitor-div-btn");
        if (monitorDivBtn && !monitorDivBtn.querySelector("#launch-app")) {
            monitorDivBtn.insertAdjacentHTML('beforeend', Button(button));
        }
    },

    addStopAppBtnToDom(style = 'ide-btn ide-btn-left') {
        const button = {
            id: "stop-app",
            classes: style,
            fontAwesome: 'fas fa-stop',
            onclick: "InterfaceConnection.stopApp()",
            title: 'code.monitor.controls.tooltips.stopApp',
            label: {
                value: "code.monitor.controls.text.stopApp"
            }
        };
        const monitorDivBtn = document.getElementById("monitor-div-btn");
        if (monitorDivBtn && !monitorDivBtn.querySelector("#stop-app")) {
            monitorDivBtn.insertAdjacentHTML('beforeend', Button(button));
        }
    },

    addToggleFSBtnToDom(style = 'ide-btn') {
        const button = {
            id: "repl-fs",
            classes: style,
            fontAwesome: 'fas fa-hdd',
            onclick: "InterfaceConnection.toggleFileSystem()",
            title: 'code.monitor.controls.tooltips.openFileSystem',
            label: {
                value: "code.monitor.controls.text.openFileSystem"
            }
        };
        const monitorDivBtn = document.getElementById("monitor-div-btn");
        if (monitorDivBtn && !monitorDivBtn.querySelector("#repl-fs")) {
            monitorDivBtn.insertAdjacentHTML('beforeend', Button(button));
        }
    },

    addToggleReplOvertureBtnToDom() {
        const button = {
            id: "repl-control",
            classes: 'ide-btn ide-btn-right',
            fontAwesome: 'fab fa-python',
            onclick: "InterfaceConnection.toggleReplOverture()",
            title: 'code.monitor.controls.tooltips.openRepl',
            label: {
                value: "code.monitor.controls.text.openRepl"
            }
        };
        const monitorDivBtn = document.getElementById("monitor-div-btn");
        if (monitorDivBtn && !monitorDivBtn.querySelector("#repl-control")) {
            monitorDivBtn.insertAdjacentHTML('beforeend', Button(button));
        }
    },

    addToggleSerialConsoleBtnToDom() {
        const button = {
            id: "repl-control",
            classes: 'ide-btn ide-btn-right',
            fontAwesome: 'fa-solid fa-plug',
            onclick: "InterfaceConnection.toggleSerialConsole()",
            title: 'code.monitor.controls.tooltips.monitor',
            label: {
                value: "code.monitor.controls.text.monitor"
            }
        };
        const monitorDivBtn = document.getElementById("monitor-div-btn");
        // (the button has the id "repl-control": checking "#serial-monitor" added a new identical button at each call)
        if (monitorDivBtn && !monitorDivBtn.querySelector("#repl-control")) {
            monitorDivBtn.insertAdjacentHTML('beforeend', Button(button));
            $(monitorDivBtn).find('#repl-control').localize();
        }
    },

    addMonitorDebuggerToDom() {
        const monitorDebuggerHtml = `
        <div id="monitor-debugger" class="monitor-debugger">
            <div class="monitor-debugger-wrapper" id="monitor-debugger-wrapper">
                <div id="monitor-variables-panel">
                    <div class="variables_panel">
                        <div class="variables_table_wrapper">
                            <table id="variables_table">
                                <thead>
                                    <tr>
                                        <th style="padding-right: 33px;">Nom de la variable</th>
                                        <th style="padding-right: 80px;">Valeur</th>
                                        <th style="padding-right: 5px;">Type</th>
                                    </tr>
                                </thead>
                                <tbody id="variables-table-body-repl"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
        const monitorContent = document.querySelector("#monitor-content");
        if (monitorContent && !document.querySelector("#monitor-debugger")) {
            monitorContent.insertAdjacentHTML('beforeend', monitorDebuggerHtml);
        }
    },

    /**
     * This function manage the console input history navigation.
     * @param {int} direction (-1/1)
     */
    navigateHistory(direction) {
        if (this.historyCursor == null) {
            this.historyCursor = this.history.length;
        }
        if ((this.historyCursor > 0 && direction == -1) || (this.historyCursor < this.history.length && direction == 1)) {
            this.historyCursor += direction;
            $("#serial-input").val(this.history[this.historyCursor]);
        }
    },

    /**
     * used in order to write in console. won't write if one of the initFlags are on true;
     * @param {string} message  the message to show
     * @param {string} color the color of the message
     * @param {boolean} isPre whether to use a <pre> tag instead of <p>
     * @param {boolean} isBold whether to bold the message
     * @param {boolean} rawMsg if true, preserves multiple consecutive spaces using &nbsp;
     */
    writeConsole(message, color, isPre = false, isBold = false, rawMsg = false) {
        const monitor = this.monitor || (this.monitor = document.querySelector("#console"));
        const tag = isPre ? 'pre' : 'p';
        if (typeof color === 'undefined' || typeof this.TEXT_COLOR[color] === 'undefined') {
            color = 'default';
        }
        const capytaleWelcome = typeof IS_CAPYTALE_CONTEXT !== 'undefined' && /code.welcome/.test(message);
        let content;
        if (/code.(serialAPI|WebBluetoothAPI|errorMsg|welcome|successMsg|simulator)./.test(message) && !capytaleWelcome) {
            content = i18next.t(message);
        } else {
            content = message;
        }
        while (monitor.childElementCount >= this.MAX_CONSOLE_LINES) {
            monitor.firstElementChild.remove();
        }
        const el = document.createElement(tag);
        el.style.color = this.TEXT_COLOR[color];
        if (isBold) {
            el.style.fontWeight = 'bold';
        }
        if (rawMsg) {
            el.innerHTML = content.replace(/ {2,}/g, m => '&nbsp;'.repeat(m.length));
        } else {
            el.innerHTML = content;
        }
        monitor.appendChild(el);
        if (this.console && this.console.localize && el.querySelector('[data-i18n]')) {
            this.console.localize();
        }
        this.scrollToBottom();
        return true;
    },
    /**
     * Scroll to bottom of monitor.
     */
    scrollToBottom() {
        const monitor = document.querySelector("#console");
        if (this.AUTO_SCROLL) {
            monitor.scrollTo(0, monitor.scrollHeight);
        }
    },
    /**
     * Print readings from serial port on Arduino & mBot1
     * @param {string} text 
     */
    printReadings(text) {
        const monitor = document.querySelector("#console");
        if ((monitor.innerHTML.match(/\r?\n/g) || '').length + 1 > this.MAX_CONSOLE_LINES) {
            const lines = monitor.innerHTML.split(/\r?\n/g);
            lines.splice(0, lines.length - this.MAX_CONSOLE_LINES);
            monitor.innerHTML = lines.join('\r\n');
        }
        monitor.innerHTML += text.replace(/ /g, '&nbsp;');
        this.scrollToBottom();
    },

    /**
     * Parse data from monitor to retrive graphical data.
     * @param {string} data 
     * @returns {Array<Array>} chartData
     */
    getChartData: function (data) {
        data = data.trim();
        if (data.match(/:(@Graph:.+)/g)) {
            data = '@Graph:' + data.split('@Graph:')[1];
        }
        if (!data.match(/(@Graph:.+)/g))
            return;
        data = data.substr(7, data.length);
        let fullValues = data.split("|");
        let columnNames = [];
        let columnValues = [];
        columnNames.push("Temps (Graphique)");
        columnValues.push(new Date());
        let validDataLength = 0;
        for (let i = 0; i < fullValues.length; i++) {
            if (fullValues[i].indexOf(':') != -1) {
                //classic key:value;
            } else if (!isNaN(fullValues[i]) && fullValues[i] !== '') {
                fullValues[i] = 'data' + (fullValues.indexOf(fullValues[i]) + 1) + ':' + fullValues[i];
            }
            let split = fullValues[i].split(":");
            if (split && split[0] !== undefined && split[1] !== undefined) {
                if (split.length === 2) {
                    let value = split[1].trim()
                    value = (value == "True" || value == "true") ? "1" : value
                    value = (value == "False" || value == "false") ? "0" : value
                    value = parseFloat(value);
                    if (!isNaN(value)) {
                        if (!columnNames.includes(split[0].trim())) {
                            validDataLength++;
                            columnNames.push(split[0].trim());
                            columnValues.push(value);
                        }
                    }
                }
            }
        }
        if (validDataLength === 0) {
            return false;
        }
        let chartData = [];
        for (var i = 0; i < validDataLength + 1; i++) {
            chartData.push([columnNames[i], columnValues[i]]);
        }
        return chartData;
    },

    /**
     * Music mode: play on the computer a line "@music:<frequency>|" or "@music:stop|" (events/music.js).
     * @param {string} line
     */
    playMusicMessage(line) {
        const match = String(line).match(/^\s*@music:([^|]*)/);
        if (match && typeof playMusic === 'function') {
            playMusic(match[1].trim());
        }
    },

    /**
     * Update curves of chart.
     * @param {string} message 
     */
    sendDataToChart(message) {
        if (!message.match(/^@Graph:/)) {
            return;
        }
        const parsedArray = this.getChartData(message);
        if (parsedArray) {
            updateChart(parsedArray);
            prepareToApi(parsedArray);
        }
    },

    /**
     * Open specified panel by clicking on one monitor button.
     * @param {string} panel 
     */
    managePanel: function (panel) {
        // A disabled button loses the focus: given back to the mode button activated with the keyboard
        const focusedButton = document.activeElement && document.activeElement.closest && document.activeElement.closest('.monitor-view-btn');
        $('.monitor-view-btn').prop('disabled', true);

        switch (panel) {
            case "graph":
                this.heightMemory = $('#monitor').height();
                $('#music-tab').hide();
                $('#console, #monitor-controls-console').hide();
                this.openGraph();
                break;
            case "music":
                $('#console, #monitor-controls-console').hide();
                $('#graph-tab, #monitor-controls-graph').hide();
                this.openMusic();
                break;
            case "console":
            default:
                $('#music-tab').hide();
                $('#graph-tab, #monitor-controls-graph').hide();
                this.openConsole();
                break;
        }

        setTimeout(function () {
            $('.monitor-view-btn').prop('disabled', false);
            if (focusedButton && (document.activeElement === document.body || !document.activeElement)) {
                focusedButton.focus();
            }
        }, 400);
    },

    /**
     * Mark a mode button (console, graph, music) as the active one, visually and for the screen readers.
     * @param {string} selector - The button of the opened mode
     */
    _activateViewButton: function (selector) {
        $('.monitor-view-btn').removeClass('activated').attr('aria-pressed', 'false');
        $(selector).addClass('activated').attr('aria-pressed', 'true');
    },

    openConsole: function () {
        if (!$('#monitor-btn-console').hasClass('activated')) {
            this._activateViewButton('#monitor-btn-console');
            $("#console, #monitor-controls-console").fadeIn("slow");
            $('#monitor-controls-console').css({
                display: 'flex'
            });
            if (getParamValue('console') == 'bottom') {
                this.toggle(this.heightMemory);
            }
        }
    },

    openGraph: function () {
        this._activateViewButton('#monitor-btn-graph');
        $("#graph-tab, #monitor-controls-graph").fadeIn("slow");
        $('#monitor-graph-tooltip').remove();
        $('#monitor-controls-graph').css({
            display: 'flex'
        });
        if (getParamValue('console') == 'bottom' && $('#monitor').height() < 400) {
            this.toggle(500);
        }
    },

    openMusic: function () {
        this._activateViewButton('#monitor-btn-music');
        $("#music-tab").fadeIn("slow");
        if (getParamValue('console') == 'bottom') {
            // Enough height for all the settings of the music panel (column of the effects), as the graph mode
            this.toggle(Math.max(this.heightMemory, 330));
        }
    },

    clear: function () {
        this.console.html("");
        if (typeof chart !== 'undefined' && typeof reset_traceur === 'function') {
            reset_traceur();
        }
        VittaInterface.displayWelcome();
        if (Repl && $('#repl-control').hasClass("activated")) {
            this.writeConsole('>>> ');
        }
    },

    getPosition() {
        let consolePos = null;
        if (!consolePos && $_GET("console")) {
            consolePos = $_GET("console");
        }
        if (!consolePos && localStorage.console) {
            consolePos = JSON.parse(localStorage.console)[INTERFACE_NAME];
        }
        if (consolePos !== 'right') {
            consolePos = 'bottom';
        }
        return consolePos;
    },

    getHeightToExpand(height) {
        if (height === undefined) {
            height = this.heightMemory;
        }
        if (height > $('.ide-base').height() * 0.90) {
            height = 210;
        }
        return height;
    },

    getWidthToExpand() {
        const hideSerialButtons = function () {
            const hideElts = document.querySelectorAll('#monitor-div-btn .hide');
            for (const hideElt of hideElts) {
                hideElt.style.display = 'none';
            }
        };
        let width;
        if ($_GET("mode") && $_GET("mode") == "consoleOnly") {
            width = '100%';
        } else if ($('.ide-base').width() * 0.3 < '200') {
            width = '50%';
            hideSerialButtons();
        } else {
            width = '30%';
            hideSerialButtons();
        }
        return width;
    },

    /**
     * Open or close the console
     * @param {int} height height of the console we want in PIXEL
     */
    toggle(height) {
        // The tooltip pointing at the toggle button is no longer needed
        $('#monitor-toggler-tooltip').hide();

        const open = function () {
            $("#monitor").removeClass('monitor-closed');
            $("#monitor").addClass('monitor-open');
            $('#monitor-view, #monitor-controls').show();
            $("#monitor-debugger-wrapper").show();
            $('#monitor-tools #monitor-toggler i').removeClass("fa-chevron-up");
            $('#monitor-tools #monitor-toggler i').addClass("fa-chevron-down");
        };
        const close = function () {
            $("#monitor").removeClass('monitor-open');
            $("#monitor").addClass('monitor-closed');
            $('#monitor-view, #monitor-controls').hide();
            $("#monitor-debugger-wrapper").hide();
            $('#monitor-tools #monitor-toggler i').removeClass("fa-chevron-down");
            $('#monitor-tools #monitor-toggler i').addClass("fa-chevron-up");
        };

        // Workspace and code editor follow the size of the editor area
        const resizeEditors = function () {
            Main.resizeAceEditor();
            if (!Main.hasDragAndDrop()) {
                Main.resizeWorkSpace();
            }
        };
        /**
         * One animation for the console and the editor area: complementary sizes at each frame (eased), the console
         * content stays visible during the animation and its minimum width does not make it jump.
         * @param {string} property - 'width' (console on the right) or 'height' (console at the bottom)
         * @param {number} to - console size at the end (px)
         * @param {Function} complete - final sizes (in % for a responsive layout) and state of the console
         */
        const animateConsole = function (property, to, complete) {
            const total = property === 'width' ? $('.ide-base').width() : $('.ide-base').height();
            const from = property === 'width' ? $('#monitor').outerWidth() : $('#monitor').outerHeight();
            $('#monitor').stop(true).css({ 'overflow': 'hidden', 'min-width': 0 });
            $({ size: from }).animate({ size: to }, {
                duration: 250,
                easing: 'swing',
                step: function (size) {
                    $('#monitor').css(property, `${size}px`);
                    $('.ide-editor').css(property, `${total - size}px`);
                    resizeEditors();
                },
                complete: function () {
                    $('#monitor').css({ 'overflow': '', 'min-width': '' });
                    complete();
                    resizeEditors();
                }
            });
        };

        const storageConsole = getOptionStorage('console', 'bottom', ["bottom", "right"]);
        if (storageConsole[INTERFACE_NAME] == 'right') {
            if ($('#monitor').hasClass('monitor-closed')) {
                // Case collapsed (no minimum width before the animation: it would start at 310px)
                $('#monitor').css('min-width', 0);
                open();
                const width = this.getWidthToExpand();
                animateConsole('width', $('.ide-base').width() * parseInt(width) / 100, function () {
                    $('#monitor').css('width', width);
                    $('.ide-editor').css('width', `${100 - parseInt(width)}%`);
                });
            } else {
                // Case expanded
                this.heightMemory = $('#monitor').height();
                animateConsole('width', 0, function () {
                    close();
                    $('#monitor').css('width', '0');
                    $('.ide-editor').css('width', '100%');
                });
            }
        } else {
            if ($('#monitor').hasClass('monitor-closed') || height !== undefined) {
                // Case collapsed
                if ($('#monitor').hasClass('monitor-closed')) {
                    $('#monitor-tools').toggleClass('monitor-tools-collapsed-bottom');
                }
                open();
                height = this.getHeightToExpand(height);
                animateConsole('height', height, function () {
                    $('#monitor').css('height', `${height}px`);
                    $('.ide-editor').css('height', `${$('.ide-base').height() - height}px`);
                });
            } else {
                // Case expanded
                this.heightMemory = $('#monitor').height();
                animateConsole('height', 0, function () {
                    close();
                    $('#monitor').css('height', '0');
                    $('.ide-editor').css('height', '100%');
                    $('#monitor-view').css('margin-top', '0px');
                });
            }
        }
    },

    hasTracerExportBtn() {
        return ["arduino", "letsstartcoding", "microbit", "wb55", "l476", "buddy", "TI-83", "mBot", "cyberpi", "esp32", "thymio", "winky", "galaxia", "raspberrypi", "pico", "m5stack", "sphero", "lotibot", "bluebot", "spike", "legoprime", "photon", "codey", "eliobot", "alphai", "GalaxiaCircuitPython", "steami", "primastem", "matatalab", "skykick", "unihiker"].includes(INTERFACE_NAME);
    },

    hasToggleReplOvertureBtn() {
        return ["esp32", "eliobot", "galaxia", "l476", "m5stack", "microbit", "pico", "steami", "wb55"].includes(INTERFACE_NAME)
            || (INTERFACE_NAME === 'unihiker' && IS_UNIHIKER_K10);
    },

    hasToggleSerialConsoleBtn() {
        return ["arduino", "letsstartcoding", "mBot"].includes(INTERFACE_NAME);
    },

    hasMonitorDebugger() {
        return ["esp32", "galaxia", "m5stack", "microbit", "pico", "wb55", "l476", "steami"].includes(INTERFACE_NAME)
            || (INTERFACE_NAME === 'unihiker' && IS_UNIHIKER_K10);
    },

    hasMonitorFS() {
        return ["esp32", "galaxia", "m5stack", "pico", "wb55", "l476", "microbit", "steami", "eliobot", "arduinoq"].includes(INTERFACE_NAME)
            || (INTERFACE_NAME === 'unihiker' && IS_UNIHIKER_K10);
    }
};

// TO DO : Control on REPL

/**
 * This function records all the pressed keys in the array `pressedKeys`
 * @param {DOM} e the DOM keypress element (document in this case)
 */
function multipleKeyPress(e) {
    if (!this.serial.pressedKeys.includes(e.key)) {
        this.serial.pressedKeys.push(e.key);
    }
    // Ctrl+B management for Keyboard Interrupt
    if (this.serial.pressedKeys.includes('Control') && this.serial.pressedKeys.includes('b')) {
        this.repl.open();
    }
};