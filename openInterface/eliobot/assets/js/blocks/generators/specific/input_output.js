/**
 * @fileoverview Input/Output generators for Eliobot.
 */

Blockly.Python.io_pause = function (block) {
    Blockly.Python.addImport('time', IMPORT_TIME);
    const duration = Blockly.Python.valueToCode(block, "TIME", Blockly.Python.ORDER_NONE) || "0";
    switch (block.getFieldValue("UNIT")) {
        case "SEC":
            return "time.sleep(" + duration + ")" + NEWLINE;
        case "MILLI":
            // CircuitPython (firmware of Eliobot): time.sleep only, in seconds
            return "time.sleep(" + duration + " / 1000)" + NEWLINE;
        case "MICRO":
            return "time.sleep(" + duration + " / 1000000)" + NEWLINE;
        default:
            return "sleep(" + duration + ")" + NEWLINE;
    }
};

Blockly.Python.io_waitUntil = function (block) {
    const condition = Blockly.Python.valueToCode(block, "UNTIL", Blockly.Python.ORDER_ATOMIC) || "True";;
    return "while not " + condition + ":" + NEWLINE + "  pass" + NEWLINE;
};

Blockly.Python.io_initChronometer = function (block) {
    Blockly.Python.addImport('time', IMPORT_TIME);
    Blockly.Python.addConstant('chronometer', "t0 = time.monotonic()");
    block.workspace.getVariableMap().createVariable('t0');
    return "";
};

Blockly.Python.io_initChronometer_simple = function (block) {
    Blockly.Python.addImport('time', IMPORT_TIME);
    // CircuitPython has no ticks_ms: time.monotonic() in seconds
    return ["time.monotonic()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_getChronometer = function (block) {
    Blockly.Python.addImport('time', IMPORT_TIME);
    block.workspace.getVariableMap().createVariable('t0');
    switch (block.getFieldValue("UNIT")) {
        case "SEC":
            return ["(time.monotonic() - t0)", Blockly.Python.ORDER_ATOMIC];
        case "MILLI":
            return ["(time.monotonic() - t0) * 1000", Blockly.Python.ORDER_MULTIPLICATIVE];
        case "MICRO":
            return ["(time.monotonic() - t0) * 1000000", Blockly.Python.ORDER_MULTIPLICATIVE];
    }
};