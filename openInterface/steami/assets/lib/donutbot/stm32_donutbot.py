"""Vittascience blocks API for the DonutBot driven by a STeaMi.

Same functions as the Nucleo-L476 version (stm32_donutbot), implemented on top
of the donutbot library: the STeaMi talks over I2C to the ESP32 of the robot.
Speeds keep the historical scale 0..7000 used by the blocks.
"""

import utime
from donutbot_robot import DonutBot
from donutbot_colors import wheel

# The STeaMi screen stays free for the display blocks (no animated eyes).
donutbot = DonutBot(display=False, wait_ms=3000)

MAX_SPEED = 7000
_speeds = [0, 0]  # left, right in % (+ = forward)


def _pct(speed):
    return speed * 100 / MAX_SPEED


def _drive(left, right):
    _speeds[0] = left
    _speeds[1] = right
    donutbot.motors.drive(left, right)

#---------- MOTORS ----------

def donutbot_move_forward(speed, acceleration=None):
    _drive(_pct(speed), _pct(speed))

def donutbot_move_backward(speed, acceleration=None):
    _drive(-_pct(speed), -_pct(speed))

def donutbot_rot_clock(speed, acceleration=None):
    _drive(_pct(speed), -_pct(speed))

def donutbot_rot_trigo(speed, acceleration=None):
    _drive(-_pct(speed), _pct(speed))

def donutbot_controlMotor(motorSide, speed, acceleration=None):
    # Historical servo convention: motor 1 (left) is mirrored.
    if motorSide == 1:
        _drive(-_pct(speed), _speeds[1])
    else:
        _drive(_speeds[0], _pct(speed))

def donutbot_pause(motorSide="both"):
    """Stops with the wheels locked."""
    if motorSide == "both":
        _speeds[0] = _speeds[1] = 0
        donutbot.motors.stop()
    else:
        donutbot_controlMotor(motorSide, 0)

def donutbot_stop(motorSide="both"):
    """Stops with free wheels (only both wheels can be released together)."""
    if motorSide == "both":
        _speeds[0] = _speeds[1] = 0
        donutbot.motors.release()
    else:
        donutbot_controlMotor(motorSide, 0)

def donutbot_turnAngle(angle, speed=MAX_SPEED):
    """Turns in place, positive angle = clockwise (right)."""
    _speeds[0] = _speeds[1] = 0
    donutbot.motors.rotate(-angle, max(1, _pct(speed)))

def donutbot_moveWithSquare(x, direction, speed=MAX_SPEED):
    """Moves by x squares of 15 cm."""
    distance = 150 * x if direction == "forward" else -150 * x
    _speeds[0] = _speeds[1] = 0
    donutbot.motors.move(distance, max(1, _pct(speed)))

#---------- DISTANCE ----------

def donutbot_get_distance(sensor, unit="cm"):
    """Distance in cm or mm, max range when nothing is seen, -1 if the sensor is missing."""
    d = donutbot.distance.read()
    if sensor.lower() == "tof":
        value, status, max_range = d.tof_mm, d.tof_status, 2000
    else:
        value, status, max_range = d.ultrasonic_mm, d.ultrasonic_status, 4000
    if status == 1:  # out of range
        value = max_range
    elif status != 0:
        return -1
    return value / 10 if unit == "cm" else value

#---------- FLOOR COLOR SENSORS ----------

_SIDES = {"left": 0, "center": 1, "right": 2}

def donutbot_set_led_captor(state):
    if state:
        donutbot.floor_light.on()
    else:
        donutbot.floor_light.off()

def _rgb(index):
    c = donutbot.colors.read()[index]
    return (c.red, c.green, c.blue)

def donutbot_get_color_left():
    return _rgb(0)

def donutbot_get_color_center():
    return _rgb(1)

def donutbot_get_color_right():
    return _rgb(2)

def donutbot_get_color():
    """Average color of the three sensors."""
    c = donutbot.colors.read()
    return tuple(sum(s[i] for s in c) / 3 for i in range(3))

def _color_name(index):
    return donutbot.colors.detect(index) or "None"

def donutbot_get_color_name_left():
    return _color_name(0)

def donutbot_get_color_name_center():
    return _color_name(1)

def donutbot_get_color_name_right():
    return _color_name(2)

def donutbot_set_treshold_value(value):
    """White level under which the floor counts as a line (raw counts)."""
    if value is not None:
        donutbot.colors.line_threshold = value

def donutbot_get_treshold_value():
    return donutbot.colors.line_threshold

def donutbot_get_line(side="all"):
    line = tuple(int(v) for v in donutbot.colors.line())
    return line if side == "all" else line[_SIDES[side]]

#---------- LEDS ----------

def donutbot_set_led(index, r, g, b):
    """Sets one LED (0-7) or all of them ('all')."""
    if index == "all":
        donutbot.leds.fill((r, g, b))
    else:
        donutbot.leds[index] = (r, g, b)

def donutbot_blinkRobot(r, g, b):
    for _ in range(2):
        donutbot.leds.fill((r, g, b))
        utime.sleep_ms(500)
        donutbot.leds.off()
        utime.sleep_ms(500)

def donutbot_rainbow():
    for step in range(64):
        donutbot.leds.set([wheel((i * 32 + step * 4) & 255) for i in range(8)])
        utime.sleep_ms(20)

#---------- BUTTONS ----------

def donutbot_button(name, pressed=True):
    """name: 'front', 'back', 'left', 'right' or 'center'."""
    return donutbot.buttons.is_pressed(name) == pressed
