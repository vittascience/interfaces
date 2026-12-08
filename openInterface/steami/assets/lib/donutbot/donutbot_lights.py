"""LED ring (8 RGB NeoPixels on top) and floor light (white LEDs underneath)."""

import donutbot_protocol as p
from donutbot_colors import OFF, to_rgb


class Leds:
    """The ring of RGB LEDs.

    Behaves like a list of colours::

        bot.leds[0] = (255, 0, 0)       # first LED red
        bot.leds.fill(colors.BLUE)      # all blue
        bot.leds.set([RED, GREEN, ...]) # several at once
        bot.leds.brightness = 32        # global dimming, 0..255

    Every change is sent to the robot immediately. Use :meth:`set` to change
    several LEDs in a single transaction.
    """

    def __init__(self, link, count=8):
        self._link = link
        self._count = count
        self._colors = [OFF] * count
        self._brightness = None

    def __len__(self):
        return self._count

    def __getitem__(self, index):
        return self._colors[index]

    def __setitem__(self, index, color):
        if index < 0:
            index += self._count
        if not 0 <= index < self._count:
            raise IndexError("LED index out of range")
        self.set([color], start=index)

    def fill(self, color):
        """Sets every LED to ``color``."""
        rgb = to_rgb(color)
        self._link.transact(p.CMD_LED_FILL, bytes(rgb))
        self._colors = [rgb] * self._count

    def off(self):
        """Turns every LED off."""
        self.fill(OFF)

    def set(self, colors, start=0):
        """Sets consecutive LEDs from ``start`` to the given ``colors``."""
        rgbs = [to_rgb(c) for c in colors]
        if not rgbs:
            return
        if start < 0 or start + len(rgbs) > self._count:
            raise IndexError("LED range out of bounds")
        payload = bytearray((start,))
        for rgb in rgbs:
            payload += bytes(rgb)
        self._link.transact(p.CMD_LED_SET, payload)
        self._colors[start : start + len(rgbs)] = rgbs

    @property
    def brightness(self):
        """Global brightness, 0..255 (default 64). Write-only on the robot side."""
        return 64 if self._brightness is None else self._brightness

    @brightness.setter
    def brightness(self, value):
        value = int(value)
        if not 0 <= value <= 255:
            raise ValueError("brightness must be 0..255")
        self._link.transact(p.CMD_LED_BRIGHTNESS, bytes((value,)))
        self._brightness = value


class FloorLight:
    """White LEDs under the robot lighting the floor for the colour sensors."""

    def __init__(self, link):
        self._link = link
        self._level = 0

    def on(self, level=255):
        """Turns the light on, ``level`` 0..255 (PWM dimming)."""
        self.level = level

    def off(self):
        """Turns the light off."""
        self.level = 0

    @property
    def level(self):
        """Current level, 0..255."""
        return self._level

    @level.setter
    def level(self, value):
        value = int(value)
        if not 0 <= value <= 255:
            raise ValueError("level must be 0..255")
        self._link.transact(p.CMD_FLOOR_LIGHT, bytes((value,)))
        self._level = value
