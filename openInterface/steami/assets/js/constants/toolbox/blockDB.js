/**
 * Database of defaut blocks in STM32 toolbox.
 * There is only the blocks which require default inputs.
 */

const TOOLBOXES_BLOCKS_CONTENT = {
    /**
     * Get the xml block database.
     * @returns {Object}
     */
    get: function () {
        return {

            /** steami default blocks */

            // display - steami
            "display_steami_circle": this.Set.number("X", 0) + this.Set.number("Y", 0) + this.Set.number("RADIUS", 10),
            "display_steami_rectangle": this.Set.number("X", 0) + this.Set.number("Y", 0) + this.Set.number("WIDTH", 20) + this.Set.number("HEIGHT", 10),
            "display_steami_title": this.Set.text("TEXT"),
            "display_steami_scroll": this.Set.text("TEXT", "Bonjour !"),
            "display_steami_value": this.Set.number("VALUE", 0) + this.Set.text("UNIT"),
            "display_steami_gauge": this.Set.number("VALUE", 0) + this.Set.number("MIN", 0) + this.Set.number("MAX", 100),
            "display_steami_subtitle": this.Set.text("TEXT"),
            "display_steami_graph": "<value name='DATA'><block type='lists_create_with'><mutation items='4'></mutation>"
                + this.Set.number("ADD0", 10) + this.Set.number("ADD1", 20) + this.Set.number("ADD2", 15)
                + this.Set.number("ADD3", 30) + "</block></value>"
                + this.Set.number("MIN", 0) + this.Set.number("MAX", 100),
            "display_steami_menu": "<value name='ITEMS'><block type='lists_create_with'><mutation items='3'></mutation>"
                + this.Set.text("ADD0", "A") + this.Set.text("ADD1", "B") + this.Set.text("ADD2", "C")
                + "</block></value>" + this.Set.number("SELECTED", 1),
            "display_steami_compass": this.Set.number("HEADING", 45),
            "display_steami_watch": this.Set.number("HOURS", 10) + this.Set.number("MINUTES", 30) + this.Set.number("SECONDS", 15),
            "display_steami_triangle": this.Set.number("X0", 64) + this.Set.number("Y0", 24)
                + this.Set.number("X1", 25) + this.Set.number("Y1", 98)
                + this.Set.number("X2", 103) + this.Set.number("Y2", 98),
            "display_steami_arc": this.Set.number("X", 64) + this.Set.number("Y", 64)
                + this.Set.number("RADIUS", 42) + this.Set.number("START", 0)
                + this.Set.number("SWEEP", 90) + this.Set.number("WIDTH", 2),
            "display_steami_bar": this.Set.number("VALUE", 0) + this.Set.number("MAX", 100),
            "sensors_steami_compassCalibrationOk": this.Set.number("SECONDS", 12),
            "sensors_steami_microphoneBuffer": this.Set.number("SIZE", 1600),
            "sensors_steami_microphoneReadInto": this.Set.valueInput("BUFFER",
                "<shadow type='sensors_steami_microphoneBuffer'>" + this.Set.number("SIZE", 1600) + "</shadow>"),
            "sensors_steami_magnetometerCalibrationOk": this.Set.number("SECONDS", 12),
            "sensors_steami_isNear": this.Set.number("THRESHOLD", 100),
            "io_steami_padWrite": this.Set.number("VALUE", 0),
            "io_steami_exec": this.Set.text("CODE", "print('Hello World')"),
            // Primes of 8 bits: the kit keeps its messages under 128 bytes, and each enciphered character takes at
            // most 6 bytes with them.
            "math_RSA_generate_keys": this.Set.number("PRIME_LENGTH", 8),
            "communication_steami_usb_name": this.Set.text("NAME", "DATA") + this.Set.text("EXT", "CSV"),
            "communication_steami_usb_write": this.Set.text("TEXT"),
            "io_steami_tone": this.Set.number("FREQ", 440) + this.Set.number("DURATION", 250),
            "display_steami_addOledText": this.Set.number("X") + this.Set.number("Y") + this.Set.text("TEXT"),
            "display_steami_textPixels": this.Set.number("X") + this.Set.number("Y") + this.Set.text("TEXT"),
            "display_steami_toPixels": this.Set.number("VALUE", 64),
            "display_steami_textWidth": this.Set.text("TEXT"),
            "math_steami_intDivide": this.Set.number("A", 64) + this.Set.number("B", 2),
            "display_steami_setOledPixel": this.Set.number("X") + this.Set.number("Y") + this.Set.state(),
            "display_steami_drawOledLine": this.Set.number("XA") + this.Set.number("YA", 32) + this.Set.number("XB", 127) + this.Set.number("YB", 32),
            // display - LED
            "display_setGroveSocketLed": this.Set.state(),
            // io - stm32
            "io_pause": this.Set.number("TIME", 1),
            "io_waitUntil": "<value name='UNTIL'><shadow type='logic_compare'>" + this.Set.field("OP", 'EQ') + this.Set.number("B", 1) + "</shadow></value>",
            // io - external modules
            "io_getGroveColoredButton": this.Set.field("PIN", "'P3'"),
            "io_setGroveColoredButton": this.Set.state(),
            "io_getGroveThumbJoystick": this.Set.field("PIN_Y", "'P1'"),
            // io - pins
            "io_writeDigitalPin": this.Set.state(),
            "io_writePwm": this.Set.number("VALUE", 50),
            "io_setPwm": this.Set.number("FREQUENCY", 10),
            "io_getVoltage": this.Set.number("VALUE", 1023),
            // communication - serial connection
            "communication_serialWrite": '<mutation newlines="false"></mutation>' + this.Set.text('TEXT', "{hello}"),
            "communication_graphSerialWrite": "<mutation items='1'></mutation>"
                + "<value name='ADD0'><block type='communication_graphSerialWrite_datasFormat'><field name='NAME'>{data1}</field></block></value>",
            "communication_playComputerFrequency": this.Set.number("FREQUENCY", 440),
            // communication - bluetooth
            "communication_BLE_SendData": this.Set.text('DATA', "{hello}"),
            "communication_steami_radio_config": this.Set.number("GROUP", 0),
            "communication_steami_radio_sendString": this.Set.text("STR", "{radioMessage}"),
            "communication_steami_radio_sendNumber": this.Set.number("N", 1),
            "communication_steami_radio_sendValue": this.Set.text("NAME", "pi") + this.Set.number("VALUE", 3.14),
            "communication_steami_keyFromText": this.Set.text("TEXT", "(3233, 17)"),
            "communication_steami_radio_advertise": this.Set.text("NAME", "STeaMi-A") + this.Set.number("VALUE", 0),
            "communication_steami_radio_interval": this.Set.number("MS", 100),
            "communication_steami_radio_scan": this.Set.number("MS", 200),
            "communication_steami_radio_received": this.Set.text("NAME", "STeaMi-B"),
            "communication_steami_radio_value": this.Set.text("NAME", "STeaMi-B"),
            "communication_steami_radio_rssi": this.Set.text("NAME", "STeaMi-B"),
            "communication_steami_radio_devices": this.Set.text("PREFIX", "STeaMi"),
            "communication_steami_thermometer": this.Set.valueInput("TEMPERATURE", "<block type='sensors_steami_temperature'></block>"),
            "io_steami_setBoardName": this.Set.text("NAME", "STeaMi-1"),
            // sensors - gas
            "sensors_SCD30_forcedCalibration": this.Set.number('DEFAULT', 420),
            // actuators - motors
            // P10 uses TIM16. P7 and P11 share TIM1 with the built-in buzzer.
            "actuators_setServoAngle": this.Set.field("PIN", "'P10'") + this.Set.number("ANGLE", 0),
            "actuators_continuousServo_setSpeed": this.Set.field("PIN", "'P10'") + this.Set.number("SPEED", 100),
            "actuators_setGroveRelayState": this.Set.state(),
            // robots - donutbot
            "robots_donutbot_setGo": this.Set.number("SPEED", 50),
            "robots_donutbot_controlMotor": this.Set.number("SPEED", 50),
            "robots_donutbot_turnTo": this.Set.number("SPEED", 50),
            "robots_donutbot_turnToAngle": this.Set.number("ANGLE", 90) + this.Set.number("SPEED", 50),
            "robots_donutbot_neopixel_setColor": this.Set.number("R", 255) + this.Set.number("G") + this.Set.number("B"),
            "robots_donutbot_neopixel_setPaletteColor": this.Set.colour_picker('#22b573'),
            "robots_donutbot_blinkRobot": this.Set.colour_picker('#ff0000'),
            "robots_donutbot_lineDetectorThreshold": this.Set.number("THRESHOLD", 50),

            /** Python default blocks */

            // logic
            "controls_if": "<value name='IF0'><block type='logic_compare'>" + this.Set.number("B", 1) + "</block></value>",
            "controls_if-else": "<mutation else='1'></mutation><value name='IF0'><block type='logic_compare'>" + this.Set.number("B", 1) + "</block></value>",
            "logic_compare-eq": this.Set.field("OP", 'EQ') + this.Set.number("B", 1),
            "logic_compare-gte": this.Set.field("OP", 'GTE') + this.Set.number("B", 1),
            "logic_compare-lte": this.Set.field("OP", 'LTE') + this.Set.number("B", 1),
            "logic_operation-and": this.Set.field("OP", 'AND'),
            "logic_operation-or": this.Set.field("OP", 'OR'),
            // loop
            "controls_repeat": this.Set.number("TIMES", 10),
            "controls_for": this.Set.number("FROM", 1) + this.Set.number("TO", 10) + this.Set.number("BY", 1),
            // math
            "math_number": this.Set.field("NUM", 42),
            "math_arithmetic-add": this.Set.field("OP", 'ADD') + this.Set.number("B", 1),
            "math_arithmetic-minus": this.Set.field("OP", 'MINUS') + this.Set.number("B", 1),
            "math_arithmetic-multiply": this.Set.field("OP", 'MULTIPLY') + this.Set.number("B", 1),
            "math_arithmetic-divide": this.Set.field("OP", 'DIVIDE') + this.Set.number("B", 1),
            "math_single": this.Set.number("NUM", 9),
            "math_trig": this.Set.number("NUM", 45),
            "math_number_property": this.Set.number("NUMBER_TO_CHECK", 9),
            "math_map": this.Set.number("VALUE", 2048) + this.Set.number("MIN1") + this.Set.number("MAX1", 4095) + this.Set.number("MIN2") + this.Set.number("MAX2", 1023),
            "math_round": this.Set.number("NUM", 3.1),
            "math_round_ndigits": this.Set.number("NUM", 3.14159) + this.Set.number("DIGITS", 2),
            "math_modulo": this.Set.number("DIVIDEND", 64) + this.Set.number("DIVISOR", 10),
            "math_constrain": this.Set.number("LOW", 1) + this.Set.number("HIGH", 100),
            "math_random_int": this.Set.number("FROM", 1) + this.Set.number("TO", 100),
            "math_atan2": this.Set.number("X", 1) + this.Set.number("Y", 1),
            // text
            "text_comment": this.Set.field("TEXT", '{comment}'),
            "text_newline": this.Set.number('N', 1),
            "text_append": this.Set.text('TEXT'),
            "text_split": this.Set.text('VALUE') + this.Set.text('SEP', ';'),
            "text_length": this.Set.text('VALUE', 'abc'),
            "text_includesSubstr": this.Set.variable("VALUE", '{textVariable}') + this.Set.text('FIND', 'abc'),
            "text_indexOf": this.Set.variable("VALUE", '{textVariable}') + this.Set.text('FIND', 'abc'),
            "text_charAt": this.Set.variable("VALUE", '{textVariable}'),
            "text_getSubstring": this.Set.variable("STRING", '{textVariable}'),
            "text_count_characters": this.Set.text('TEXT', 'P@ssw0rd'),
            "text_changeCase": this.Set.text('TEXT', 'abc'),
            "text_trim": this.Set.text('TEXT', 'abc'),
            "text_count": this.Set.text('SUB', 'bon') + this.Set.text('TEXT', 'bonbon'),
            "text_replace": this.Set.text('FROM', 'a') + this.Set.text('TO', 'b') + this.Set.text('TEXT', 'abc'),
            "text_reverse": this.Set.text('TEXT', 'abc'),
            "text_random_string": this.Set.number('LENGTH', 6),
            "text_steami_ord": this.Set.text('CHAR', 'A'),
            "text_caesar_cipher": this.Set.text('TEXT', '{hello}') + this.Set.number('SHIFT', 3),
            "text_caesar_cipher_brute_force": this.Set.text('TEXT', 'Erqmrxu hw elhqyhqxh vxu Ylwwdvflhqfh'),
            // list
            "lists_create_with-0": '<mutation items="0"></mutation>',
            "lists_repeat": this.Set.number("NUM", 5),
            "lists_indexOf": this.Set.variable("LIST", '{listVariable}'),
            "lists_getIndex": this.Set.variable("VALUE", '{listVariable}'),
            "lists_append": this.Set.variable("LIST", '{listVariable}'),
            "lists_setIndex": this.Set.variable("LIST", '{listVariable}'),
            "lists_getSublist": this.Set.variable("LIST", '{listVariable}'),
            "lists_split": this.Set.text('DELIM', ',')
        }
    }
};
