Simulator.Mosaic.BOARD_HEADER =
    `<object id="board-viewer" type="image/svg+xml" role="img" aria-labelledby="title-board"></object>
<canvas class="canvas-steami-screen" width='128' height='128'></canvas>`;

Simulator.Mosaic.pin_regex = /P[0-9]{1,2}/;

Simulator.Mosaic.getPinDef = (pin, mod) => {
    return {
        name: pin,
        id: pin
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
    'src/lib/neopixel.js': Simulator.PATH_LIB_COMMON + 'micropython/neopixel.js',
    'src/lib/gc.js': Simulator.PATH_LIB_COMMON + 'micropython/gc.js',
    'src/lib/onewire.js': Simulator.PATH_LIB_COMMON + 'micropython/onewire.js',
    'src/lib/dht.js': Simulator.PATH_LIB_COMMON + 'stm32/micropython/dht.js',
    // js specific board libraries
    'src/lib/machine.js': Simulator.PATH_LIB.replace('steami', 'wb55') + 'micropython/machine.js',
    'src/lib/pyb.js': Simulator.PATH_LIB.replace('steami', 'wb55') + 'micropython/pyb.js',
    'src/lib/bluetooth.js': Simulator.PATH_LIB.replace('steami', 'wb55') + 'micropython/bluetooth.js',
    'src/lib/ubluetooth.js': Simulator.PATH_LIB.replace('steami', 'wb55') + 'micropython/bluetooth.js',
    'src/lib/stm32_ble_uart.js': Simulator.PATH_LIB.replace('steami', 'wb55') + 'bluetooth/stm32_ble_uart.js',
    'src/lib/dht.js': Simulator.PATH_LIB_COMMON + 'stm32/micropython/dht.js',
    'src/lib/stm32_donutbot.js': Simulator.PATH_LIB + 'donutbot/stm32_donutbot.js',
    // js grove libraries
    'src/lib/stm32_lcd_i2c.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_lcd_i2c.js',
    'src/lib/stm32_tm1637.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_tm1637.js',
    'src/lib/stm32_vl53l0x.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_vl53l0x.js',
    'src/lib/stm32_dht.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_dht.js',
    'src/lib/stm32_sgp30.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_sgp30.js',
    'src/lib/stm32_scd30.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_scd30.js',
    'src/lib/stm32_hm330x.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_hm330x.js',
    'src/lib/stm32_bmp280.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_bmp280.js',
    'src/lib/stm32_gas.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_gas.js',
    'src/lib/stm32_si1145.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_si1145.js',
    'src/lib/stm32_chainableLED.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_chainableLED.js',
    'src/lib/stm32_ssd1306.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_ssd1306.js',
    'src/lib/stm32_rgb_led_matrix.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_rgb_led_matrix.js',
    'src/lib/stm32_my9221.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_my9221.js',
    'src/lib/stm32_driverAT.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_driverAT.js',
    'src/lib/stm32_LoRa.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_LoRa.js',
    'src/lib/stm32_ds18x20.js': Simulator.PATH_LIB_COMMON + 'stm32/grove/stm32_ds18x20.js',
    // js HT16K33 libraries
    'src/lib/stm32_ht16k33.js': Simulator.PATH_LIB_COMMON + 'stm32/HT16K33/stm32_ht16k33.js',
    'src/lib/stm32_ht16k33matrix.js': Simulator.PATH_LIB_COMMON + 'stm32/HT16K33/stm32_ht16k33matrix.js',
    // js infrared libraries
    'src/lib/stm32_ir_receiver.js': Simulator.PATH_LIB_COMMON + 'stm32/infrared/stm32_ir_receiver.js',
    'src/lib/stm32_nec.js': Simulator.PATH_LIB_COMMON + 'stm32/infrared/stm32_nec.js',
    // js steami libraries
    'src/lib/ssd1327.js': Simulator.PATH_LIB + 'steami/ssd1327.js',
    'src/lib/hts221.js': Simulator.PATH_LIB + 'steami/HTS221.js',
    'src/lib/vl53l1x.js': Simulator.PATH_LIB + 'steami/vl53l1x.js',
    'src/lib/bq27441.js': Simulator.PATH_LIB + 'steami/bq27441.js',
    'src/lib/wsen_hids.js': Simulator.PATH_LIB + 'steami/wsen_hids.js',
    'src/lib/wsen_pads.js': Simulator.PATH_LIB + 'steami/wsen_pads.js',
    'src/lib/lis2mdl.js': Simulator.PATH_LIB + 'steami/lis2mdl.js',
    'src/lib/ism330dl.js': Simulator.PATH_LIB + 'steami/ism330dl.js',
    'src/lib/mcp23009e/__init__.js': Simulator.PATH_LIB + 'steami/mcp23009e/__init__.js',
    'src/lib/mcp23009e/const/__init__.js': Simulator.PATH_LIB + 'steami/mcp23009e/const/__init__.js',
    'src/lib/apds9960/__init__.js': Simulator.PATH_LIB + 'steami/apds9960/__init__.js',
    'src/lib/apds9960/const/__init__.js': Simulator.PATH_LIB + 'steami/apds9960/const/__init__.js',
};

Simulator.Mosaic.addSpecificInitializations = async function () {
    await Simulator.waitBoardViewer();
    const board = document.getElementById("board-viewer").contentDocument;
    if (board !== null) {
        const up = 'translate(0px, -3px)',
            down = 'translate(0px, 0px)';

        const playButtonAnimation = function (id, animation) {
            var button = board.querySelector("#" + id);
            if (button !== null) {
                button.style.transform = animation;
            }
        };
        const buttons_id = ['a', 'b', 'menu'];
        for (const id of buttons_id) {
            let button = board.querySelector("#button-" + id);
            if (button != null) {
                button.addEventListener("mousedown", function () {
                    playButtonAnimation('ellipse_top-' + id, down);
                    $('#steami-' + id + '-button_slider').slider('value', 1);
                });
                button.addEventListener("mouseup", function () {
                    playButtonAnimation('ellipse_top-' + id, up);
                    $('#steami-' + id + '-button_slider').slider('value', 0);
                });
                button.addEventListener("touchstart", function () {
                    playButtonAnimation('ellipse_top-' + id, down);
                    $('#steami-' + id + '-button_slider').slider('value', 1);
                });
                button.addEventListener("touchend", function () {
                    playButtonAnimation('ellipse_top-' + id, up);
                    $('#steami-' + id + '-button_slider').slider('value', 0);
                });
            }
        }

    }
};

Simulator.Mosaic.addSpecificSkulptFunctions = function () {

    // ultrasonic

    Sk.builtins.grove_getUltrasonicData = function (Pin, data, timeout_us) {
        Sk.builtin.pyCheckArgsLen("grove_getUltrasonicData", arguments.length, 1, 3);
        Sk.builtin.pyCheckType("data", "string", Sk.builtin.checkString(data));
        Sk.builtin.pyCheckType("timeout_us", "integer", Sk.builtin.checkInt(timeout_us));
        const duration = $('#ultrasonic_' + Pin.pin + '_slider_d').slider('option', 'value');
        if (data.v == 'distance') {
            return new Sk.builtin.float_(roundFloat(Simulator.Mosaic.grove.calculs.getDistance(duration), 2));
        } else if (data.v == 'duration') {
            return new Sk.builtin.float_(duration);
        } else {
            throw new Sk.builtin.ValueError("Data option '" + data.v + "' is not valid");
        }
    };
    Sk.builtins.grove_getUltrasonicData.co_varnames = ['pinNumber', 'data', 'timeout_us'];
    Sk.builtins.grove_getUltrasonicData.$defaults = [new Sk.builtin.str('distance'), new Sk.builtin.int_(30000)];

    Sk.builtins.hcsr04_getUltrasonicData = function (trig, echo, data, timeout_us) {
        if (trig !== undefined && echo !== undefined) {
            $("#read-digital_" + echo.pin).hide();
            Sk.builtin.pyCheckArgsLen("hcsr04_getUltrasonicData", arguments.length, 2, 4);
            Sk.builtin.pyCheckType("data", "string", Sk.builtin.checkString(data));
            Sk.builtin.pyCheckType("timeout_us", "integer", Sk.builtin.checkInt(timeout_us));
            const pins = Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()];
            const id = '#hcsr04_' + trig.pin;
            if (trig.pin == echo.pin) {
                throw new Sk.builtin.AttributeError('[HCSR04] trig and echo cannot be on same pin (' + pins.find(p => p[1] == 'p' + trig.pin)[0] + ')');
            }
            const duration = $(id + '_slider_d').slider('option', 'value');
            if (data.v == 'distance') {
                return new Sk.builtin.float_(roundFloat(Simulator.Mosaic.grove.calculs.getDistance(duration), 2));
            } else if (data.v == 'duration') {
                return new Sk.builtin.float_(roundFloat(duration, 1));
            } else {
                throw new Sk.builtin.ValueError("Data option '" + data.v + "' is not valid");
            }
        } else {
            throw new Sk.builtin.ValueError("Pin '" + trig.pin + "' or '" + echo.pin + "' is not valid");
        }
    };
    Sk.builtins.hcsr04_getUltrasonicData.co_varnames = ['trig', 'echo', 'data', 'timeout_us'];
    Sk.builtins.hcsr04_getUltrasonicData.$defaults = [new Sk.builtin.str('distance'), new Sk.builtin.int_(30000)];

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

// STM32
Simulator.Mosaic.groveRegex = {
    // digital readers
    "read-digital": /(pyb.|machine.|)Pin\(\'(P[0-9]{1,2})\',( |)(pyb.|machine.|)Pin.IN(?!, id=.*)(,|\))/gi,
    // analog readers
    "read-analog": /(pyb.|)ADC\(\'(A[0-9]{1,2})\'\)/gi,
    // digital writers
    "write-digital": /(pyb.|machine.|)Pin\(\'(P[0-9]{1,2})\',( |)(pyb.|machine.|)Pin.OUT(?!, id=.*)(,|\))/gi,
    // pwm
    "pwm": /(pyb.|machine.|)Pin\(\'(P[0-9]{1,2})\',( |)(pyb.|machine.|)Pin.OUT_PP(,|\))/gi,
    // I2C modules
    "lcdGrove": /(.|)LCD1602\(/gi,
    "oled": /(.|)SSD1306_I2C\(./gi,
    "sgp30": /(.|)SGP30\(/gi,
    "multichannel": /(.|)GAS\(/gi,
    "scd30-co2": /scd30_read\(0\)/gi,
    "scd30-temp": /scd30_read\(1\)/gi,
    "scd30-hum": /scd30_read\(2\)/gi,
    "multichannelV2": /(.|)GAS_GMXXX\(/gi,
    "hm330x": /(.|)HM330X\(/g,
    "bmp280-temp": /bmp280\.temperature\(\)/gi,
    "bmp280-press": /bmp280\.(pressure|altitude)\(\)/gi,
    "bmp280-alt": /bmp280\.(pressure|altitude)\(\)/gi,
    "si1145": /(.|)SI1145\(/gi,
    "vl53l0x": /(.|)VL53L0X\(/gi,
    "LEDMatrix": /(.|)HT16K33Matrix\(/gi,
    "RGBLEDMatrix": /(.|)GroveTwoRGBLedMatrix\(/gi,
    // Pins on module - inputs
    "gps": /Pin\('(P[0-9]{1,2})',( |)(mode=|)(machine.|pyb.|)Pin.IN, id="gps"/gi,
    // Pins on module - outputs
    "openlog": /Pin\('(P[0-9]{1,2})',( |)(mode=|)(machine.|pyb.|)Pin.IN, id="openlog"/gi,
    "RGBLed": /CHAINABLE_LED_COUNT_((A|D|)[0-9]{1,2})( |)=/gi,
    "LoRa": /(from stm32_LoRa)/gi
};


Simulator.Mosaic.specific = {

    extractPin: {
        'read-digital': (str) => str.split(',')[0].split('Pin(')[1].replace(/'/gi, ""),
        'write-digital': (str) => str.split(',')[0].split('Pin(')[1].replace(/'/gi, ""),
        'pwm': (str) => str.split(',')[0].split('Pin(')[1].replace(/'/gi, "")
    },

    setLed: function (state, selector, specificClass) {
        const board = document.getElementById("board-viewer").contentDocument;
        if (board != null) {
            let led = board.querySelector("#" + selector + " path"),
                border = board.querySelector("#" + selector + " rect");
            if (led != null && border != null) {
                if (state) {
                    led.classList.add(specificClass);
                    border.classList.add(specificClass);
                } else {
                    led.classList.remove(specificClass);
                    border.classList.remove(specificClass);
                }
            }
        }
    },

    createSliders: function () {
        // Grove sliders
        $('#vl53l0x_slider,' +
            '#vl53l1x_slider').slider({
                min: 50,
                max: 8200,
                value: 500
            });
        $('#colorSensor_slider_r,' +
            '#colorSensor_slider_g,' +
            '#colorSensor_slider_b').slider({
                min: 0,
                max: 255,
                value: 0
            });
        $('#steami-a-button_slider,' +
            '#steami-b-button_slider,' +
            '#steami-menu-button_slider,' +
            '#steami-up-button_slider,' +
            '#steami-down-button_slider,' +
            '#steami-left-button_slider,' +
            '#steami-right-button_slider').slider({
                min: 0,
                max: 1,
                value: 0
            });

        $('#hts221-temp_slider').slider({
            min: -40,
            max: 120,
            value: 20,
            step: 0.01
        });

        $('#hts221-hum_slider').slider({
            min: 0,
            max: 100,
            value: 50,
            step: 0.01
        });

        $('#apds9960-light_slider').slider({ min: 0, max: 1000, value: 100 });
        // other sensors of the board
        const range = (selector, min, max, value, step = 1) => $(selector).slider({ min, max, value, step });
        range('#bq27441_slider_soc', 0, 100, 80);
        range('#bq27441_slider_v', 3000, 4200, 3900);
        range('#bq27441_slider_i', -1000, 1000, 0);
        range('#wsen-hids_slider_hum', 0, 100, 50, 0.1);
        range('#wsen-hids_slider_temp, #wsen-pads_slider_temp, #lis2mdl-temp_slider, #ism330dl-temp_slider', -40, 85, 20, 0.1);
        range('#wsen-pads_slider_p', 260, 1260, 1013, 0.1);
        range('#lis2mdl_slider_x, #lis2mdl_slider_y, #lis2mdl_slider_z', -100, 100, 0, 0.1);
        range('#ism330dl-acc_slider_x, #ism330dl-acc_slider_y, #ism330dl-acc_slider_z', -2, 2, 0, 0.01);
        range('#ism330dl-gyro_slider_x, #ism330dl-gyro_slider_y, #ism330dl-gyro_slider_z', -250, 250, 0);
        $('#apds9960-proximity_slider').slider({ min: 0, max: 255, value: 0 });
    },

    calculs: {
        getServoAngle(duty) {
            return (duty / PWM_MAX_DUTY * 100 - 3) * 180 / (12.5 - 3) - 90;
        },
        getServoSpeed(duty) {
            const GAP = -10;
            if (duty == 0) {
                return 0;
            }
            return 100 * ((duty / PWM_MAX_DUTY * 100 - 3) * 2 / (12.5 - 3) - 2 + GAP / 90);
        }
    },

    definitions: [
        // STM32 modules
        {
            regex: /LED\(3\)/gi,
            id: "stm32-led1",
            get title() { return i18next.t('code.simulator.modules.ledBlue') },
            pin: 'STeaMi',
            type: 'output',
            value: 0,
            picture: "LED.png",
            pictureAnimation: "LED-animation.png",
            animate: function (Animator) {
                Animator.led();
                Simulator.Mosaic.specific.setLed(Animator.value, "LED_BLUE", "cls-12");
            }
        },
        {
            regex: /LED\(2\)/gi,
            id: "stm32-led2",
            get title() { return i18next.t('code.simulator.modules.ledGreen') },
            pin: 'STeaMi',
            type: 'output',
            value: 0,
            picture: "LED.png",
            pictureAnimation: "LED-animation.png",
            animate: function (Animator) {
                Animator.led();
                Simulator.Mosaic.specific.setLed(Animator.value, "LED_GREEN", "cls-9");
            }
        },
        {
            regex: /LED\(1\)/gi,
            id: "stm32-led3",
            get title() { return i18next.t('code.simulator.modules.ledRed') },
            pin: 'STeaMi',
            type: 'output',
            value: 0,
            picture: "LED.png",
            pictureAnimation: "LED-animation.png",
            animate: function (Animator) {
                Animator.led();
                Simulator.Mosaic.specific.setLed(Animator.value, "LED_RED", "cls-17");
            }
        },
        {
            regex: /.(RTC|datetime)\(/gi,
            id: "rtc",
            get title() { return i18next.t('code.simulator.modules.clock') },
            pin: 'STM32',
            type: 'output',
            value: "",
            picture: null
        },
        {
            regex: /Pin\('(D[0-9]{1,2})',( |)(mode=|)(machine.|pyb.|)Pin.IN,( |)id="bluetooth"/gi,
            id: "bluetooth",
            title: "Bluetooth",
            pin: 'UART',
            codeFlag: 'Bluetooth',
            type: 'output',
            value: "",
            picture: ""
        },
        {
            regex: /pyb\.Pin\(\'A_BUTTON\'\)/,
            id: "steami-a-button",
            get title() { return i18next.t('code.simulator.modules.buttonName', { name: 'A' }) },
            pin: 'STeaMi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#1a6da8",
                title: "",
                suffix: ""
            }],
            class: "button",
            picture: "Bouton.png",
            pictureAnimation: "Bouton-animation.png",
            pictureInteraction: "buttonPush",
            animate: function (Animator) {
                Animator.button();
            }
        },
        {
            regex: /pyb\.Pin\(\'B_BUTTON\'\)/,
            id: "steami-b-button",
            get title() { return i18next.t('code.simulator.modules.buttonName', { name: 'B' }) },
            pin: 'STeaMi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#1a6da8",
                title: "",
                suffix: ""
            }],
            class: "button",
            picture: "Bouton.png",
            pictureAnimation: "Bouton-animation.png",
            pictureInteraction: "buttonPush",
            animate: function (Animator) {
                Animator.button();
            }
        },
        {
            regex: /pyb\.Pin\(\'MENU_BUTTON\'\)/,
            id: "steami-menu-button",
            get title() { return i18next.t('code.simulator.modules.buttonMenu') },
            pin: 'STeaMi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#1a6da8",
                title: "",
                suffix: ""
            }],
            class: "button",
            picture: "Bouton.png",
            pictureAnimation: "Bouton-animation.png",
            pictureInteraction: "buttonPush",
            animate: function (Animator) {
                Animator.button();
            }
        },
        {
            regex: /readSteamiButton\(\'UP_BUTTON\'\)/,
            id: "steami-up-button",
            get title() { return i18next.t('code.simulator.modules.buttonUp') },
            pin: 'STeaMi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#1a6da8",
                title: "",
                suffix: ""
            }],
            class: "button",
            picture: "Bouton.png",
            pictureAnimation: "Bouton-animation.png",
            pictureInteraction: "buttonPush",
            animate: function (Animator) {
                Animator.button();
            }
        }

        ,
        {
            regex: /readSteamiButton\(\'DOWN_BUTTON\'\)/,
            id: "steami-down-button",
            get title() { return i18next.t('code.simulator.modules.buttonDown') },
            pin: 'STeaMi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#1a6da8",
                title: "",
                suffix: ""
            }],
            class: "button",
            picture: "Bouton.png",
            pictureAnimation: "Bouton-animation.png",
            pictureInteraction: "buttonPush",
            animate: function (Animator) {
                Animator.button();
            }
        },
        {
            regex: /readSteamiButton\(\'LEFT_BUTTON\'\)/,
            id: "steami-left-button",
            get title() { return i18next.t('code.simulator.modules.buttonLeft') },
            pin: 'STeaMi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#1a6da8",
                title: "",
                suffix: ""
            }],
            class: "button",
            picture: "Bouton.png",
            pictureAnimation: "Bouton-animation.png",
            pictureInteraction: "buttonPush",
            animate: function (Animator) {
                Animator.button();
            }
        },
        {
            regex: /readSteamiButton\(\'RIGHT_BUTTON\'\)/,
            id: "steami-right-button",
            get title() { return i18next.t('code.simulator.modules.buttonRight') },
            pin: 'STeaMi',
            type: 'input',
            listeners: [{
                default: "OFF",
                unit: '',
                color: "#1a6da8",
                title: "",
                suffix: ""
            }],
            class: "button",
            picture: "Bouton.png",
            pictureAnimation: "Bouton-animation.png",
            pictureInteraction: "buttonPush",
            animate: function (Animator) {
                Animator.button();
            }
        },
        {
            regex: /hts\.temperature\(\)/gi,
            id: "hts221-temp",
            get title() { return 'HTS221 - ' + i18next.t('code.simulator.modules.temperature') },
            pin: 'I2C',
            type: 'input',
            listeners: [{
                suffix: "",
                default: 20,
                unit: '°C',
                color: "#f8a10f"
            }],
            multiple: ['hts221-hum'],
            class: 'gauge',
            picture: "Temperature-Pression-Altitude.png",
            pictureAnimation: "Temperature-animation.png",
            animate: function (Animator) {
                Animator.gauge();
            }
        },
        {
            regex: /hts\.humidity\(\)/gi,
            id: "hts221-hum",
            get title() { return 'HTS221 - ' + i18next.t('code.simulator.modules.humidity') },
            pin: 'I2C',
            type: 'input',
            listeners: [{
                suffix: "",
                default: 50,
                unit: '%',
                color: "#1a6da8",
            }],
            multiple: ['hts221-temp'],
            class: 'cloud',
            picture: "CO2-COV.png",
            pictureAnimation: "cloud-animation.png",
            animate: function (Animator) {
                Animator.opacity(0, 100);
            }
        },
        {
            regex: /vl53l1x\.read\(\)/gi,
            id: "vl53l1x",
            get title() { return 'VL53L1X - ' + i18next.t('code.simulator.modules.distance') },
            pin: 'I2C',
            type: 'input',
            listeners: [{
                default: 500,
                unit: 'mm',
                color: "#f9d142 ",
                suffix: "",
                title: ""
            }],
            class: 'ultrasonic',
            picture: "Ultrason.png",
            pictureAnimation: "Ultrason-animation.png",
            animate: function (Animator) {
                Animator.opacity(30, 1000);
            }
        },
        {
            regex: /apds\.ambient_light\(\)/,
            id: "apds9960-light",
            get title() { return 'APDS9960 - ' + i18next.t('code.simulator.modules.brightness') },
            pin: 'I2C',
            type: 'input',
            listeners: [{ default: 100, unit: '', color: "#f9d142", suffix: "", title: "" }],
            picture: "Luminosité.png",
            pictureAnimation: "Luminosité-animation.png",
            animate: function (Animator) {
                Animator.opacity(0, 1000);
            }
        },
        {
            regex: /apds\.proximity\(\)/,
            id: "apds9960-proximity",
            get title() { return 'APDS9960 - ' + i18next.t('code.simulator.modules.proximity') },
            pin: 'I2C',
            type: 'input',
            listeners: [{ default: 0, unit: '', color: "#2D82E1", suffix: "", title: "" }],
            pictureAnimation: "Transparent.png",
            animate: Animator => $(Animator.valueId).html(Animator.value)
        },
        // other sensors of the board: one slider per value
        ...[
            { regex: /bq\.\w+\(\)/, id: 'bq27441', title: ['BQ27441', 'battery'], listeners: [['_soc', 80, '%'], ['_v', 3900, 'mV'], ['_i', 0, 'mA']] },
            { regex: /hids\.read_one_shot\(\)/, id: 'wsen-hids', title: ['WSEN-HIDS', 'humidity'], listeners: [['_hum', 50, '%'], ['_temp', 20, '°C']] },
            { regex: /pads\.read\(\)/, id: 'wsen-pads', title: ['WSEN-PADS', 'pressure'], listeners: [['_p', 1013, 'hPa'], ['_temp', 20, '°C']] },
            { regex: /lis2mdl\.magnetic_field_ut\(\)/, id: 'lis2mdl', title: ['LIS2MDL', 'magneticField'], listeners: [['_x', 0, 'µT'], ['_y', 0, 'µT'], ['_z', 0, 'µT']] },
            { regex: /lis2mdl\.temperature\(\)/, id: 'lis2mdl-temp', title: ['LIS2MDL', 'temperature'], listeners: [['', 20, '°C']] },
            { regex: /ism330dl\.acceleration_g\(\)/, id: 'ism330dl-acc', title: ['ISM330DL', 'accelerometer'], listeners: [['_x', 0, 'g'], ['_y', 0, 'g'], ['_z', 0, 'g']] },
            { regex: /ism330dl\.gyroscope_dps\(\)/, id: 'ism330dl-gyro', title: ['ISM330DL', 'gyroscope'], listeners: [['_x', 0, '°/s'], ['_y', 0, '°/s'], ['_z', 0, '°/s']] },
            { regex: /ism330dl\.temperature\(\)/, id: 'ism330dl-temp', title: ['ISM330DL', 'temperature'], listeners: [['', 20, '°C']] },
        ].map(sensor => ({
            regex: sensor.regex,
            id: sensor.id,
            get title() { return sensor.title[0] + ' - ' + i18next.t('code.simulator.modules.' + sensor.title[1]) },
            pin: 'I2C',
            type: 'input',
            listeners: sensor.listeners.map(([suffix, value, unit]) => ({ suffix, default: value, unit, color: "#f9d142", title: suffix.replace('_', '') })),
            pictureAnimation: "Transparent.png",
            animate: Animator => $(Animator.valueId).html(Animator.value)
        })),
    ]
};
