/**
 * @fileoverview Input/Output generators for STM32.
 */

// STM32

Blockly.Python.io_pause = function (block) {
    const duration = Blockly.Python.valueToCode(block, "TIME", Blockly.Python.ORDER_NONE) || "0";
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    switch (block.getFieldValue("UNIT")) {
        case "SEC":
            return "utime.sleep(" + duration + ")" + NEWLINE;
        case "MILLI":
            return "utime.sleep_ms(" + duration + ")" + NEWLINE;
        case "MICRO":
            return "utime.sleep_us(" + duration + ")" + NEWLINE;
        default:
            return "sleep(" + duration + ")" + NEWLINE;
    }
};

Blockly.Python.io_waitUntil = function (block) {
    const condition = Blockly.Python.valueToCode(block, "UNTIL", Blockly.Python.ORDER_ATOMIC) || "True";;
    return "while not " + condition + ":" + NEWLINE + "  pass" + NEWLINE;
};

Blockly.Python.io_initChronometer = function (block) {
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addConstant('chronometer', "t0 = utime.ticks_ms()");
    block.workspace.getVariableMap().createVariable('t0');
    return "t0 = utime.ticks_ms()" + NEWLINE;
};

Blockly.Python.io_initChronometer_simple = function (block) {
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    return ["utime.ticks_ms()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getChronometer = function (block) {
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    // Remove the following line to avoid duplicated constant definition with python traduction
    // 02/26 - Redo the following line => We need to declare t0 to avoid using io_initChronometer
    Blockly.Python.addConstant('chronometer', "t0 = utime.ticks_ms()");
    block.workspace.getVariableMap().createVariable('t0');
    switch (block.getFieldValue("UNIT")) {
        case "SEC":
            return ["utime.ticks_diff(utime.ticks_ms(), t0)/1e3", Blockly.Python.ORDER_ATOMIC];
        case "MILLI":
            return ["utime.ticks_diff(utime.ticks_ms(), t0)", Blockly.Python.ORDER_ATOMIC];
        case "MICRO":
            return ["utime.ticks_diff(utime.ticks_ms(), t0)/1e-3", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.io_smt32_onSwitchButtonState = function (block) {
    const sw = block.getFieldValue("SWITCH");
    const switchName = sw.toLowerCase();
    const branchCode = Blockly.Python.statementToCode(block, "DO") || Blockly.Python.PASS;
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    Blockly.Python.addInit(switchName, switchName + " = pyb.Pin(\'" + sw + "\')");
    Blockly.Python.addInit(switchName + '_init', switchName + ".init(pyb.Pin.IN, pyb.Pin.PULL_UP, af=-1)");
    switch (block.getFieldValue("STATE")) {
        case "PRESSED":
            return "if not " + switchName + ".value():" + NEWLINE + branchCode;
        case "RELEASED":
            return "if " + switchName + ".value():" + NEWLINE + branchCode;
    }
};

Blockly.Python.io_smt32_getSwitchState = function (block) {
    const sw = block.getFieldValue("SWITCH");
    const switchName = sw.toLowerCase();
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    Blockly.Python.addInit(switchName, switchName + " = pyb.Pin(\'" + sw + "\')");
    Blockly.Python.addInit(switchName + '_init', switchName + ".init(pyb.Pin.IN, pyb.Pin.PULL_UP, af=-1)");
    return [switchName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

// Pins

Blockly.Python.io_digital_signal = function (block) {
    return ["HIGH" == block.getFieldValue("BOOL") ? '1' : '0', Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_readDigitalPin = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"));
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_writeDigitalPin = function (block) {
    const state = Blockly.Python.valueToCode(block, "STATE", Blockly.Python.ORDER_NONE) || "0";
    const pinName = Blockly.Python.Generators.digital_write(block.getFieldValue("PIN"));
    const inputBlock = block.getInput("STATE").connection.targetBlock();
    if (inputBlock && (inputBlock.type == "io_digital_signal")) {
        return (state == '1' ? pinName + ".on()" : pinName + ".off()") + NEWLINE;
    } else {
        return pinName + '.value(' + state + ')' + NEWLINE;
    }
};

Blockly.Python.io_readAnalogPin = function (block) {
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"));
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_writePwm = function (block) {
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    const pin = block.getFieldValue("PIN");
    var value = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE) || "0";
    // 500 Hz, value 0-255 as a duty cycle (pulse_width of pyb is in timer ticks, not 0-255)
    const pinName = Blockly.Python.Generators.pwm(pin, undefined, 500);
    if (value < 0) {
        value = 0;
    }
    else if (value >= 256) {
        value = 255;
    }
    return NEWLINE
        + 'pwm_' + pinName + '.pulse_width_percent(' + value + ' * 100 / 255)' + NEWLINE;
};

// Blockly.Python.io_writeAnalogPin = function (block) {
//     const pin = block.getFieldValue("PIN") || Blockly.Constants.Pins.DAC[Blockly.Constants.getSelectedBoard()][0][1];
//     const value = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE) || "0";
//     Blockly.Python.addInit(pin + '_DAC', pin + " = DAC(Pin(" + pin.replace('p', '') + "))");
//     return pin + ".write(int(" + value + "))" + NEWLINE;
// };

Blockly.Python.io_setPwm = function (block) {
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    const pin = block.getFieldValue("PIN");
    const freq = Blockly.Python.valueToCode(block, "FREQUENCY", Blockly.Python.ORDER_NONE) || "0";
    const pinName = Blockly.Python.Generators.pwm(pin);
    return NEWLINE
        + 'tim_' + pinName + ".freq(" + freq + ")" + NEWLINE
        + 'pwm_' + pinName + ".pulse_width_percent(50)" + NEWLINE;
};

Blockly.Python.io_stopPwm = function (block) {
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    const pin = block.getFieldValue("PIN") || Blockly.Constants.Pins.PWM[Blockly.Constants.getSelectedBoard()][0][1];
    // initialization of the PWM of the pin (alone, the block would use an undefined pwm_xx)
    const pinName = Blockly.Python.Generators.pwm(pin, undefined, 500);
    return "pwm_" + pinName + ".pulse_width_percent(0)" + NEWLINE;
};

Blockly.Python.io_readPulseIn = function (block) {
    const state = Blockly.Python.valueToCode(block, "STATE", Blockly.Python.ORDER_NONE) || "0";
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"));
    if (INTERFACE_NAME === 'steami') Blockly.Python.addImport('machine', IMPORT_MACHINE);
    return ["machine.time_pulse_us(" + pinName + ", " + state + ", 100000)", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getVoltage = function (block) {
    if (INTERFACE_NAME === 'steami') {
        // Spaced like ast.unparse, and a division: `(a + b) / 4096 * 3.3`.
        const order = Blockly.Python.ORDER_MULTIPLICATIVE;
        const value = Blockly.Python.valueToCode(block, "VALUE", order) || "0";
        return [value + " / " + block.getFieldValue("BITS") + " * 3.3", order];
    }
    const value = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE) || "0";
    return [value + "/" + block.getFieldValue("BITS") + "*3.3", Blockly.Python.ORDER_ATOMIC]
};

// External modules

Blockly.Python.io_getGroveSwitch = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Switch Button');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getGroveButton = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Simple Button');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getGroveThumbJoystick = function (block) {
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    const axis = block.getFieldValue("AXIS");
    const pinXName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN_X"));
    const pinYName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN_Y"));
    Blockly.Python.addInit('joystick_' + pinXName + '_codeFlag', "# Joystick X/Y on " + pinXName + '/' + pinYName);
    switch(axis) {
        case "X":
            return [pinXName + ".read()", Blockly.Python.ORDER_ATOMIC];
        case "Y":
            return [pinYName + ".read()", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.io_getGroveTactile = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Touch Button');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getGroveRotaryAngle = function (block) {
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Potentiometer');
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getGroveSlidePotentiometer = function (block) {
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Potentiometer');
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getGroveColoredButton = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Colored Button / read');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_setGroveColoredButton = function (block) {
    const state = Blockly.Python.valueToCode(block, "STATE", Blockly.Python.ORDER_NONE) || "0";
    const pinName = Blockly.Python.Generators.digital_write(block.getFieldValue("PIN"), 'Colored Button W');
    return 'try:' + NEWLINE
        + Blockly.Python.INDENT + (state == '1' ? pinName + ".on()" : pinName + ".off()") + NEWLINE
        + 'except:' + NEWLINE
        + Blockly.Python.INDENT + (state == '1' ? pinName + ".value(1)" : pinName + ".value(0)") + NEWLINE;
};

Blockly.Python.io_getKeypadNumber = function (block) {
    const moduleName = 'keypad';
    const busUart = block.getFieldValue("UART");
    switch (busUart) {
        case "1":
            Blockly.Python.addInit('RX_TX', '#UART bus 1 connected on RX D14 and TX D2')
            break;
        case "2":
            Blockly.Python.addInit('RX_TX', '#UART bus 2 connected on RX D0 and TX D1')
            break;
    }
    Blockly.Python.addInit('init_one_uart_module', moduleName + " = machine.UART(" + busUart + ", baudrate=9600)");
    Blockly.Python.addFunction('getKeypadNumber', FUNCTIONS_WB55.DEF_KEYPAD_GET_NUMBER);
    return ["getKeypadNumber(" + moduleName + ")", Blockly.Python.ORDER_ATOMIC];
};
