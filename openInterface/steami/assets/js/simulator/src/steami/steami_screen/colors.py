"""Color conversions of steami_screen: RGB tuples, or a legacy gray4 int."""


def rgb_to_gray4(color):
    if isinstance(color, int):
        return max(0, min(15, color))
    r, g, b = color
    return ((r * 77 + g * 150 + b * 29) >> 8) >> 4


def rgb_to_rgb565(color):
    if isinstance(color, int):
        g = max(0, min(15, color)) * 17
        r, b = g, g
    else:
        r, g, b = color
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)


def rgb_to_rgb8(color):
    if isinstance(color, int):
        v = max(0, min(15, color)) * 17
        return (v, v, v)
    return color
