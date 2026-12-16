Simulator.Mosaic.pin_regex = /(A|D|)[0-9]{1,2}/;

Simulator.Mosaic.getPinDef = (pin, mod) => {
	pin = pin.trim();
	const pins = Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()];
	return {
		name: pins.find(p => (p[1] == pin || p[0] == pin))[0],
		id: pin
	};
};

Simulator.Mosaic.externalLibraries = {
	init: function () {
		Object.assign(this.includes, { ...ARDUINO_H });
		Object.assign(this.includes, { ...LIBRARIES_H });
		this.includes["Vittascience.h"] = VITTASCIENCE_H;
	},
	includes: {}
};

Simulator.Mosaic.groveRegex = {
	// digital readers
	"read-digital": /digitalRead\(((A|)[0-9]{1,2})\)/gi,
	"digital-interrupt": /digitalPinToInterrupt\((2|3)\)/gi,
	// digital writers
	"write-digital": /digitalWrite\((?!13)([A]{0,1}[0-9]{1,2}),.*\)/gi,
	// analog readers
	"read-analog": /analogRead\((A[0-9]{1,2}|[0-9]{1,2})\)/gi,
	// analog writers
	"write-analog": /analogWrite\(([0-9]{1,2}),.*\)/gi,
	// I2C modules
	"lcdGrove": /rgb_lcd.h/gi,
	"lcd": /LiquidCrystal_I2C.h/,
	"oled": /(U8g2lib|SeeedOLED).h/gi,
	"bmp280-temp": /Adafruit_BMP280_I2C.h/gi,
	"bmp280-press": /Adafruit_BMP280_I2C.h/gi,
	"bmp280-alt": /Adafruit_BMP280_I2C.h/gi,
	"sgp30": /Adafruit_SGP30.h/gi,
	"multichannel": /MutichannelGasSensor.h/gi,
	"hm330x": /Seeed_HM330X.h/g,
	"scd30-co2": /scd30_read\(0\)/gi,
	"scd30-temp": /scd30_read\(1\)/gi,
	"scd30-hum": /scd30_read\(2\)/gi,
	"th02-temp": /TH02_dev.h/gi,
	"th02-hum": /TH02_dev.h/gi,
	"sht31-temp": /SHT31.h/gi,
	"sht31-hum": /SHT31.h/gi,
	"si1145": /Adafruit_SI1145.h/gi,
	"colorSensor": /Adafruit_TCS34725.h/g,
	"gestureSensor": /paj7620.h/gi,
	"mlx90621": /MLX90621.h/gi,
	"rtc": /DS1307.h/gi,
	// analog read
	"dioxygen": /PIN_DIOXYGEN_SENSOR_(A[0-9]{1,2})/gi,
	"groveSound": /PIN_SOUND_SENSOR_(A[0-9]{1,2})/g,
	"groveTemp": /PIN_TEMPERATURE_SENSOR_(A[0-9]{1,2})/g,
	"groveMoisture": /PIN_MOISTURE_SENSOR_(A[0-9]{1,2})/g,
	"mq135": /PIN_MQ135_(A[0-9]{1,2})/g,
	"airQuality": /PIN_AIR_QUALITY_SENSOR_(A[0-9]{1,2})/g,
	"highTemp-room": /PIN_HIGH_TEMPERATURE_ROOM_(A[0-9]{1,2})/g,
	"highTemp-thmc": /PIN_HIGH_TEMPERATURE_THMC_(A[0-9]{1,2})/g,
	"groveWater": /PIN_WATER_SENSOR_(A[0-9]{1,2})/g,
	"groveLight": /PIN_LIGHT_SENSOR_(A[0-9]{1,2})/g,
	"groveForce": /PIN_FORCE_SENSOR_(A[0-9]{1,2})/g,
	"grovePulse": /PIN_PULSE_SENSOR_(A[0-9]{1,2})/g,
	"potentiometer": /PIN_POTENTIOMETER_(A[0-9]{1,2})/g,
	"groveVoltageDivider": /PIN_VOLTAGE_DIVIDER_(A[0-9]{1,2})/g,
	// digital read
	"button": /PIN_SIMPLE_BUTTON_((A|D|)[0-9]{1,2})/g,
	"reversedButton": /PIN_SIMPLE_BUTTON_REVERSED_((A|D|)[0-9]{1,2})/g,
	"switchButton": /PIN_SWITCH_BUTTON_((A|D|)[0-9]{1,2})/g,
	"touchButton": /PIN_TOUCH_BUTTON_((A|D|)[0-9]{1,2})/g,
	"rainGauge": /PIN_RAIN_GAUGE_((A|D|)[0-9]{1,2})/g,
	"anemometer": /PIN_ANEMOMETER_((A|D|)[0-9]{1,2})/g,
	"groveFinder": /PIN_LINE_FINDER_((A|D|)[0-9]{1,2})/g,
	"groveTilt": /PIN_TILT_SENSOR_((A|D|)[0-9]{1,2})/g,
	"groveMotion": /PIN_MOTION_SENSOR_((A|D|)[0-9]{1,2})/g,
	"groveVibration": /PIN_VIBRATION_SENSOR_((A|D|)[0-9]{1,2})/g,
	"dht11-temp": /PIN_DHT11_SENSOR_((A|D|)[0-9]{1,2})/gi,
	"dht11-hum": /PIN_DHT11_SENSOR_((A|D|)[0-9]{1,2})/gi,
	"dht22-temp": /PIN_DHT22_SENSOR_((A|D|)[0-9]{1,2})/gi,
	"dht22-hum": /PIN_DHT22_SENSOR_((A|D|)[0-9]{1,2})/gi,
	"dustSensor": /PIN_DUST_SENSOR_((A|D|)[0-9]{1,2})/g,
	"ultrasonic": /PIN_ULTRASONIC_((A|D|)[0-9]{1,2})/gi,
	//"hcsr04": /PIN_ULTRASONIC_TRIG_((A|D|)[0-9]{1,2})/gi,
	"ds18x20": /PIN_DS18X20_SENSOR_((A|D|)[0-9]{1,2})/g,
	"rotaryEncoder": /encoder_2getValue\(\)/g,
	// digital write
	"ledModule": /PIN_LED_MODULE_((A|D|)[0-9]{1,2})/gi,
	"neopixel": /Neopixel_((A|)[0-9]{1,2});/g,
	//"tm1637": /PIN_4_DIGIT_DISPLAY_CLK_((A|D|)[0-9]{1,2})/gi,
	//"ledBar": /PIN_LED_BAR_DI_((A|D|)[0-9]{1,2})/gi,
	"colorVariableLed": /PIN_VARIABLE_COLOR_LED_((A|D|)[0-9]{1,2})/g,
	"RGBLed": /CHAINABLE_LED_COUNT_((A|D|)[0-9]{1,2}) /gi,
	"relay": /PIN_GROVE_RELAY_((A|D|)[0-9]{1,2})/gi,
	"buzzer": /PIN_BUZZER_((A|D|)[0-9]{1,2})/gi,
	"atomizer": /PIN_WATER_ATOMIZER_((A|D|)[0-9]{1,2})/gi,
	"electromagnet": /PIN_ELECTROMAGNET_((A|D|)[0-9]{1,2})/gi,
	"vibrationMotor": /PIN_VIBRATION_MOTOR_((A|D|)[0-9]{1,2})/gi,
	"openlog": /OpenLog_((A|D|)[0-9]{1,2})/g,
	"sdSpi": /sd_setupCard\(\s*((A|D|)[0-9]{1,2})\s*\)/g,
	"adafruitDatalog": /SD\.begin\(\s*((A|D|)[0-9]{1,2})\s*\)/g,
	"groveBT": /PIN_BT_RX/g,
	"hc05": /PIN_HC05_RX/g,
	"hm10": /PIN_HM10_RX/g,
	// pwm
	"servo": /PIN_SERVO_((A|D|)[0-9]{1,2})/g,
	"continuousServo": /PIN_CONTINUOUS_SERVO_((A|D|)[0-9]{1,2})/g,
	// pin functions
	"mhz19-co2": /mhz19_/gi,
	"mhz19-temp": /mhz19_/gi,
	"remote": /remoteNEC_getButton\(/gi,
	"mpx5700": /mpx5700_readPressure\((A[0-9]{1,2})/gi,
	"groveUV": /(?:getUVindex\(|PIN_UV_SENSOR_)(A[0-9]{1,2})/g,
	"groveEarClip": /PIN_EAR_CLIP_HEART_RATE_SENSOR_(A[0-9]{1,2})/g,
	"i2cMotor1": /motor_speed\(1/gi,
	"i2cMotor2": /motor_speed\(2/gi,
	"i2cMotorStepper": /motor_StepperRun\(/gi,
	"stepper28BYJ48": /#include <Stepper.h>/,
	"groveMP3": /PIN_MP3_PLAYER_(R|T)X/g
};

Simulator.Mosaic.addSpecificInitializations = async function () {
	await Simulator.waitBoardViewer();
	if (!Simulator.viewShield) {
		const board = document.getElementById("board-viewer").contentDocument;
		const up = 'translate(0px, 0px)',
			down = 'translate(0px, 7px)';
		const resetBtnId = Simulator.board.resetId;
		const resetBtnAnimId = Simulator.board.animId;
		if (board !== null && resetBtnId && resetBtnAnimId) {
			const resetBtn = board.querySelector("#" + resetBtnId);
			if (resetBtn) {
				resetBtn.addEventListener("mousedown", function () {
					const board = document.getElementById("board-viewer").contentDocument;
					board.querySelector("#" + resetBtnAnimId).style.transform = down;
				});
				resetBtn.addEventListener("mouseup", function () {
					const board = document.getElementById("board-viewer").contentDocument;
					board.querySelector("#" + resetBtnAnimId).style.transform = up;
					Simulator.replay();
				});
				resetBtn.addEventListener("touchstart", function () {
					const board = document.getElementById("board-viewer").contentDocument;
					board.querySelector("#" + resetBtnAnimId).style.transform = down;
				});
				resetBtn.addEventListener("touchend", function () {
					const board = document.getElementById("board-viewer").contentDocument;
					board.querySelector("#" + resetBtnAnimId).style.transform = up;
					Simulator.replay();
				});
			}
		}
	}
};

Simulator.Mosaic.specific = {

	SERVER_REGEXP: /Vittascience_Server.h/g,

	extractPin: {
		'read-digital': (str) => str.replace('digitalRead(', "").replace(')', ""),
		'write-digital': (str) => str.replace('digitalWrite(', "").split(',')[0],
		'read-analog': (str) => {
			const pin = str.replace('analogRead(', "").replace(')', "").trim();
			// analogRead(0) reads A0, like analogRead(A0): same slider
			return /^\d+$/.test(pin) && Number(pin) < 14 ? 'A' + pin : pin;
		},
		'write-analog': (str) => str.replace('analogWrite(', "").split(',')[0]
	},

	calculs: {
		getServoSpeed: function (angle) {
			if (angle > 90 || angle < 90) {
				return (angle / 90 - 1) * 100;
			}
			return 0
		},
		getServoSpeed: function (angle) {
			if (angle > 90 || angle < 90) {
				return (angle / 90 - 1) * 100;
			}
			return 0
		}
	},

	setLed: function (state) {
		const boardSvg = document.getElementById("board-viewer").contentDocument;
		if (boardSvg !== null) {
			const board = Blockly.Constants.getSelectedBoard();
			const ledId = INTERFACE_BOARDS[board].ledId;
			if (!ledId) return;
			const led = boardSvg.querySelector(`#${ledId}`);
			if (led !== null) {
				if ([BOARD_ARDUINO_UNO, BOARD_ARDUINO_NANO].includes(board)) {
					if (state) {
						led.style.fill = "red";
						led.style.filter = "blur(6px)";
					} else {
						led.style.fill = "";
					}
				} else {
					if (state) {
						led.style.display = "block"
					} else {
						led.style.display = "none";
					}
				}
			}
		}
	},

	createSliders: function () {

		$('.mod_digital-interrupt,' +
			'.mod_ir-barrier-receiver,' +
			'#gestureSensor_slider_r,' +
			'#gestureSensor_slider_l,' +
			'#gestureSensor_slider_u,' +
			'#gestureSensor_slider_d,' +
			'#gestureSensor_slider_f,' +
			'#gestureSensor_slider_b,' +
			'#gestureSensor_slider_c,' +
			'#gestureSensor_slider_ac,' +
			'#gestureSensor_slider_w').slider({
				min: 0,
				max: 1,
				value: 0
			});

		$('#mhz19-co2_slider').slider({
			min: 0,
			max: 2000,
			value: 100,
		});

		$('#mhz19-temp_slider').slider({
			min: 0,
			max: 50,
			value: 20,
		});

		// Modulino (Arduino Plug and Make Kit)
		$('.mod_modulino-buttonA, .mod_modulino-buttonB, .mod_modulino-buttonC, .mod_modulino-knobButton').slider({ min: 0, max: 1, value: 0 });
		$('.mod_modulino-knob').slider({ min: -100, max: 100, value: 0 });
		$('.mod_modulino-distance').slider({ min: 0, max: 1200, value: 200 });
		$('.mod_modulino-acceleration_x, .mod_modulino-acceleration_y').slider({ min: -4, max: 4, step: 0.01, value: 0 });
		$('.mod_modulino-acceleration_z').slider({ min: -4, max: 4, step: 0.01, value: 1 });
		$('.mod_modulino-rotation_roll, .mod_modulino-rotation_pitch, .mod_modulino-rotation_yaw').slider({ min: -250, max: 250, value: 0 });
		$('.mod_modulino-temperature').slider({ min: -20, max: 60, value: 20 });
		$('.mod_modulino-humidity').slider({ min: 0, max: 100, value: 50 });

		$('.mod_dustSensor').slider({
			min: 0,
			max: 2507800,
			value: 383400
		});

		$('#multichannelV2_slider_GM102B').slider({
			min: 0,
			max: 10,
			value: 5,
			step: 0.1
		});

		$('#multichannelV2_slider_GM702B').slider({
			min: 0,
			max: 5000,
			value: 1000
		});

		$('#multichannelV2_slider_GM302B,' +
			'#multichannelV2_slider_GM502B').slider({
				min: 0,
				max: 500,
				value: 250
			});
	},

	/**
	 * HTML of the 3 LEDs of the Modulino Buttons (A, B, C)
	 * @param {Array<boolean>} states
	 */
	modulinoButtonsLeds: function (states = [false, false, false]) {
		return '<div class="modulino-leds">' + states.map((on, i) =>
			`<div class="modulino-led-group"><span class="modulino-led${on ? ' modulino-led-on' : ''}"></span>${'ABC'.charAt(i)}</div>`).join('') + '</div>';
	},

	onStop: function () {
		const mod = Simulator.getModuleByKey('ir-barrier-emitter');
		if (!mod || !Simulator.pinList) return;
		for (const comp of Simulator.pinList) {
			if (comp.id.startsWith('ir-barrier-emitter')) {
				Simulator.setAnimator(mod, comp.id, 0);
			}
		}
	},

	definitions: [
		// Modulino (Arduino Plug and Make Kit): driven by the "Modulino.h" simulated library (Libraries_H.js)
		{
			id: "modulino-buttonA",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-buttons.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_BUTTONS',
			regex: /modulino_buttonPressed\(0\)/,
			get title() { return Blockly.Msg['MODULINO_LABEL_BUTTONS'] + ' A' },
			pin: 'I2C',
			type: 'input',
			releaser: true,
			listeners: [{ default: "OFF", unit: '', color: "#00979d", suffix: "" }],
			class: "button",
			picture: "Bouton.png",
			pictureAnimation: "Bouton-animation.png",
			animate: function (Animator) {
				Animator.button(Animator.value, 'down');
			}
		},
		{
			id: "modulino-buttonB",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-buttons.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_BUTTONS',
			regex: /modulino_buttonPressed\(1\)/,
			get title() { return Blockly.Msg['MODULINO_LABEL_BUTTONS'] + ' B' },
			pin: 'I2C',
			type: 'input',
			releaser: true,
			listeners: [{ default: "OFF", unit: '', color: "#00979d", suffix: "" }],
			class: "button",
			picture: "Bouton.png",
			pictureAnimation: "Bouton-animation.png",
			animate: function (Animator) {
				Animator.button(Animator.value, 'down');
			}
		},
		{
			id: "modulino-buttonC",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-buttons.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_BUTTONS',
			regex: /modulino_buttonPressed\(2\)/,
			get title() { return Blockly.Msg['MODULINO_LABEL_BUTTONS'] + ' C' },
			pin: 'I2C',
			type: 'input',
			releaser: true,
			listeners: [{ default: "OFF", unit: '', color: "#00979d", suffix: "" }],
			class: "button",
			picture: "Bouton.png",
			pictureAnimation: "Bouton-animation.png",
			animate: function (Animator) {
				Animator.button(Animator.value, 'down');
			}
		},
		{
			id: "modulino-buttonsLeds",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-buttons.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_BUTTONS',
			regex: /modulino_buttons\.setLeds\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_BUTTONS'] + ' LED' },
			pin: 'I2C',
			type: 'output',
			get value() { return Simulator.Mosaic.specific.modulinoButtonsLeds(); },
			animate: function (Animator) {
				$(Animator.valueId).html(Animator.value);
			}
		},
		{
			id: "modulino-buzzer",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-buzzer.svg",
			regex: /modulino_buzzer\./,
			get title() { return Blockly.Msg['MODULINO_LABEL_BUZZER'] },
			pin: 'I2C',
			type: 'output',
			value: 0,
			picture: "Buzzer.png",
			pictureAnimation: "Buzzer-animation.png",
			animate: function (Animator) {
				Animator.opacity(0, 1, text = Animator.value ? Math.round(Animator.value) + " Hz" : "OFF");
			}
		},
		{
			id: "modulino-pixels",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-pixels.svg",
			regex: /modulino_pixels\./,
			get title() { return Blockly.Msg['MODULINO_LABEL_PIXELS'] },
			pin: 'I2C',
			type: 'output',
			value: "",
			animate: function () { }
		},
		{
			id: "modulino-knob",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-knob.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_KNOB',
			regex: /modulino_knob\.(get|set)\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_KNOB'] },
			pin: 'I2C',
			type: 'input',
			listeners: [{ default: 0, unit: '', color: "#00979d", suffix: "" }],
			picture: "Potentiometre.png",
			pictureAnimation: "Potentiometre-animation.png",
			animate: function (Animator) {
				Animator.rotate(-100, 100, text = "Position " + Animator.value, angle = 270);
			}
		},
		{
			id: "modulino-knobButton",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-knob.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_KNOB',
			regex: /modulino_knob\.isPressed\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_KNOB_BUTTON'] },
			pin: 'I2C',
			type: 'input',
			releaser: true,
			listeners: [{ default: "OFF", unit: '', color: "#00979d", suffix: "" }],
			class: "button",
			picture: "Bouton.png",
			pictureAnimation: "Bouton-animation.png",
			animate: function (Animator) {
				Animator.button(Animator.value, 'down');
			}
		},
		{
			id: "modulino-distance",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-distance.svg",
			regex: /modulino_getDistance\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_DISTANCE'] },
			pin: 'I2C',
			type: 'input',
			listeners: [{ default: 200, unit: 'mm', color: "#00979d", suffix: "" }],
			picture: "Ultrason.png",
			pictureAnimation: "Ultrason-animation.png",
			animate: function (Animator) {
				Animator.opacity(1200, 0);
			}
		},
		{
			id: "modulino-acceleration",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-movement.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_MOVEMENT',
			regex: /modulino_movementGet(X|Y|Z)\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_MOVEMENT'] + ' (g)' },
			pin: 'I2C',
			type: 'input',
			listeners: [
				{ default: 0, unit: 'g', color: "#00979d", suffix: "_x", title: "x" },
				{ default: 0, unit: 'g', color: "#00979d", suffix: "_y", title: "y" },
				{ default: 1, unit: 'g', color: "#00979d", suffix: "_z", title: "z" }
			],
			picture: "Accélerateur.png",
			pictureAnimation: "Accelérateur-animation.png",
			animate: function (Animator) {
				Animator.rotate(-4, 4);
			}
		},
		{
			id: "modulino-rotation",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-movement.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_MOVEMENT',
			regex: /modulino_movementGet(Roll|Pitch|Yaw)\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_MOVEMENT'] + ' (°/s)' },
			pin: 'I2C',
			type: 'input',
			listeners: [
				{ default: 0, unit: '°/s', color: "#00979d", suffix: "_roll", get title() { return i18next.t('code.simulator.modules.roll') } },
				{ default: 0, unit: '°/s', color: "#00979d", suffix: "_pitch", get title() { return i18next.t('code.simulator.modules.pitch') } },
				{ default: 0, unit: '°/s', color: "#00979d", suffix: "_yaw", get title() { return i18next.t('code.simulator.modules.yaw') } }
			],
			picture: "Boussole.png",
			pictureAnimation: "Boussole-animation.png",
			animate: function (Animator) {
				Animator.rotate(-250, 250);
			}
		},
		{
			id: "modulino-temperature",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-thermo.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_THERMO',
			regex: /modulino_thermo\.getTemperature\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_THERMO'] + ' (°C)' },
			pin: 'I2C',
			type: 'input',
			listeners: [{ default: 20, unit: '°C', color: "#00979d", suffix: "" }],
			class: 'gauge',
			picture: "Temperature-Pression-Altitude.png",
			pictureAnimation: "Temperature-animation.png",
			animate: function (Animator) {
				Animator.gauge();
			}
		},
		{
			id: "modulino-humidity",
			// Qwiic module, with its picture in the wiring simulator
			qwiic: "modulino-thermo.svg",
			// Same Modulino board in the wiring simulator
			wiringGroup: 'MODULINO_LABEL_THERMO',
			regex: /modulino_thermo\.getHumidity\(/,
			get title() { return Blockly.Msg['MODULINO_LABEL_THERMO'] + ' (%)' },
			pin: 'I2C',
			type: 'input',
			listeners: [{ default: 50, unit: '%', color: "#00979d", suffix: "" }],
			class: 'cloud',
			picture: "CO2-COV.png",
			pictureAnimation: "cloud-animation.png",
			animate: function (Animator) {
				Animator.opacity(0, 100);
			}
		},
		{
			id: "arduino-led13",
			regex: /digitalWrite\(LED_BUILTIN,.*\)/gi,
			get title() { return i18next.t('code.simulator.modules.builtinLed') },
			pin: 'pin n°',
			type: 'output',
			value: 0,
			picture: "LED.png",
			pictureAnimation: "LED-animation.png",
			animate: function (Animator) {
				Animator.led();
				Simulator.Mosaic.specific.setLed(Animator.value);
			}
		},
		{
			id: "digital-interrupt",
			get title() { return i18next.t('code.simulator.modules.interrupt') },
			pin: 'pin n° ',
			pins: 'digital',
			type: 'input',
			releaser: true,
			listeners: [{
				default: "OFF",
				unit: '',
				color: "#448ae5",
				suffix: ""
			}],
			class: "button",
			picture: "Bouton.png",
			pictureAnimation: "Bouton-animation.png",
			animate: function (Animator) {
				const modulePin = Simulator.pinList.find((component) => component.id == Animator.id);
				Animator.button(Animator.value, modulePin.pull);
				const moduleBtn = Simulator.Components.Button.modules[Animator.id];
				if (Simulator.mainExecutionStarted && moduleBtn) {
					const interruption = Simulator.Mosaic.interruptions[modulePin.pin];
					if (interruption) {
						const stateChanged = Animator.value !== moduleBtn.value;
						if (modulePin.pull == 'up' && interruption.mode !== Animator.value && stateChanged) {
							Simulator.execInterpretedFunction(interruption.rt, interruption._this, interruption.ret.v.name, []);
						} else if (modulePin.pull == 'down' && interruption.mode == Animator.value && stateChanged) {
							Simulator.execInterpretedFunction(interruption.rt, interruption._this, interruption.ret.v.name, []);
						}
						moduleBtn.value = Animator.value;
					}
				}
			}
		},
		{
			id: "groveMP3",
			title: "MP3 v3.0",
			pin: 'RX / TX',
			value: "",
			pins: 'digital',
			type: 'output',
			picture: "mp3_player.png"
		},
		{
			id: "lcd",
			get title() { return i18next.t('code.simulator.modules.lcdScreen') },
			pin: 'I2C',
			type: 'output',
			value: "",
			picture: null
		},
		{
			id: "remote",
			get title() { return i18next.t('code.simulator.modules.digitalRead') },
			pin: 'pin n° ',
			type: "input",
			buttons: [{
				default: 0,
				unit: '',
				color: "#f9d142",
				suffix: "_1"
			}, {
				default: 0,
				unit: '',
				color: "#f9d142",
				suffix: "_2"
			}, {
				default: 0,
				unit: '',
				color: "#f9d142",
				suffix: "_3"
			}],
			class: "button",
			picture: "Bouton.png",
			pictureAnimation: "Bouton-animation.png",
			pictureInteraction: "buttonPush"
		},
		{
			id: "ir-barrier-emitter",
			regex: /#define PIN_IR_BARRIER_TX_((A|D|)[0-9]{1,2})/g,
			get title() { return i18next.t('code.simulator.modules.irEmitter') },
			pin: 'pin n° ',
			pins: 'digital',
			type: 'output',
			value: 0,
			picture: "LED.png",
			pictureAnimation: "LED-animation.png",
			animate: function (Animator) {
				Animator.led();
			}
		},
		{
			id: "ir-barrier-receiver",
			regex: /#define PIN_IR_BARRIER_RX_((A|D|)[0-9]{1,2})/g,
			get title() { return i18next.t('code.simulator.modules.irReceiver') },
			pin: 'pin n° ',
			pins: 'digital',
			type: 'input',
			pull: 'down',
			listeners: [{
				default: "OFF",
				unit: '',
				color: "#448ae5",
				suffix: ""
			}],
			class: "button",
			picture: "Bouton.png",
			pictureAnimation: "Bouton-animation.png",
			pictureInteraction: "buttonPush",
			animate: function (Animator) {
				const modulePin = Simulator.pinList.find((component) => component.id == Animator.id);
				if (!modulePin) return;
				Animator.button(Animator.value, 'down');
				const lastValues = Simulator.Mosaic.irBarrierLastValues || (Simulator.Mosaic.irBarrierLastValues = {});
				const prevValue = lastValues[modulePin.pin] !== undefined ? lastValues[modulePin.pin] : 0;
				lastValues[modulePin.pin] = Animator.value;
				if (Simulator.mainExecutionStarted && Simulator.isRunning && !Simulator.isStopped && Animator.value !== prevValue) {
					const handlers = Simulator.Mosaic.irBarrierInterrupts?.[modulePin.pin];
					if (handlers) {
						if (Animator.value === 1 && handlers.lost) {
							Simulator.execInterpretedFunction(handlers.lost.rt, handlers.lost._this, handlers.lost.ret.v.name, []);
						} else if (Animator.value === 0 && handlers.restored) {
							Simulator.execInterpretedFunction(handlers.restored.rt, handlers.restored._this, handlers.restored.ret.v.name, []);
						}
						if (handlers.change) {
							Simulator.execInterpretedFunction(handlers.change.rt, handlers.change._this, handlers.change.ret.v.name, []);
						}
					}
				}
			}
		},
		{
			id: "rtc",
			get title() { return i18next.t('code.simulator.modules.clock') },
			pin: 'I2C',
			type: 'output',
			value: "",
			picture: null
		},
		{
			id: "multichannelV2",
			regex: /multichannel_v2_getGM(702|102|302|502)B/gi,
			get title() { return i18next.t('code.simulator.modules.multichannel') },
			pin: 'I2C',
			type: 'input',
			listeners: [{
				suffix: "_GM102B",
				unit: 'ppm',
				color: "#ff4d6a",
				title: "NO2"
			}, {
				suffix: "_GM702B",
				unit: 'ppm',
				color: "#f9d142",
				title: "CO"
			}, {
				suffix: "_GM302B",
				unit: 'ppm',
				color: "#1a6da8",
				title: "C2H5OH"
			}, {
				suffix: "_GM502B",
				unit: 'ppm',
				color: "#1a6da8",
				get title() { return i18next.t('code.simulator.modules.voc') }
			}],
			class: "particles",
			picture: "CO2-COV.png",
			pictureAnimation: "particles-animation.png",
			animate: function (Animator) {
				const MULTICHANNEL_V2_GAS_MAX_VALUE = {
					"GM102B": 10,   // NO2
					"GM702B": 5000, // CO
					"GM302B": 500,  // C2H5OH
					"GM502B": 500   // VOC
				};
				Animator.opacity(0, MULTICHANNEL_V2_GAS_MAX_VALUE[Animator.valueId.split('_')[2]]);
			}
		},
		{
			id: "mhz19-co2",
			get title() { return i18next.t('code.simulator.modules.mhz19Co2') },
			pin: 'RX / TX',
			type: "input",
			color: "#22b573",
			listeners: [{
				suffix: "",
				default: 100,
				unit: ' ppm',
				color: "#ff4d6a",
			}],
			class: "particles",
			picture: "CO2-COV.png",
			pictureAnimation: "particles-animation.png",
			animate: function (Animator) {
				Animator.opacity(0, 2000);
			}
		},
		{
			id: "mhz19-temp",
			get title() { return i18next.t('code.simulator.modules.mhz19Temp') },
			pin: 'RX / TX',
			type: "input",
			color: "#22b573",
			listeners: [{
				suffix: "",
				default: 20,
				unit: ' °C',
				color: "#f9d142",
			}],
			class: 'gauge',
			picture: "Temperature-Pression-Altitude.png",
			pictureAnimation: "Temperature-animation.png",
			animate: function (Animator) {
				const callbackAnim = (value) => Animator.gauge(value);
				const t = Animator.value;
				Animator.updateListeners({
					"": roundFloat(t, 1)
				}, callbackAnim);
			}
		},
		{
			id: "gestureSensor",
			get title() { return i18next.t('code.simulator.modules.gesture') },
			pin: 'I2C',
			type: "input",
			listeners: [{
				suffix: "_r",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.right') }
			},
			{
				suffix: "_l",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.left') }
			},
			{
				suffix: "_u",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.up') }
			},
			{
				suffix: "_d",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.down') }
			},
			{
				suffix: "_f",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.forward') }
			},
			{
				suffix: "_b",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.backward') }
			},
			{
				suffix: "_c",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.clockwise') }
			},
			{
				suffix: "_ac",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.counterclockwise') }
			},
			{
				suffix: "_w",
				default: 0,
				unit: ' ',
				color: "#f9d142",
				get title() { return i18next.t('code.simulator.modules.wave') }
			}
			],
			picture: "Capteur de gestes.png",
		},
		{
			id: "vibrationMotor",
			get title() { return i18next.t('code.simulator.modules.vibrationMotor') },
			pin: 'pin n°',
			type: 'output',
			value: 0,
			picture: "LED.png",
			pictureAnimation: "LED-animation.png",
			animate: function (Animator) {
				Animator.led();
			}
		},
		{
			id: "i2cMotor1",
			get title() { return 'Shield - ' + i18next.t('code.simulator.modules.motorNumber', { n: 1 }) },
			pin: 'I2C',
			type: 'output',
			value: 0,
			class: "motor",
			picture: "Motor.png",
			pictureAnimation: "Motor-animation.png"
		},
		{
			id: "i2cMotor2",
			get title() { return 'Shield - ' + i18next.t('code.simulator.modules.motorNumber', { n: 2 }) },
			pin: 'I2C',
			type: 'output',
			value: 0,
			class: "motor",
			picture: "Motor.png",
			pictureAnimation: "Motor-animation.png"
		},
		{
			id: "i2cMotorStepper",
			get title() { return 'Shield - ' + i18next.t('code.simulator.modules.stepper-motor') },
			pin: 'I2C',
			type: 'output',
			value: 0,
			class: "motor",
			picture: "Motor.png",
			pictureAnimation: "Motor-animation.png"
		},
		{
			id: "stepper28BYJ48",
			get title() { return i18next.t('code.simulator.modules.stepper28BYJ48') },
			pin: 'IN1-IN4',
			type: 'output',
			value: 0,
			class: "motor",
			picture: "Motor.png",
			pictureAnimation: "Motor-animation.png"
		},
		{
			id: "atomizer",
			get title() { return i18next.t('code.simulator.modules.waterAtomizer') },
			pin: 'pin n°',
			type: 'output',
			value: 0,
			picture: "LED.png",
			pictureAnimation: "LED-animation.png",
			animate: function (Animator) {
				Animator.led();
			}
		},
		{
			id: "electromagnet",
			get title() { return i18next.t('code.simulator.modules.electromagnet') },
			pin: 'pin n°',
			type: 'output',
			value: 0,
			picture: "LED.png",
			pictureAnimation: "LED-animation.png",
			animate: function (Animator) {
				Animator.led();
			}
		},
		{
			id: "hc05",
			title: "HC05 (Bluetooth)",
			pin: 'RX / TX',
			pins: 'digital',
			type: 'output',
			codeFlag: 'Bluetooth HC05',
			value: null,
			picture: "bluetooth.svg",
			animate: function (Animator) {
				Animator.bluetooth();
			}
		},
		{
			id: "hm10",
			title: "HM10 (Bluetooth)",
			pin: 'RX / TX',
			pins: 'digital',
			type: 'output',
			codeFlag: 'Bluetooth HM10',
			value: null,
			picture: "bluetooth.svg",
			animate: function (Animator) {
				Animator.bluetooth();
			}
		},
		{
			id: "groveBT",
			title: "Grove Serial Bluetooth",
			pin: 'RX / TX',
			pins: 'digital',
			type: 'output',
			codeFlag: 'Grove Serial Bluetooth',
			value: null,
			picture: "bluetooth.svg",
			animate: function (Animator) {
				Animator.bluetooth();
			}
		},
		{
			id: "sdSpi",
			title: "Module SD SPI",
			pin: 'pin n°',
			pins: 'digital',
			type: 'output',
			codeFlag: 'Module SD SPI',
			value: 0,
			class: "openlog",
			picture: "CarteSD.png",
			pictureAnimation: "CarteSD-animation.png",
			animate: function (Animator) {
				Simulator.Mosaic.specific.animateSdCard(Animator);
			}
		},
		{
			id: "adafruitDatalog",
			title: "Adafruit Datalog",
			pin: 'pin n°',
			pins: 'digital',
			type: 'output',
			codeFlag: 'Adafruit Datalog',
			value: 0,
			class: "openlog",
			picture: "CarteSD.png",
			pictureAnimation: "CarteSD-animation.png",
			animate: function (Animator) {
				Simulator.Mosaic.specific.animateSdCard(Animator);
			}
		},
	],

	animateSdCard: function (Animator) {
		const valueId = Animator.valueId;
		$(valueId).html("ON");
		$(Animator.animId).css("opacity", 1);
		setTimeout(function () {
			$(valueId).html("OFF");
			$(Animator.animId).css("opacity", 0);
		}, 500);
	}
};
/**
 * Pins given by a name (#define CAPTEUR A0, const int BOUTON = 4, int led = 13) replaced by their value in the calls of
 * the pin functions, to find the simulated modules (Simulator._getDetectionCode).
 * @param {string} code
 * @returns {string}
 */
Simulator.Mosaic.resolvePinConstants = function (code) {
	const values = {};
	for (const match of code.matchAll(/^\s*#define\s+([A-Za-z_]\w*)\s+((?:A|D)?\d{1,2})\s*$/gm)) values[match[1]] = match[2];
	for (const match of code.matchAll(/^\s*(?:const\s+)?(?:static\s+)?(?:unsigned\s+)?(?:int|byte|uint8_t|short|long)\s+([A-Za-z_]\w*)\s*=\s*((?:A|D)?\d{1,2})\s*;/gm)) {
		values[match[1]] = values[match[1]] || match[2];
	}
	const names = Object.keys(values);
	if (!names.length) return code;
	const pinCall = new RegExp(`\\b(digitalRead|digitalWrite|analogRead|analogWrite|pinMode|digitalPinToInterrupt|tone|noTone)\\(\\s*(${names.join('|')})\\b`, 'g');
	return code.replace(pinCall, (all, func, name) => `${func}(${values[name]}`);
};
