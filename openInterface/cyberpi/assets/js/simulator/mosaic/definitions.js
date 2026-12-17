// mBuild modules on PORT_1-8, mBot2 servos on S1-S4
Simulator.Mosaic.pin_regex = /(?:PORT_([1-8])|S[1-4])/gi;

Simulator.Mosaic.getPinDef = (pin, mod) => {
    if (/PORT/.test(pin)) {
        return {
            name: pin.replace('_', ' '),
            id: pin.trim().replace('_', '')
        };
    }
    // The code gives the pin number (machine.Pin(2)) or the servo port (S1): the board list gives its label (IO2 (MOSI))
    const pins = Blockly.Constants.Pins[mod && Blockly.Constants.Pins[mod.pins] ? mod.pins : 'digital'][Blockly.Constants.getSelectedBoard()];
    const pinDef = pins.find(p => (p[1] == pin || p[1] == 'p' + pin || p[0] == pin));
    return {
        name: pinDef ? pinDef[0] : String(pin),
        id: String(pin).trim()
    };
};

Simulator.Mosaic.externalLibraries = {
    // python common libraries
    'src/lib/framebuf.py': Simulator.PATH_LIB_COMMON + 'micropython/framebuf.py',
    // js common libraries
    'src/lib/os.js': Simulator.PATH_LIB_COMMON + 'micropython/os.js',
    'src/lib/uos.js': Simulator.PATH_LIB_COMMON + 'micropython/os.js',
    'src/lib/time.js': Simulator.PATH_LIB_COMMON + 'micropython/time.js',
    'src/lib/utime.js': Simulator.PATH_LIB_COMMON + 'micropython/time.js',
    'src/lib/ujson.js': Simulator.PATH_LIB_COMMON + 'micropython/json.js',
    'src/lib/json.js': Simulator.PATH_LIB_COMMON + 'micropython/json.js',
    'src/lib/gc.js': Simulator.PATH_LIB_COMMON + 'micropython/gc.js',
    // js common esp32 libraries
    'src/lib/esp32.js': Simulator.PATH_LIB_COMMON + 'esp32/micropython/esp32.js',
    'src/lib/esp.js': Simulator.PATH_LIB_COMMON + 'esp32/micropython/esp.js',
    'src/lib/urequests.js': Simulator.PATH_LIB_COMMON + 'esp32/micropython/requests.js',
    'src/lib/requests.js': Simulator.PATH_LIB_COMMON + 'esp32/micropython/requests.js',
    'src/lib/socket.js': Simulator.PATH_LIB_COMMON + 'esp32/micropython/socket.js',
    'src/lib/usocket.js': Simulator.PATH_LIB_COMMON + 'esp32/micropython/socket.js',
    'src/lib/network.js': Simulator.PATH_LIB_COMMON + 'esp32/micropython/network.js',
    // js specific board libraries
    'src/lib/machine.js': Simulator.PATH_LIB + 'micropython/machine.js',
    'src/lib/cyberpi.js': Simulator.PATH_LIB + 'micropython/cyberpi.js',
    'src/lib/mbot2.js': Simulator.PATH_LIB + 'micropython/mbot2.js',
    'src/lib/mbuild.js': Simulator.PATH_LIB + 'micropython/mbuild.js',
    'src/lib/gamepad.js': Simulator.PATH_LIB + 'micropython/gamepad.js',
    'src/lib/event.js': Simulator.PATH_LIB + 'micropython/event.js',
};

Simulator.Mosaic.addSpecificSkulptFunctions = function () {

    // pitch

    Sk.builtins.pitch = function (Pin, frequency, duration) {
        const module = Simulator.getModuleByKey('buzzer');
        const stopMusic = function (self) {
            if (self._data.osc) {
                self._data.osc.stop();
                delete self._data.osc;
            }
            Simulator.setAnimator(module, module.id + "_" + Pin.pin, 0);
        };
        const startOscillator = function (self, freq) {
            const volume = self._data.audioCtx.createGain();
            volume.connect(self._data.audioCtx.destination);
            volume.gain.value = self._data.volume;
            self._data.osc = self._data.audioCtx.createOscillator();
            self._data.osc.type = 'sine';
            self._data.osc.frequency.value = freq;
            self._data.osc.connect(volume);
            self._data.osc.start();
        };
        let self = {
            _data: {
                volume: 1,
                audioCtx: null
            }
        };

        if (duration === undefined) {
            duration = 1000;
        } else {
            duration = duration.v;
        }
        return new Sk.misceval.promiseToSuspension(new Promise(async function (resolve) {
            if (!self._data.audioCtx) {
                self._data.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                Simulator.audioContext = self._data.audioCtx;
            }
            if (self._data.osc) {
                stopMusic(self);
            }
            Simulator.setAnimator(module, module.id + "_" + Pin.pin, frequency.v);

            startOscillator(self, frequency.v);
            if (duration > 0) {
                await sleep_ms(duration + 50);
                stopMusic(self);
                resolve();
            }
            if (Simulator.stop_flag) {
                stopMusic(self);
                resolve();
            }
        }));
    };
};

Simulator.Mosaic.groveRegex = {
    // digital readers
    "read-digital": /(machine.|)Pin\(([0-9]{1,2}),( |)(mode=|)(machine.|)Pin.IN(?!, id=.*)(,|\))/gi,
    // analog readers
    "read-analog": /(pinADC\(([0-9]{1,2})|(machine.|)ADC\((machine.|)Pin\(([0-9]{1,2})\),)( |)(id="read-analog"|)\)/g,
    // digital writers
    "write-digital": /(machine.|)Pin\(([0-9]{1,2}),( |)(mode=|)(machine.|)Pin.OUT(?!, id=.*)/gi,
    // analog writers
    "write-analog": /(machine.|)DAC\((machine.|)Pin\(([0-9]{1,2})(?!, bits=.*)\)/gi,
    // pwm
    "pwm": /(machine.|)PWM\((machine.|)Pin\([0-9]{1,2}/gi,
};

/**
 * mBuild modules used by the program (cyberpi.<module>.): inputs with their sliders
 * [suffix, min, max, default, unit, label] and outputs showing what the module does.
 * ponytail: one module of each type, the index of the mBuild chain is not simulated.
 */
const MBUILD_SIM_INPUTS = {
    button: [['_v', 0, 1, 0, '', '']],
    pir: [['_v', 0, 1, 0, '', '']],
    magnetic_sensor: [['_v', 0, 1, 0, '', '']],
    light_sensor: [['', 0, 100, 50, '%', '']],
    sound_sensor: [['', 0, 100, 30, '%', '']],
    slider: [['', 0, 100, 50, '%', '']],
    ultrasonic: [['', 3, 300, 50, 'cm', '']],
    ranging_sensor: [['', 2, 200, 50, 'cm', '']],
    soil_sensor: [['', 0, 100, 50, '%', '']],
    temp_sensor: [['', -20, 100, 20, '°C', '']],
    flame_sensor: [['', 0, 100, 0, '%', '']],
    mq2: [['', 0, 100, 0, '%', '']],
    humiture: [['_temp', -20, 60, 20, '°C', '°C'], ['_humidity', 0, 100, 50, '%', '%']],
    angle_sensor: [['_angle', -720, 720, 0, '°', '°'], ['_speed', -500, 500, 0, '°/s', '°/s']],
    joystick: [['_x', -100, 100, 0, '', 'x'], ['_y', -100, 100, 0, '', 'y']],
    multi_touch: [['_v', 0, 8, 0, '', '1-8']],
    dual_rgb_sensor: ['r1', 'g1', 'b1', 'r2', 'g2', 'b2'].map((c) => ['_' + c, 0, 255, 255, '', c.toUpperCase()]),
    motion_sensor: [['_roll', -180, 180, 0, '°', 'roll'], ['_pitch', -90, 90, 0, '°', 'pitch'], ['_yaw', -180, 180, 0, '°', 'yaw'], ['_shake', 0, 100, 0, '', 'shake']],
    science: [['_temp', -20, 60, 20, '°C', '°C'], ['_humidity', 0, 100, 50, '%', 'H %'], ['_soil', 0, 100, 0, '', 'soil'], ['_gas', 0, 100, 0, '', 'gas'],
        ['_flame', 0, 100, 0, '', 'flame'], ['_pressure', 300, 1100, 1013, 'hPa', 'hPa'], ['_angle', 0, 359, 0, '°', 'compass'],
        ['_pir', 0, 1, 0, '', 'PIR'], ['_magnet', 0, 1, 0, '', 'magnet'], ['_touch', 0, 1, 0, '', 'touch']],
    smart_camera: [['_sign', 0, 7, 0, '', 'sign'], ['_label', 0, 15, 0, '', 'label'], ['_x', 0, 319, 160, '', 'x'], ['_y', 0, 239, 120, '', 'y'],
        ['_w', 0, 319, 50, '', 'w'], ['_h', 0, 239, 50, '', 'h'], ['_cross', 0, 4, 0, '', 'cross']]
};
// AI Camera 2.0: what the camera sees (one target), [suffix, min, max, default, unit, label]
const AICAMERA_SIM_INPUTS = [['_n', 0, 5, 0, '', 'n'], ['_x', 0, 640, 320, '', 'x'], ['_y', 0, 480, 240, '', 'y'], ['_w', 0, 640, 100, '', 'w'],
    ['_h', 0, 480, 100, '', 'h'], ['_c', 0, 100, 90, '%', 'conf.'], ['_type', 1, 80, 1, '', 'type'], ['_offset', -100, 100, 0, '', 'offset']];
const MBUILD_SIM_OUTPUTS = ['led_matrix', 'rgb_led', 'led_driver', 'speaker', 'motor_driver', 'servo_driver', 'smart_servo', 'ir'];
// ids of the mosaic modules can not contain '_'
const mbuildId = (name) => 'mbuild-' + name.replace(/_/g, '-');
const mbuildTitle = (name) => Blockly.Msg['MBUILD_MODULE_' + name.toUpperCase()] || name;

Simulator.Mosaic.specific = {

    SERVER_REGEXP: /(import vitta_server|from vitta_server import (\*|SERVER))/,

    extract: (str, func) => str.split(func + '(')[1].split(',')[0].replace(')', ''),
    extractPin: {
        'write-digital': (str) => Simulator.Mosaic.specific.extract(str, 'Pin'),
        'read-digital': (str) => Simulator.Mosaic.specific.extract(str, 'Pin'),
        'write-analog': (str) => Simulator.Mosaic.specific.extract(str, 'Pin'),
        'read-analog': (str) => str.includes('pinADC') ? Simulator.Mosaic.specific.extract(str, 'pinADC') : Simulator.Mosaic.specific.extract(str, 'Pin'),
        'pwm': (str) => Simulator.Mosaic.specific.extract(str, 'Pin'),
    },

    createSliders: function () {
        // Esp32 sliders
        // !Slider base : Fahreinheit value
        $('#esp32-rawTemp_slider_cel,' +
            '#esp32-rawTemp_slider_fah,' +
            '#esp32-rawTemp_slider_kel').slider({
                min: 0,
                max: 150,
                value: 150 / 2,
                step: 1
            });
        $('#esp32-hallMag_slider').slider({
            min: -READ_ANALOG_MAX_VALUE,
            max: READ_ANALOG_MAX_VALUE,
            value: 0
        });
        $('#cyberpi-lightsensor_slider').slider({
            min: 0,
            max: 100,
            value: 50,
            step: 1
        });
        $('#cyberpi-loudness_slider').slider({
            min: 0,
            max: 100,
            value: 50,
            step: 1
        });
        // Motion sensing of the CyberPi
        const set = (id, min, max, value = 0, step = 1) => $('#cyberpi-' + id).slider({ min, max, value, step });
        set('motion_slider_roll', -179, 180);
        set('motion_slider_pitch', -90, 90);
        set('motion_slider_yaw', -180, 180);
        set('shake_slider', 0, 100);
        set('wave_slider_angle', -179, 180);
        set('wave_slider_speed', 0, 100);
        set('freefall_slider_v', 0, 1);
        for (const axis of ['x', 'y', 'z']) {
            set('gyro_slider_' + axis, -500, 500);
            set('acc_slider_' + axis, -20, 20, axis == 'z' ? -9.8 : 0, 0.1);
        }
        $('.mod_mbuild-ultrasonic_t,' +
            '.mod_mbuild-ultrasonic_d').slider({
                min: 88,
                max: 14575,
                value: 1166,
                step: 0.1
            });
        for (const port of ['S1', 'S2']) {
            $('#mbot2-pins_slider_d' + port).slider({ min: 0, max: 1, value: 0 });
            $('#mbot2-pins_slider_a' + port).slider({ min: 0, max: 5, value: 0, step: 0.1 });
        }
        for (const [suffix, min, max, value] of AICAMERA_SIM_INPUTS) {
            $('#mbuild-aicamera_slider' + suffix).slider({ min, max, value, step: 1 });
        }
        for (const [name, listeners] of Object.entries(MBUILD_SIM_INPUTS)) {
            for (const [suffix, min, max, value] of listeners) {
                $('#' + mbuildId(name) + '_slider' + suffix).slider({ min, max, value, step: max - min > 10 ? 1 : 0.1 });
            }
        }
        $('.mod_mbuildFinder-left1_v,' +
            '.mod_mbuildFinder-right1_v,' +
            '.mod_mbuildFinder-left2_v,' +
            '.mod_mbuildFinder-right2_v').slider({
                min: 0,
                max: 1,
                value: 0
            });
    },

    definitions: [
        /* Esp32 modules */
        {
            regex: /(cyberpi\.|)led\.(on|off|play|move|set_bri|get_bri|add_bri|show|clear|breathe)/,
            id: "cyberpi-builtin-led",
            get title() { return i18next.t('code.simulator.modules.RGBLed') },
            pin: 'CyberPi',
            type: 'output',
            value: ""
        },
        {
            regex: /(esp32\.|)hall_sensor\(\)/,
            id: "esp32-hallMag",
            get title() { return i18next.t('code.simulator.modules.hallSensor') },
            pin: 'ESP32',
            listeners: [{
                suffix: "",
                unit: 'µT',
                color: "#ff4d6a",
                get title() { return i18next.t('code.simulator.modules.magneticField') }
            }],
            type: 'input',
            picture: "Champ-magnetique.png",
            animate: function (Animator) {
                Animator.rotate(-READ_ANALOG_MAX_VALUE, READ_ANALOG_MAX_VALUE);
            }
        },
        {
            regex: /(esp32\.|)raw_temperature\(\)/,
            id: "esp32-rawTemp",
            get title() { return i18next.t('code.simulator.modules.cpuTemp') },
            pin: 'ESP32',
            listeners: [{
                suffix: "_cel",
                unit: '°C',
                color: "#f8a10f",
                title: "(°C)"
            }, {
                suffix: "_fah",
                unit: '°F',
                color: "#ff4d6a",
                title: "(°F)"
            }, {
                suffix: "_kel",
                unit: 'K',
                color: "#ff4d6a",
                title: "(K)"
            }],
            type: 'input',
            class: 'gauge',
            picture: "Temperature_pression_altitude.png",
            pictureAnimation: "Temperature-animation.png",
            animate: function (Animator) {
                const callbackAnim = (value) => Animator.gauge(value);
                const t_fah = Animator.value;
                Animator.updateListeners({
                    "_cel": roundFloat((t_fah - 32) * 5 / 9, 1),
                    "_kel": roundFloat((t_fah - 32) * 5 / 9 + 273.15, 1),
                    "_fah": roundFloat(t_fah, 1)
                }, callbackAnim);
            }
        },
        {
            regex: /cyberpi\.get_bri\(\)|'light_sensor'/,
            id: "cyberpi-lightsensor",
            get title() { return i18next.t('code.simulator.modules.groveLight') },
            pin: 'CyberPi',
            type: 'input',
            listeners: [{
                default: 50,
                unit: '',
                color: "#f9d142",
                suffix: ""
            }],
            class: 'light',
            picture: "Luminosité.png",
            pictureAnimation: "Luminosité-animation.png",
            animate: function (Animator) {
                Animator.opacity(0, 100);
            }
        },
        {
            regex: /(cyberpi\.|)get_loudness\(|'microphone'/,
            id: "cyberpi-loudness",
            get title() { return i18next.t('code.simulator.modules.groveSound') },
            pin: 'CyberPi',
            type: 'input',
            listeners: [{
                default: 50,
                unit: '',
                color: "#f9d142",
                suffix: ""
            }],
            picture: "Capteur de son-micro.png",
            pictureAnimation: "Capteur de son-animation.png",
            animate: function (Animator) {
                Animator.opacity(0, 100);
            }
        },
        /* mBuild modules */
        ...Object.entries(MBUILD_SIM_INPUTS).map(([name, listeners]) => ({
            regex: new RegExp('cyberpi\\.' + name + '\\.'),
            id: mbuildId(name),
            get title() { return mbuildTitle(name) },
            pin: 'mBuild',
            type: 'input',
            listeners: listeners.map(([suffix, min, max, value, unit, label]) => ({ suffix, default: value, unit, color: "#f9d142", title: label || undefined })),
            picture: "Transparent.png",
            animate: function (Animator) {
                $(Animator.valueId).text(Animator.value);
            }
        })),
        ...MBUILD_SIM_OUTPUTS.map((name) => ({
            regex: new RegExp('cyberpi\\.' + name + '\\.'),
            id: mbuildId(name),
            get title() { return mbuildTitle(name) },
            pin: 'mBuild',
            type: 'output',
            value: ""
        })),
        /* AI Camera 2.0 */
        {
            regex: /mbuild\.ai_camera\./,
            id: 'mbuild-aicamera',
            get title() { return Blockly.Msg['SUBCATEGORY_AICAMERA'] || 'AI Camera 2.0' },
            pin: 'mBuild',
            type: 'input',
            listeners: AICAMERA_SIM_INPUTS.map(([suffix, min, max, value, unit, label]) => ({ suffix, default: value, unit, color: "#f9d142", title: label })),
            picture: "Transparent.png",
            animate: function (Animator) {
                $(Animator.valueId).text(Animator.value);
            }
        },
        {
            regex: /mbuild\.ai_camera\./,
            id: 'mbuild-aicamera-state',
            get title() { return (Blockly.Msg['SUBCATEGORY_AICAMERA'] || 'AI Camera 2.0') + ' - mode' },
            pin: 'mBuild',
            type: 'output',
            value: ""
        },
        /* CyberPi motion sensing */
        {
            regex: /cyberpi\.(is_(tilt\w*|face\w*|stand|handstand)|get_(pitch|roll|yaw)|reset_yaw)\(|event\.is_(tilt|face)/,
            id: "cyberpi-motion",
            get title() { return i18next.t('code.simulator.modules.groveTilt') },
            pin: 'CyberPi',
            type: 'input',
            listeners: ['roll', 'pitch', 'yaw'].map((angle) => ({
                suffix: '_' + angle,
                default: 0,
                unit: '°',
                color: "#f9d142",
                get title() { return i18next.t('code.simulator.modules.' + angle) }
            })),
            picture: "gyroscope.png",
            animate: function (Animator) {
                $(Animator.valueId).text(Animator.value);
            }
        },
        {
            regex: /cyberpi\.(is_shake|get_shakeval)\(|event\.is_shake|'shake_val'/,
            id: "cyberpi-shake",
            get title() { return i18next.t('code.simulator.modules.shake') },
            pin: 'CyberPi',
            type: 'input',
            listeners: [{
                default: 0,
                unit: '',
                color: "#f9d142",
                suffix: ""
            }],
            picture: "Accélerateur.png",
            pictureAnimation: "Accelérateur-animation.png",
            animate: function (Animator) {
                Animator.rotate(0, 100);
            }
        },
        {
            regex: /cyberpi\.(is_wave\w+|get_wave_\w+)\(|event\.is_wave/,
            id: "cyberpi-wave",
            get title() { return i18next.t('code.simulator.modules.motionDetection') },
            pin: 'CyberPi',
            type: 'input',
            listeners: [{
                suffix: "_angle",
                default: 0,
                unit: '°',
                color: "#f9d142",
                get title() { return i18next.t('code.simulator.modules.direction') }
            }, {
                suffix: "_speed",
                default: 0,
                unit: '',
                color: "#f9d142",
                title: "0-100"
            }],
            picture: "Accélerateur.png",
            animate: function (Animator) {
                $(Animator.valueId).text(Animator.value);
            }
        },
        {
            regex: /is_freefall/,
            id: "cyberpi-freefall",
            get title() { return i18next.t('code.simulator.modules.freeFall') },
            pin: 'CyberPi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#000000",
                suffix: "_v"
            }],
            releaser: true,
            class: "button",
            picture: "Accélerateur.png",
            pictureAnimation: "Accelérateur-animation.png",
            animate: function (Animator) {
                Animator.rotate(0, 1, Animator.value ? "ON" : "OFF");
            }
        },
        {
            regex: /cyberpi\.(get_gyro|get_rotation|reset_rotation|is_(anti)?clockwise)\(|event\.is_(anti)?clockwise/,
            id: "cyberpi-gyro",
            get title() { return i18next.t('code.simulator.modules.gyroscopeDps') },
            pin: 'CyberPi',
            type: 'input',
            listeners: ['x', 'y', 'z'].map((axis) => ({
                suffix: '_' + axis,
                default: 0,
                unit: '°/s',
                color: "#f9d142",
                get title() { return i18next.t('code.simulator.modules.axis', { axis }) }
            })),
            picture: "gyroscope.png",
            animate: function (Animator) {
                $(Animator.valueId).text(Animator.value);
            }
        },
        {
            regex: /cyberpi\.get_acc\(/,
            id: "cyberpi-acc",
            get title() { return i18next.t('code.simulator.modules.accelerometer') },
            pin: 'CyberPi',
            type: 'input',
            listeners: ['x', 'y', 'z'].map((axis) => ({
                suffix: '_' + axis,
                default: axis == 'z' ? -9.8 : 0,
                unit: 'm/s²',
                color: "#f9d142",
                get title() { return i18next.t('code.simulator.modules.axis', { axis }) }
            })),
            picture: "Accélerateur.png",
            pictureAnimation: "Accelérateur-animation.png",
            animate: function (Animator) {
                Animator.rotate(-20, 20);
            }
        },
        {
            regex: /mbot2./,
            id: "mBot2-motorLeft",
            get title() { return i18next.t('code.simulator.modules.motorLeft') },
            pin: 'mBot2',
            type: 'output',
            value: 0,
            picture: "Roue.png",
            pictureAnimation: "Roue-animation.png"
        },
        {
            regex: /mbot2./,
            id: "mBot2-motorRight",
            get title() { return i18next.t('code.simulator.modules.motorRight') },
            pin: 'mBot2',
            type: 'output',
            value: 0,
            picture: "Roue.png",
            pictureAnimation: "Roue-animation.png"
        },
        {
            regex: /mbot2\.led_\w+\(/,
            id: "mbot2-ledstrip",
            get title() { return i18next.t('code.simulator.modules.neopixel') },
            pin: 'S1 / S2',
            type: 'output',
            value: ""
        },
        {
            regex: /mbot2\.read_(digital|analog)\(/,
            id: "mbot2-pins",
            get title() { return i18next.t('code.simulator.modules.digitalRead') + ' / ' + i18next.t('code.simulator.modules.analogRead') },
            pin: 'S1 / S2',
            type: 'input',
            listeners: [
                ...['S1', 'S2'].map((port) => ({ suffix: '_d' + port, default: 0, unit: '', color: "#000000", title: port + ' (0/1)' })),
                ...['S1', 'S2'].map((port) => ({ suffix: '_a' + port, default: 0, unit: 'V', color: "#f9d142", title: port + ' (V)' }))
            ],
            picture: "Transparent.png",
            animate: function (Animator) {
                $(Animator.valueId).text(Animator.value);
            }
        },
        {
            regex: /mbot2\.(write_digital|set_pwm)\(/,
            id: "mbot2-pinsOut",
            get title() { return i18next.t('code.simulator.modules.digitalWrite') },
            pin: 'S1 / S2',
            type: 'output',
            value: ""
        },
        {
            regex: /Servo on S([0-4]{1,1})/,
            id: "servo",
            get title() { return i18next.t('code.simulator.modules.servoMotor') },
            pin: 'pin n°',
            pins: 'mbot2',
            type: 'output',
            class: 'servo',
            codeFlag: 'Servo',
            value: 0,
            picture: "Servo.png",
            pictureAnimation: "Servo-animation.png",
            animate: function (Animator) {
                $(Animator.valueId).html(Math.round(Animator.value) + " °");
                $(Animator.animId).css("transform", "rotate(" + Animator.value + "deg)");
            }
        },
        {
            id: "mbuild-ultrasonic",
            get title() { return i18next.t('code.simulator.modules.ultrasonic') },
            // mBuild modules of different types share the same index on the chain
            multiple: ['mbuildFinder-left2', 'mbuildFinder-right2', 'mbuildFinder-left1', 'mbuildFinder-right1'],
            pin: 'pin n°',
            pins: 'digital',
            type: 'input',
            codeFlag: 'Ultrasonic',
            listeners: [{
                default: 20,
                unit: 'cm',
                color: "#f9d142 ",
                suffix: "_d",
                get title() { return i18next.t('code.simulator.modules.distance') }
            }, {
                suffix: "_t",
                default: 1166,
                unit: 'μs',
                color: "#f9d142",
                get title() { return i18next.t('code.simulator.modules.duration') }
            }],
            class: 'ultrasonic',
            picture: "Ultrason.png",
            pictureAnimation: "Ultrason-animation.png",
            animate: function (Animator) {
                const callbackAnim = (value) => Animator.opacity(14575, 0, text = value);
                const t = Animator.value;
                Animator.updateListeners({
                    "_d": roundFloat(343 * t / 1e6 / 2 * 100, 1),
                    "_t": t
                }, callbackAnim);
            }
        },
        {
            id: "mbuildFinder-left2",
            get title() { return i18next.t('code.simulator.modules.linePosition', { position: 'L2' }) },
            pin: 'pin n°',
            pins: 'digital',
            type: 'input',
            codeFlag: 'Line Finder',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#000000",
                suffix: "_v"
            }],
            multiple: ['mbuildFinder-right1', 'mbuildFinder-right2', 'mbuildFinder-left1', 'mbuild-ultrasonic'],
            picture: "Capteur-ligne-line.svg",
            pictureAnimation: "Capteur-ligne-anim.png",
            animate: function (Animator) {
                Animator.translation('digital');
            }
        },
        {
            id: "mbuildFinder-right2",
            get title() { return i18next.t('code.simulator.modules.linePosition', { position: 'R2' }) },
            pin: 'pin n°',
            pins: 'digital',
            type: 'input',
            codeFlag: 'Line Finder',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#000000",
                suffix: "_v"
            }],
            multiple: ['mbuildFinder-left1', 'mbuildFinder-left2', 'mbuildFinder-right1', 'mbuild-ultrasonic'],
            picture: "Capteur-ligne-line.svg",
            pictureAnimation: "Capteur-ligne-anim.png",
            animate: function (Animator) {
                Animator.translation('digital');
            }
        },
        {
            id: "mbuildFinder-left1",
            get title() { return i18next.t('code.simulator.modules.linePosition', { position: 'L1' }) },
            pin: 'pin n°',
            pins: 'digital',
            type: 'input',
            codeFlag: 'Line Finder',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#000000",
                suffix: "_v"
            }],
            multiple: ['mbuildFinder-right1', 'mbuildFinder-right2', 'mbuildFinder-left2', 'mbuild-ultrasonic'],
            picture: "Capteur-ligne-line.svg",
            pictureAnimation: "Capteur-ligne-anim.png",
            animate: function (Animator) {
                Animator.translation('digital');
            }
        },
        {
            id: "mbuildFinder-right1",
            get title() { return i18next.t('code.simulator.modules.linePosition', { position: 'R1' }) },
            pin: 'pin n°',
            pins: 'digital',
            type: 'input',
            codeFlag: 'Line Finder',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#000000",
                suffix: "_v"
            }],
            multiple: ['mbuildFinder-left1', 'mbuildFinder-left2', 'mbuildFinder-right2', 'mbuild-ultrasonic'],
            picture: "Capteur-ligne-line.svg",
            pictureAnimation: "Capteur-ligne-anim.png",
            animate: function (Animator) {
                Animator.translation('digital');
            }
        },
    ]
}