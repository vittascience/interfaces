"""STeaMi screen (SSD1327, 16 grey levels): live face and dashboard.

The STeaMi screen is round: only the disc of diameter 128 centred in the
128 x 128 framebuffer is visible, so every element is laid out inside it.

The display runs in the background: a timer schedules a frame every
``1/fps`` s between two Python instructions of the main program. It shows

* ``"eyes"`` (default): animated eyes that react to what the robot does,
  a status bar (battery, motion) and the last library action at the bottom;
* ``"dashboard"``: live telemetry (wheels, distance, floor sensors, LEDs,
  buttons, battery);
* ``"off"``: nothing; draw your own content on :attr:`Display.fb` and call
  :meth:`Display.show`.

It learns about the robot through the link observer (every command the
program sends) and, while the program is idle on the link, polls a sensor
snapshot a few times per second.
"""

import struct

import donutbot_protocol as p
from donutbot_compat import rand, ticks_diff, ticks_ms
from donutbot_face import EXPRESSIONS, Face

WIDTH = 128
HEIGHT = 128
CENTER = 64
TICKER_CHARS = 12  # characters that fit across the disc at the ticker height

_BUTTON_LABELS = (
    (p.BTN_FRONT, "AVANT"),
    (p.BTN_BACK, "ARRIERE"),
    (p.BTN_LEFT, "GAUCHE"),
    (p.BTN_RIGHT, "DROITE"),
    (p.BTN_CENTER, "CENTRE"),
)
# LED positions on the edge of the round screen: two arcs on the sides
# (clockwise from the front right), leaving the top and bottom free.
_RING = ((45, -38), (57, -13), (57, 13), (45, 38), (-45, 38), (-57, 13), (-57, -13), (-45, -38))

# Button indicators (bit, dx, dy) around the centre of the pad.
_BUTTON_PAD = (
    (p.BTN_FRONT, 0, -7),
    (p.BTN_BACK, 0, 7),
    (p.BTN_LEFT, -7, 0),
    (p.BTN_RIGHT, 7, 0),
    (p.BTN_CENTER, 0, 0),
)

# Commands polled continuously by programs: they update the state but are not
# worth a line in the activity feed.
_QUIET = (
    p.CMD_HELLO,
    p.CMD_STATUS,
    p.CMD_ODOMETRY,
    p.CMD_MOTOR_STATE,
    p.CMD_SNAPSHOT,
    p.CMD_WATCHDOG,
    p.CMD_BUTTONS,  # presses get their own "BTN ..." entry
)


def _luma(rgb):
    """Perceived brightness of an (r, g, b) colour on the 0..15 grey scale."""
    r, g, b = rgb
    return (r * 3 + g * 6 + b) // 170


_glyph = None  # (buffer, 8x8 framebuffer) used by big_text, created on first use


def big_text(fb, text, x, y, scale, c):
    """Draws ``text`` with the 8x8 font enlarged ``scale`` times."""
    global _glyph
    if _glyph is None:
        import framebuf

        buf = bytearray(8)
        _glyph = (buf, framebuf.FrameBuffer(buf, 8, 8, framebuf.MONO_HLSB))
    buf, glyph = _glyph
    for i, ch in enumerate(text):
        glyph.fill(0)
        glyph.text(ch, 0, 0, 1)
        for row in range(8):
            bits = buf[row]
            if not bits:
                continue
            for col in range(8):
                if bits & (0x80 >> col):
                    fb.fill_rect(x + (i * 8 + col) * scale, y + row * scale, scale, scale, c)


class Display:
    """Background-refreshed STeaMi screen. Created by ``DonutBot()``.

    :param bot: the :class:`~donutbot.DonutBot`.
    :param fps: frame rate of the animation (CPU cost about 1.5 % per fps).
    :param oled: an already created SSD1327 driver (default: the STeaMi one).
    :param start: start the background refresh immediately.
    """

    MODES = ("eyes", "dashboard", "off")

    def __init__(self, bot, fps=12, oled=None, start=True):
        if oled is None:
            oled = self._open_steami_oled()
        self._oled = oled
        #: The framebuffer (``framebuf.FrameBuffer``, GS4) to draw on in "off" mode.
        self.fb = oled.framebuf
        #: Raw GS4 pixel buffer behind :attr:`fb` (2 pixels per byte).
        self.fb_buffer = oled.buffer
        self._bot = bot
        self.face = Face()
        self.fps = fps
        #: React to robot activity (motion, obstacles, buttons...) with the eyes.
        self.reactions = True
        self._mode = "eyes"
        self._timer = None
        self._drawing = False
        self._dirty = True
        self._last_signature = None
        self._last_overlay = None
        #: True while DonutBot.connect() waits for the ESP32 (sleepy face).
        self.connecting = False
        self._sticky = None  # expression chosen by the program, kept until changed
        self._errors = 0

        # Robot state as seen through the link.
        self.speeds = (0, 0)
        self.leds = [(0, 0, 0)] * 8
        self.floor = 0
        self.tof = None
        self.ultrasonic = None
        self.floor_white = (0, 0, 0)
        self.buttons = 0
        self.battery = None
        self.charging = False
        self.link_ok = True
        self._last_event = None  # (ticks, text)
        self._say = None  # (until_ticks, text)

        # Behaviour timers.
        now = ticks_ms()
        self._next_blink = now + 1500
        self._next_glance = now + 2500
        self._next_micro = now + 800
        self._gaze_home = (0, 0)
        self._mood_until = 0
        self._last_motion = 0
        self._last_poll = 0
        self._polling = False
        self.poll_period_ms = 500

        bot.link.observer = self._observe
        if start:
            self.start()

    @staticmethod
    def _open_steami_oled():
        import ssd1327
        from machine import SPI, Pin

        return ssd1327.WS_OLED_128X128_SPI(
            SPI(1), dc=Pin("DATA_COMMAND_DISPLAY"), res=Pin("RST_DISPLAY"), cs=Pin("CS_DISPLAY")
        )

    # --- Public API --------------------------------------------------------------

    @property
    def mode(self):
        """``"eyes"``, ``"dashboard"`` or ``"off"``."""
        return self._mode

    @mode.setter
    def mode(self, value):
        if value not in self.MODES:
            raise ValueError("mode must be one of %s" % (self.MODES,))
        self._mode = value
        self._dirty = True
        if value == "off":
            self.fb.fill(0)
            self.show()

    def expression(self, name, duration_ms=None):
        """Shows an expression: neutral, happy, angry, sad, sleepy, surprised,
        focused, love or error. Temporary if ``duration_ms`` is given."""
        self.face.set_expression(name)
        self._mood_until = ticks_ms() + duration_ms if duration_ms else 0
        if not duration_ms:
            self._sticky = None if name == "neutral" else name
        self._dirty = True

    @property
    def expressions(self):
        return tuple(EXPRESSIONS)

    def look(self, x=0.0, y=0.0, duration_ms=1500):
        """Points the eyes: ``x``/``y`` in -1..1 (right / down positive)."""
        self.face.look(x, y)
        self._gaze_home = (x, y)
        self._next_glance = ticks_ms() + duration_ms
        self._dirty = True

    def blink(self, double=False):
        self.face.blink(double)

    def say(self, text, duration_ms=3000):
        """Shows ``text`` (up to 2 x 16 characters) under the eyes."""
        self._say = (ticks_ms() + duration_ms, str(text))
        self._dirty = True

    def contrast(self, level):
        """Screen brightness 0..255."""
        self._oled.contrast(level)

    def show(self):
        """Sends the framebuffer to the screen (for custom drawing in "off" mode)."""
        self._oled.show()

    def start(self):
        """Starts the background refresh."""
        from machine import Timer

        self.stop()
        self._tick_ref = self._tick  # bound once: no allocation in the interrupt
        self._timer = Timer(-1, period=max(20, 1000 // self.fps), callback=self._irq)

    def stop(self):
        """Stops the background refresh (the screen keeps its last image)."""
        if self._timer is not None:
            self._timer.deinit()
            self._timer = None

    # --- Background refresh ----------------------------------------------------------

    def _irq(self, _timer):
        try:
            from micropython import schedule

            schedule(self._tick_ref, None)
        except Exception:  # scheduler queue full: skip this frame
            pass

    def _tick(self, _arg=None):
        if self._drawing:
            return
        self._drawing = True
        try:
            self.frame()
            self._errors = 0
        except Exception as exc:  # never let the display kill the program
            self._errors += 1
            if self._errors > 5:
                self.stop()
                print("donutbot.display stopped:", exc)
        finally:
            self._drawing = False

    def frame(self):
        """Computes and draws one frame (called by the timer)."""
        now = ticks_ms()
        self._poll(now)
        if self._mode == "off":
            return
        if self.reactions:
            self._behave(now)
        animating = self.face.update() or self.face.breathing
        if self._mode == "eyes":
            # Only redraw when a pixel changes: the face layout is integer
            # geometry, the overlay text fades in discrete steps.
            overlay = (self._overlay_state(now), self._battery_pixels(), self.charging, self.link_ok)
            if not (animating or self._dirty) and overlay == self._last_overlay:
                return
            layout = self.face.layout()
            signature = (layout, overlay)
            if signature == self._last_signature and not self._dirty:
                return
            self._last_signature = signature
            self._last_overlay = overlay
            self.fb.fill(0)
            self.face.draw(self.fb, layout)
            self._draw_status_bar()
            self._draw_ticker(now)
        else:
            self.fb.fill(0)
            self._draw_dashboard(now)
        self._dirty = False
        self._oled.show()

    def _overlay_state(self, now):
        if self._say is not None:
            return self._say
        ev = self._last_event
        return None if ev is None else (ev[0], self._ticker_colour(now, ev[0]))

    @staticmethod
    def _ticker_colour(now, t0):
        # Fresh events glow white, then settle to a discreet grey.
        age = ticks_diff(now, t0)
        return 15 if age < 400 else max(5, 15 - (age - 400) // 120)

    # --- Sensor polling ----------------------------------------------------------------

    def _poll(self, now):
        link = self._bot.link
        if link.busy or ticks_diff(now, self._last_poll) < self.poll_period_ms:
            return
        # Never keep the ESP32 watchdog alive on behalf of a program that
        # stopped talking to the robot (e.g. crashed while driving).
        watchdog = link.watchdog_ms
        if watchdog and ticks_diff(now, link.last_activity) > watchdog // 2:
            return
        self._last_poll = now
        self._polling = True
        link.internal = True
        # While the link is down, probe with a single short attempt so the
        # background check never stalls the program for long.
        retries, timeout = link.retries, link.timeout_ms
        if not self.link_ok:
            link.retries, link.timeout_ms = 1, 8
        try:
            self._bot.snapshot()
        except Exception:
            pass
        finally:
            link.retries, link.timeout_ms = retries, timeout
            link.internal = False
            self._polling = False

    # --- Link observer -------------------------------------------------------------

    def _observe(self, cmd, payload, data):
        """Called after every transaction: updates the state and the feed."""
        if data is None:
            # Lost the ESP32 (reset, robot switched off, wiring): the error
            # face stays until a transaction succeeds again.
            if self.link_ok:
                self.link_ok = False
                self._event("ERREUR LIEN")
            return
        if not self.link_ok:
            self.link_ok = True
            self._event("LIEN OK")
            self.face.blink(double=True)

        if cmd == p.CMD_DRIVE:
            left, right, _ = struct.unpack("<hhB", payload)
            self.speeds = (left, right)
            self._last_motion = ticks_ms()
        elif cmd == p.CMD_STOP:
            self.speeds = (0, 0)
        elif cmd == p.CMD_LED_FILL:
            self.leds = [tuple(payload)] * 8
        elif cmd == p.CMD_LED_SET:
            start = payload[0]
            for i in range((len(payload) - 1) // 3):
                self.leds[start + i] = tuple(payload[1 + 3 * i : 4 + 3 * i])
        elif cmd == p.CMD_FLOOR_LIGHT:
            self.floor = payload[0]
        elif cmd == p.CMD_DISTANCE:
            tof, tof_st, us, us_st = struct.unpack("<HBHB", data)
            self.tof = tof if tof_st == p.READING_OK else None
            self.ultrasonic = us if us_st == p.READING_OK else None
        elif cmd == p.CMD_COLORS:
            self.floor_white = tuple(struct.unpack_from("<H", data, i * 8 + 6)[0] for i in range(3))
        elif cmd == p.CMD_BUTTONS:
            self._buttons(data[0], data[1])
        elif cmd == p.CMD_SNAPSHOT:
            held, pressed, tof, tof_st, us, us_st, wl, wc, wr, mv = struct.unpack("<BBHBHBHHHH", data)
            self.tof = tof if tof_st == p.READING_OK else None
            self.ultrasonic = us if us_st == p.READING_OK else None
            self.floor_white = (wl, wc, wr)
            self.battery = mv / 1000
            self._buttons(held, pressed)
        elif cmd == p.CMD_POWER:
            mv, charging, _ = struct.unpack("<HBB", data)
            self.battery = mv / 1000
            self.charging = charging == 1
        if not self._polling and cmd not in _QUIET:
            self._event((cmd, bytes(payload), data))

    def _buttons(self, held, pressed):
        self.buttons = held
        if pressed:
            for bit, label in _BUTTON_LABELS:
                if pressed & bit:
                    self._event("BTN " + label)
                    if self.reactions:
                        self.expression("happy", 1200)
                        self.look(-0.7 if bit == p.BTN_LEFT else 0.7 if bit == p.BTN_RIGHT else 0, -0.4, 1200)
                    break

    def _event(self, what):
        self._last_event = (ticks_ms(), what)
        self._dirty = True

    def describe(self, what):
        """Human readable text for an activity-feed entry."""
        if isinstance(what, str):
            return what
        cmd, payload, data = what
        if cmd == p.CMD_DRIVE:
            left, right, _ = struct.unpack("<hhB", payload)
            full = max(1, self._bot.motors.max_speed)
            pl, pr = left * 100 // full, right * 100 // full
            if left == right:
                return "STOP" if left == 0 else ("AVANCE %d%%" % pl if left > 0 else "RECULE %d%%" % -pl)
            if left == -right:
                return "PIVOT %s %d%%" % ("D" if left > 0 else "G", abs(pl))
            return "G%d%% D%d%%" % (pl, pr)
        if cmd == p.CMD_STOP:
            return "ROUES LIBRES" if payload[0] == p.STOP_COAST else "STOP"
        if cmd == p.CMD_LED_FILL:
            return "LEDS OFF" if not any(payload) else "LEDS #%02X%02X%02X" % tuple(payload)
        if cmd == p.CMD_LED_SET:
            n = (len(payload) - 1) // 3
            return "LED%d #%02X%02X%02X" % ((payload[0],) + tuple(payload[1:4])) if n == 1 else "LEDS x%d" % n
        if cmd == p.CMD_LED_BRIGHTNESS:
            return "LUMIN. %d" % payload[0]
        if cmd == p.CMD_FLOOR_LIGHT:
            return "SOL %d" % payload[0] if payload[0] else "SOL OFF"
        if cmd == p.CMD_COLORS:
            return "SOL %d" % self.floor_white[1]
        if cmd == p.CMD_COLOR_CONFIG:
            return "COUL %dms" % (40 << payload[0])
        if cmd == p.CMD_DISTANCE:
            return "DIST %s" % ("%dmm" % self.tof if self.tof is not None else "--")
        if cmd == p.CMD_POWER:
            return "BATT %.2fV" % self.battery
        if cmd == p.CMD_ODOMETRY_RESET:
            return "ODOMETRIE 0"
        if cmd == p.CMD_REBOOT:
            return "REBOOT ESP32"
        if cmd in (p.CMD_GROVE_ANALOG, p.CMD_GROVE_DIGITAL_READ, p.CMD_GROVE_DIGITAL_WRITE, p.CMD_GROVE_DIGITAL_MODE):
            return "GROVE"
        if cmd in (p.CMD_GROVE_I2C_READ, p.CMD_GROVE_I2C_WRITE, p.CMD_GROVE_I2C_SCAN):
            return "GROVE I2C"
        if cmd == p.CMD_BUTTONS:
            return "BOUTONS"
        return "CMD 0x%02X" % cmd

    # --- Behaviour ---------------------------------------------------------------------

    def _behave(self, now):
        face = self.face
        mood_active = self._mood_until and ticks_diff(now, self._mood_until) < 0
        if self._mood_until and not mood_active:
            self._mood_until = 0
        if not self.link_ok:
            mood_active = False
        if not mood_active:
            mood = self._sticky or "neutral"
            if not self.link_ok:
                mood = "sleepy" if self.connecting else "error"
            elif self._sticky is None:
                if self.tof is not None and self.tof < 90:
                    mood = "surprised"
                elif self.battery is not None and 0 < self.battery < 3.45:
                    mood = "sleepy"
                elif self.speeds[0] or self.speeds[1]:
                    mood = "focused"
            if face.expression != mood:
                face.set_expression(mood)

        left, right = self.speeds
        moving = left or right
        if moving:
            full = max(1, self._bot.motors.max_speed)
            turn = (left - right) / (2 * full)  # >0 turning right
            ahead = (left + right) / (2 * full)
            face.look(max(-1, min(1, turn * 2.2)), -0.35 if ahead > 0 else 0.45 if ahead < 0 else 0)
            self._next_glance = now + 600
        elif ticks_diff(now, self._next_glance) >= 0:
            # Idle: glance around, mostly near the centre...
            if rand() < 0.35:
                self._gaze_home = (0, 0)
            else:
                self._gaze_home = (rand() * 1.6 - 0.8, rand() * 1.0 - 0.5)
            face.look(*self._gaze_home)
            self._next_glance = now + 1400 + int(rand() * 2600)
            self._next_micro = now + 600
        elif ticks_diff(now, self._next_micro) >= 0:
            # ...with tiny fixation jitters in between, like real eyes.
            hx, hy = self._gaze_home
            face.look(hx + rand() * 0.16 - 0.08, hy + rand() * 0.12 - 0.06)
            self._next_micro = now + 800 + int(rand() * 1400)

        if ticks_diff(now, self._next_blink) >= 0:
            face.blink(double=rand() < 0.2)
            self._next_blink = now + 2200 + int(rand() * 4000)

    # --- Drawing helpers ---------------------------------------------------------------

    def _text_centered(self, text, y, colour, max_chars=TICKER_CHARS):
        text = text[:max_chars]
        self.fb.text(text, CENTER - 4 * len(text), y, colour)

    def _battery_pixels(self):
        """Width of the battery gauge fill (0..11 px), None if unknown."""
        if self.battery is None:
            return None
        # 1S Li-ion: 3.3 V empty, 4.15 V full.
        return int(11 * max(0.0, min(1.0, (self.battery - 3.3) / 0.85)) + 0.5)

    def _draw_battery(self, x, y):
        fb = self.fb
        fb.rect(x, y, 15, 7, 6)
        fb.fill_rect(x + 15, y + 2, 2, 3, 6)
        pixels = self._battery_pixels()
        if pixels is not None:
            fb.fill_rect(x + 2, y + 2, pixels, 3, 12 if pixels > 2 else 15)
        if self.charging:
            fb.line(x + 8, y - 1, x + 5, y + 4, 15)
            fb.line(x + 5, y + 4, x + 9, y + 3, 15)
            fb.line(x + 9, y + 3, x + 6, y + 8, 15)

    def _draw_status_bar(self):
        # Top of the disc: battery, plus a warning dot when the link is down.
        self._draw_battery(CENTER - 8, 9)
        if not self.link_ok:
            self.fb.ellipse(CENTER - 16, 12, 2, 2, 15, True)

    def _draw_ticker(self, now):
        fb = self.fb
        if self._say is not None:
            until, text = self._say
            if ticks_diff(now, until) >= 0:
                self._say = None
                self._dirty = True
            else:
                width = TICKER_CHARS - 1
                lines = (text[:width], text[width : 2 * width]) if len(text) > width else (text,)
                top = 92 if len(lines) == 2 else 96
                fb.fill_rect(10, top - 4, 108, 10 * len(lines) + 6, 0)
                fb.hline(40, top - 4, 48, 4)
                for i, line in enumerate(lines):
                    self._text_centered(line, top + i * 10, 15, width)
                return
        if self._last_event is None:
            return
        t0, what = self._last_event
        self._text_centered(self.describe(what), 97, self._ticker_colour(now, t0))

    def _draw_dashboard(self, now):
        """Live telemetry laid out for the round screen.

        Sides: the 8 LEDs of the ring. Centre, top to bottom: battery,
        distance, wheel speeds, floor sensors, last action, buttons.
        """
        fb = self.fb
        full = max(1, self._bot.motors.max_speed)

        for i, (dx, dy) in enumerate(_RING):
            level = _luma(self.leds[i])
            fb.ellipse(CENTER + dx, CENTER + dy, 3, 3, max(3, level), level > 0)

        # Battery.
        self._draw_battery(41, 9)
        fb.text("%.1fV" % self.battery if self.battery is not None else "--", 61, 9, 8)

        # Distance: big number with its unit.
        if self.tof is not None:
            label = "%d" % self.tof
            x = CENTER - (len(label) * 16 + 18) // 2
            big_text(fb, label, x, 21, 2, 15)
            fb.text("mm", x + len(label) * 16 + 2, 28, 8)
        else:
            big_text(fb, "--", CENTER - 16, 21, 2, 5)

        # Wheel speeds in percent: bars grow from the centre line, + = forward.
        for row, (label, speed) in enumerate((("G", self.speeds[0]), ("D", self.speeds[1]))):
            y = 44 + row * 10
            mid = 62
            fb.text(label, 24, y, 9)
            fb.rect(35, y + 1, 55, 6, 3)
            length = speed * 26 // full
            if length > 0:
                fb.fill_rect(mid + 1, y + 2, length, 4, 13)
            elif length < 0:
                fb.fill_rect(mid + length, y + 2, -length, 4, 8)
            fb.vline(mid, y, 8, 15)
            fb.text("%d" % (speed * 100 // full), 93, y, 7)

        # Floor sensors (left, centre, right): brightness swatches, bright
        # frames when the floor light is on.
        fb.text("SOL", 12, 68, 6)
        peak = max(1, max(self.floor_white))
        for i, x in enumerate((40, 58, 76)):
            level = self.floor_white[i] * 15 // peak if peak > 1 else 0
            fb.fill_rect(x, 67, 16, 9, max(1, level))
            fb.rect(x - 1, 66, 18, 11, 12 if self.floor else 4)

        # Last action.
        if self._last_event is not None:
            self._text_centered(self.describe(self._last_event[1]), 84, self._ticker_colour(now, self._last_event[0]))

        # Buttons, laid out like on the robot.
        for bit, dx, dy in _BUTTON_PAD:
            on = self.buttons & bit
            fb.fill_rect(CENTER + dx - 2, 104 + dy - 2, 5, 5, 15 if on else 3)
