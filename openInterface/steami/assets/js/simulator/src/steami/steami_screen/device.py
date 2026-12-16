"""steami_screen.Screen: the widgets of the library, drawn on the simulated panel.

The size attributes follow the display adapter, as in the library. The
drawing always goes to the simulated board screen, whatever the adapter.
"""

from steami import Screen as _Panel

_DRAWING = (
    "title", "value", "subtitle", "bar", "gauge", "graph", "menu", "compass", "watch",
    "face", "text", "text_width", "line", "circle", "rect", "triangle", "arc", "pixel",
    "clear", "show",
)


class Screen:
    CHAR_W = 8
    CHAR_H = 8

    def __init__(self, display, width=None, height=None):
        self._d = display
        self._panel = _Panel()
        self.width = width or getattr(display, "width", 128)
        self.height = height or getattr(display, "height", 128)

    def __getattr__(self, name):
        if name in _DRAWING:
            return getattr(self._panel, name)
        raise AttributeError(name)

    @property
    def center(self):
        return (self.width // 2, self.height // 2)

    @property
    def radius(self):
        return min(self.width, self.height) // 2

    @property
    def k(self):
        return max(1, (self.width + 64) // 128)

    @property
    def max_chars(self):
        k = self.k
        return self.width // (8 if k == 1 else 4 * k)

    def text_height(self, scale=1):
        return (8 if self.k == 1 else 16) * max(scale, 1)

    def u(self, v):
        return int(v * self.width / 128)
