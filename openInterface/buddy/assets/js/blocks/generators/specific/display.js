/**
 * @fileoverview Display generators for Buddy.
 */

 
// Colour of the LEDs as '#rrggbb': computed here for a fixed colour "(r, g, b)", by buddy_color() at run time for a
// variable or a calculation (tuple (r, g, b) or text '#rrggbb'), it gave '#00NaNNaN'
const DEF_BUDDY_COLOR = `def buddy_color(c):
  if isinstance(c, (tuple, list)):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(v))) for v in c[:3])
  return str(c)`;

// Percentage of a block (0-100) as the 0-1 value of the SDK: computed here for a number, divided in the Python code for
// a variable or a calculation (it gave NaN)
Blockly.Python.buddyPercent = function (code) {
    code = String(code || "0").trim();
    return /^-?[0-9.]+$/.test(code) ? String(Number(code) / 100) : "(" + code + ")/100";
};

Blockly.Python.buddyColor = function (block) {
    const code = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0, 0, 0)";
    const fixed = code.match(/^\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
    if (fixed) return "'#" + fixed.slice(1, 4).map((v) => Math.min(255, Number(v)).toString(16).padStart(2, '0')).join('') + "'";
    Blockly.Python.addFunction('buddy_color', DEF_BUDDY_COLOR);
    return "buddy_color(" + code + ")";
};

Blockly.Python.display_startCamera = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('VisionCbk', 'VisionCbk = ""');
    return 'buddy.startCamera(0,VisionCbk)' + NEWLINE;
};

Blockly.Python.display_stopCamera = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('VisionCbk', 'VisionCbk = ""');
    return 'buddy.stopCamera(0,VisionCbk)' + NEWLINE;
};

Blockly.Python.display_blinkLed = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const position = block.getFieldValue("POSITION");
    const period  = Blockly.Python.valueToCode(block, "PERIOD", Blockly.Python.ORDER_NONE);
    const colour = Blockly.Python.buddyColor(block);
    
    return "buddy.blinkLed(" + position + "," + colour + "," + period + ",RspCallback," + lock + ")" + NEWLINE;
};

Blockly.Python.display_blinkAllLed = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const period  = Blockly.Python.valueToCode(block, "PERIOD", Blockly.Python.ORDER_NONE);
    const colour = Blockly.Python.buddyColor(block);
    
    return "buddy.blinkAllLed(" + colour + "," + period + ",RspCallback," + lock + ")" + NEWLINE;
};

Blockly.Python.display_updateAllLed = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const colour = Blockly.Python.buddyColor(block);
    
    return "buddy.updateAllLed(" + colour + ", RspCallback," + lock + ")" + NEWLINE;
};

Blockly.Python.display_fadeAllLed = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const period  = Blockly.Python.valueToCode(block, "PERIOD", Blockly.Python.ORDER_NONE);
    const colour = Blockly.Python.buddyColor(block);
    
    return "buddy.fadeAllLed(" + colour + "," + period + ",RspCallback," + lock + ")" + NEWLINE;
};

Blockly.Python.display_updateLedColor = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const position = block.getFieldValue("POSITION");
    const colour = Blockly.Python.buddyColor(block);
    
    return "buddy.updateLedColor(" + position + "," + colour + ", RspCallback," + lock + ")" + NEWLINE;
};

Blockly.Python.display_updateAllLedWithPattern = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const colour = Blockly.Python.buddyColor(block);
    const pattern = block.getFieldValue("PATTERN");
    const period  = Blockly.Python.valueToCode(block, "PERIOD", Blockly.Python.ORDER_NONE);
    const step  = Blockly.Python.valueToCode(block, "STEP", Blockly.Python.ORDER_NONE);
    
    return "buddy.updateAllLedWithPattern(" + colour + "," + pattern + ", " + period + ", " + step + ", RspCallback," + lock + ")" + NEWLINE;
};

Blockly.Python.display_stopAllLed = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    return 'buddy.stopAllLed(RspCallback,' + lock + ')' + NEWLINE;
};

Blockly.Python.display_stopLed = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const position = block.getFieldValue("POSITION");
    return 'buddy.stop' + position + 'Led(RspCallback,' + lock +')' + NEWLINE;
};

Blockly.Python.display_setFacialExpression = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const lock = block.getFieldValue("LOCK");
    const speed  = Blockly.Python.valueToCode(block, "SPEED", Blockly.Python.ORDER_NONE);
    const expression = block.getFieldValue("EXPRESSION");
    if(speed == "")
        return "buddy.setFacialExpression('" + expression + "'," + lock + ")" + NEWLINE;
    else
        return "buddy.setFacialExpression('" + expression + "',"  + lock + ","+ speed + ")" + NEWLINE;
};

Blockly.Python.display_setMood = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    Blockly.Python.addInit('RspCallback', 'RspCallback = ""');
    const lock = block.getFieldValue("LOCK");
    const speed  = Blockly.Python.valueToCode(block, "SPEED", Blockly.Python.ORDER_NONE) || "";
    const expression = block.getFieldValue("EXPRESSION");
    if(speed == "")
        return "buddy.setMood('" + expression + "',RspCallback," + lock + ")" + NEWLINE;
    else
        return "buddy.setMood('" + expression + "',RspCallback," + lock + "," + speed + ")" + NEWLINE;
};


Blockly.Python.display_playFacialEvent = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const lock = block.getFieldValue("LOCK");
    const speed  = Blockly.Python.valueToCode(block, "SPEED", Blockly.Python.ORDER_NONE) || "";
    const expression = block.getFieldValue("EXPRESSION");
    if(speed == "")
        return "buddy.playFacialEvent('" + expression + "'," + lock + ")" + NEWLINE;
    else
        return "buddy.playFacialEvent('" + expression + "'," + lock + "," + speed + ")" + NEWLINE;
};

Blockly.Python.display_setLabialExpression = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const expression = block.getFieldValue("EXPRESSION");
    return "buddy.setLabialExpression('" + expression + "')" + NEWLINE;
};

Blockly.Python.display_setFacePositivity = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const posivity = Blockly.Python.valueToCode(block, "POSITIVITY", Blockly.Python.ORDER_NONE);
    return "buddy.setFacePositivity(" + Blockly.Python.buddyPercent(posivity) + ")" + NEWLINE;
};

Blockly.Python.display_setFaceEnergy = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const energy = Blockly.Python.valueToCode(block, "ENERGY", Blockly.Python.ORDER_NONE);
    return "buddy.setFaceEnergy(" + Blockly.Python.buddyPercent(energy) + ")" + NEWLINE;
};

Blockly.Python.display_playFacialRelativeEvent = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const speed = Blockly.Python.valueToCode(block, "SPEED", Blockly.Python.ORDER_NONE);
    // speed in % on the block, 0-1 for the SDK
    return "buddy.playFacialRelativeEvent(" + Blockly.Python.buddyPercent(speed) + ")" + NEWLINE;
};

Blockly.Python.display_lookAtXY = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE);
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE);
    const animation = block.getFieldValue("ANIMATION");
    return "buddy.lookAtXY(" + x + "," + y + "," + animation + ")" + NEWLINE;
};

Blockly.Python.display_lookAt = function (block) {
    Blockly.Python.addImport('buddySDK', IMPORT_BUDDY_SDK);
    Blockly.Python.addInit('buddy', 'buddy = BuddySDK()');
    const direction = block.getFieldValue("DIRECTION");
    const animation = block.getFieldValue("ANIMATION");
    return "buddy.lookAtXY('" + direction + "'," + animation + ")" + NEWLINE;
};