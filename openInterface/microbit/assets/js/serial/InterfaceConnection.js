const InterfaceConnection = {
	serial: null,
	repl: null,
	varPanel: null,
	vittaNotif: new VittaNotif(10),
	initialized: false,

	init: async function (hex_v2) {
		// hex files (~1.8 MB) loaded at the first flash / download (setFilesystemProgram)
		this.fsWrapper = new microbitFsWrapper('main.py', hex_v2);
		await this.webusb.init(this.fsWrapper);
		const MICROBIT = {
			usbProductId: 0x0204,
			usbVendorId: 0x0d28
		};
		this.serial = new Serial(115200, [MICROBIT]);
		this.replOptions = {
			"writeChunkSize": 0.125, // KiB
			"variablesGetterTimeout": 500, // ms
			"libraries": VittaInterface.externalLibraries,
			"readChunkSize": 1, // kiB
			"readingDelayPerKiB": 20 // ms
		};
		// mobile app: Bluetooth only; the Windows app (isDesktop) has USB/serial like the website
		if (window.VittaContext?.isCapacitor && !window.VittaContext.isDesktop) this.bluetoothOnlyButtons();
		else if (!navigator.serial) this.reorganizeButtons();
		window.addEventListener('pagehide', () => {
			this.doDisconnect();
		});
		window.addEventListener('beforeunload', () => {
			this.doDisconnect();
		});
		this.initialized = true;
	},

	waitInitialization: async function () {
		await new Promise(function awaitInterfaceConnection(resolve, reject) {
			if (InterfaceConnection.initialized) {
				return resolve();
			}
			setTimeout(() => {
				awaitInterfaceConnection(resolve, reject);
			}, 100);
		});
	},

	reset: function () {
		if (this.varPanel?.getterActive) {
			this.varPanel.reset();
			this.varPanel = null;
		}
		if (this.FileSystem) {
			this.FileSystem.reset();
			this.FileSystem = null;
		}
		this.serial.reset();
		this.webusb.init(this.fsWrapper);
		this.varPanel = null;
		$('#repl-control').removeClass("activated");
		$("#repl-variables").removeClass('activated');
		$("#disconnect-opt").hide();
		$("#connected-icon").remove();
	},

	connectBoard: async function () {
		if ($("#simulator").is(":visible")) {
			toggleSimulator();
		}
		InterfaceMonitor.setup();
		if (navigator.serial && !this.serial.isConnected) {
			await this.doConnect();
		}
	},

	/*

	uploadPython: async function () {
		InterfaceMonitor.setup();
		if (this.serial.isConnected) {
			await this.upload();
		} else {
			await connectBoard();
			if (this.serial.isConnected) {
				await this.upload();
			} else {
				InterfaceMonitor.writeConsole('code.serialAPI.boardMustBeConnectedForDownload', 'warning');
			}
		}
	},

	upload: async function () {
		if (this.repl && this.repl.hasFirmware) {
			this.repl.Queue.reset();
			const code = CodeManager.getSharedInstance().getCode();
			this.repl.uploadUserCode(code);
			this.repl.resetBoard('machine');
			$('#repl-control').removeClass("activated");
			this.serial.isDownloading = true;
			if (!this.repl.isOpen) {
				await this.open();
			} else {
				this.repl.sendCommand(this.repl.Queue.dequeue());
			}
		}
	},

	*/

	activeSerialMonitor: async function () {
		if (!this.serial.isConnected) {
			await this.connectBoard();
		}
		if (this.serial.isConnected) {
			if (this.repl) {
				this.repl.isCommand = false;
			}
			this.serial.isDownloading = false;
		}
	},

	downloadHexButton: async function () {
		let universalHex;
		try {
			universalHex = await this.fsWrapper.buildUniversalHex(CodeManager.getSharedInstance().getCode());
		} catch (e) {
			console.error(e);
			if (/no storage space left/.test(String(e))) {
				InterfaceMonitor.writeConsole('code.serialAPI.noSpaceLeft', 'warning', false, true);
			}
			return;
		}
		this.saveFile('microbit_' + Date.now(), universalHex, 'hex', 'application/octet-stream');
		InterfaceMonitor.writeConsole(jsonPath('code.downloadHex.success'), 'success', false, true);
		InterfaceMonitor.setup();
	},

	/**
	 * Réorganise les boutons dans le DOM et échange leurs classes.
	 */
	reorganizeButtons: function () {
		this.vittaNotif.displayNotification(null, i18next.t('code.serialAPI.noSerialAPI'), 'bg-warning');

		// Récupérer les éléments nécessaires
		const uploadPythonButton = document.getElementById('upload-python');
		const downloadFirmwareOptButton = document.getElementById('download-firmware-opt');
		const uploadPythonBLEOptButton = document.getElementById('upload-python-ble-opt');

		// Vérifier que tous les boutons existent
		if (uploadPythonButton && downloadFirmwareOptButton && uploadPythonBLEOptButton) {
			// 1. Insérer downloadFirmwareOpt avant uploadPython
			uploadPythonButton.parentNode.insertBefore(downloadFirmwareOptButton, uploadPythonButton);

			// 2. Échanger les classes entre uploadPython et downloadFirmwareOpt
			[uploadPythonButton.className, downloadFirmwareOptButton.className] =
				[downloadFirmwareOptButton.className, uploadPythonButton.className];
			// Et celles des libellés : dans la barre, le libellé est masqué sur mobile pour que la barre tienne.
			const uploadLabel = uploadPythonButton.querySelector('.label-button');
			const downloadLabel = downloadFirmwareOptButton.querySelector('.label-button');
			if (uploadLabel && downloadLabel) {
				[uploadLabel.className, downloadLabel.className] = [downloadLabel.className, uploadLabel.className];
			}

			// 3. Déplacer uploadPython sous uploadPythonBLEOpt
			uploadPythonBLEOptButton.parentNode.insertBefore(uploadPythonButton, uploadPythonBLEOptButton.nextSibling);
		} else {
			console.warn('Un ou plusieurs boutons sont introuvables dans le DOM.');
		}
	},

	/**
	 * Application mobile : la carte n'est joignable qu'en Bluetooth. Le téléversement
	 * Bluetooth prend la place du bouton principal, et le téléversement USB, le
	 * téléchargement .hex et la déconnexion USB sont masqués (pas supprimés :
	 * MultiManager les cherche encore). Pas de message Web Serial.
	 */
	bluetoothOnlyButtons: function () {
		const uploadPythonButton = document.getElementById('upload-python');
		const uploadPythonBLEOptButton = document.getElementById('upload-python-ble-opt');
		if (uploadPythonButton && uploadPythonBLEOptButton) {
			uploadPythonButton.parentNode.insertBefore(uploadPythonBLEOptButton, uploadPythonButton);
			[uploadPythonButton.className, uploadPythonBLEOptButton.className] =
				[uploadPythonBLEOptButton.className, uploadPythonButton.className];
			const uploadLabel = uploadPythonButton.querySelector('.label-button');
			const bleLabel = uploadPythonBLEOptButton.querySelector('.label-button');
			if (uploadLabel && bleLabel) {
				[uploadLabel.className, bleLabel.className] = [bleLabel.className, uploadLabel.className];
			}
		}
		// Nothing useful left in the dropdown (the script is downloaded from the save modal): no arrow,
		// and the Bluetooth button gets the rounded corners of a standalone button
		uploadPythonBLEOptButton?.classList.replace('ide-btn-left', 'ide-btn-alone');
		for (const id of ['download-options', 'upload-python', 'upload-python-opt', 'download-firmware', 'download-firmware-opt', 'disconnect-opt']) {
			document.getElementById(id)?.style.setProperty('display', 'none', 'important');
		}
	},

	connectCallbackError: function (error) {
		console.error(error)
		const err = String(error);
		this.serial.reset();
		if (err.match(/(DOMException|NotFoundError): No port selected by the user/)) {
			$("#connected-icon").remove();
		} else if (err.match(/NetworkError: Failed to open serial port/) || err.match(/Failed to execute 'open' on 'SerialPort':/)) {
			InterfaceMonitor.writeConsole('code.serialAPI.serialPortOpeningFail', 'warning', false, true);
			$("#connected-icon").remove();
			const errorNotif = new VittaNotif(12);
			errorNotif.displayNotification(null, "Impossible d'accéder à la carte BBC micro:bit. Un autre logiciel est déjà connecté à la carte.\n\n Fermez les autres onglets susceptibles d'utiliser WebUSB (exemple, MakeCode, Python Editor), ou débranchez et rebranchez la carte micro:bit avant de réessayer.", 'bg-danger');
		} else if (err.match(/SecurityError: Failed to execute \'requestPort\' on \'Serial\'/)) {
			$("#connected-icon").remove();
		}
	},

	readCallbackError: function (error) {
		if (error.match(/(DOMException|ParityError|BufferOverrunError): A ((framing|parity) error|buffer overrun) has been detected\./)) {
			this.serial.dataReceived = this.serial._loop_reader(this.readCallbackError.bind(this));
		} else if (error.match(/(DOMException|BreakError): A break condition has been detected\./)) {
			console.log('Please refresh page.')
		} else if (error.match(/(DOMException|NetworkError): The device has been lost\./)) {
			InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.boardDisconnected'), 'warning', false, true);
			this.reset();
		} else {
			console.error(error);
		}
	},

	openRepl: async function (runningMain = true) {
		if (this.repl && this.repl.hasFirmware) {
			if (!this.repl.isRawOpen) {
				if (!this.repl.isOpen) {
					await this.repl.open();
				} else if (runningMain) {
					this.repl.runFile();
					await this.repl.sendCommand(this.repl.Queue.dequeue());
				}
			} else {
				this.repl.close_raw_repl();
			}
		}
	},

	toggleReplOverture: async function () {
		await InterfaceConnection.waitInitialization();
		if (!this.webusb.isUploading) {
			if (this.serial.isConnected) {
				await this.openRepl();
			} else {
				await this.connectBoard();
				if (this.serial.isConnected) {
					await this.openRepl();
				} else {
					InterfaceMonitor.writeConsole('code.serialAPI.boardMustBeConnectedForREPL', 'warning', false, true);
				}
			}
		}
	},

	toggleVariablesPanel: async function () {
		await this.waitInitialization();
		if (!this.serial.isDownloading) {
			const openVarPanel = async () => {
				if (this.varPanel.isOpen) {
					this.varPanel.setVariablesPanel(false);
					if (this.repl.isOpen && this.varPanel.getterActive) {
						await this.varPanel.toggleGetter();
					}
				} else {
					this.varPanel.setVariablesPanel(true);
					if (!this.varPanel.getterActive) {
						await this.varPanel.toggleGetter();
					}
				}
			}
			if (this.serial.isConnected && this.varPanel) {
				await openVarPanel();
			} else {
				await this.connectBoard();
				if (this.serial.isConnected && this.varPanel) {
					await openVarPanel();
				} else {
					InterfaceMonitor.writeConsole('code.serialAPI.boardMustBeConnectedVariables', 'warning', false, true);
				}
			}
		}
	},

	toggleFileSystem: async function () {
		await this.waitInitialization();
		const toggleFS = async () => {
			if (!this.serial.isDownloading) {
				if (!this.FileSystem.isOpen) {
					pseudoModal.openModal('modal-micropython-fs');
					await this.openRepl(false);
					this.FileSystem.openDirs?.clear();
					this.repl.readingDelay = 30;
					await this.FileSystem.refresh();
					this.FileSystem.isOpen = true;
				} else {
					pseudoModal.closeModal('modal-micropython-fs');
					this.FileSystem.isOpen = false;
					this.repl.readingDelay = 50;
				}
			}
		}
		if (this.serial.isConnected) {
			await toggleFS();
		} else {
			await this.connectBoard();
			if (this.serial.isConnected) {
				await toggleFS();
			} else {
				InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.boardMustBeConnectedForDownload'), 'warning');
			}
		}
	},

	sendSerialCommand: function () {
		const data = $('#serial-input').val();
		if (this.serial?.isConnected) {
			if (this.repl?.isOpen || this.repl?.isRawOpen) {
				this.repl.sendCommand(data + this.repl.END_MPY_CMD);
				InterfaceMonitor.history.push(data);
				$('#serial-input').val("");
			} else {
				this.serial.write(new TextEncoder('utf-8').encode(data));
				$('#serial-input').val("");
			}
		} else {
			InterfaceMonitor.writeConsole('code.serialAPI.boardMustBeConnectedForSerialWrite', 'warning', false, true);
		}
	},

	doConnect: async function () {
		try {
			await this.serial.open(this.readCallbackError.bind(this));
			await VittaInterface.loadExternalLibraries().catch(console.error); // a library failure must not break the connection
			console.log(await this.serial.getInfo());
			console.log(await this.serial.getSignals());
			console.log(this.serial.port);
			this.repl = new MicropythonRepl(this.serial, this.replOptions);
			this.varPanel = new VariablesPanel(this.repl);
			this.FileSystem = new MicropythonFS(this.repl);
			this.FileSystem.init();
			this.repl.readingLoop();
			InterfaceMonitor.writeConsole('code.serialAPI.boardConnected', 'success', false, true);
			if (!$("#connected-icon")[0]) {
				$("#execution-buttons-panel").append('<i id="connected-icon" class="fab fa-usb"></i>');
			}
			$("#disconnect-opt").show();
		} catch (e) {
			this.connectCallbackError(e);
		}
	},

	doDisconnect: async function () {
		if (this.repl?.hasFirmware) {
			this.repl.Queue.reset();
			if (this.serial?.isConnected && this.varPanel) {
				await this.varPanel.close();
			}
			if (this.repl.isOpen) {
				this.repl.resetBoard('machine');
				await this.repl.sendCommand(this.repl.Queue.dequeue());
			} else {
				this.repl.isLoopClosed = true;
			}
		}
		if (this.serial?.port) {
			this.serial.hasToClose = true;
			await this.waitClosure();
			await this.serial.close();
			$("#disconnect-opt").hide();
			$("#connected-icon").remove();
			InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.boardDisconnected'), 'warning', false, true);
			InterfaceMonitor.writeConsole('code.serialAPI.serialPortClosed', 'success', false, true);
			if (this.repl) {
				this.repl.setRepl(false);
				this.repl = null;
				if (this.FileSystem) {
					this.FileSystem.reset();
					this.FileSystem = null;
				}
			}
			if (this.varPanel) {
				this.varPanel = null;
			}
			this.webusb.disconnect();
		}
	},

	/**
	 * Open pop-up for saving file into micro:bit.
	 * @param {String} fileName
	 * @param {} hex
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

	waitClosure: async function () {
		await waitFor(_ => this.repl.isLoopClosed === true);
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

	webusb: {

		device: null,
		fs: null,
		isUploading: false,

		/**
		 * Initialize BBC micro:bit WebUSB connection.
		 * @public
		 * @param {microbitFsWrapper} fsWrapper
		 */
		init: async function (fsWrapper) {
			this.fs = fsWrapper;
			this.device = new MicrobitWebUSBConnection({
				logging: new NullLogging(),
			});
			this.device.initialize();
		},

		/**
		 * Connect micro:bit with DAP link.
		 * @param {boolean} forceConnectHelp
		 * @param {string} action
		 */
		connect: async function (forceConnectHelp, action) {
			if (this.device.status === ConnectionStatus.NOT_SUPPORTED) {
				console.error('Error: webusbNotSupportedError')
			} else {
				if (forceConnectHelp) {
					return this.connectInternal(
						{ serial: action !== ConnectionAction.FLASH },
						action
					);
				}
			}
		},

		/**
		 * Allow to switch Micropython firmware for micro:bit V2 in filsystem.
		 * @param {string} hexFile 
		 */
		changeFirmware: async function (hexFile) {
			await InterfaceConnection.doDisconnect();
			InterfaceConnection.fsWrapper = new microbitFsWrapper('main.py', hexFile);
			await InterfaceConnection.fsWrapper.initialize();
			await this.init(InterfaceConnection.fsWrapper);
		},

		/**
		 * Setup filesystem and flash python program.
		 */
		flashProgram: async function () {
			await InterfaceConnection.waitInitialization();
			if (!this.isUploading) {
				InterfaceMonitor.setup();
				this.isUploading = true;
				if (InterfaceConnection.varPanel?.getterActive) {
					await InterfaceConnection.varPanel.close();
				}
				if (InterfaceConnection.FileSystem?.isOpen) {
					await this.toggleFileSystem();
				}
				if (InterfaceConnection.repl?.isOpen) {
					InterfaceConnection.repl.setRepl(false);
				}
				const code = CodeManager.getSharedInstance().getCode();
				if (code.match(/from edgeModel import Model/)) {
					await this.updateSpecificAiLibraries(code);
				}
				const superbitRegex = /(import|from) (superbit|WOM_Sensor_Kit)( import|)/;
				if (superbitRegex.test(code) && !this.superbitInitialized) {
					this.superbitInitialized = true;
					await this.changeFirmware('SuperbitPython_Library_V2.hex');
				} else if (!superbitRegex.test(code) && this.superbitInitialized) {
					this.superbitInitialized = false;
					await this.changeFirmware('micropython-microbit-v2.1.1.hex');
				}
				try {
					await this.fs.setFilesystemProgram(code);
				} catch (e) {
					// program + libraries too big even once minified: without this, isUploading would stay true
					console.error(e);
					this.isUploading = false;
					if (/no storage space left/.test(String(e))) {
						InterfaceMonitor.writeConsole('code.serialAPI.noSpaceLeft', 'warning', false, true);
					}
					return;
				}
				InterfaceMonitor.writeConsole('</br>' + jsonPath('code.serialAPI.uploadingProgram'), 'neutral');
				const flashed = await this.flash(true);
				this.isUploading = false;
				if (flashed) {
					InterfaceMonitor.writeConsole(jsonPath('code.serialAPI.fileDownloaded') + '\n', 'success', false, true);
					if (code && /@Graph:/.test(code)) {
						InterfaceMonitor.writeConsole('Le programme envoie des données graphiques dans la console.', 'neutral', true);
					}
					if (InterfaceConnection.repl) {
						InterfaceConnection.repl.readingDelay = 50;
					}
					await InterfaceConnection.activeSerialMonitor();
				}
			}
		},

		/**
		 * Update specific AI libraries with model weights and labels.
		 */
		async updateSpecificAiLibraries(code) {
			await VittaInterface.loadExternalLibraries();
			return new Promise(async (resolve, reject) => {
				const checkRegexCloud = /Model\s*\(\s*(["'])(https?:\/\/[^\/]+\/ia\/(?:model\/([a-zA-Z0-9]+)\/?|sensors(?:\.h)?\?link=([a-zA-Z0-9]+)(?:&[^"']*)?))\1\s*\)/;
				const cloudRegexResult = code.match(checkRegexCloud);
				let id = cloudRegexResult?.[3] ?? cloudRegexResult?.[4];
				let metadata;
				if (id) {
					const metadataContent = await fetch(`${location.origin}/ia/model/${id}/metadata.json`);
					metadata = await metadataContent.json();
				} else {
					const metadataFromLocalStorage = localStorage.getItem('modelEdgeMetadata');
					if (!metadataFromLocalStorage) {
						console.error('No metadata found in local storage');
						return reject('No metadata found in local storage');
					}
					metadata = JSON.parse(metadataFromLocalStorage);
				}
				const modelWeights = JSON.parse(metadata.userMetaData.weightData);
				const labels = JSON.stringify(metadata.labels);
				// Window (number of readings) and frequency of the model records, used by the board like the AI tool
				const strategy = metadata.settings.strategy;
				const savedWindow = metadata.userMetaData.timeWindow;
				// Models saved before settings.window: 50 is the AI tool default even when its sensor window differs
				const windowSamples = metadata.settings.window?.samples
					?? (savedWindow && !(savedWindow === 50 && strategy.frequency !== 50) ? savedWindow : strategy.timeWindow);
				// The library reads the sensor of the strategy (accelerometer, micro, pins such as "p0/p1")
				let edgeLib = VittaInterface.externalLibraries["edgeModel"];
				const inputStart = edgeLib.split('# AI_EDGE_MODEL_WEIGHTS_INPUT_START')[0];
				const inputEnd = edgeLib.split('# AI_EDGE_MODEL_WEIGHTS_INPUT_END')[1];
				edgeLib = `${inputStart}# AI_EDGE_MODEL_WEIGHTS_INPUT_START\n${modelWeights}\nlabels=${labels}\nwindow_samples=${windowSamples}\nsample_frequency=${strategy.frequency}\nsensor=${JSON.stringify(strategy.name)}\n# AI_EDGE_MODEL_WEIGHTS_INPUT_END${inputEnd}`;
				VittaInterface.externalLibraries["edgeModel"] = edgeLib;
				return resolve();
			});
		},

		/**
		 * Flash program into micro:bit.
		 * @param {boolean} tryAgain 
		 */
		flash: async function (tryAgain) {
			if (this.device.status === ConnectionStatus.NOT_SUPPORTED) {
				console.error('Error: webusbNotSupportedError')
				return;
			}
			if (this.device.status === ConnectionStatus.NO_AUTHORIZED_DEVICE || this.device.status === ConnectionStatus.NOT_CONNECTED) {
				const connected = await this.connect(tryAgain || false, ConnectionAction.FLASH);
				if (!connected) {
					return;
				}
			}
			try {
				this.progressBar._displayProgressBar();
				const progress = (value, partial) => {
					if (value) {
						return this.progressBar._updateProgressBar(Math.trunc(value * 100));
					}
				};
				await this.device.flash(this.fs, { partial: true, progress: progress });
				await InterfaceConnection.sleep(200);
				this.progressBar._hideProgressBar();
				return true;
			} catch (e) {
				console.error(e)
				this.progressBar._hideProgressBar();
				if (String(e).match(/no storage space left/)) {
					InterfaceMonitor.writeConsole('code.serialAPI.noSpaceLeft', 'warning', false, true);
				}
				if (String(e).match(/DOMException: Failed to execute \'transferOut\' on \'USBDevice\'/)) {
					await this.disconnect();
				}
			}
		},

		/**
		 * Connect to the device if possible, otherwise show feedback.
		 * @param {Object} options
		 * @param {string} action
		 */
		connectInternal: async function (options, action) {
			try {
				await this.device.connect(options);
				return true;
			} catch (e) {
				console.error(e)
				const errorNotif = new VittaNotif(5);
				if (action == ConnectionAction.FLASH && String(e).match("Error: Bad response for ")) {
					InterfaceMonitor.writeConsole('code.serialAPI.badResponse', 'warning', false, true);
					errorNotif.displayNotification(null, jsonPath('code.serialAPI.badResponse'), 'bg-danger');
				} else if (String(e).match("Unable to claim interface")) {
					errorNotif.displayNotification(null, jsonPath('code.serialAPI.serialPortOpeningFail'), 'bg-danger');
					InterfaceMonitor.writeConsole('code.serialAPI.serialPortOpeningFail', 'warning', false, true);
				} else if (String(e).match("DOMException: Failed to execute 'open' on 'USBDevice':")) {
					errorNotif.displayNotification(null, jsonPath('code.serialAPI.badResponse'), 'bg-danger');
					InterfaceMonitor.writeConsole('code.serialAPI.serialPortOpeningFail', 'warning', false, true);
				} else if (String(e).match("Failed to execute 'open' on 'USBDevice': The device was disconnected.")) {
					errorNotif.displayNotification(null, jsonPath('code.serialAPI.badResponse'), 'bg-danger');
					InterfaceMonitor.writeConsole('code.serialAPI.serialPortOpeningFail', 'warning', false, true);
				} else if (String(e).match("Failed to execute 'requestDevice' on 'USB': No device selected.")) {
					errorNotif.displayNotification(null, jsonPath('code.serialAPI.noPortSelected'), 'bg-danger');
					InterfaceMonitor.writeConsole('code.serialAPI.serialPortOpeningFail', 'warning', false, true);
				}
				await InterfaceConnection.init();
				return false;
			}
		},

		/**
		 * Disconnect from the device.
		 */
		disconnect: async function () {
			if (this.device.status == ConnectionStatus.CONNECTED) {
				try {
					await this.device.disconnect();
				} catch (e) {
					console.error(e)
				}
			}
		},

		progressBar: {

			_displayProgressBar: function () {
				document.querySelector('#progress-bar-serial').style.width = '0%';
				document.querySelector('#global-overlay').style.display = 'flex';
				document.querySelector('#progress-bar-container').style.display = 'flex';
			},

			_hideProgressBar: function () {
				document.querySelector('#progress-bar-container').style.display = 'none';
				document.querySelector('#global-overlay').style.display = 'none';
				document.querySelector('#progress-bar-serial').style.width = '0%';
			},

			_updateProgressBar: function (percentage) {
				const progressBarElt = document.querySelector('#progress-bar-serial');
				progressBarElt.textContent = `${percentage}%`;
				getComputedStyle(progressBarElt).width;
				progressBarElt.style.width = `${percentage}%`;
			}
		}
	}
}
