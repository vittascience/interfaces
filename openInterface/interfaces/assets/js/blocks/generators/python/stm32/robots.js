/**
 * @fileoverview Robots generators for STM32.
 */

// DONUTBOT
// On the STeaMi, LEDs and buttons of the DonutBot are driven by its ESP32 through the stm32_donutbot library.
const DONUTBOT_ON_STEAMI = typeof INTERFACE_NAME !== 'undefined' && INTERFACE_NAME === 'steami';

const donutbotSteamiLedIndex = (block) => {
    const led = block.getFieldValue("LED");
    return led === "all" ? "'all'" : led;
};

const donutbotSteamiLed = (args) => {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return `donutbot_set_led(${args})` + NEWLINE;
};

Blockly.Python.robots_donutbot_getUltrasonicRange = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const unit = block.getFieldValue("UNIT");
    return [`donutbot_get_distance('ultrasonic', '${unit}')`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.robots_donutbot_readDistance = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const unit = block.getFieldValue("UNIT");
    return [`donutbot_get_distance('tof',  '${unit}')`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.robots_donutbot_lineDetector = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addInit('donutbot-sensor-lights', 'donutbot_set_led_captor(True)');
    const side = block.getFieldValue('SIDE');
    return [`donutbot_get_line('${side}')`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.robots_donutbot_lineDetectorFunction = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addInit('donutbot-sensor-lights', 'donutbot_set_led_captor(True)');
    Blockly.Python.addFunction('donutbot_line_following', (DONUTBOT_ON_STEAMI ? FUNCTIONS_STEAMI : FUNCTIONS_L476).DEF_DONUTBOT_LINE_FOLLOWING);
    return `donutbot_line_following()` + NEWLINE;
};

Blockly.Python.robots_donutbot_lineDetectorThreshold = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addInit('donutbot-sensor-lights', 'donutbot_set_led_captor(True)');
    const threshold = Blockly.Python.valueToCode(block, 'THRESHOLD', Blockly.Python.ORDER_NONE) || "0";
    return `donutbot_set_treshold_value(${threshold})` + NEWLINE;
};

Blockly.Python.robots_donutbot_colorDetector = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addInit('donutbot-sensor-lights', 'donutbot_set_led_captor(True)');
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const side = block.getFieldValue('SIDE');
    return [`donutbot_get_color_${side}()`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.robots_donutbot_colorDetector_average = function () {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addInit('donutbot-sensor-lights', 'donutbot_set_led_captor(True)');
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return [`donutbot_get_color()`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.robots_donutbot_colorDetector_name = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addInit('donutbot-sensor-lights', 'donutbot_set_led_captor(True)');
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const side = block.getFieldValue('SIDE');
    return [`donutbot_get_color_name_${side}()`, Blockly.Python.ORDER_ATOMIC];
};

/**
 * Value of an input within [min, max], multiplied by factor (and sign): computed here for a number, written as a Python
 * expression otherwise (a variable or a calculation gave NaN in the code).
 * @returns {string}
 */
function donutbotValue(block, name, min, max, factor = 1, sign = 1) {
    const code = Blockly.Python.valueToCode(block, name, Blockly.Python.ORDER_NONE) || "0";
    if (/^-?[0-9.]+$/.test(code)) return String(sign * Math.round(Math.max(min, Math.min(max, Number(code))) * factor));
    const value = `max(${min}, min(${max}, ${code}))`;
    const scaled = factor === 1 ? value : `round(${value} * ${factor})`;
    return sign < 0 ? `-(${scaled})` : scaled;
}

Blockly.Python.robots_donutbot_setGo = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const speed = donutbotValue(block, "SPEED", 0, 100, 70);
    switch (block.getFieldValue("DIR")) {
        case "FORWARD":
            return "donutbot_move_forward(" + speed + ")" + NEWLINE;
        case "REVERSE":
            return "donutbot_move_backward(" + speed + ")" + NEWLINE;
    }
};

Blockly.Python.robots_donutbot_turnTo = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const speed = donutbotValue(block, "SPEED", 0, 100, 70);
    switch (block.getFieldValue("MOTOR")) {
        case "RIGHT":
            return "donutbot_rot_clock(" + speed + ")" + NEWLINE;
        case "LEFT":
            return "donutbot_rot_trigo(" + speed + ")" + NEWLINE;
    }
};

Blockly.Python.robots_donutbot_controlMotor = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const motor = block.getFieldValue("MOTOR");
    const direction = block.getFieldValue("DIR");
    // right motor mounted the other way: its sign is inverted
    const sign = motor == "2" ? (direction == "-1" ? 1 : -1) : Number(direction);
    return `donutbot_controlMotor(${motor}, ${donutbotValue(block, "SPEED", 0, 100, 70, sign)})` + NEWLINE;
};

Blockly.Python.robots_donutbot_turnToAngle = function (block) {
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const direction = block.getFieldValue("DIR");
    const angle = donutbotValue(block, "ANGLE", 0, 360, 1, Number(direction));
    const speed = donutbotValue(block, "SPEED", 0, 100, 70);
    return `donutbot_turnAngle(${angle}, ${speed})` + NEWLINE;
};

Blockly.Python.robots_donutbot_moveOneSquareForward = function () {
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return "donutbot_moveWithSquare(1, 'forward', 1400)" + NEWLINE;
};

Blockly.Python.robots_donutbot_moveOneSquareBackward = function () {
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return "donutbot_moveWithSquare(1, 'backward', 1400)" + NEWLINE;
};

Blockly.Python.robots_donutbot_turnLeft = function () {
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return "donutbot_turnAngle(-90, 1400)" + NEWLINE;
};

Blockly.Python.robots_donutbot_turnRight = function () {
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return "donutbot_turnAngle(90, 1400)" + NEWLINE;
};

Blockly.Python.robots_donutbot_stopMotors = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return `donutbot_pause(${block.getFieldValue("MOTOR")})` + NEWLINE;
};

Blockly.Python.robots_donutbot_releaseMotors = function (block) {
    Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    return `donutbot_stop(${block.getFieldValue("MOTOR")})` + NEWLINE;
};

Blockly.Python.robots_donutbot_neopixel_setColor = function (block) {
    if (DONUTBOT_ON_STEAMI) {
        const [r, g, b] = ['R', 'G', 'B'].map(c => Blockly.Python.valueToCode(block, c, Blockly.Python.ORDER_NONE) || 0);
        return donutbotSteamiLed(`${donutbotSteamiLedIndex(block)}, ${r}, ${g}, ${b}`);
    }
    const pinName = Blockly.Python.Generators.digital_write("'D12'", 'Neopixel');
    Blockly.Python.addImport('neopixel', IMPORT_NEOPIXEL);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addInit('donutbot_neopixel', `npDonutbot = neopixel.NeoPixel(${pinName}, 8)`);

    const r = donutbotValue(block, "R", 0, 255);
    const g = donutbotValue(block, "G", 0, 255);
    const b = donutbotValue(block, "B", 0, 255);

    if (block.getFieldValue("LED") === "all") {
        Blockly.Python.addFunction('neopixel_showAllLed', FUNCTIONS_L476.DEF_NEOPIXEL_SHOW_ALL_LED);
        return `neopixel_showAllLed(npDonutbot, 8, ${r}, ${g}, ${b})` + NEWLINE;
    } else {
        const ledIndex = block.getFieldValue("LED");
        return `npDonutbot[${ledIndex}] = (${r}, ${g}, ${b})` + NEWLINE + `npDonutbot.write()` + NEWLINE;
    }
};

Blockly.Python.robots_donutbot_neopixel_setPaletteColor = function (block) {
    if (DONUTBOT_ON_STEAMI) {
        const colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0, 0, 0)";
        return donutbotSteamiLed(`${donutbotSteamiLedIndex(block)}, *${colour}`);
    }
    const pinName = Blockly.Python.Generators.digital_write("'D12'", 'Neopixel');
    Blockly.Python.addImport('neopixel', IMPORT_NEOPIXEL);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addInit('donutbot_neopixel', `npDonutbot = neopixel.NeoPixel(${pinName}, 8)`);
    const led = block.getFieldValue("LED");
    const colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0,0,0)";
    if (led === "all") {
        Blockly.Python.addFunction('neopixel_showAllLed', FUNCTIONS_L476.DEF_NEOPIXEL_SHOW_ALL_LED);
        return `neopixel_showAllLed(npDonutbot, 8, ${colour.slice(1, -1)})` + NEWLINE;
    } else {
        return `npDonutbot[${led}] = ${colour}` + NEWLINE + `npDonutbot.write()` + NEWLINE;
    }
};

Blockly.Python.robots_donutbot_blinkRobot = function (block) {
    if (DONUTBOT_ON_STEAMI) {
        const colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0, 0, 0)";
        Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
        Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
        return `donutbot_blinkRobot(*${colour})` + NEWLINE;
    }
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addImport('neopixel', IMPORT_NEOPIXEL);
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const pinName = Blockly.Python.Generators.digital_write("'D12'", 'Neopixel');
    Blockly.Python.addInit('donutbot_neopixel', `npDonutbot = neopixel.NeoPixel(${pinName}, 8)`);
    Blockly.Python.addFunction('donutbot_blinkRobot', FUNCTIONS_L476.DEF_DONUTBOT_BLINK_ROBOT);
    const colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0,0,0)";
    return `donutbot_blinkRobot(${colour.replace('(', '').replace(')', '')})` + NEWLINE;
};

Blockly.Python.robots_donutbot_neopixel_setRainbow = function () {
    if (DONUTBOT_ON_STEAMI) {
        Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
        Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
        return "donutbot_rainbow()" + NEWLINE;
    }
    const pinName = Blockly.Python.Generators.digital_write("'D12'", 'Neopixel');
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addImport('neopixel', IMPORT_NEOPIXEL);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addInit('donutbot_neopixel', `npDonutbot = neopixel.NeoPixel(${pinName}, 8)`);
    Blockly.Python.addFunction('neopixel_showAllLed', FUNCTIONS_L476.DEF_NEOPIXEL_SHOW_ALL_LED);
    Blockly.Python.addFunction('neopixel_rainbow', FUNCTIONS_L476.DEF_NEOPIXEL_RAINBOW);
    return "neopixel_rainbow(npDonutbot, 8)" + NEWLINE;
};

Blockly.Python.robots_donutbot_buttons_onPressed = function (block) {
    if (DONUTBOT_ON_STEAMI) {
        // Buttons are read by the ESP32 of the robot, the field keeps the L476 pins as values.
        const name = { "'D6'": 'front', "'D11'": 'back', "'D7'": 'left', "'D10'": 'right', "'D9'": 'center' }[block.getFieldValue("PIN")];
        Blockly.Python.addImport('stm32_donutbot', IMPORT_STM32_DONUTBOT);
        Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
        return [`donutbot_button('${name}', ${block.getFieldValue("STATE") === "0" ? "True" : "False"})`, Blockly.Python.ORDER_ATOMIC];
    }
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Simple Button');
    return [`${pinName}.value() == ${block.getFieldValue("STATE")}`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.robots_donutbot_BLE_SendData = function (block) {
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addInit('ble_uart', 'uart_1 = machine.UART(1, baudrate=9600)');
    const data = Blockly.Python.valueToCode(block, "DATA", Blockly.Python.ORDER_NONE) || "";
    return "if uart_1:" + NEWLINE + "  " + `uart_1.write(str(${data}) + '\\n')` + NEWLINE;
};

Blockly.Python.robots_donutbot_BLE_ReadData = function (block) {
    Blockly.Python.addConstant('donutbot-robot', "\"\"\" DonutBot robot \"\"\"");
    Blockly.Python.addInit('ble_uart', 'uart_1 = machine.UART(1, baudrate=9600)');
    const branchCode = Blockly.Python.statementToCode(block, "DO") || Blockly.Python.PASS;
    const dataVar = Blockly.Python.nameDB_.getName(block.getFieldValue("VAR"), Blockly.VARIABLE_CATEGORY_NAME);
    return "if uart_1.any():" + NEWLINE + "  " + dataVar + " = uart_1.read().decode().strip()" + NEWLINE + branchCode;
};