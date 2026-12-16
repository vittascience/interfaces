"""GC9A01 palette graphics for the simulated V1c screen."""

from steami import Screen, Steami

PALETTE = (
    (0, 0, 0), (51, 51, 51), (102, 102, 102), (153, 153, 153),
    (187, 187, 187), (255, 255, 255), (119, 255, 119), (255, 85, 85),
    (85, 85, 255), (255, 255, 85), (85, 255, 255), (255, 85, 255),
    (255, 165, 0), (0, 128, 0), (128, 0, 0), (0, 0, 128),
)


class GC9A01:
    def __init__(self, spi, dc, cs, rst=None, width=240, height=240):
        self.width = width
        self.height = height
        self._screen = Screen()
        self._rotated = self._inverted = False

    def init(self):
        if Steami.release_name() != "V1c":
            raise OSError("GC9A01 is only available on STeaMi V1c")
        self._rotated = self._inverted = False
        self.fill(0)
        self.show()

    def fill(self, color):
        self._screen.clear(PALETTE[color & 15])

    def pixel(self, x, y, color):
        self._screen.pixel(x, y, PALETTE[color & 15])

    def line(self, x1, y1, x2, y2, color):
        self._screen.line(x1, y1, x2, y2, PALETTE[color & 15])

    def fill_rect(self, x, y, width, height, color):
        self._screen.rect(x, y, width, height, PALETTE[color & 15], fill=True)

    def text(self, text, x, y, color=5):
        self._screen.text(text, (x, y), PALETTE[color & 15])

    def scroll(self, x, y):
        self._screen._scroll_frame(x, y)

    def show(self):
        self._screen._show_frame(self._rotated, self._inverted)

    def invert(self, invert):
        self._inverted = bool(invert)
        self.show()

    def rotate(self, rotate):
        self._rotated = bool(rotate)
        self.show()
