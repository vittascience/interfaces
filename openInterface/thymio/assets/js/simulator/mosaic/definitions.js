Simulator.Mosaic.pin_regex = /([0-9]{1,2})/;

Simulator.Mosaic.getPinDef = (pin, mod) => {
	const pins = Blockly.Constants.Pins[mod.pins][Blockly.Constants.getSelectedBoard()];
	const pinName = pins.find((p) => p[1] == 'p' + pin);
	return {
		name: pinName ? pinName[0] : null,
		id: pin,
	};
};

Simulator.Mosaic.externalLibraries = {
	'src/lib/thymio.js': Simulator.PATH_LIB + 'thymio.js',
	'src/lib/thymio_onevent.py': Simulator.PATH_LIB + 'onevent.py',
};

Simulator.Mosaic.addSpecificInitializations = async function () {
	await Simulator.waitBoardViewer();
	const board = document.getElementById('board-viewer').contentDocument;

	board.querySelectorAll('#button_center, #button_left, #button_right, #button_backward, #button_forward').forEach((button) => {
		button.style.cursor = 'pointer';
	});

	if (board !== null) {
		const touchButtons = ['button_center', 'button_left', 'button_right', 'button_backward', 'button_forward'];
		for (let i = 0; i < touchButtons.length; i++) {
			const touchButton = board.querySelector('#' + touchButtons[i]);
			if (touchButton !== null) {
				touchButton.addEventListener('mousedown', function () {
					this.classList.add('cls-5');
				});
				touchButton.addEventListener('mouseup', function () {
					this.classList.remove('cls-5');
				});
				touchButton.addEventListener('touchstart', function () {
					this.classList.add('cls-5');
				});
				touchButton.addEventListener('touchend', function () {
					this.classList.remove('cls-5');
				});
			}
		}
	}
};

Simulator.Mosaic.addSpecificSkulptFunctions = function () {
	Sk.builtins.simulator_onEvent = new Sk.builtin.func(function (process) {
		Sk.builtin.pyCheckType('process', 'callable', Sk.builtin.checkCallable(process));
		const funcName = Sk.ffi.remapToJs(process.$qualname);
		if (funcName.match(/button_/g)) {
			const board = document.getElementById('board-viewer').contentDocument;
			const button = board.querySelector('#' + process.$qualname);
			button.addEventListener('click', function () {
				Sk.misceval
					.asyncToPromise(function () {
						return Sk.misceval.callsimOrSuspendArray(process, [], process.func_globals);
					})
					.then(function () { }, Simulator.handleError);
			});
		}

		if (funcName.match(/timer/g)) {
			Simulator.Mosaic.specific.onEvent.timer[funcName] = process;
			if (Simulator.Mosaic.specific.onEvent.timerInterval1 !== null) {
				Simulator.Mosaic.specific.onEvent.timerFunction('timer0', Simulator.Mosaic.specific.onEvent.timerInterval1);
			}
			if (Simulator.Mosaic.specific.onEvent.timerInterval2 !== null) {
				Simulator.Mosaic.specific.onEvent.timerFunction('timer1', Simulator.Mosaic.specific.onEvent.timerInterval2);
			}
		}
		if (funcName.match(/tap/g)) {
			Simulator.Mosaic.specific.onEvent.tap['tapEvent'] = process;
		}
		if (funcName.match(/rc5/g)) {
			Simulator.Mosaic.specific.onEvent.com['rc5Event'] = process;
			Simulator.Mosaic.specific.onEvent.initializeRC5Event();
		}
		if (funcName.match(/prox_com/g)) {
			Simulator.Mosaic.specific.onEvent.com['proxComEvent'] = process;
		}
		if (funcName.match(/(prox_event|buttons|temperature|acc_event|motor_event)/g)) {
			Simulator.Mosaic.specific.onEvent.eventInterval[funcName] = process;
			Simulator.Mosaic.specific.onEvent.eventIntervalFunction(funcName);
		}
		if (funcName.match(/mic/g)) {
			Simulator.Mosaic.specific.onEvent.mic['micEvent'] = process;
		}
		if (funcName.match(/sound_finished/g)) {
			Simulator.Mosaic.specific.onEvent.sound['soundFinishedEvent'] = process;
		}
	});
};

Simulator.Mosaic.groveRegex = {
	// digital readers
	'read-digital': /(machine.|)Pin\(([0-9]{1,2}),( |)(mode=|)(machine.|)Pin.IN(?!, id=.*)/gi,
	// analog readers
	'read-analog': /(pinADC\(([0-9]{1,2})|(machine.|)ADC\((machine.|)Pin\(([0-9]{1,2})\),)( |)(id="read-analog"|)\)/g,
	// digital writers
	'write-digital': /(machine.|)Pin\(([0-9]{1,2}),( |)(mode=|)(machine.|)Pin.OUT(?!, id=.*)/gi,
	// Pins on module - outputs
};

Simulator.Mosaic.specific = {
	buttons: {
		"center": 0,
		"left": 0,
		"right": 0,
		"forward": 0,
		"backward": 0,
	},
	onEvent: {
		button: {},
		prox: {},
		timerInterval1: null,
		timerInterval2: null,
		timer: {},
		tap: {},
		com: {},
		mic: {},
		sound: {},
		eventInterval: {},
		prox0Value: null,
		prox1Value: null,
		prox2Value: null,
		prox3Value: null,
		prox4Value: null,
		prox5Value: null,
		prox6Value: null,
		proxGround0Value: null,
		proxGround1Value: null,
		remoteButton: null,
		micThreshold: null,
		micIntensity: 20,

		soundPlaying: false,
		soundStop: null,

		micThresholdEvent: function () {
			const funcMicThreshold = Simulator.Mosaic.specific.onEvent.mic['micEvent'];
			if (funcMicThreshold && this.micThreshold !== null) {
				Sk.misceval
					.asyncToPromise(function () {
						return Sk.misceval.callsimOrSuspendArray(funcMicThreshold, []);
					})
					.then(function () { }, Simulator.handleError);
			}
		},

		captureMovement: function () {
			const funcProx = Simulator.Mosaic.specific.onEvent.prox['proxEvent'];
			if (funcProx) {
				Sk.misceval
					.asyncToPromise(function () {
						return Sk.misceval.callsimOrSuspendArray(funcProx, []);
					})
					.then(function () { }, Simulator.handleError);
			}
		},
		timerFunction: function (name, interval) {
			const funcTimer = Simulator.Mosaic.specific.onEvent.timer[name];
			if (funcTimer) {
				this.clearTimer(name);
				Simulator.intervals[name] = setInterval(function () {
					if (Simulator.stop_flag || Sk.execLimit == 0) {
						clearInterval(Simulator.intervals[name]);
					}
					Sk.misceval
						.asyncToPromise(function () {
							return Sk.misceval.callsimOrSuspendArray(funcTimer, []);
						})
						.then(function () { }, Simulator.handleError);
				}, interval);
			}
		},
		clearTimer: function (indexInterval) {
			if (Simulator.intervals[indexInterval]) {
				clearInterval(Simulator.intervals[indexInterval]);
			}
		},

		collisionEvent: function () {
			const funcCollision = Simulator.Mosaic.specific.onEvent.tap['tapEvent'];
			if (funcCollision) {
				Sk.misceval
					.asyncToPromise(function () {
						return Sk.misceval.callsimOrSuspendArray(funcCollision, []);
					})
					.then(function () { }, Simulator.handleError);
			}
		},

		comEvent: function (value) {
			const funcCom = Simulator.Mosaic.specific.onEvent.com[value];
			if (funcCom) {
				Sk.misceval
					.asyncToPromise(function () {
						return Sk.misceval.callsimOrSuspendArray(funcCom, []);
					})
					.then(function () { }, Simulator.handleError);
			}
		},
		eventIntervalFunction: function (event) {
			const frequencies = { "prox": 10, "buttons": 50, "temperature": 1, "acc": 16, "motor": 100 };
			const funcEvent = Simulator.Mosaic.specific.onEvent.eventInterval[event];
			const timer = 1000 / frequencies[event];
			if (funcEvent) {
				Simulator.intervals[event] = setInterval(function () {
					if (Simulator.stop_flag || Sk.execLimit == 0) {
						clearInterval(Simulator.intervals[event]);
					}
					Sk.misceval
						.asyncToPromise(function () {
							return Sk.misceval.callsimOrSuspendArray(funcEvent, []);
						})
						.then(function () { }, Simulator.handleError);
				}
					, timer);
			}

		},

		initializeRC5Event: function () {
			const thymio_remote = document.querySelector('#thymio_remote');
			// maybe add check for thymio_remote svg loaded
			const buttonTab = ['more', 'less', 'go', 'stop', 'up', 'down', 'left', 'right', '_0', '_1', '_2', '_3', '_4', '_5', '_6', '_7', '_8', '_9'];

			thymio_remote.querySelectorAll('#more, #less, #go, #stop, #up, #down, #left, #right, #_0, #_1, #_2, #_3, #_4, #_5, #_6, #_7, #_8, #_9').forEach((button) => {
				button.style.cursor = 'pointer';
			});
			const funcRC5 = Simulator.Mosaic.specific.onEvent.com['rc5Event'];
			for (let i = 0; i < buttonTab.length; i++) {
				const button = thymio_remote.querySelector('#' + buttonTab[i]);
				let buttonSelector = buttonTab[i];
				if (buttonSelector.includes('_')) {
					buttonSelector = buttonSelector.replace('_', '');
				}

				button.addEventListener('mousedown', function () {

					const buttonBellow = button.querySelector('#button_below_' + buttonSelector)
					buttonBellow.firstElementChild.classList.add('cls-4')
					Simulator.Mosaic.specific.onEvent.remoteButton = buttonTab[i];
					if (funcRC5) {
						Sk.misceval
							.asyncToPromise(function () {
								return Sk.misceval.callsimOrSuspendArray(funcRC5, [], funcRC5.func_globals);
							})
							.then(function () { }, Simulator.handleError);
					}
				});
				button.addEventListener('mouseup', function () {
					const buttonBellow = button.querySelector('#button_below_' + buttonSelector)
					buttonBellow.firstElementChild.classList.remove('cls-4')
				});

			}
		},
	},

	createSliders: function () {

		// Specific sliders
		$('#thymio-prox-com_slider,' +
			'#thymio-button-left_slider,' +
			'#thymio-button-right_slider,' +
			'#thymio-button-forward_slider,' +
			'#thymio-button-backward_slider,' +
			'#thymio-button-center_slider,' +
			'#thymio-finderLeft_slider_v,' +
			'#thymio-finderRight_slider_v').slider({
				min: 0,
				max: 1,
			});

		// Mapping slider id -> button SVG id
		const buttonSliderMap = {
			'thymio-button-center_slider': 'button_center',
			'thymio-button-left_slider': 'button_left',
			'thymio-button-right_slider': 'button_right',
			'thymio-button-forward_slider': 'button_forward',
			'thymio-button-backward_slider': 'button_backward',
		};
		// Attache les événements slide sur chaque slider de bouton
		Object.entries(buttonSliderMap).forEach(([sliderId, svgButtonId]) => {
			let previousValue = 0;
			let isFiring = false;

			$('#' + sliderId).on('slidechange', function (event, ui) {
				if (isFiring) return; // stoppe la récursion
				isFiring = true;

				const board = document.getElementById('board-viewer').contentDocument;
				const svgButton = board ? board.querySelector('#' + svgButtonId) : null;

				if (svgButton) {
					if (ui.value === 1 && previousValue === 0) {
						svgButton.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
					} else if (ui.value === 0 && previousValue === 1) {
						svgButton.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
						svgButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
					}
					previousValue = ui.value;
				}

				isFiring = false;
			});
		});

		$('#thymio-temp_slider').slider({
			min: 0,
			max: 100,
			value: 30,
		});

		$('#thymio-sound-threshold_slider').slider({
			min: 0,
			max: 255,
			value: 40,
		});

		$('#thymio-accelerometre_slider_x,' + '#thymio-accelerometre_slider_y,' + '#thymio-accelerometre_slider_z').slider({
			min: -32,
			max: 32,
			value: 0,
		});

		$('#thymio-ir-fl_slider,' + '#thymio-ir-flc_slider,' + '#thymio-ir-fc_slider,' + '#thymio-ir-frc_slider,' + '#thymio-ir-fr_slider,' + '#thymio-ir-bl_slider,' + '#thymio-ir-br_slider').slider({
			min: 0,
			max: 800,
			value: 0,
		});

		$('#thymio-timer-0_slider,' + '#thymio-timer-1_slider').slider({
			min: 0,
			max: 2000,
			value: 1000,
		});
	},

	definitions: [
		{
			regex: /acc_sensor\(/g,
			id: 'thymio-accelerometre',
			get title() { return i18next.t('code.simulator.modules.accelerometer') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#1a6da8',
					suffix: '_x',
					get title() { return i18next.t('code.simulator.modules.axis', { axis: 'X' }) }
				},
				{
					default: 0,
					unit: '',
					color: '#1a6da8',
					suffix: '_y',
					get title() { return i18next.t('code.simulator.modules.axis', { axis: 'Y' }) }
				},
				{
					default: 0,
					unit: '',
					color: '#1a6da8',
					suffix: '_z',
					get title() { return i18next.t('code.simulator.modules.axis', { axis: 'Z' }) }
				},
			],
			picture: "Accélerateur.png",
			pictureAnimation: "Accelérateur-animation.png",
			animate: function (Animator) {
				Animator.rotate(-32, 32);
			}


		},
		{
			regex: /mic_threshold\(/g,
			id: 'thymio-sound-threshold',
			get title() { return i18next.t('code.simulator.modules.soundThreshold') },
			pin: 'thymio',
			type: 'input',
			listeners: [{
				default: "0 (NONE)",
				unit: '',
				color: "#1a6da8",
				suffix: ""
			}],
			picture: "Capteur de son-micro.png",
			pictureAnimation: "Capteur de son-animation.png",
			animate: function (Animator) {
				const micThreshold = Simulator.Mosaic.specific.onEvent.micThreshold;
				if (micThreshold !== null && Animator.value !== micThreshold) {
					// micThreshold = Animator.value;
					if (Animator.value >= micThreshold) {
						Simulator.Mosaic.specific.onEvent.micThresholdEvent();
					}
				}
				if (Animator.value >= 128) {
					$(Animator.valueId).text(Animator.value + ' (LOUD)');
					$(Animator.animId).css("filter", 'hue-rotate(310deg)')
				} else if (Animator.value <= 128) {
					$(Animator.valueId).text(Animator.value + ' (QUIET)');
					$(Animator.animId).css("filter", 'hue-rotate(15deg)')
				} else if (Animatior.value == 0) {
					$(Animator.valueId).text(Animator.value + ' (NONE)');
				}
				$(Animator.animId).css('opacity', Animator.value / 255);
			}
		},
		{
			regex: /sound_system\(/g,
			id: 'thymio-sound-system',
			get title() { return i18next.t('code.simulator.modules.sounds') },
			pin: 'thymio',
			type: 'output',
			listeners: [
				{
					default: '0',
					unit: '',
					color: '#1a6da8',
					get title() { return i18next.t('code.simulator.modules.friendly') },
					suffix: 'Amicale',
				},
			],
			value: 0,
			picture: "Buzzer.png",
			pictureAnimation: "Buzzer-animation.png",
			animate: function (Animator) {
				const value = Animator.value ? Math.round(Animator.value) + " Hz" : "OFF";
				Animator.opacity(0, 1, text = value)
			}

		},
		{
			regex: /sound_freq\(/g,
			id: 'thymio-sound-freq',
			get title() { return i18next.t('code.simulator.modules.frequency') },
			pin: 'thymio',
			type: 'output',
			value: 0,
			picture: "Buzzer.png",
			pictureAnimation: "Buzzer-animation.png",
			animate: function (Animator) {
				const value = Animator.value ? Math.round(Animator.value) + " Hz" : "OFF";
				Animator.opacity(0, 1, text = value)
			}
		},
		{
			regex: /rc5\(\)/g,
			id: 'thymio-rc5-com',
			get title() { return i18next.t('code.simulator.modules.remote') },
			pin: 'thymio',
			type: 'input',
			picture: 'remote_thymio.svg',

		},
		{
			regex: /prox_comm?\(\)/g,
			id: 'thymio-prox-com',
			get title() { return i18next.t('code.simulator.modules.irCom') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#1a6da8',
					title: '',
					suffix: '',
				},
			],
			class: 'button',
			picture: 'Bouton.png',
			pictureAnimation: 'Bouton-animation.png',
			pictureInteraction: 'buttonPush',
			animate: function (Animator) {
				Animator.button();
				if (Animator.value === 1) {
					Simulator.Mosaic.specific.onEvent.comEvent('proxComEvent');
				}
			},
		},
		{
			regex: /button(_|\.)center/,
			id: 'thymio-button-center',
			get title() { return i18next.t('code.simulator.modules.buttonCenter') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#1a6da8',
					title: '',
					suffix: '',
				},
			],
			class: 'button',
			picture: 'Bouton.png',
			pictureAnimation: 'Bouton-animation.png',
			pictureInteraction: 'buttonPush',
			animate: function (Animator) {
				if (Animator.value === 1) {
					Simulator.Mosaic.specific.buttons["center"] = 1;
				}
				Animator.button();
			},
		},
		{
			regex: /button(_|\.)right/,
			id: 'thymio-button-right',
			get title() { return i18next.t('code.simulator.modules.buttonRight') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#1a6da8',
					title: '',
					suffix: '',
				},
			],
			class: 'button',
			picture: 'Bouton.png',
			pictureAnimation: 'Bouton-animation.png',
			pictureInteraction: 'buttonPush',
			animate: function (Animator) {
				if (Animator.value === 1) {
					Simulator.Mosaic.specific.buttons["right"] = 1;
				}
				Animator.button();
			},
		},
		{
			regex: /button(_|\.)left/,
			id: 'thymio-button-left',
			get title() { return i18next.t('code.simulator.modules.buttonLeft') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#1a6da8',
					title: '',
					suffix: '',
				},
			],
			class: 'button',
			picture: 'Bouton.png',
			pictureAnimation: 'Bouton-animation.png',
			pictureInteraction: 'buttonPush',
			animate: function (Animator) {
				if (Animator.value === 1) {
					Simulator.Mosaic.specific.buttons["left"] = 1;
				}
				Animator.button();
			},
		},
		{
			regex: /button(_|\.)forward/,
			id: 'thymio-button-forward',
			get title() { return i18next.t('code.simulator.modules.buttonForward') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#1a6da8',
					title: '',
					suffix: '',
				},
			],
			class: 'button',
			picture: 'Bouton.png',
			pictureAnimation: 'Bouton-animation.png',
			pictureInteraction: 'buttonPush',
			animate: function (Animator) {
				if (Animator.value === 1) {
					Simulator.Mosaic.specific.buttons["forward"] = 1;
				}
				Animator.button();
			},
		},
		{
			regex: /button(_|\.)backward/,
			id: 'thymio-button-backward',
			get title() { return i18next.t('code.simulator.modules.buttonBackward') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#1a6da8',
					title: '',
					suffix: '',
				},
			],
			class: 'button',
			picture: 'Bouton.png',
			pictureAnimation: 'Bouton-animation.png',
			pictureInteraction: 'buttonPush',
			animate: function (Animator) {
				if (Animator.value === 1) {
					Simulator.Mosaic.specific.buttons["backward"] = 1;
				}
				Animator.button();
			},
		},
		{
			regex: /timer0\(/g,
			id: 'thymio-timer-0',
			get title() { return i18next.t('code.simulator.modules.timer', { n: 0 }) },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 1000,
					unit: 'ms',
					color: '#1a6da8',
					suffix: '',
					get title() { return i18next.t('code.simulator.modules.firstTimer') },
				},
			],
			class: 'gauge',
			picture: 'chronometer.png',
			// pictureAnimation: "chronometer-animation.png",
			animate: function (Animator) {
				Animator.gauge();
				Simulator.Mosaic.specific.onEvent.timer0Value = Animator.value;
				Simulator.Mosaic.specific.onEvent.timerFunction("timer0", Animator.value);
			},
		},
		{
			regex: /timer1\(/g,
			id: 'thymio-timer-1',
			get title() { return i18next.t('code.simulator.modules.timer', { n: 1 }) },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 1000,
					unit: 'ms',
					color: '#1a6da8',
					suffix: '',
					get title() { return i18next.t('code.simulator.modules.firstTimer') },
				},
			],
			class: 'gauge',
			picture: 'chronometer.png',
			// pictureAnimation: "chronometer-animation.png",
			animate: function (Animator) {
				Animator.gauge();
				Simulator.Mosaic.specific.onEvent.timer0Value = Animator.value;
				Simulator.Mosaic.specific.onEvent.timerFunction("timer1", Animator.value);

			},
		},
		{
			regex: /temperature_sensor/g,
			id: 'thymio-temp',
			get title() { return i18next.t('code.simulator.modules.groveTemp') },
			pin: 'Thymio',
			type: 'input',
			listeners: [
				{
					default: 30,
					unit: '°C',
					color: '#f8a10f',
					suffix: '',
				},
			],
			class: 'gauge',
			picture: 'Temperature_pression_altitude.png',
			pictureAnimation: 'Temperature-animation.png',
			animate: function (Animator) {
				Animator.gauge();
			},
		},
		{
			regex: /DigitalInOut\(IO14\)/,
			id: 'mb-button',
			get title() { return i18next.t('code.simulator.modules.button') },
			pin: 'Thymio',
			type: 'input',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#1a6da8',
					title: '',
					suffix: '',
				},
			],
			class: 'button',
			picture: 'Bouton.png',
			pictureAnimation: 'Bouton-animation.png',
			pictureInteraction: 'buttonPush',
			animate: function (Animator) {
				Animator.button();
			},
		},
		{
			regex: /motor.right/gi,
			id: 'mb-thymio-motorRight',
			get title() { return i18next.t('code.simulator.modules.motorRight') },
			pin: 'thymio',
			type: 'output',
			value: '',
			picture: 'Roue.png',
			pictureAnimation: 'Roue-animation.png',
		},
		{
			regex: /motor.left/gi,
			id: 'mb-thymio-motorLeft',
			get title() { return i18next.t('code.simulator.modules.motorLeft') },
			pin: 'thymio',
			type: 'output',
			value: '',
			picture: 'Roue.png',
			pictureAnimation: 'Roue-animation.png',
		},
		{
			regex: /prox.horizontal\(0/gi,
			id: 'thymio-ir-fl',
			get title() { return i18next.t('code.simulator.modules.obstacle') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#f9d142',
					suffix: '',
				},
			],
			class: 'ultrasonic',
			picture: 'Ultrason.png',
			pictureAnimation: 'Ultrason-animation.png',
			animate: function (Animator) {
				Animator.opacity(0, 800);
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.prox0Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.prox0Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.horizontal\(1/gi,
			id: 'thymio-ir-flc',
			get title() { return i18next.t('code.simulator.modules.obstacle') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#f9d142',
					suffix: '',
				},
			],
			class: 'ultrasonic',
			picture: 'Ultrason.png',
			pictureAnimation: 'Ultrason-animation.png',
			animate: function (Animator) {
				Animator.opacity(0, 800);
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.prox1Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.prox1Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.horizontal\(2/gi,
			id: 'thymio-ir-fc',
			get title() { return i18next.t('code.simulator.modules.obstacle') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#f9d142',
					suffix: '',
				},
			],
			class: 'ultrasonic',
			picture: 'Ultrason.png',
			pictureAnimation: 'Ultrason-animation.png',
			animate: function (Animator) {
				Animator.opacity(0, 800);
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.prox2Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.prox2Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.horizontal\(3/gi,
			id: 'thymio-ir-frc',
			get title() { return i18next.t('code.simulator.modules.obstacle') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#f9d142',
					suffix: '',
				},
			],
			class: 'ultrasonic',
			picture: 'Ultrason.png',
			pictureAnimation: 'Ultrason-animation.png',
			animate: function (Animator) {
				Animator.opacity(0, 800);
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.prox3Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.prox3Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.horizontal\(4/gi,
			id: 'thymio-ir-fr',
			get title() { return i18next.t('code.simulator.modules.obstacle') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#f9d142',
					suffix: '',
				},
			],
			class: 'ultrasonic',
			picture: 'Ultrason.png',
			pictureAnimation: 'Ultrason-animation.png',
			animate: function (Animator) {
				Animator.opacity(0, 800);
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.prox4Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.prox4Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.horizontal\(5/gi,
			id: 'thymio-ir-bl',
			get title() { return i18next.t('code.simulator.modules.obstacle') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#f9d142',
					suffix: '',
				},
			],
			class: 'ultrasonic',
			picture: 'Ultrason.png',
			pictureAnimation: 'Ultrason-animation.png',
			animate: function (Animator) {
				Animator.opacity(0, 800);
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.prox5Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.prox5Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.horizontal\(6/gi,
			id: 'thymio-ir-br',
			get title() { return i18next.t('code.simulator.modules.obstacle') },
			pin: 'thymio',
			type: 'input',
			listeners: [
				{
					default: 0,
					unit: '',
					color: '#f9d142',
					suffix: '',
				},
			],
			class: 'ultrasonic',
			picture: 'Ultrason.png',
			pictureAnimation: 'Ultrason-animation.png',
			animate: function (Animator) {
				Animator.opacity(0, 800);
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.prox6Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.prox6Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.ground_delta\(0/gi,
			id: 'thymio-finderLeft',
			get title() { return i18next.t('code.simulator.modules.lineLeft') },
			pin: 'Thymio',
			type: 'input',
			class: 'finder',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#000000',
					suffix: '_v',
				},
			],
			picture: 'Capteur-ligne-line.png',
			pictureAnimation: 'Capteur-ligne-anim.png',
			animate: function (Animator) {
				Animator.translation('digital');
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.proxGround0Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.proxGround0Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},
		{
			regex: /prox.ground_delta\(1/gi,
			id: 'thymio-finderRight',
			get title() { return i18next.t('code.simulator.modules.lineRight') },
			pin: 'Thymio',
			type: 'input',
			class: 'finder',
			listeners: [
				{
					default: 'OFF',
					unit: '',
					color: '#000000',
					suffix: '_v',
				},
			],
			picture: 'Capteur-ligne-line.png',
			pictureAnimation: 'Capteur-ligne-anim.png',
			animate: function (Animator) {
				Animator.translation('digital');
				if (Animator.value !== Simulator.Mosaic.specific.onEvent.proxGround1Value && !isNaN(Animator.value)) {
					Simulator.Mosaic.specific.onEvent.proxGround1Value = Animator.value;
					Simulator.Mosaic.specific.onEvent.captureMovement();
				}
			},
		},

		{
			regex: /leds\.top\(/g,
			id: 'thymio-led-top',
			get title() { return i18next.t('code.simulator.modules.ledsTop') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.bottom_left\(/g,
			id: 'thymio-led-bottom-left',
			get title() { return i18next.t('code.simulator.modules.ledsBottomLeft') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.bottom_right\(/g,
			id: 'thymio-led-bottom-right',
			get title() { return i18next.t('code.simulator.modules.ledsBottomRight') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.circle\(/g,
			id: 'thymio-led-circle',
			get title() { return i18next.t('code.simulator.modules.ledsCircle') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.prox.h\(/g,
			id: 'thymio-led-prox-h',
			get title() { return i18next.t('code.simulator.modules.ledsProximityH') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.prox_v\(/g,
			id: 'thymio-led-prox-v',
			get title() { return i18next.t('code.simulator.modules.ledsProximityV') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.buttons\(/g,
			id: 'thymio-led-buttons',
			get title() { return i18next.t('code.simulator.modules.ledsButtons') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.temperature\(/g,
			id: 'thymio-led-temperature',
			get title() { return i18next.t('code.simulator.modules.ledsTemperature') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.rc\(/g,
			id: 'thymio-led-rc',
			get title() { return i18next.t('code.simulator.modules.ledsRemote') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
		{
			regex: /leds\.sound\(/g,
			id: 'thymio-led-sound',
			get title() { return i18next.t('code.simulator.modules.ledsSound') },
			pin: 'thymio',
			type: 'output',
			value: '',
		},
	],
};
