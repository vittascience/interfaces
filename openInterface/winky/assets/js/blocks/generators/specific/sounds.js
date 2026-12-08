/**
 * @fileoverview Sensors generators for Winky.
 */

Blockly.Python.sounds_setVolume = function (block) {
    Blockly.Python.addImport('winky', IMPORT_WINKY);
    Blockly.Python.addInit('winkyObject', "winky = WinkyObject()");
    const volume = Blockly.Python.valueToCode(block, "VOLUME", Blockly.Python.ORDER_MULTIPLICATIVE) || "0";
    // percentage of the block -> 0-255 of the robot, computed by the robot (variables, expressions)
    return `winky.set_volume(int(${volume} * 255 / 100))` + NEWLINE;
};

Blockly.Python.sounds_playSound = function (block) {
    Blockly.Python.addImport('winky', IMPORT_WINKY);
    Blockly.Python.addImport('winky_sounds', IMPORT_WINKY_SOUNDS);
    Blockly.Python.addInit('winkyObject', "winky = WinkyObject()");
    let sound = block.getFieldValue("SOUND") || "Amused01";
    const sounds = sound.split(',').map((name) => `SoundPreset.${name}`);
    if (sounds.length === 1) {
        return `winky.set_play_sound(${sounds[0]})` + NEWLINE;
    }
    // one of the sounds of the emotion, drawn at each play
    Blockly.Python.addImport('random', IMPORT_RANDOM);
    return `winky.set_play_sound(random.choice((${sounds.join(', ')})))` + NEWLINE;
};