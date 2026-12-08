"""Colour constants and helpers for the LED ring.

A colour is an ``(r, g, b)`` tuple with components 0-255, or an ``0xRRGGBB``
integer.
"""

OFF = (0, 0, 0)
WHITE = (255, 255, 255)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)
YELLOW = (255, 200, 0)
ORANGE = (255, 80, 0)
CYAN = (0, 255, 255)
MAGENTA = (255, 0, 255)
PURPLE = (120, 0, 255)
PINK = (255, 40, 120)


def to_rgb(color):
    """Normalises ``color`` to an ``(r, g, b)`` tuple of ints in 0..255."""
    if isinstance(color, int):
        if not 0 <= color <= 0xFFFFFF:
            raise ValueError("colour int must be 0x000000..0xFFFFFF")
        return ((color >> 16) & 0xFF, (color >> 8) & 0xFF, color & 0xFF)
    if len(color) != 3:
        raise ValueError("colour must be (r, g, b)")
    r, g, b = color
    for c in (r, g, b):
        if not 0 <= c <= 255:
            raise ValueError("colour components must be 0..255")
    return (int(r), int(g), int(b))


def hsv(hue, saturation=1.0, value=1.0):
    """Converts HSV to RGB. ``hue`` in degrees, ``saturation``/``value`` in 0..1."""
    hue = (hue % 360) / 60
    i = int(hue)
    f = hue - i
    v = value * 255
    p = int(v * (1 - saturation))
    q = int(v * (1 - saturation * f))
    t = int(v * (1 - saturation * (1 - f)))
    v = int(v)
    return ((v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q))[i % 6]


def wheel(position):
    """Rainbow colour for ``position`` in 0..255 (handy for animations)."""
    return hsv(position * 360 / 256)


def scale(color, factor):
    """Returns ``color`` dimmed (or brightened) by ``factor``, clamped to 0..255."""
    r, g, b = to_rgb(color)
    return (min(255, int(r * factor)), min(255, int(g * factor)), min(255, int(b * factor)))
