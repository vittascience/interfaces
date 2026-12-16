"""GC9A01 display adapter: RGB colors to the driver's 16-color palette."""

_PALETTE = (
    (0, 0, 0), (51, 51, 51), (102, 102, 102), (153, 153, 153),
    (187, 187, 187), (255, 255, 255), (119, 255, 119), (255, 85, 85),
    (85, 85, 255), (255, 255, 85), (85, 255, 255), (255, 85, 255),
    (255, 165, 0), (0, 128, 0), (128, 0, 0), (0, 0, 128),
)


def rgb_to_index(color):
    """The palette index nearest to a color; a non-zero gray4 int is never black."""
    level = 0
    if isinstance(color, int):
        level = max(0, min(15, color))
        color = (level * 17,) * 3
    r, g, b = color
    best = 0
    best_dist = 3 * 255 * 255 + 1
    for i, (pr, pg, pb) in enumerate(_PALETTE):
        dist = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2
        if dist < best_dist:
            best = i
            best_dist = dist
    if level and not best:
        best = 1
    return best


class GC9A01Display:
    is_color = True

    def __init__(self, raw):
        self._raw = raw
        self.width = getattr(raw, "width", 240)
        self.height = getattr(raw, "height", 240)

    def fill(self, color):
        self._raw.fill(rgb_to_index(color))

    def pixel(self, x, y, color):
        self._raw.pixel(x, y, rgb_to_index(color))

    def text(self, string, x, y, color):
        self._raw.text(string, x, y, rgb_to_index(color))

    def line(self, x1, y1, x2, y2, color):
        self._raw.line(x1, y1, x2, y2, rgb_to_index(color))

    def fill_rect(self, x, y, w, h, color):
        self._raw.fill_rect(x, y, w, h, rgb_to_index(color))

    def native_fill(self, color):
        return self._raw.fill_rect, rgb_to_index(color)

    def rect(self, x, y, w, h, color):
        index = rgb_to_index(color)
        fill_rect = self._raw.fill_rect
        fill_rect(x, y, w, 1, index)
        fill_rect(x, y + h - 1, w, 1, index)
        fill_rect(x, y, 1, h, index)
        fill_rect(x + w - 1, y, 1, h, index)

    def show(self):
        self._raw.show()
