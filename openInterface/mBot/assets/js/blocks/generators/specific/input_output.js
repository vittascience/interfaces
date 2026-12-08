/**
 * @fileoverview Inputs/Outputs generators for mBot.
 */

Blockly.Arduino.io_wait = function (block) {
    const wait = Blockly.Arduino.valueToCode(block, "TIME", Blockly.Arduino.ORDER_ATOMIC);
    const unit = block.getFieldValue("UNIT");
    switch (unit) {
        case "SEC":
            return "delay(1000*" + wait + ");" + NEWLINE;
        case "MILLI":
            return "delay(" + wait + ");" + NEWLINE;
        case "MICRO":
            return "delayMicroseconds(" + wait + ");" + NEWLINE;
        default:
            throw Error("Unhandled delay option: " + unit);
    }
};

Blockly.Arduino.io_waitUntil = function (block) {
    const condition = Blockly.Arduino.valueToCode(block, "UNTIL", Blockly.Arduino.ORDER_ATOMIC);
    return "while (!" + condition + " ) {}" + NEWLINE;
};

Blockly.Arduino.io_initChronometer = function (block) {
    Blockly.Arduino.addDeclaration('declaration_init_chrono', "float t0 = 0;");
    block.workspace.getVariableMap().createVariable('t0');
    return "t0 = millis();" + NEWLINE;
};

Blockly.Arduino.io_getChronometer = function (block) {
    Blockly.Arduino.addDeclaration('declaration_init_chrono', "float t0 = 0;");
    return ["(millis()-t0)/" + block.getFieldValue("UNIT"), Blockly.Arduino.ORDER_ATOMIC]
};

// External modules

// Makeblock modules: one object per port (and slot), named after them (two modules of the same type on two ports
// shared one object); parenthesis initialization (the Arduino simulator has no brace initialization)
const makeBlockObject = (block, type, name, withSlot = false) => {
    const port = block.getFieldValue("PORT");
    const slot = withSlot ? block.getFieldValue("SLOT") : null;
    const objName = name + "_" + port.substr(port.length - 1) + (withSlot ? "_" + slot : "");
    Blockly.Arduino.addDeclaration('init_makeBlock_' + objName, type + " " + objName + "(" + port + (withSlot ? ", " + slot : "") + ");");
    return objName;
};

// MAKEBLOCK - GET SWITCH STATE
Blockly.Arduino.robots_makeBlock_getSwitchState = function (block) {
    return [makeBlockObject(block, "MeLimitSwitch", "switch", true) + ".touched()", Blockly.Arduino.ORDER_ATOMIC]
};

// MAKEBLOCK - GET JOYSTICK AXIS VALUE
Blockly.Arduino.robots_makeBlock_getJoystickAxis = function (block) {
    const joystick = makeBlockObject(block, "MeJoystick", "joystick");
    return [joystick + (block.getFieldValue("AXIS") === "Y" ? ".readY()" : ".readX()"), Blockly.Arduino.ORDER_ATOMIC]
};

// MAKEBLOCK - GET POTENTIOMETER VALUE
Blockly.Arduino.robots_makeBlock_getPotentiometer = function (block) {
    return [makeBlockObject(block, "MePotentiometer", "potentiometer") + ".read()", Blockly.Arduino.ORDER_ATOMIC]
};

// MAKEBLOCK - GET 4 BUTTONS PRESSED
Blockly.Arduino.robots_makeBlock_getPressedButton = function (block) {
    return [makeBlockObject(block, "Me4Button", "buttons") + ".pressed()", Blockly.Arduino.ORDER_ATOMIC]
};

// MAKEBLOCK - GET STATE TOUCH SENSOR
Blockly.Arduino.robots_makeBlock_getTouchSensorState = function (block) {
    return [makeBlockObject(block, "MeTouchSensor", "touchButton") + ".touched()", Blockly.Arduino.ORDER_ATOMIC]
};

// Pins

Blockly.Arduino.io_digital_signal = function (block) {
    return [block.getFieldValue("STATE"), Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.io_readDigitalPin = function (block) {
    const pin = block.getFieldValue("PIN");
    Blockly.Arduino.addSetup('pin_' + pin, 'pinMode(' + pin + ', INPUT);');
    return ["digitalRead(" + pin + ")", Blockly.Arduino.ORDER_ATOMIC]
};

Blockly.Arduino.io_writeDigitalPin = function (block) {
    const pin = block.getFieldValue("PIN");
    const state = Blockly.Arduino.valueToCode(block, "STATE", Blockly.Arduino.ORDER_ATOMIC) || 'LOW';
    Blockly.Arduino.addSetup('pin_' + pin, 'pinMode(' + pin + ', OUTPUT);');
    return "digitalWrite(" + pin + ", " + state + ");" + NEWLINE;
};

Blockly.Arduino.io_readAnalogPin = function (block) {
    const pin = block.getFieldValue("PIN");
    Blockly.Arduino.addSetup('pin_' + pin, 'pinMode(' + pin + ', INPUT);');
    return ["analogRead(" + pin + ")", Blockly.Arduino.ORDER_ATOMIC]
};

Blockly.Arduino.io_writeAnalogPin = function (block) {
    const pin = block.getFieldValue("PIN");
    const value = Blockly.Arduino.valueToCode(block, "VALUE", Blockly.Arduino.ORDER_ATOMIC) || '0';
    Blockly.Arduino.addSetup('pin_' + pin, 'pinMode(' + pin + ', OUTPUT);');
    return "analogWrite(" + pin + ", " + value + ");" + NEWLINE;
};

Blockly.Arduino.io_setPwm = function (block) {
    const pin = block.getFieldValue("PIN");
    const cycle = Blockly.Arduino.valueToCode(block, "VALUE", Blockly.Arduino.ORDER_ATOMIC) || '0';
    const value = Math.round(cycle * 255 / 100);
    Blockly.Arduino.addSetup('pin_' + pin, 'pinMode(' + pin + ', OUTPUT);');
    return "analogWrite(" + pin + ", " + value + ");" + NEWLINE;
};

Blockly.Arduino.io_readPulseIn = function (block) {
    const pin = block.getFieldValue("PIN");
    const state = Blockly.Arduino.valueToCode(block, "STATE", Blockly.Arduino.ORDER_ATOMIC) || 'HIGH';
    return ["pulseIn(" + pin + ", " + state + ")", Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.io_attachInterrupt = function (block) {
    const pin = block.getFieldValue("PIN");
    const edge = block.getFieldValue("EDGE");
    const branchCode = Blockly.Arduino.statementToCode(block, 'DO');
    const funcName = "onEvent_pin" + pin;
    Blockly.Arduino.addFunction(funcName, "void " + funcName + "() {" + NEWLINE + branchCode + "}");
    Blockly.Arduino.addSetup('pin_' + pin, 'pinMode(' + pin + ', INPUT_PULLUP);');
    Blockly.Arduino.addSetup('interrupt_' + pin, "attachInterrupt(digitalPinToInterrupt(" + pin + "), " + funcName + ", " + edge + ");");
    return "";
};