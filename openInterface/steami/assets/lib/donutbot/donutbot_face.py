"""Animated robot eyes drawn on a 4-bit greyscale framebuffer.

The face is described by a few continuous parameters (gaze, openness and
expression weights) that ease towards their targets every frame, so every
change of expression morphs smoothly instead of jumping. On top of that the
eyes breathe slowly and squash horizontally while blinking.

Rendering is split in two steps so the display only redraws when a pixel
actually changes: :meth:`Face.layout` turns the state into integer geometry
(cheap, comparable), :meth:`Face.draw` paints a layout. The halo and body of
an eye are pre-rendered once per size into a sprite and blitted.
"""

from array import array
from math import sin

from donutbot_compat import ticks_diff, ticks_ms

# Expression -> target weights (happy, angry, sad, sleepy, surprised).
EXPRESSIONS = {
    "neutral": (0, 0, 0, 0, 0),
    "happy": (1, 0, 0, 0, 0),
    "angry": (0, 1, 0, 0, 0),
    "sad": (0, 0, 1, 0, 0),
    "sleepy": (0, 0, 0, 1, 0),
    "surprised": (0, 0, 0, 0, 1),
    "focused": (0, 0.45, 0, 0.35, 0),
    "love": (0.6, 0, 0, 0, 0.2),  # drawn with hearts
    "error": (0, 0, 0, 0, 0),  # drawn as crosses
}

# Geometry (pixels) for the round 128 px STeaMi screen: the eyes, their halo
# and the gaze excursion stay inside the visible disc.
EYE_W = 36
EYE_H = 48
EYE_R = 16
EYE_GAP = 50  # distance between eye centres
GAZE_X = 10
GAZE_Y = 8
PUPIL_R = 7
HALO = 6  # halo thickness around an eye

_BLINK_CLOSE_MS = 70
_BLINK_OPEN_MS = 130
_EASE_GAZE = 0.45  # saccades are quick...
_EASE_SHAPE = 0.22  # ...expressions morph slowly
_BREATH_PERIOD = 900  # ms per radian: one breath every ~5.7 s
_BREATH_DEPTH = 0.035
_MAX_SPRITES = 10


def round_rect(fb, x, y, w, h, r, c):
    """Filled rectangle with rounded corners."""
    x, y, w, h = int(x), int(y), int(w), int(h)
    if w <= 0 or h <= 0:
        return
    r = int(min(r, w // 2, h // 2))
    if r < 1:
        fb.fill_rect(x, y, w, h, c)
        return
    fb.fill_rect(x + r, y, w - 2 * r, h, c)
    fb.fill_rect(x, y + r, r, h - 2 * r, c)
    fb.fill_rect(x + w - r, y + r, r, h - 2 * r, c)
    fb.ellipse(x + r, y + r, r, r, c, True, 2)
    fb.ellipse(x + w - r - 1, y + r, r, r, c, True, 1)
    fb.ellipse(x + r, y + h - r - 1, r, r, c, True, 4)
    fb.ellipse(x + w - r - 1, y + h - r - 1, r, r, c, True, 8)


def _triangle(fb, x0, y0, x1, y1, x2, y2, c):
    fb.poly(0, 0, array("h", (int(x0), int(y0), int(x1), int(y1), int(x2), int(y2))), c, True)


def _heart(fb, cx, cy, size, c):
    r = size // 4
    fb.ellipse(cx - r, cy - r // 2, r, r, c, True)
    fb.ellipse(cx + r, cy - r // 2, r, r, c, True)
    _triangle(fb, cx - 2 * r - 1, cy - r // 3, cx + 2 * r + 1, cy - r // 3, cx, cy + 2 * r + r // 2, c)


def _paint_eye(fb, x0, y0, w, h, r):
    """Halo, a darker rim at the bottom for depth, a bright core."""
    round_rect(fb, x0 - 6, y0 - 6, w + 12, h + 12, r + 6, 1)
    round_rect(fb, x0 - 3, y0 - 3, w + 6, h + 6, r + 3, 2)
    round_rect(fb, x0 - 1, y0 - 1, w + 2, h + 2, r + 1, 5)
    round_rect(fb, x0, y0, w, h, r, 9)
    if h > 10:
        round_rect(fb, x0 + 1, y0 + 1, w - 2, h - 4, r - 1, 12)
        round_rect(fb, x0 + 3, y0 + 2, w - 6, h - 8, r - 3, 15)
    else:  # (almost) closed: a bright slit
        fb.fill_rect(x0 + 4, y0 + h // 2, w - 8, 1, 15)


class Face:
    """State and rendering of the two eyes.

    Drive it with :meth:`look`, :meth:`set_expression` and :meth:`blink`;
    every frame call :meth:`update`, then :meth:`layout` and, if the layout
    changed, :meth:`draw`.
    """

    def __init__(self, center_y=56):
        self.center_y = center_y
        # Current values and targets: gaze x, gaze y, openness, 5 expression weights.
        self._cur = [0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0]
        self._tgt = list(self._cur)
        self.expression = "neutral"
        #: Slow breathing of the eyes. Off by default: it costs one redraw
        #: (about 20 ms of CPU) every ~0.4 s.
        self.breathing = False
        self._blink_start = None
        self._blink_double = False
        self._sprites = {}

    # --- Control ---------------------------------------------------------------

    def look(self, x=0.0, y=0.0):
        """Gaze direction, ``x`` and ``y`` in -1..1 (right / down positive)."""
        self._tgt[0] = max(-1.0, min(1.0, x))
        self._tgt[1] = max(-1.0, min(1.0, y))

    @property
    def gaze(self):
        return self._tgt[0], self._tgt[1]

    def set_expression(self, name):
        if name not in EXPRESSIONS:
            raise ValueError("unknown expression %r (choose from %s)" % (name, ", ".join(EXPRESSIONS)))
        self.expression = name
        self._tgt[3:8] = list(EXPRESSIONS[name])

    def set_openness(self, value):
        self._tgt[2] = max(0.05, min(1.0, value))

    def blink(self, double=False):
        self._blink_start = ticks_ms()
        self._blink_double = double

    @property
    def blinking(self):
        return self._blink_start is not None

    # --- Animation ---------------------------------------------------------------

    def update(self):
        """Advances the easing by one frame. Returns True while animating."""
        moved = False
        for i in range(8):
            delta = self._tgt[i] - self._cur[i]
            if abs(delta) > 0.004:
                self._cur[i] += delta * (_EASE_GAZE if i < 2 else _EASE_SHAPE)
                moved = True
            else:
                self._cur[i] = self._tgt[i]
        return moved or self._blink_start is not None

    def _blink_factor(self, now):
        if self._blink_start is None:
            return 1.0
        t = ticks_diff(now, self._blink_start)
        period = _BLINK_CLOSE_MS + _BLINK_OPEN_MS
        if self._blink_double and t >= period:
            t -= period
        if t >= period:
            self._blink_start = None
            return 1.0
        if t < _BLINK_CLOSE_MS:
            return 1.0 - t / _BLINK_CLOSE_MS
        return (t - _BLINK_CLOSE_MS) / _BLINK_OPEN_MS

    # --- Layout ------------------------------------------------------------------------

    def layout(self, cx=64):
        """Integer geometry of the next frame (equal layouts = identical pixels)."""
        now = ticks_ms()
        gx, gy, openness, happy, angry, sad, sleepy, surprise = self._cur
        blink = max(0.06, self._blink_factor(now))
        breath = 1 + _BREATH_DEPTH * sin(now / _BREATH_PERIOD) if self.breathing else 1
        special = self.expression in ("love", "error")
        beat = (now // 120) % 5 == 0 if self.expression == "love" else False
        eyes = []
        for side in (-1, 1):
            ecx = cx + side * EYE_GAP // 2 + gx * GAZE_X
            ecy = self.center_y + gy * GAZE_Y
            if special:
                eyes.append((int(ecx), int(ecy)))
                continue
            scale = 1 + 0.16 * surprise
            squash = 1 + 0.14 * (1 - blink)  # cartoon squash while blinking
            # Perspective: the eye on the gaze side looks slightly bigger.
            w = int(EYE_W * scale * (1 + 0.1 * gx * side) * squash) & ~1
            h = max(3, int(EYE_H * scale * (1 + 0.06 * gx * side) * openness * blink * breath))
            x0 = int(ecx - w / 2)
            y0 = int(ecy - h / 2)
            r = int(EYE_R * scale + 4 * surprise)
            pupil = self._pupil(x0, y0, w, h, gx, gy, surprise, happy - sleepy)
            lids = (int(happy * 24), int(angry * 24), int(sad * 24), int(sleepy * 24))
            eyes.append((x0, y0, w, h, r, pupil, lids))
        return (self.expression, beat, tuple(eyes))

    @staticmethod
    def _pupil(x0, y0, w, h, gx, gy, surprise, lift):
        if h < 14:
            return None  # eye almost closed: the lid hides the pupil
        # The pupil travels further than the eye itself (parallax) and
        # contracts when surprised; `lift` moves it to the part the lids
        # leave visible (up when happy, down when sleepy).
        radius = PUPIL_R * (1 - 0.3 * surprise)
        cx = x0 + w / 2 + gx * (w / 2 - radius - 4)
        cy = y0 + h / 2 + gy * (h / 2 - radius - 4) - lift * h * 0.2
        cy = max(y0 + radius + 2, min(y0 + h - radius - 2, cy))
        return (int(cx), int(cy), int(radius), int(min(radius + 3, h / 2 - 1)))

    # --- Rendering ---------------------------------------------------------------------

    def draw(self, fb, layout=None):
        expression, beat, eyes = layout or self.layout()
        for side, eye in zip((-1, 1), eyes):  # noqa: B905 (no strict= in MicroPython)
            if expression == "error":
                self._draw_cross(fb, *eye)
            elif expression == "love":
                size = int(EYE_W * 0.95 * (1.08 if beat else 1))
                _heart(fb, eye[0], eye[1], size + 10, 2)
                _heart(fb, eye[0], eye[1], size + 4, 6)
                _heart(fb, eye[0], eye[1], size, 15)
            else:
                x0, y0, w, h, r, pupil, lids = eye
                fb.blit(self._sprite(w, h, r), x0 - HALO, y0 - HALO, 0)
                if pupil:
                    self._draw_pupil(fb, *pupil)
                self._draw_lids(fb, side, x0, y0, w, h, lids)

    def _sprite(self, w, h, r):
        key = (w, h, r)
        sprite = self._sprites.get(key)
        if sprite is None:
            import framebuf

            if len(self._sprites) >= _MAX_SPRITES:
                self._sprites = {}
            sw, sh = w + 2 * HALO, h + 2 * HALO
            sprite = framebuf.FrameBuffer(bytearray((sw + 1) // 2 * sh), sw, sh, framebuf.GS4_HMSB)
            _paint_eye(sprite, HALO, HALO, w, h, r)
            self._sprites[key] = sprite
        return sprite

    @staticmethod
    def _draw_pupil(fb, cx, cy, radius, iris_v):
        fb.ellipse(cx, cy, radius + 3, iris_v, 6, True)  # iris
        fb.ellipse(cx, cy, radius, min(radius, iris_v - 2), 0, True)  # pupil
        fb.ellipse(cx - radius * 2 // 5, cy - radius * 2 // 5, 2, 2, 15, True)  # catch light
        fb.pixel(cx + radius // 3, cy + radius * 2 // 5, 9)

    @staticmethod
    def _draw_lids(fb, side, x0, y0, w, h, lids):
        # Black lids drawn over the eye, never wider than its own halo.
        happy, angry, sad, sleepy = (v / 24 for v in lids)
        left, right = x0 - HALO - 1, x0 + w + HALO + 1
        top = y0 - HALO - 1
        inner_x, outer_x = (right, left) if side < 0 else (left, right)
        if sleepy:
            fb.fill_rect(left, top, right - left + 1, int(HALO + 1 + h * 0.55 * sleepy), 0)
        if angry:
            _triangle(fb, left, top, right, top, inner_x, y0 + h * 0.6 * angry, 0)
        if sad:
            _triangle(fb, left, top, right, top, outer_x, y0 + h * 0.55 * sad, 0)
        if happy:
            # A wide ellipse rising from below carves the "smiling eye" arch.
            fb.ellipse(x0 + w // 2, int(y0 + h * 1.2), w // 2 + HALO + 1, int(h * 0.7 * happy), 0, True)

    @staticmethod
    def _draw_cross(fb, cx, cy):
        s = 14
        for d in range(-6, 7):
            colour = 15 if abs(d) < 3 else 6 if abs(d) < 5 else 2
            fb.line(cx - s + d, cy - s, cx + s + d, cy + s, colour)
            fb.line(cx - s + d, cy + s, cx + s + d, cy - s, colour)
        for d in range(-2, 3):  # redraw the cores on top of the other halo
            fb.line(cx - s + d, cy - s, cx + s + d, cy + s, 15)
            fb.line(cx - s + d, cy + s, cx + s + d, cy - s, 15)
