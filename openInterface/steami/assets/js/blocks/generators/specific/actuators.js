/** @fileoverview STeaMi actuator generators. */

Blockly.Python.actuators_continuousServo_setSpeed = function (block) {
    const speed = Blockly.Python.valueToCode(block, "SPEED", Blockly.Python.ORDER_NONE) || "0";
    const direction = block.getFieldValue("DIR");
    const pin = Blockly.Python.Generators.pwm(block.getFieldValue("PIN"), 'Continuous Servo', 50);
    Blockly.Python.addImport('pyb', IMPORT_PYB);
    Blockly.Python.addFunction('setServoSpeed', `def setServoSpeed(pwm, direction, speed):
  if not 0 <= speed <= 100:
    raise ValueError("Continuous servo speed must be between 0 and 100")
  # At 50 Hz, 5%, 7.5% and 10% produce 1, 1.5 and 2 ms pulses.
  pwm.pulse_width_percent(7.5 + direction * speed / 40)`);
    return "setServoSpeed(pwm_" + pin + ", " + direction + ", " + speed + ")" + NEWLINE;
};

// PWM output pins. The blocks are those of the WB55 interface; their generators
// wrote pyb.Timer ticks with pulse_width(), so 255 gave a duty cycle of about
// 0.4 % (steamicc/interfaces#156). On STeaMi the duty cycle is a percentage,
// written with machine.PWM as the MicroPython pages do (duty_u16: 0 to 65535).
// This file loads after the WB55 generators.
function steamiPwm(block, prefix = "pwm", freq = 100) {
    const pins = Blockly.Constants.Pins.PWM[Blockly.Constants.getSelectedBoard()];
    // A pin missing from the menu falls back to the first one: name and pin
    // both come from that entry.
    const [label, pin] = pins.find((p) => p[1] == block.getFieldValue("PIN")) || pins[0];
    const name = prefix + "_" + label.toLowerCase();
    Blockly.Python.addImport("machine", IMPORT_MACHINE);
    Blockly.Python.addInit(name, `${name} = machine.PWM(machine.Pin(${pin}), freq=${freq}, duty_u16=0)`);
    return name;
}

// Servomotor angle, from -90 to 90 degrees, as on the other Vittascience
// boards: a 20 ms period (50 Hz) and a pulse of 0.6 ms at -90 degrees (3 %),
// 1.55 ms at 0 and 2.5 ms at +90 degrees (12.5 %). The angle is clamped to
// that range (the WB55 helper raised ValueError, which the blocks cannot
// read back). The pulse is written in duty_u16 as the PWM blocks do, in
// microseconds out of 20 000 (65535 = a full period).
// The servo has its own PWM object (servo_p10), apart from the pwm_p10 of the
// PWM blocks (100 Hz). P7 and P11 share TIM1 (and the buzzer), P10 is on TIM16:
// a servo and a PWM block on the same pin, or on pins of the same timer, share
// the frequency (the last one written wins) and the duty cycle of a channel.
Blockly.Python.actuators_setServoAngle = function (block) {
    const angle = Blockly.Python.valueToCode(block, "ANGLE", Blockly.Python.ORDER_NONE) || "0";
    return `${steamiPwm(block, "servo", 50)}.duty_u16(int((1550 + min(max(${angle}, -90), 90) * 950 / 90) * 65535 / 20000))` + NEWLINE;
};

// The percentage is clamped as the firmware does with duty_u16 (above 65535:
// 100 %; a negative value wraps to a large one, also 100 %): out of range, 0 or
// 100 %. min(max(p, 0), 100) is the form of the « contraindre » block.
Blockly.Python.io_writePwm = function (block) {
    const percent = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE) || "0";
    return `${steamiPwm(block)}.duty_u16(int(min(max(${percent}, 0), 100) * 65535 / 100))` + NEWLINE;
};

// machine.PWM.freq() takes an int: a computed frequency is a float.
Blockly.Python.io_setPwm = function (block) {
    const pwm = steamiPwm(block);
    const freq = Blockly.Python.valueToCode(block, "FREQUENCY", Blockly.Python.ORDER_NONE) || "0";
    return `${pwm}.freq(int(${freq}))` + NEWLINE + `${pwm}.duty_u16(32768)` + NEWLINE;
};

Blockly.Python.io_stopPwm = (block) => `${steamiPwm(block)}.duty_u16(0)` + NEWLINE;
