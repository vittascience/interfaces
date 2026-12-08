/**
 * @fileoverview English messages for primaSTEM. (EN)
 */

'use strict';

// IO - Time
Blockly.Msg['IO_WAIT_TITLE'] = 'wait %1 %2';
Blockly.Msg['IO_WAIT_TOOLTIP'] = 'Pause the execution of the code.';
Blockly.Msg['IO_WAIT_SECOND'] = 'second(s)';
Blockly.Msg['IO_WAIT_MILLISECOND'] = 'millisecond(s)';
Blockly.Msg['IO_WAIT_MICROSECOND'] = 'microsecond(s)';
Blockly.Msg['IO_WAIT_UNTIL_TITLE'] = 'wait until %1';
Blockly.Msg['IO_WAIT_UNTIL_TOOLTIP'] = 'Stop the execution of the code until the condition is met.';
Blockly.Msg['IO_INITCHRONOMETER_TITLE'] = 'start chronometer';
Blockly.Msg['IO_INITCHRONOMETER_TOOLTIP'] = 'Initialize a chronometer at 0 (in seconds).';
Blockly.Msg['IO_GETCHRONOMETER_TITLE'] = 'chronometer value in %1';
Blockly.Msg['IO_GETCHRONOMETER_TOOLTIP'] = 'Returns the value of the chronometer from initialization (in seconds or milliseconds).';

// Actuators
Blockly.Msg['ACTUATORS_MOVE_FORWARD_TITLE'] = 'move forward';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_TOOLTIP'] = 'Allows the primaSTEM robot to move forward.';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_TITLE'] = 'move backward';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_TOOLTIP'] = 'Allows the primaSTEM robot to move backward.';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_DISTANCE_TITLE'] = 'move forward by %1 (mm)';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_DISTANCE_TOOLTIP'] = 'Allows the primaSTEM robot to move forward by a given distance.';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_DISTANCE_TITLE'] = 'move backward by %1 (mm)';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_DISTANCE_TOOLTIP'] = 'Allows the primaSTEM robot to move backward by a given distance.';
Blockly.Msg['ACTUATORS_TURN_LEFT_TITLE'] = 'turn left by %1';
Blockly.Msg['ACTUATORS_TURN_LEFT_TOOLTIP'] = 'Allows the primaSTEM robot to turn left by the given angle (in degrees).';
Blockly.Msg['ACTUATORS_TURN_RIGHT_TITLE'] = 'turn right by %1';
Blockly.Msg['ACTUATORS_TURN_RIGHT_TOOLTIP'] = 'Allows the primaSTEM robot to turn right by the given angle (in degrees).';
Blockly.Msg['ACTUATORS_PLAY_SOUND_TITLE'] = 'play sound no.%1';
Blockly.Msg['ACTUATORS_PLAY_SOUND_TOOLTIP'] = 'Allows playing a sound between 1 and 20.';

// Display
Blockly.Msg['DISPLAY_SETLED_TITLE'] = 'turn on %1 in %2';
Blockly.Msg['DISPLAY_SETLED_TOOLTIP'] = 'Allows turning on the left LED, right LED, or both in red, green, or blue.';
Blockly.Msg['DISPLAY_RIGHT_LED'] = 'the right LED';
Blockly.Msg['DISPLAY_LEFT_LED'] = 'the left LED';
Blockly.Msg['DISPLAY_BOTH_LED'] = 'both LEDs';
Blockly.Msg['DISPLAY_COLOR_RED'] = 'red';
Blockly.Msg['DISPLAY_COLOR_GREEN'] = 'green';
Blockly.Msg['DISPLAY_COLOR_BLUE'] = 'blue';

// Search keywords of the blocks: <X>_KEYWORDS completes the block whose tooltip is <X>_TOOLTIP (see ToolboxManager)
Blockly.Msg['IO_WAIT_KEYWORDS'] = 'delay, wait';
Blockly.Msg['IO_WAIT_UNTIL_KEYWORDS'] = 'wait, pause';
Blockly.Msg['IO_INITCHRONOMETER_KEYWORDS'] = 'stopwatch, start, reset';
Blockly.Msg['IO_GETCHRONOMETER_KEYWORDS'] = 'stopwatch, elapsed';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_KEYWORDS'] = 'forward, advance';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_KEYWORDS'] = 'backward, reverse';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_DISTANCE_KEYWORDS'] = 'forward, distance';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_DISTANCE_KEYWORDS'] = 'backward, distance';
Blockly.Msg['ACTUATORS_TURN_LEFT_KEYWORDS'] = 'pivot, rotation';
Blockly.Msg['ACTUATORS_TURN_RIGHT_KEYWORDS'] = 'pivot, rotation';
Blockly.Msg['ACTUATORS_PLAY_SOUND_KEYWORDS'] = 'sound, play, buzzer';
Blockly.Msg['DISPLAY_SETLED_KEYWORDS'] = 'LED, on, off, color';
