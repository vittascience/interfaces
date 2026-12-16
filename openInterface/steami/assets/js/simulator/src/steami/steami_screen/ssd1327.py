"""SSD1327 display adapter: RGB colors to the driver's gray4 levels."""

from steami_screen.colors import rgb_to_gray4


class SSD1327Display:
    is_color = False

    def __init__(self, raw):
        self._raw = raw
        self.width = getattr(raw, "width", 128)
        self.height = getattr(raw, "height", 128)

    def fill(self, color):
        self._raw.fill(rgb_to_gray4(color))

    def pixel(self, x, y, color):
        self._raw.pixel(x, y, rgb_to_gray4(color))

    def text(self, string, x, y, color):
        self._raw.text(string, x, y, rgb_to_gray4(color))

    def line(self, x1, y1, x2, y2, color):
        self._raw.line(x1, y1, x2, y2, rgb_to_gray4(color))

    def fill_rect(self, x, y, w, h, color):
        self._raw.fill_rect(x, y, w, h, rgb_to_gray4(color))

    def native_fill(self, color):
        return self._raw.fill_rect, rgb_to_gray4(color)

    def rect(self, x, y, w, h, color):
        self._raw.framebuf.rect(x, y, w, h, rgb_to_gray4(color))

    def show(self):
        self._raw.show()
