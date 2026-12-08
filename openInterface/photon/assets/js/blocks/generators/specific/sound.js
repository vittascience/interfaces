/**
 * @fileoverview Sound generators for Photon.
 */

/**
 * Value of a sound dropdown: Class.option, or random.choice of all the options for "random".
 */
const photonSoundOption = function (block, fieldName, className) {
    const value = block.getFieldValue(fieldName);
    if (value !== 'random') return `${className}.${value}`;
    Blockly.Python.addImport('random', IMPORT_RANDOM);
    const options = block.getField(fieldName).getOptions(false).map((option) => option[1]).filter((option) => option !== 'random');
    return `random.choice([${options.map((option) => `${className}.${option}`).join(', ')}])`;
};

Blockly.Python.sound_animal = function (block) {
    Blockly.Python.addImport('photon', IMPORT_PHOTON);
    Blockly.Python.addImport('Sound', IMPORT_SOUND);
    return `photon.make_sound(${photonSoundOption(block, "ANIMAL", "Sound")})` + NEWLINE;
};

Blockly.Python.sound_emotion = function (block) {
    Blockly.Python.addImport('photon', IMPORT_PHOTON);
    Blockly.Python.addImport('Sound', IMPORT_SOUND);
    return `photon.make_sound(${photonSoundOption(block, "EMOTION", "Sound")})` + NEWLINE;
};

Blockly.Python.sound_special = function (block) {
    Blockly.Python.addImport('photon', IMPORT_PHOTON);
    Blockly.Python.addImport('Sound', IMPORT_SOUND);
    return `photon.make_sound(${photonSoundOption(block, "SPECIAL", "Sound")})` + NEWLINE;
};

Blockly.Python.sound_behavior = function (block) {
    Blockly.Python.addImport('photon', IMPORT_PHOTON);
    Blockly.Python.addImport('SpecialBehaviors', IMPORT_SPECIAL_BEHAVIORS);
    return `photon.special_behavior(${photonSoundOption(block, "BEHAVIOR", "SpecialBehaviors")})` + NEWLINE;
};