from microbit import i2c, pin1, pin2, pin14, pin15, sleep
import utime

# Mapping from the Yahboom MakeCode extension (github.com/lzty634158/yahboom_mbit_en)
PCA9685_ADDR = 0x41
# PCA9685 channels
HEADLIGHTS = (0, 1, 2)  # R, G, B
SERVO_OFFSET = 2  # S1 -> 3, S2 -> 4, S3 -> 5
LEFT_FORWARD, LEFT_BACKWARD = 12, 13
RIGHT_FORWARD, RIGHT_BACKWARD = 15, 14
# Analog threshold of the line sensors (below: white floor, above: black line)
LINE_THRESHOLD = 500

def _init_pca9685():
    try:
        i2c.write(PCA9685_ADDR, bytearray([0x00, 0x00]))
        i2c.write(PCA9685_ADDR, bytearray([0x00, 0x10]))  # sleep
        i2c.write(PCA9685_ADDR, bytearray([0xFE, 121]))  # prescale for 50 Hz
        i2c.write(PCA9685_ADDR, bytearray([0x00, 0x00]))
        sleep(5)
        i2c.write(PCA9685_ADDR, bytearray([0x00, 0xA1]))
    except OSError:
        pass

_init_pca9685()

def _set_pwm(channel, off):
    try:
        i2c.write(PCA9685_ADDR, bytearray([0x06 + 4 * channel, 0, 0, off & 0xFF, (off >> 8) & 0xFF]))
    except OSError:
        pass

def _duty(value):
    return min(4095, max(0, int(value)) * 16)

def _set_motor(forward, backward, speed):
    speed = max(-255, min(255, int(speed)))
    _set_pwm(forward, _duty(speed))
    _set_pwm(backward, _duty(-speed))

def set_wheels(left, right):
    _set_motor(LEFT_FORWARD, LEFT_BACKWARD, left)
    _set_motor(RIGHT_FORWARD, RIGHT_BACKWARD, right)

def stop():
    set_wheels(0, 0)

def headlights(r, g, b):
    for channel, value in zip(HEADLIGHTS, (r, g, b)):
        _set_pwm(channel, _duty(min(255, int(value))))

def servo(index, angle):
    angle = max(0, min(180, int(angle)))
    # 0.6 ms (0°) to 2.4 ms (180°) pulse, 20 ms period
    _set_pwm(int(index) + SERVO_OFFSET, int((angle * 10 + 600) * 4096 / 20000))

def track(side):
    pin = pin2 if side == "left" else pin1
    return 1 if pin.read_analog() >= LINE_THRESHOLD else 0

def distance():
    pin14.write_digital(0)
    utime.sleep_us(2)
    pin14.write_digital(1)
    utime.sleep_us(10)
    pin14.write_digital(0)
    timeout = utime.ticks_add(utime.ticks_us(), 30000)
    while pin15.read_digital() == 0:
        if utime.ticks_diff(timeout, utime.ticks_us()) <= 0:
            return 0
    start = utime.ticks_us()
    timeout = utime.ticks_add(start, 30000)
    while pin15.read_digital() == 1:
        if utime.ticks_diff(timeout, utime.ticks_us()) <= 0:
            return 0
    duration = utime.ticks_diff(utime.ticks_us(), start)
    return round((duration * 0.0343) / 2, 1)
