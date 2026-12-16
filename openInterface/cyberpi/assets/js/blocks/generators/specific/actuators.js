/**
 * @fileoverview Actuators generators for CyberPi.
 */

// Audio

Blockly.Python.actuators_audio_play = function (block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const sound = block.getFieldValue("SOUND");
    return "cyberpi.audio.play(\'" + sound + "\')" + NEWLINE; 
};

Blockly.Python.actuators_audio_play_tone = function (block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const frequency = Blockly.Python.valueToCode(block, "FREQUENCY", Blockly.Python.ORDER_NONE) || "0";
    if (block.getInput("DURATION")) {
        const duration = Blockly.Python.valueToCode(block, "DURATION", Blockly.Python.ORDER_NONE) || "0";
        return "cyberpi.audio.play_tone(" + frequency + ", " + duration + ")" + NEWLINE; 
    } else {
        return "cyberpi.audio.play_tone(" + frequency + ")" + NEWLINE; 
    }  
};

Blockly.Python.actuators_audio_play_note = function (block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const note = Blockly.Python.valueToCode(block, "NOTE", Blockly.Python.ORDER_NONE) || "0";
    const duration = Blockly.Python.valueToCode(block, "DURATION", Blockly.Python.ORDER_NONE) || "0";
    return "cyberpi.audio.play_music(" + note + ", " + duration + ")" + NEWLINE;
};

Blockly.Python.actuators_audio_note = function (block) {
    return [block.getFieldValue("NOTE"), Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.actuators_audio_play_drum = function (block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const song = block.getFieldValue("SONG");
    const duration = Blockly.Python.valueToCode(block, "DURATION", Blockly.Python.ORDER_NONE) || "0";
    return "cyberpi.audio.play_drum(\'" + song + "\', " + duration + ")" + NEWLINE;
};

Blockly.Python.actuators_audio_start_recording = function () {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return "cyberpi.audio.record()" + NEWLINE; 
};

Blockly.Python.actuators_audio_stop_recording = function () {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return "cyberpi.audio.stop_record()" + NEWLINE; 
};

Blockly.Python.actuators_audio_play_recording = function () {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return "cyberpi.audio.play_record()" + NEWLINE; 
};

Blockly.Python.actuators_audio_add_tempo = function(block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const tempo_add = Blockly.Python.valueToCode(block, "TEMPO", Blockly.Python.ORDER_NONE) || "0";
    return "cyberpi.audio.add_tempo(" + tempo_add + ")" + NEWLINE;
};

Blockly.Python.actuators_audio_set_tempo = function(block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const tempo = Blockly.Python.valueToCode(block, "TEMPO", Blockly.Python.ORDER_NONE) || "0";
    return "cyberpi.audio.set_tempo(" + tempo + ")" + NEWLINE;
};

Blockly.Python.actuators_audio_get_tempo = function() {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return ["cyberpi.audio.get_tempo()", Blockly.Python.ORDER_NONE];
};

Blockly.Python.actuators_audio_add_volume = function(block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const volume_add = Blockly.Python.valueToCode(block, "VOLUME", Blockly.Python.ORDER_NONE) || "0";
    return "cyberpi.audio.add_vol(" + volume_add + ")" + NEWLINE;
};

Blockly.Python.actuators_audio_set_volume = function(block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    const volume = Blockly.Python.valueToCode(block, "VOLUME", Blockly.Python.ORDER_NONE) || "0";
    return "cyberpi.audio.set_vol(" + volume + ")" + NEWLINE;
};

Blockly.Python.actuators_audio_get_volume = function() {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return ["cyberpi.audio.get_vol()", Blockly.Python.ORDER_NONE];
};

Blockly.Python.actuators_audio_stop = function() {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return "cyberpi.audio.stop()" + NEWLINE;
};

// mBot2 - Motors

Blockly.Python.mbot2_motors_set_power = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const motor = block.getFieldValue("MOTOR");
    const power = Blockly.Python.valueToCode(block, "POWER", Blockly.Python.ORDER_NONE) || "0";
    return shield + "motor_set(" + power + ", \'" + motor + "\')" + NEWLINE;
};

Blockly.Python.mbot2_motors_add_power = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const motor = block.getFieldValue("MOTOR");
    const power = Blockly.Python.valueToCode(block, "POWER", Blockly.Python.ORDER_NONE) || "0";
    return shield + "motor_add(" + power + ", \'" + motor + "\')" + NEWLINE;
};

Blockly.Python.mbot2_motors_get_power = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const motor = block.getFieldValue("MOTOR");
    return [shield + "motor_get(\'" + motor + "\')", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.mbot2_motors_stop = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const motor = block.getFieldValue("MOTOR");
    return shield + "motor_stop(\'" + motor + "\')" + NEWLINE;
};

// mBot2 - servos

Blockly.Python.mbot2_servos_set_angle = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const port = block.getFieldValue("PORT");
    const angle = Blockly.Python.valueToCode(block, "ANGLE", Blockly.Python.ORDER_NONE) || "0";
    if (port == 'all') {
        for (var i = 1; i<5; i++) {
            Blockly.Python.addInit('port-S' + i, "# Servo on S" + i);
        }
    } else {
        Blockly.Python.addInit('port-' + port, "# Servo on " + port);
    }
    return shield + "servo_set(" + angle + ", \'" + port + "\')" + NEWLINE;
};

Blockly.Python.mbot2_servos_add_angle = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const port = block.getFieldValue("PORT");
    const angle = Blockly.Python.valueToCode(block, "ANGLE", Blockly.Python.ORDER_NONE) || "0";
    Blockly.Python.addInit('port-' + port, "# Servo on " + port);
    return shield + "servo_add(" + angle + ", \'" + port + "\')" + NEWLINE;
};

Blockly.Python.mbot2_servos_get_angle = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const port = block.getFieldValue("PORT");
    Blockly.Python.addInit('port-' + port, "# Servo on " + port);
    return [shield + "servo_get(\'" + port + "\')", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.mbot2_servos_reset = function(block) {
    const shield = Blockly.Python.Generators.shield(block);
    const port = block.getFieldValue("PORT");
    Blockly.Python.addInit('port-' + port, "# Servo on " + port);
    return shield + "servo_set(0, \'" + port + "\')" + NEWLINE;
};
Blockly.Python.mbot2_servos_release = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const port = block.getFieldValue("PORT");
    Blockly.Python.addInit('port-' + port, "# Servo on " + port);
    return shield + "servo_release(\'" + port + "\')" + NEWLINE;
};

// LED strips on S1 / S2

Blockly.Python.mbot2_ledstrip_on = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const id = Blockly.Python.valueToCode(block, "ID", Blockly.Python.ORDER_NONE) || "1";
    const colour = Blockly.Python.cyberpiColourArgs(Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0,0,0)");
    return shield + "led_on(" + colour + ", " + id + ", \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_ledstrip_show = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const colours = Blockly.Python.valueToCode(block, "COLORS", Blockly.Python.ORDER_NONE) || "''";
    return shield + "led_show(" + colours + ", \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_ledstrip_move = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const step = Blockly.Python.valueToCode(block, "STEP", Blockly.Python.ORDER_NONE) || "1";
    const cycle = Blockly.Python.valueToCode(block, "CYCLE", Blockly.Python.ORDER_NONE) || "12";
    return shield + "led_move(" + step + ", " + cycle + ", \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_ledstrip_off = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    return shield + "led_off(\'all\', \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_ledstrip_set_brightness = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const brightness = Blockly.Python.valueToCode(block, "BRIGHTNESS", Blockly.Python.ORDER_NONE) || "100";
    return shield + "led_set_bri(" + brightness + ", \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_ledstrip_add_brightness = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const brightness = Blockly.Python.valueToCode(block, "BRIGHTNESS", Blockly.Python.ORDER_NONE) || "10";
    return shield + "led_add_bri(" + brightness + ", \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_ledstrip_get_brightness = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    return [shield + "led_get_bri(\'" + block.getFieldValue("PORT") + "\')", Blockly.Python.ORDER_FUNCTION_CALL];
};

// Pins of S1 / S2

Blockly.Python.mbot2_pin_write_digital = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const state = Blockly.Python.valueToCode(block, "STATE", Blockly.Python.ORDER_NONE) || "0";
    return shield + "write_digital(" + state + ", \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_pin_read_digital = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    return [shield + "read_digital(\'" + block.getFieldValue("PORT") + "\')", Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python.mbot2_pin_set_pwm = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    const duty = Blockly.Python.valueToCode(block, "DUTY", Blockly.Python.ORDER_NONE) || "50";
    const frequency = Blockly.Python.valueToCode(block, "FREQUENCY", Blockly.Python.ORDER_NONE) || "1000";
    return shield + "set_pwm(" + duty + ", " + frequency + ", \'" + block.getFieldValue("PORT") + "\')" + NEWLINE;
};

Blockly.Python.mbot2_pin_read_analog = function (block) {
    const shield = Blockly.Python.Generators.shield(block);
    return [shield + "read_analog(\'" + block.getFieldValue("PORT") + "\')", Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python.actuators_audio_play_until = function (block) {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return "cyberpi.audio.play_until(\'" + block.getFieldValue("SOUND") + "\')" + NEWLINE;
};

Blockly.Python.actuators_audio_play_recording_until = function () {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return "cyberpi.audio.play_record_until()" + NEWLINE;
};
