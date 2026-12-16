const InterfaceConnection = {
	serial: null,
	serialMonitorConnected: false,
	SDK_VERSION: 184,
	buffer: "",
	avrgirl: null,
	hasToClose: false,
	info: {},
	boardName: null,
	boardOptionsLoaded: false,
	hex: null,
	r4Uploader: null,
	minimaUp: null,
	filePath: "/openInterface/interfaces/assets/js/serial/arduino/",
	progressBar: {

		_displayProgressBar: function () {
			document.querySelector('#progress-bar-arduino').style.width = '0%';
			document.querySelector('#global-overlay').style.display = 'flex';
			document.querySelector('#progress-bar-container').style.display = 'flex';
		},

		_hideProgressBar: function () {
			document.querySelector('#progress-bar-container').style.display = 'none';
			document.querySelector('#global-overlay').style.display = 'none';
			document.querySelector('#progress-bar-arduino').style.width = '0%';
		},

		_updateProgressBar: function (percentage) {
			const progressBarElt = document.querySelector('#progress-bar-arduino');
			progressBarElt.textContent = `${percentage}%`;
			getComputedStyle(progressBarElt).width;
			progressBarElt.style.width = `${percentage}%`;
		}
	},
	/**
	 * Initialize InterfaceConnection for Arduino by creating a new serial object and 
	 * adding all arduino boards in board setting option.
	 */
	init: function (options, boardId = null) {
		if (navigator.serial) {
			this.options = Object.assign({}, options) || {
				"boardSelection": true,
				"board": boardId,
				"boardsFilter": null,
				"bauds": null,
				"variant_ids": null
			};
			if (!this.options.boardId) this.options.boardId = boardId;
			$("#upload-arduino").show();
			$("#download-arduino").hide();
			$("#upload-arduino-opt").hide();
			$("#download-arduino-opt").show();
			this.resetUploaders();
			if (this.options.boardSelection) {
				const loadFirmwareOptions = () => {
					const board_select = document.querySelector('#firmware-options');
					if (board_select === null) {
						setTimeout(loadFirmwareOptions, 100);
					} else {
						if (!this.boardOptionsLoaded) {
							$(`input[name="boardChoice"][value="${this.options.boardId}"]`).prop('checked', true);
							this.addFirmwareOptions(this.options.boardId);
							this.options.firmware = $('#firmware-options option:selected').text();
							this.boardOptionsLoaded = true;
						}
					}
				};
				loadFirmwareOptions();
				const baudrate = SERIAL_OPTIONS.bauds[this.options.boardId];
				if (baudrate) {
					const baudOption = document.querySelector('#baud option[value="' + baudrate + '"]');
					baudOption.selected = true;
				}
			}
			const getBaudrate = () => parseInt($('#baud').find(":selected").text());
			this.serial = new Serial(getBaudrate, this.options.boardsFilter);
			if (!this.options.boardsFilter && this.options.boardSelection && this.options.variant_ids) {
				this.serial.forcedFilters = [];
				this.options.variant_ids[this.options.boardId].forEach(id => {
					const board = ARDUINO_BOARDS.find(item => item.id === id);
					if (board.productId) {
						for (const pid of board.productId) {
							this.serial.forcedFilters.push({ usbProductId: parseInt(pid, 16), usbVendorId: board.vid });
						}
					} else {
						this.serial.forcedFilters.push({ usbProductId: board.pid, usbVendorId: board.vid });
					}
				});
			}
		} else {
			$("#upload-arduino").hide();
			$("#download-arduino").show();
			$("#upload-arduino-opt").show();
			$("#download-arduino-opt").hide();
		}
	},
	/**
	 * Reset board parameters.
	 */
	reset: function () {
		this._setSerialMonitor(false);
		this.hasToClose = false;
		this.serial.reset();
		this.onClose();
	},
	resetUploaders: function () {
		this.hex = null;
		this.boardName = null;
		this.avrgirl = null;
		this.r4Uploader = null;
		this.minimaUp = null;
		this.onClose();
	},
	addFirmwareOptions: function (boardId) {
		const board_select = document.querySelector('#firmware-options');
		board_select.innerHTML = '';
		ARDUINO_BOARDS.forEach((board, index) => {
			if (board.vittaTest && this.options.variant_ids[boardId].includes(board.id)) {
				const option = document.createElement("option");
				option.text = board.name;
				option.value = index;
				if (option.text == this.options.firmware) {
					option.selected = true;
				}
				board_select.appendChild(option);
			}
		});
	},
	/**
	 * Connect board to interface.
	 */
	connectBoard: async function () {
		if ($("#simulator").is(":visible")) {
			await toggleSimulator();
		}
		InterfaceMonitor.setup();
		if (navigator.serial && !this.serialMonitorConnected) {
			await this.doConnect();
		}
	},
	/**
	 * Open serial connection on COM port.
	 */
	doConnect: async function () {
		try {
			await this.serial.open(this.readCallbackError.bind(this));
			this.info.lastConnection = {
				id: await this.serial.getInfo(),
				signals: await this.serial.getSignals(),
				port: this.serial.port
			};
			this._setSerialMonitor(true);
			this._readingLoop();
			InterfaceMonitor.writeConsole('code.serialAPI.boardConnected', 'success');
			this.onOpen();
		} catch (e) {
			this.connectCallbackError(e);
		}
	},

	connectCallbackError: function (error) {
		const err = String(error);
		const errorNotif = new VittaNotif(5);
		if (err.match(/No port selected|NotFoundError/)) { // port chooser closed by the user (any wording)
			errorNotif.displayNotification(null, jsonPath('code.serialAPI.noPortSelected'), 'bg-danger');
		} else if (err.match(/Failed to open serial port/)) {
			errorNotif.displayNotification(null, jsonPath('code.serialAPI.serialPortOpeningFail'), 'bg-danger');
			InterfaceMonitor.writeConsole('code.serialAPI.serialPortOpeningFail', 'warning');
		} else if (err.match(/SecurityError: Failed to execute 'requestPort' on 'Serial'/)) {
			const successNotif = new VittaNotif(5)
			successNotif.displayNotification(null, jsonPath('code.serialAPI.clickSerialMonitor'), 'bg-success');
		} else {
			console.error(error);
			errorNotif.displayNotification(null, jsonPath('code.serialAPI.badResponse'), 'bg-danger');
		}
		this.serial.reset();
	},

	readCallbackError: function (error) {
		if (error.match(/(DOMException|ParityError|BufferOverrunError): A ((framing|parity) error|buffer overrun) has been detected\./)) {
			this.serial.dataReceived = this.serial._loop_reader(this.readCallbackError.bind(this));
		} else if (error.match(/(DOMException|BreakError): A break condition has been detected\./)) {
			console.log('Please refresh page.')
		} else if (error.match(/(DOMException|NetworkError): The device has been lost\./)) {
			InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.boardDisconnected'), 'warning');
			this.serial.reset();
			this.onClose();
		}
	},

	/**
	 * [Button] Disconnect board from interface.
	 */
	doDisconnect: async function () {
		if (this.serialMonitorConnected && this.serial.port) {
			this.hasToClose = true;
			await this.serial.reader.cancel();
			await this.serial.close();
			this.reset();
			InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.boardDisconnected'), 'warning', false, true);
			InterfaceMonitor.writeConsole('code.serialAPI.serialPortClosed', 'success');
		} else if (this.avrgirl && this.avrgirl.connection.serialPort.isOpen) {
			// => to activate TX on board after disconnect .. TO DO
			//await this.avrgirl.protocol.connection._setDTR(true, 200, () => {}); 
			await this.avrgirl.connection.serialPort.close();
			this.resetUploaders();
			InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.boardDisconnected'), 'warning', false, true);
			InterfaceMonitor.writeConsole('code.serialAPI.serialPortClosed', 'success');
		}
	},
	/**
	 * [Button] Upload Arduino program using the VPS server compiling Arduino code.
	 */
	uploadArduino: async function () {
		if ($("#simulator").is(":visible")) {
			await toggleSimulator();
		}
		InterfaceMonitor.setup();
		this.hex = null;
		try {
			if (this.serialMonitorConnected) {
				await this.doDisconnect();
			}
			// 1) Connect the board: the port has to be chosen right after the click (user gesture)
			try {
				this.uploadPort = await this._requestUploadPort();
			} catch (error) {
				if (!this._isMinima()) {
					return this.flashCallbackError(error);
				}
				// R4 Minima already in DFU mode has no serial port
				this.uploadPort = null;
			}
			// 2) Compile
			this._displayCompilingNotice();
			const compilingData = await this._getSettingsForCompiling(this._getSelectedFirmware());
			const compilationStartTime = Date.now();
			const hex = await this._compile(compilingData, false);
			// 3) Upload
			if (hex) {
				this._endCompilingProgress();
				const compilationDuration = Date.now() - compilationStartTime;
				// R4 Minima: the DFU device (WebUSB) is chosen after the compilation and needs a new user gesture
				if (this._isMinima() && compilationDuration > 4000) {
					await this._askForUserGesture();
				}
				$("#compiling-notice").hide()
				InterfaceMonitor.writeConsole('code.successMsg.uploading');
				this.hex = hex;
			}
		} catch (error) {
			console.error(error);
		}
		if (this.hex) {
			await this._flashArduinoCode(this.hex);
		}
	},

	_isMinima() {
		return typeof BOARD_ARDUINO_UNO_R4_MINIMA !== 'undefined' && this.options.boardId == BOARD_ARDUINO_UNO_R4_MINIMA;
	},

	/**
	 * Ask the user for the serial port of the board (before the compilation, while the click allows it)
	 * @private
	 * @returns {Promise<SerialPort>}
	 */
	_requestUploadPort() {
		let filters = this.options.boardsFilter || [];
		if (this._isMinima()) {
			filters = MinimaUploader.PIDS.map(pid => ({ usbVendorId: MinimaUploader.VID, usbProductId: pid }));
		}
		return navigator.serial.requestPort({ filters });
	},

	/**
	 * Await the user gesture
	 * @private
	 * @returns {undefined}
	 */
	async _askForUserGesture() {
		const compilingButton = document.querySelector('#compiling-notice-upload-btn');
		if (compilingButton === null) return;
		compilingButton.style.display = '';
		return await new Promise((resolve) => {
			compilingButton.addEventListener('click', function uploadToBoard() {
				compilingButton.removeEventListener('click', uploadToBoard);
				resolve();
			});
		});
	},

	/**
	 * Display (and create if necessary) the compiling notice
	 * @private
	 * @returns {undefined} in early return case
	 */
	_displayCompilingNotice() {
		let compilingNoticeElt = document.querySelector('#compiling-notice');
		if (compilingNoticeElt === null) {
			compilingNoticeElt = document.createElement('div');
			compilingNoticeElt.id = 'compiling-notice';
			Object.assign(compilingNoticeElt.style, {
				height: '100vh',
				width: '100vw',
				position: 'fixed',
				top: '0px',
				left: '0px',
				zIndex: '1001'
			});
			const compilingWrapperElt = document.createElement('div');
			Object.assign(compilingWrapperElt.style, {
				height: '100%',
				width: '100%',
				position: 'relative',
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center'
			});
			const compilingOverlayElt = document.createElement('div');
			Object.assign(compilingOverlayElt.style, {
				height: '100%',
				width: '100%',
				position: 'absolute',
				backgroundColor: 'black',
				opacity: '0.3'
			});
			const compilingNoticeAreaElt = document.createElement('div');
			Object.assign(compilingNoticeAreaElt.style, {
				padding: '2em',
				zIndex: '1002',
				backgroundColor: 'var(--bg-0)',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				gap: '2em',
				filter: 'drop-shadow(0 0 3px var(--vitta-shadow-color))',
				borderRadius: '20px'
			});
			const compilingNoticeTextElt = document.createElement('div');
			compilingNoticeTextElt.id = 'compiling-notice-text';
			compilingNoticeTextElt.setAttribute('aria-live', 'polite');
			const compilingProgressElt = document.createElement('div');
			Object.assign(compilingProgressElt.style, {
				width: '100%',
				minWidth: '250px',
				height: '10px',
				borderRadius: '5px',
				overflow: 'hidden',
				backgroundColor: 'var(--bg-2, #e0e0e0)'
			});
			const compilingProgressBarElt = document.createElement('div');
			compilingProgressBarElt.id = 'compiling-notice-progress-bar';
			Object.assign(compilingProgressBarElt.style, {
				height: '100%',
				width: '0%',
				borderRadius: '5px',
				backgroundColor: 'var(--vitta-green, #19a974)',
				transition: 'width 0.5s linear'
			});
			compilingProgressElt.appendChild(compilingProgressBarElt);
			const compilingNoticeButtonElt = document.createElement('button');
			Object.assign(compilingNoticeButtonElt.style, {
				zIndex: '1002',
				paddingRight: '2em',
				paddingLeft: '2em'
			});
			compilingNoticeButtonElt.textContent = i18next.t('code.topbar.label.upload');
			compilingNoticeButtonElt.id = 'compiling-notice-upload-btn';
			compilingNoticeButtonElt.classList.add('btn', 'v-btn');
			compilingWrapperElt.appendChild(compilingOverlayElt);
			compilingNoticeAreaElt.appendChild(compilingNoticeTextElt);
			compilingNoticeAreaElt.appendChild(compilingProgressElt);
			compilingNoticeAreaElt.appendChild(compilingNoticeButtonElt);
			compilingWrapperElt.appendChild(compilingNoticeAreaElt);
			compilingNoticeElt.appendChild(compilingWrapperElt);
			document.querySelector('body').appendChild(compilingNoticeElt);
		}
		const compilingButton = document.querySelector('#compiling-notice-upload-btn');
		compilingButton.style.display = 'none';
		document.querySelector('#compiling-notice-text').textContent = i18next.t('code.serialAPI.compiling');
		compilingNoticeElt.style.display = 'flex';
		this._startCompilingProgress();
	},

	/**
	 * Fill the progress bar of the compiling notice while waiting for the compilation server
	 * Until the server sends its progress (_setCompilingProgress), it is an estimate tending to 95%
	 * (half in ~1.5 s, measured 0.1 to 3.5 s), set to 100% at the end
	 * The estimate never goes below _compilingProgressPercent, which can be raised meanwhile
	 * @private
	 * @param {number} timeConstant - in ms, the bar reaches 60% after this time
	 */
	_startCompilingProgress(timeConstant = 2000) {
		const progressBarElt = document.querySelector('#compiling-notice-progress-bar');
		clearInterval(this._compilingProgressInterval);
		this._compilingProgressPercent = 0;
		progressBarElt.style.transition = 'none';
		progressBarElt.style.width = '0%';
		getComputedStyle(progressBarElt).width;
		progressBarElt.style.transition = 'width 0.5s linear';
		const startTime = Date.now();
		this._compilingProgressInterval = setInterval(() => {
			this._compilingProgressPercent = Math.max(this._compilingProgressPercent, 95 * (1 - Math.exp(-(Date.now() - startTime) / timeConstant)));
			progressBarElt.style.width = this._compilingProgressPercent + '%';
		}, 500);
	},

	/**
	 * Display the progress sent by the compilation server, instead of the estimate
	 * The bar never goes back (the estimate may be ahead of the first progress received)
	 * @param {number} percentage - 0 to 100
	 * @private
	 */
	_setCompilingProgress(percentage) {
		clearInterval(this._compilingProgressInterval);
		const progressBarElt = document.querySelector('#compiling-notice-progress-bar');
		if (!progressBarElt) return;
		this._compilingProgressPercent = Math.max(this._compilingProgressPercent || 0, percentage);
		progressBarElt.style.width = this._compilingProgressPercent + '%';
	},

	/**
	 * Stop the progress bar of the compiling notice
	 * @private
	 */
	_endCompilingProgress() {
		clearInterval(this._compilingProgressInterval);
		const progressBarElt = document.querySelector('#compiling-notice-progress-bar');
		if (progressBarElt) progressBarElt.style.width = '100%';
	},

	// Fonction pour flasher le code sur l'Arduino
	_flashArduinoCode: async function (hex) {
		const isR4wifi = (typeof BOARD_ARDUINO_UNO_R4_WIFI !== 'undefined' && this.options.boardId == BOARD_ARDUINO_UNO_R4_WIFI);
		const isR4minima = (typeof BOARD_ARDUINO_UNO_R4_MINIMA !== 'undefined' && this.options.boardId == BOARD_ARDUINO_UNO_R4_MINIMA);
		if (isR4wifi || isR4minima) {
			if (typeof BOARD_ARDUINO_UNO_R4_WIFI !== 'undefined' && this.options.boardId == BOARD_ARDUINO_UNO_R4_WIFI) {
				if (!this.r4Uploader) {
					this.r4Uploader = new SambaUploader({
						debug: false,
						callbackOptions: {
							onProgress: this.progressBar._updateProgressBar,
							onOpen: this.onOpen,
							onClose: this.onClose
						}
					});
				}
			} else if (typeof BOARD_ARDUINO_UNO_R4_MINIMA !== 'undefined' && this.options.boardId == BOARD_ARDUINO_UNO_R4_MINIMA) {
				if (!this.minimaUp) {
					this.minimaUp = new MinimaUploader({
						onLog: (m) => InterfaceMonitor.writeConsole('[Minima] ' + String(m), "neutral"),
						onProgress: this.progressBar._updateProgressBar,
						onOpen: this.onOpen,
						onClose: this.onClose
					});
				}
			}
			let flashedOk = false;
			try {
				//console.log(hex)
				switch (this.options.boardId) {
					case BOARD_ARDUINO_UNO_R4_WIFI:
						this.progressBar._displayProgressBar();
						if (this.uploadPort) this.r4Uploader._port = this.uploadPort;
						await this.r4Uploader.flashHex(hex, {
							verify: true
						});
						break;
					case BOARD_ARDUINO_UNO_R4_MINIMA:
						await this._flashMinima(hex);
						break;
				}
				InterfaceMonitor.writeConsole('code.serialAPI.fileDownloadedArduino', 'success', false, true);
				flashedOk = true;
			} catch (e) {
				this.flashCallbackError(e);
			} finally {
				this.progressBar._hideProgressBar();
			}
			if (flashedOk && /Serial.(begin|print|println)/.test(this.code)) {
				if (this.options.boardId == BOARD_ARDUINO_UNO_R4_MINIMA) {
					await sleep_ms(500);
				}
				await this.connectBoard();
			}
		} else {
			if (this.avrgirl && this.avrgirl.connection.serialPort.isOpen) {
				this._flashAvrgirl(hex, false, false);
			} else {
				this._flashWithNewAvrgirl(hex);
			}
		}
	},

	_needClosingPort: function (boardId) {
		return /pro-mini|mega-2560/.test(boardId);
	},

	// Fonction pour créer une nouvelle instance d'AvrgirlArduino et flasher le code
	_flashWithNewAvrgirl: async function (hex) {
		const board = this._getSelectedFirmware();
		this.avrgirl = new AvrgirlArduino({
			board: board.id,
			port: /pro-mini/.test(board.id) ? '/dev/cu.usbserial-A50285BI' : null,
			debug: false,
			requestOptions: {
				filters: this.options.boardsFilter ? this.options.boardsFilter : [],
				port: this.uploadPort
			},
			progressBar: this.progressBar,
			onOpen: this.onOpen,
			onClose: this.onClose
		});
		this._flashAvrgirl(hex, true, this._needClosingPort(board.id));
	},

	_flashAvrgirl: function (hex, openingPort, closingPort) {
		const onFinish = async (error, info) => {
			this.progressBar._hideProgressBar();
			if (error) {
				this.flashCallbackError(error, info);
			} else {
				InterfaceMonitor.writeConsole('code.serialAPI.fileDownloadedArduino', 'success', false, true);
				if (/Serial.(begin|print|println)/.test(this.code)) {
					await this.toggleSerialConsole();
				}
			}
			if (closingPort) {
				this.doDisconnect();
			}
		};
		this.avrgirl.flash(hex, onFinish, true, openingPort, closingPort);
	},

	_flashMinima: async function (hex) {

		await this.minimaUp.enterBootloader();
		await this.minimaUp.requestDfuDevice();
		await this.minimaUp.openAndClaim();

		let st;
		try {
			st = await this.minimaUp.getStatus();
		} catch {
			throw new Error('Device in runtime (appIDLE), not in DFU bootloader');
		}
		if (st.bState === 0) { /* appIDLE */
			throw new Error('Device in runtime (appIDLE), not in DFU bootloader');
		}
		if (st.bStatus !== 0) {
			await this.minimaUp.clrStatus();
		}

		this.progressBar._displayProgressBar();
		await this.minimaUp.flashHex(hex);
		await this.minimaUp.tryDetachAndReboot(500);
		await this.minimaUp.close().catch(() => { });
	},

	flashCallbackError: async function (error, info) {
		if (error) {
			const err = String(error);
			if (err.match(/(DOMException|NotFoundError(:|))(.*No port selected by the user| Failed to execute 'requestDevice' on 'USB': No device selected.)/)) {
				InterfaceMonitor.writeConsole('code.serialAPI.noPortSelected', 'warning', false, true);
				this.resetUploaders();
			} else if (err.match(/(NetworkError|InvalidStateError): (Failed to execute 'open' on 'SerialPort': |)Failed to open serial port/)) {
				InterfaceMonitor.writeConsole('code.serialAPI.serialPortOpeningFail', 'warning', false, true);
				this.resetUploaders();
			} else if (err.match(/(DOMException|NetworkError): The device has been lost/)) {
				InterfaceMonitor.writeConsole('code.serialAPI.boardDisconnected', 'warning', false, true);
				this.resetUploaders();
			} else if (err.match(/Device in runtime \(appIDLE\), not in DFU bootloader/)) {
				InterfaceMonitor.writeConsole('code.serialAPI.minimaNotInDFU', 'warning', false, true);
				this.resetUploaders();
			} else if (err.match(/ACK \"(X|Y)\" non reçu/)) {
				await this.r4Uploader._closePort();
				InterfaceMonitor.writeConsole('code.serialAPI.flashFailed', 'warning', false, true);
				this.resetUploaders();
			} else if (err.match(/ProductError: connected board is not/)) {
				const detectedBordInfo = this._getDetectedBoard(info);
				// if (this.selectOptionByLabel(detectedBordInfo)) {
				// 	return this._flashWithNewAvrgirl(this.hex);
				// }
				InterfaceMonitor.writeConsole("Carte détectée: <b>" + detectedBordInfo + '</b>.');
				if (this.avrgirl) {
					const errorMsg = jsonPath('code.serialAPI.badBoard') + '<b>' + this.avrgirl.connection.board.name + '</b>. ' + jsonPath('code.serialAPI.checkBoardSettings');
					InterfaceMonitor.writeConsole(errorMsg, 'warning');
				}
				this.resetUploaders();
			} else if (err.match(/(DOMException|ParityError|BufferOverrunError)\: A ((framing|parity) error|buffer overrun|break condition) has been detected\./)) {
				InterfaceMonitor.writeConsole('code.serialAPI.flashFailed', 'warning', false, true);
				await this.doDisconnect();
			} else {
				console.error(error);
			}
		} else {
			if (this.avrgirl) {
				this.boardName = this.avrgirl.connection.board.name;
				if (this.boardName) {
					InterfaceMonitor.writeConsole("Carte détectée: <b>" + this.boardName + '</b>');
				}
				await this.doDisconnect();
			}
			InterfaceMonitor.writeConsole('code.serialAPI.fileDownloadedArduino', 'success', false, true);
		}
		if (info && typeof info === 'object') {
			this.info.lastConnection = info;
		}
	},

	onOpen: function () {
		$("#execution-buttons-panel").append('<i id="connected-icon" class="fab fa-usb"></i>');
		$("#disconnect-opt").show();
	},

	onClose: function () {
		$("#connected-icon").remove();
		$("#disconnect-opt").hide();
	},

	/**
	 * [Button] Toggle serial monitor.
	 */
	toggleSerialConsole: async function () {
		if (this.serialMonitorConnected) {
			await this.doDisconnect();
		} else if (!this.serialMonitorConnected && this.avrgirl && this.avrgirl.connection.serialPort.isOpen) {
			await this.doDisconnect();
			this.reset();
			await this.connectBoard();
		} else {
			await this.connectBoard();
		}
	},
	/**
	 * [Button] Send serial command to the board.
	 */
	sendSerialCommand: async function () {
		if (!Simulator.isOpen) {
			if (this.serialMonitorConnected) {
				const message = $("#serial-input").val();
				if (typeof message === 'string' && message && message.length > 0) {
					const truncated = message.slice(0, 15);
					const size = new Blob([message]).size;
					const infoMsg = jsonPath('code.serialAPI.serialMonitorSent').replace('%1', size).replace('%2', truncated).replace('%3', (size > 15 ? "[…]" : ""));
					InterfaceMonitor.writeConsole(infoMsg, "neutral");
					this.serial.write(new TextEncoder('utf-8').encode(message));
					InterfaceMonitor.history.push(message);
					$('#serial-input').val("");
				}
			} else {
				InterfaceMonitor.writeConsole('code.serialAPI.boardMustBeConnectedForArduino', 'warning', false, true);
				InterfaceMonitor.writeConsole('code.serialAPI.clickSerialMonitor', 'neutral', false, true);
			}
		} else {
			console.error("Function on #serial-send button is not for simulator.")
		}
	},
	/**
	 * Check if the detected board is compatible with the interface
	 * @return {boolean}
	 */
	selectOptionByLabel(label) {
		const select = document.getElementById('firmware-options');
		for (let i = 0; i < select.options.length; i++) {
			if (select.options[i].text === label) {
				select.value = select.options[i].value;
				return true;
			}
		}
		return false;
	},
	/**
	 * Get the corresponding board object from serial/boards.js 
	 * @returns {Object} board
	 */
	_getSelectedFirmware() {
		let searchBy = 'id';
		if (this.options.boardSelection) {
			searchBy = 'name';
		}
		let board = ARDUINO_BOARDS.find((item, index) => item[searchBy] === this.options.firmware);
		if (!board) {
			board = ARDUINO_BOARDS.find((item, index) => item.id === this.options.boardId);
		}
		return board;
	},
	/**
	 * Get the board detected name with the id informations.
	 * @param {Object} info 
	 * @returns {string} boardName
	 */
	_getDetectedBoard(info) {
		if (info) {
			const board = ARDUINO_BOARDS.find(function (board, index) {
				if (board.vid === info.id.usbVendorId) {
					if (board.pid == info.id.usbProductId) {
						return true;
					}
					if (Array.isArray(board.productId)) {
						const pids = board.productId.map(id => typeof id === 'string' ? parseInt(id, 16) : id);
						if (pids.includes(info.id.usbProductId)) {
							return true;
						}
					}
				}
			});
			return board ? board.name : 'inconnue';
		} else {
			return 'inconnue';
		}
	},

	/**
	 * Window (number of readings) and frequency of the records of a sensor model, used by EdgeModel.cpp like the AI tool
	 * @param {Object} metadata model metadata
	 * @returns {string} C++ declarations
	 */
	_edgeModelWindowCode: function (metadata) {
		const strategy = metadata.settings.strategy;
		const savedWindow = metadata.userMetaData.timeWindow;
		// Models saved before settings.window: 50 is the AI tool default even when its sensor window differs
		const windowSamples = metadata.settings.window?.samples
			?? (savedWindow && !(savedWindow === 50 && strategy.frequency !== 50) ? savedWindow : strategy.timeWindow);
		return `int window_samples = ${windowSamples};\nint sample_frequency = ${strategy.frequency};`;
	},

	_checkInjectAiModel: async function (code) {
		return new Promise(async (resolve, reject) => {
			try {
				const checkAiModel = code.match(/#include "EdgeModel"/g);
				if (checkAiModel !== null) {
					code = code.replace(/#include "EdgeModel"/g, '');
					const checkRegexCloud = /Model\s*\(\s*(["'])(https?:\/\/[^\/]+\/(?:ai|ia)\/model\/([a-zA-Z0-9]+)\/?)\1\s*\)/;

					const cloudRegexResult = checkRegexCloud.exec(code);
					let id = null;
					if (cloudRegexResult) {
						const url = cloudRegexResult[2];
						const idFound = cloudRegexResult[3];
						if (idFound) {
							id = idFound;
						}
					}
					if (id !== null) {
						const metadataContent = await fetch(`${location.origin}/ia/model/${id}/metadata.json`);
						const metadata = await metadataContent.json();
						const modelWeights = JSON.parse(metadata.userMetaData.weightData);
						const modelSettings = this._edgeModelWindowCode(metadata);
						let fetchEdgeLib = await fetch(`${location.origin}/openInterface/arduino/assets/lib/EdgeModel.cpp`)
						edgeLib = await fetchEdgeLib.text();
						let inputStart = edgeLib.split('// AI_EDGE_MODEL_WEIGHTS_INPUT_START')[0];
						let inputEnd = edgeLib.split('// AI_EDGE_MODEL_WEIGHTS_INPUT_END')[1];
						edgeLib = `// AI_EDGE_MODEL_WEIGHTS_INPUT_START\n${modelWeights}\n${modelSettings}\n// AI_EDGE_MODEL_WEIGHTS_INPUT_END${inputEnd}`;
						code = `${edgeLib}\n${code}`;
						return resolve(code);
					} else {
						const metadataFromLocalStorage = localStorage.getItem('modelEdgeMetadata');
						if (!metadataFromLocalStorage) {
							console.error('No metadata found in local storage');
							return resolve(null);
						}
						const parsedMetaData = JSON.parse(metadataFromLocalStorage);
						const modelWeights = JSON.parse(parsedMetaData.userMetaData.weightData)
						const modelSettings = this._edgeModelWindowCode(parsedMetaData);
						const fetchEdgeLib = await fetch(`${location.origin}/openInterface/arduino/assets/lib/EdgeModel.cpp`)
						edgeLib = await fetchEdgeLib.text();
						let inputStart = edgeLib.split('// AI_EDGE_MODEL_WEIGHTS_INPUT_START')[0];
						let inputEnd = edgeLib.split('// AI_EDGE_MODEL_WEIGHTS_INPUT_END')[1];
						edgeLib = `// AI_EDGE_MODEL_WEIGHTS_INPUT_START\n${modelWeights}\n${modelSettings}\n// AI_EDGE_MODEL_WEIGHTS_INPUT_END\n${inputEnd}`;
						code = `${edgeLib}\n${code}`;
						return resolve(code);
					}
				} else {
					return resolve(null);
				}
			} catch (error) {
				console.error('Error in _checkInjectAiModel:', error);
				return resolve(null);
			}
		});
	},

	/**
	 * Prepare the compilation process.
	 * If "uploading" is set to true, then the compilation process will be followed
	 * by the upload process on success. Else, if "uploading" is false, just check syntaxcode.
	 * @param {boolean} uploading
	 * @returns {Object} compilingData
	 */
	_getSettingsForCompiling: async function (board, uploading = true) {
		//Get the code.
		let code = CodeManager.getSharedInstance().getCode();
		// CheckIA model
		const checkAiModel = await this._checkInjectAiModel(code);
		if (checkAiModel !== null) {
			code = checkAiModel;
		}

		if (code.length <= 0) {
			InterfaceMonitor.writeConsole('code.errorMsg.emptyCode', 'neutral');
		}

		const files = [{
			"filename": "test.ino",
			"content": code.replace(/rgb_lcd/g, "rgb_lcd_v2")
		}];

		if (typeof BOARD_ARDUINO_UNO_R4_WIFI !== 'undefined' && this.options.boardId == BOARD_ARDUINO_UNO_R4_WIFI && code.includes("WebPageScripts.h")) {
			files.push({
				"filename": "WebPageScripts.h",
				"content": Blockly.Arduino.unor4wifi.writeJavascriptConstant() + NEWLINE + Blockly.Arduino.unor4wifi.writeCssConstant()
			});
		}

		this.code = code;

		if (board) {
			// Setting up build options from the board object.
			const build = {
				"mcu": board.mcu,
				"fqbn": board.fqbn,
				"core": board.core,
				"variant": board.variant
			};
			if (board.exportType) {
				build.exportType = board.exportType;
			}
			if (board.vid && board.pid) {
				build.vid = board.vid;
				build.pid = board.pid;
			}
			// Grouping content into JSON.
			const compilingData = {
				"files": files,
				"libraries": [],
				"logging": true,
				"format": uploading ? 'hex' : 'syntax',
				"version": this.SDK_VERSION,
				"build": build
			};
			return compilingData;
		}
	},
	/**
	 * Start the compilation process.
	 * Basically, we're sending a request to the service URL which will
	 * handle the final compilation request to the compilation server.
	 * @param {Object} data 
	 * @param {boolean} skipUpload - Whether we need to skip the upload step after compilation
	 * @returns 
	 */
	_compile: function (data, skipUpload = false) {
		var _this = this;
		return new Promise(async (resolve, reject) => {
			const callback = function (response, uploadSkipped) {
				if (!response) {
					InterfaceMonitor.writeConsole('code.errorMsg.compilation', 'warning', false, true);
					pseudoModal.closeLatestModal();
					reject("VPS backend error");
					//In "success" is false, that means compilation worked out.
				} else if (response.success) {
					if (!uploadSkipped) {
						const bufferArray = new Uint8Array(response.output.match(/[\da-f]{2}/gi).map(function (h) {
							return parseInt(h, 16);
						}));
						const maximum_size = _this._getSelectedFirmware().maximum_size;
						if (maximum_size) {
							const hexLengthPercent = Math.round(bufferArray.length / maximum_size * 100);
							InterfaceMonitor.writeConsole("Le programme utilise " + bufferArray.length + " octets d'espace de stockage. (" + hexLengthPercent + "%)");
						}
						InterfaceMonitor.writeConsole('code.successMsg.compilation', 'success', false, true);
						return resolve(response.output)
						// Else, it's just a syntax verification, and no error occurred.
					} else {
						pseudoModal.closeLatestModal();
						InterfaceMonitor.writeConsole('code.successMsg.syntax', 'success', false, true);
						resolve();
					}
				} else {
					//If "success" is false, that means compilation didn't work as excepted.
					InterfaceMonitor.writeConsole('code.errorMsg.syntax', 'warning', false, true);
					if (response.stderr) {
						InterfaceMonitor.writeConsole(response.stderr.replace(/\n/gi, '</br>'), 'neutral', false, true);
						InterfaceMonitor.writeConsole(response.message.replace(/\n/gi, '</br>'), 'warning', false, true);
					}
					pseudoModal.closeLatestModal();
					resolve();
				}
				_this._endCompilingProgress();
				$("#compiling-notice").hide()
			};

			if (!data) return reject("data is " + data);

			if (window.vittaCompilator?.isEnabled()) {
				this._manageLocalCompilation(data, callback, skipUpload);
				return;
			}
			this._displayCompilingNotice();
			const payload = new FormData();
			// stream: the answer is NDJSON, "progress" lines then a "result" line (services/post/postCompile.php)
			payload.append("json", JSON.stringify({ ...data, stream: true }));
			const request = new XMLHttpRequest();
			let readLength = 0;
			request.onprogress = function () {
				// complete lines received since the last call
				const end = this.responseText.lastIndexOf('\n') + 1;
				if (end <= readLength) return;
				const lines = this.responseText.slice(readLength, end).split('\n');
				readLength = end;
				for (const line of lines) {
					const message = _this._parseCompileLine(line);
					if (message && message.type === 'progress') _this._setCompilingProgress(message.percent);
				}
			};
			request.onreadystatechange = function () {
				if (this.readyState === XMLHttpRequest.DONE) {
					// offline (interface from the cache of /interfaces-sw.js): compiled in the browser instead, with the
					// compiler cached by /interfaces-sw.js (openInterface/interfaces/offline-files.php)
					if (this.status === 0 && window.vittaCompilator) {
						InterfaceMonitor.writeConsole('code.serialAPI.localCompiler.offline', 'neutral', false, true);
						_this._manageLocalCompilation(data, callback, skipUpload);
						return;
					}
					if (this.status === 0) {
						InterfaceMonitor.writeConsole('code.errorMsg.offlineCompilation', 'warning', false, true);
						_this._endCompilingProgress();
						$("#compiling-notice").hide();
						pseudoModal.closeLatestModal();
						return resolve();
					}
					// unstable connection: proxy error page (502/504, not JSON) or compiler server down (500)
					const responseJson = this.status < 500 ? _this._parseCompileResponse(this.responseText) : null;
					callback(responseJson, skipUpload);
				}
			};
			// connection lost during the request: give up instead of waiting forever (status 0 above)
			request.timeout = 60000;

			let dynamicUrl = '';
			if (typeof IS_CAPYTALE_CONTEXT !== 'undefined') dynamicUrl = 'https://fr.vittascience.com';
			request.open("POST", `${dynamicUrl}/services/post/postCompile.php`, true);
			request.send(payload);
		});
	},

	/**
	 * Get the answer of services/post/postCompile.php: the last line with "success"
	 * (NDJSON "result" line when streaming, the whole JSON otherwise)
	 * @param {string} responseText
	 * @returns {Object|null} null if there is none (proxy error page, truncated answer)
	 * @private
	 */
	_parseCompileResponse(responseText) {
		const lines = responseText.split('\n');
		for (let i = lines.length - 1; i >= 0; i--) {
			const message = this._parseCompileLine(lines[i]);
			if (message && typeof message.success !== 'undefined') return message;
		}
		console.error('Invalid compilation answer', responseText);
		return null;
	},

	/**
	 * @param {string} line - a line of the compilation answer
	 * @returns {Object|null} the parsed JSON, null if the line is empty or not JSON
	 * @private
	 */
	_parseCompileLine(line) {
		if (!line.trim()) return null;
		try {
			return JSON.parse(line);
		} catch (e) {
			return null;
		}
	},

	/**
	 * Start the compilation without uploading to the board
	 * @public
	 * @returns {string} The compiled code into hex file content
	 */
	async compile() {
		const compilingData = await this._getSettingsForCompiling(this._getSelectedFirmware());
		const hex = await this._compile(compilingData, true);
		return hex;
	},

	/**
	 * Compile in the browser (?compiler=local or general settings), showing the progress in the compiling notice
	 * The first compilation waits for the compiler image download and boot, as does the first one for
	 * another board family (Uno R4)
	 * @private
	 * @param {object} data - The incoming data for the compilation
	 * @param {function} callback - The function to be cast after code compilation, as for the server answer
	 * @param {boolean} skipUpload - Wether the upload process is triggered or not after compilation
	 */
	async _manageLocalCompilation(data, callback, skipUpload) {
		this._displayCompilingNotice();
		const textElt = document.querySelector('#compiling-notice-text');
		const startPhase = (textKey, timeConstant) => {
			textElt.textContent = i18next.t(textKey);
			this._startCompilingProgress(timeConstant);
		};
		// Compiling a sketch takes 10 s to 3 min in the emulator, most of it to compile the object file
		startPhase('code.serialAPI.localCompiler.compiling', 15000);
		const events = {
			downloadProgress: (percentage) => {
				textElt.textContent = i18next.t('code.serialAPI.localCompiler.download', { percent: percentage });
				this._setCompilingProgress(percentage);
			},
			downloadComplete: () => startPhase('code.serialAPI.localCompiler.starting', 3000),
			emulatorLoaded: () => startPhase('code.serialAPI.localCompiler.compiling', 15000),
			objectFileCreated: () => { this._compilingProgressPercent = Math.max(this._compilingProgressPercent, 85); },
			elfFileCreated: () => { this._compilingProgressPercent = Math.max(this._compilingProgressPercent, 95); }
		};
		for (const eventName in events) vittaCompilator.on(eventName, 'localCompilationNotice', events[eventName]);
		const [sketch, ...otherFiles] = data.files;
		const response = await vittaCompilator.compileCode(sketch.content, data.build, otherFiles);
		for (const eventName in events) vittaCompilator.off(eventName, 'localCompilationNotice');
		// false: a compilation is already running, it will answer
		if (response === false) return;
		if (response === null) InterfaceMonitor.writeConsole('code.errorMsg.localCompilerStart', 'warning', false, true);
		callback(response, skipUpload);
	},

	/**
	 * Update serial monitor state and the button style in console.
	 * @param {boolean} state 
	 */
	_setSerialMonitor(state) {
		if (this.serialMonitorConnected != state) {
			this.serialMonitorConnected = state;
			if (!this.serialMonitorConnected) {
				$('#serial-monitor').removeClass("activated");
			} else {
				$('#serial-monitor').addClass("activated");
			}
		}
	},
	/**
	 * Start the asynchronous reading loop.
	 */
	async _readingLoop() {
		const decoder = new TextDecoderStream();
		this.serial.readableStreamClosed = this.serial.port.readable.pipeTo(decoder.writable);
		this.serial.reader = decoder.readable.getReader();
		this.hasToClose = false;
		try {
			while (!this.hasToClose && this.serial.reader) {
				await this.sleep(50);
				if (this.serial.reader !== null) {
					const { value, done } = await this.serial.reader.read();
					if (done || !value) {
						break;
					} else {
						this.buffer += value;
						InterfaceMonitor.printReadings(value.replace(/\n/g, '<br>'));
						const parsedRep = this._parseResponse(this.buffer);
						const numberValue = parseFloat(parsedRep.textToPrint);
						let graph = null;
						if (!isNaN(numberValue)) {
							graph = '@Graph:Console:' + numberValue + '|';
						} else if (parsedRep.textToPrint.match(/^@Graph:/)) {
							graph = parsedRep.textToPrint;
						}
						if (graph !== null) {
							InterfaceMonitor.sendDataToChart(graph);
						}
						parsedRep.textToPrint.split('<br>').forEach(line => InterfaceMonitor.playMusicMessage(line));
						this.buffer = parsedRep.buffer;
					}
				} else {
					break;
				}
			}
		} catch (error) {
			const err = String(error);
			if (err.match(/(DOMException|NetworkError): The device has been lost/)) {
				InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.boardDisconnected'), 'warning', false, true);
				this.reset();
			} else if (err.match(/(ParityError|FramingError|BreakError|BufferOverrunError): A ((framing|parity) error|buffer overrun|break condition) has been detected\./)) {
				InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.baudrateError'), 'warning', false, true);
				await this.serial.close();
				this.reset();
			} else {
				console.error(error);
			}
		} finally {
			this.hasToClose = true;
		}
	},
	/**
	 * Parse buffer received by serial to get some informations.
	 * @param {string} buffer
	 * @returns {object}
	 */
	_parseResponse(buffer) {
		let linesToPrint = new Array();
		while (true) {
			if (/\n/.test(buffer)) {
				const strSplitted = buffer.split('\n');
				buffer = "";
				// Check first item
				if (strSplitted[0] != "") {
					buffer += strSplitted[0];
				}
				const data = {
					'str': strSplitted[0],
					'buffer': strSplitted.join('\n'),
					'push': buffer,
					'resetBuf': true
				};
				const dataParsed = this._parseCase(data, buffer);
				buffer = dataParsed.buffer;
				if (dataParsed.line !== null) {
					linesToPrint.push(dataParsed.line);
				}
				// Loop 
				const lastIndex = strSplitted.length - 1;
				for (var s = 1; s < lastIndex; s++) {
					const data = {
						'str': strSplitted[s],
						'buffer': strSplitted.slice(s).join('\n'),
						'push': strSplitted[s]
					};
					const dataParsed = this._parseCase(data, buffer);
					buffer = dataParsed.buffer;
					if (dataParsed.line !== null) {
						linesToPrint.push(dataParsed.line);
					}
				}
				// Check last item
				if (strSplitted[lastIndex] == "") {
					if (buffer != "") {
						const data = {
							'str': "",
							'buffer': "",
							'push': buffer
						}
						const dataParsed = this._parseCase(data, buffer);
						buffer = dataParsed.buffer;
						if (dataParsed.line !== null) {
							linesToPrint.push(dataParsed.line);
						}
					}
					buffer = "";
				} else if (lastIndex) {
					buffer += strSplitted[lastIndex];
				}
			}
			break;
		}
		const textToPrint = linesToPrint.join('\n').replace(/\n/g, "<br>");
		return { textToPrint, buffer };
	},
	/**
	 * Parse switching case.
	 * @param {Object} data 
	 * @param {string} buffer 
	 * @returns 
	 */
	_parseCase: function (data, buffer) {
		let line = data.push;
		if (data.resetBuf) {
			buffer = "";
		}
		return { 'buffer': buffer, 'line': line };
	},
	/**
	 * Waiting function in milliseconds.
	 * @public
	 * @param {int}
	 * @return {Promise}
	 */
	sleep(ms) {
		return new Promise(resolve => setTimeout(resolve, ms));
	},
	/**
	 * Open pop-up for saving file onto computer.
	 * @param {String} fileName
	 * @param {ArrayBuffer} hex
	 * @param {String} ext
	 * @param {String} type
	 */
	saveFile: function (fileName, hex, ext, type) {
		if (!fileName) {
			return Promise.resolve(void 0);
		}
		if (ext && fileName.slice(-4) !== `.${ext}`) {
			fileName = `${fileName}.${ext}`;
		}
		const a = window.document.createElement('a');
		const blob = new Blob([hex], { type });
		a.href = window.URL.createObjectURL(blob);
		a.download = fileName;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		return Promise.resolve(void 0);
	},
	/**
	 * [Developper side] Download compiled HEX program for the extension.
	 * The file has to be paste in adacraft project in the following path:
	 * @link ../scratch-gui/static/extensions/vittaarduino
	 */
	downloadHexFile: async function () {
		const compilingData = await this._getSettingsForCompiling(this._getSelectedFirmware());
		var _this = this;
		this._compile(compilingData)
			.then(
				// resolve
				async (hex) => {
					if (hex) {
						let fileName = 'vitta_arduino_extension_';
						const d = new Date();
						const date = ["_", d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0'), "_", String(d.getHours()).padStart(2, '0'), String(d.getMinutes()).padStart(2, '0'), String(d.getSeconds()).padStart(2, '0')];
						for (var i in date) {
							fileName += date[i].toString();
						}
						_this.saveFile(fileName, hex, 'hex', 'application/octet-stream');
					}
				},
				// reject
				() => { }
			);
	}
};
