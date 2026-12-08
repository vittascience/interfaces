"""Sensors: colour (floor), distance, buttons and power.

Every value is measured continuously by the ESP32; reading it from the
STeaMi only fetches the latest sample (a few milliseconds over I2C).
"""

import struct

import donutbot_protocol as p
from donutbot_compat import namedtuple, sleep_ms, ticks_diff, ticks_ms

# Raw VEML6040 counts of the four channels.
Color = namedtuple("Color", ("red", "green", "blue", "white"))

INTEGRATION_TIMES_MS = (40, 80, 160, 320, 640, 1280)

# Reference floor colours as seen by the sensors with the floor light on,
# normalised so that the strongest channel is 255 (see ColorSensors.normalize).
# Measured on the original DonutBot; teach your own with ColorSensors.learn().
DEFAULT_PALETTE = {
    "white": (209, 255, 161),
    "orange": (255, 225, 66),
    "pink": (255, 167, 140),
    "brown": (174, 156, 67),
    "yellow": (230, 255, 67),
    "green": (167, 255, 57),
    "blue": (166, 255, 121),
    "red": (255, 121, 37),
}


class ColorSensors:
    """The three VEML6040 colour sensors looking at the floor.

    Sensors are indexed ``LEFT`` (0), ``CENTER`` (1) and ``RIGHT`` (2). Turn
    the floor light on (``bot.floor_light.on()``) for stable readings.
    """

    LEFT = 0
    CENTER = 1
    RIGHT = 2

    def __init__(self, link):
        self._link = link
        self._integration_ms = INTEGRATION_TIMES_MS[0]
        #: White-channel level under which the floor counts as a dark line.
        self.line_threshold = 2000
        #: Known colours for :meth:`detect`, name -> normalised (r, g, b).
        self.palette = dict(DEFAULT_PALETTE)

    def read(self):
        """Returns ``(left, center, right)`` :class:`Color` readings."""
        data = self._link.transact(p.CMD_COLORS, response_len=24)
        return tuple(Color(*struct.unpack_from("<HHHH", data, i * 8)) for i in range(3))

    def left(self):
        return self.read()[self.LEFT]

    def center(self):
        return self.read()[self.CENTER]

    def right(self):
        return self.read()[self.RIGHT]

    def brightness(self):
        """White channel of the three sensors: ``(left, center, right)``."""
        return tuple(c.white for c in self.read())

    def line(self, threshold=None, dark_line=True):
        """Line detection: ``(left, center, right)`` booleans.

        True when the floor under a sensor is darker than ``threshold``
        (default :attr:`line_threshold`), or lighter if ``dark_line`` is False.
        """
        threshold = self.line_threshold if threshold is None else threshold
        return tuple((w < threshold) == dark_line for w in self.brightness())

    @property
    def integration_ms(self):
        """Exposure time of the sensors: 40, 80, 160, 320, 640 or 1280 ms.

        Longer is more sensitive (and slower); raw counts scale accordingly.
        """
        return self._integration_ms

    @integration_ms.setter
    def integration_ms(self, value):
        if value not in INTEGRATION_TIMES_MS:
            raise ValueError("integration time must be one of %s" % (INTEGRATION_TIMES_MS,))
        self._link.transact(p.CMD_COLOR_CONFIG, bytes((INTEGRATION_TIMES_MS.index(value),)))
        self._integration_ms = value

    @staticmethod
    def normalize(color):
        """Scales a :class:`Color` to an ``(r, g, b)`` tuple whose maximum is 255.

        Removes the effect of brightness so colours can be compared.
        """
        top = max(color.red, color.green, color.blue)
        if top == 0:
            return (0, 0, 0)
        return tuple(min(255, int(c * 255 / top)) for c in (color.red, color.green, color.blue))

    def detect(self, sensor=CENTER, max_distance=60):
        """Name of the palette colour closest to what ``sensor`` sees, or None.

        ``max_distance`` is the largest accepted sum of channel differences.
        """
        return self.classify(self.read()[sensor], max_distance)

    def classify(self, color, max_distance=60):
        """Same as :meth:`detect` for an existing :class:`Color` reading."""
        rgb = self.normalize(color)
        best, best_distance = None, None
        for name, ref in self.palette.items():
            distance = abs(rgb[0] - ref[0]) + abs(rgb[1] - ref[1]) + abs(rgb[2] - ref[2])
            if best_distance is None or distance < best_distance:
                best, best_distance = name, distance
        return best if best_distance is not None and best_distance <= max_distance else None

    def learn(self, name, sensor=CENTER, samples=5):
        """Adds (or replaces) ``name`` in the palette using the current reading."""
        acc = [0, 0, 0]
        for _ in range(samples):
            rgb = self.normalize(self.read()[sensor])
            for i in range(3):
                acc[i] += rgb[i]
            sleep_ms(self._integration_ms + 10)
        self.palette[name] = tuple(c // samples for c in acc)
        return self.palette[name]


# Measurement with its status: one of protocol.READING_*.
Distance = namedtuple("Distance", ("tof_mm", "tof_status", "ultrasonic_mm", "ultrasonic_status"))


class DistanceSensors:
    """Front distance sensors: VL53L0X time-of-flight and HC-SR04 ultrasonic.

    Methods return a distance in millimetres, or ``None`` when nothing is in
    range or the sensor is missing.
    """

    def __init__(self, link):
        self._link = link

    def read(self):
        """Returns a :class:`Distance` with raw values and statuses."""
        return Distance(*struct.unpack("<HBHB", self._link.transact(p.CMD_DISTANCE, response_len=6)))

    def tof(self):
        """Time-of-flight distance in mm (precise, up to ~1.2 m), or None."""
        d = self.read()
        return d.tof_mm if d.tof_status == p.READING_OK else None

    def ultrasonic(self):
        """Ultrasonic distance in mm (up to ~4 m, wide beam), or None."""
        d = self.read()
        return d.ultrasonic_mm if d.ultrasonic_status == p.READING_OK else None


BUTTON_NAMES = ("front", "back", "left", "right", "center")
BUTTON_BITS = {
    "front": p.BTN_FRONT,
    "back": p.BTN_BACK,
    "left": p.BTN_LEFT,
    "right": p.BTN_RIGHT,
    "center": p.BTN_CENTER,
}


def _bit(name):
    try:
        return BUTTON_BITS[name]
    except KeyError:
        raise ValueError("unknown button %r, expected one of %s" % (name, BUTTON_NAMES)) from None


class Buttons:
    """The five push buttons on top: front, back, left, right, center.

    Presses are latched by the ESP32, so a short press between two polls is
    never lost: use :meth:`was_pressed` in loops.
    """

    def __init__(self, link):
        self._link = link
        self._held = 0
        self._pressed = 0
        self._released = 0

    def _merge(self, held, pressed=0, released=0):
        self._held = held
        self._pressed |= pressed
        self._released |= released

    def update(self):
        """Fetches the button state (done automatically by the other methods)."""
        self._merge(*self._link.transact(p.CMD_BUTTONS, response_len=3))

    def is_pressed(self, name):
        """True while button ``name`` is held down."""
        self.update()
        return bool(self._held & _bit(name))

    def was_pressed(self, name):
        """True if ``name`` was pressed since the last call for that button."""
        bit = _bit(name)
        self.update()
        hit = bool(self._pressed & bit)
        self._pressed &= ~bit
        return hit

    def was_released(self, name):
        """True if ``name`` was released since the last call for that button."""
        bit = _bit(name)
        self.update()
        hit = bool(self._released & bit)
        self._released &= ~bit
        return hit

    def pressed(self):
        """Names of the buttons currently held down."""
        self.update()
        return [n for n in BUTTON_NAMES if self._held & BUTTON_BITS[n]]

    def wait(self, name=None, timeout_ms=None):
        """Blocks until a button (or ``name``) is pressed. Returns its name.

        Returns None if ``timeout_ms`` elapses first. Presses that happened
        before the call are ignored.
        """
        self.update()
        self._pressed = 0
        start = ticks_ms()
        while timeout_ms is None or ticks_diff(ticks_ms(), start) < timeout_ms:
            self.update()
            for n in BUTTON_NAMES if name is None else (name,):
                if self._pressed & _bit(n):
                    self._pressed &= ~_bit(n)
                    return n
            sleep_ms(20)
        return None


PowerStatus = namedtuple("PowerStatus", ("battery_voltage", "charging", "servo_voltage"))


class Power:
    """Battery monitoring."""

    def __init__(self, link):
        self._link = link

    def read(self):
        """Returns a :class:`PowerStatus`.

        ``battery_voltage`` (V) is measured by the ESP32 on V_BAT;
        ``charging`` is True/False, or None if unknown;
        ``servo_voltage`` (V) is the supply seen by the motors (0 if offline).
        """
        mv, charging, servo_dv = struct.unpack("<HBB", self._link.transact(p.CMD_POWER, response_len=4))
        return PowerStatus(mv / 1000, None if charging == 0xFF else bool(charging), servo_dv / 10)

    def battery_voltage(self):
        return self.read().battery_voltage

    def charging(self):
        return self.read().charging

    def servo_voltage(self):
        return self.read().servo_voltage
