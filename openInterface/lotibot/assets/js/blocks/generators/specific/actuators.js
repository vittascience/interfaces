/**
 * @fileoverview Actuators generators for Loti-bot.
 */

/**
 * DISTANCE input (cm) in mm for the robot: computed here for a number, by the robot for a variable or an expression.
 */
const lotibotDistanceMm = function (block) {
    const distance = Blockly.Python.valueToCode(block, "DISTANCE", Blockly.Python.ORDER_MULTIPLICATIVE) || '0';
    return isNaN(Number(distance)) ? `${distance} * 10` : Number(distance) * 10;
};

Blockly.Python.actuators_set_motors = function (block) {
    Blockly.Python.addImport('lotibot', IMPORT_LOTIBOT);
    Blockly.Python.addInit('lotibot_init', 'lotibot = lotibot()');
    const direction = block.getFieldValue('DIRECTION');
    const distance = lotibotDistanceMm(block);
    const speed = block.getFieldValue('SPEED');
    return `lotibot.move${direction}(${distance}, '${speed}')` + NEWLINE;
};

Blockly.Python.actuators_rotate_with_angle = function (block) {
    Blockly.Python.addImport('lotibot', IMPORT_LOTIBOT);
    Blockly.Python.addInit('lotibot_init', 'lotibot = lotibot()');
    const speed = block.getFieldValue('SPEED');
    const direction = block.getFieldValue('DIRECTION');
    const angle = Blockly.Python.valueToCode(block, "ANGLE", Blockly.Python.ORDER_NONE);
    return `lotibot.turn${direction}(${angle}, '${speed}')` + NEWLINE;
};

Blockly.Python.actuators_draw_square = function (block) {
    Blockly.Python.addImport('lotibot', IMPORT_LOTIBOT);
    Blockly.Python.addInit('lotibot_init', 'lotibot = lotibot()');
    return `lotibot.drawSquare(${lotibotDistanceMm(block)})` + NEWLINE;
};

Blockly.Python.actuators_stop = function (block) {
    Blockly.Python.addImport('lotibot', IMPORT_LOTIBOT);
    Blockly.Python.addInit('lotibot_init', 'lotibot = lotibot()');
    return `lotibot.stop()` + NEWLINE;
};

Blockly.Python.actuators_play_sound = function (block) {
    Blockly.Python.addImport('lotibot', IMPORT_LOTIBOT);
    Blockly.Python.addInit('lotibot_init', 'lotibot = lotibot()');
    const sound = block.getFieldValue('SOUND');
    return `lotibot.playSound(${sound})` + NEWLINE;
};