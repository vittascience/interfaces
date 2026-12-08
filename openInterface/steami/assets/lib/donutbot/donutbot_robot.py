"""DonutBot: entry point of the library."""

import struct

import donutbot_protocol as p
from donutbot_compat import namedtuple, sleep_ms, ticks_diff, ticks_ms
from donutbot_errors import FirmwareMismatch, LinkError
from donutbot_grove import Grove
from donutbot_lights import FloorLight, Leds
from donutbot_link import Link
from donutbot_motors import Motors
from donutbot_sensors import BUTTON_BITS, BUTTON_NAMES, Buttons, ColorSensors, DistanceSensors, Power

# STeaMi I2C bus wired to the ESP32 (SDA0/SCL0 of the robot).
DEFAULT_I2C_BUS = 3
DEFAULT_I2C_FREQ = 100000

FirmwareInfo = namedtuple("FirmwareInfo", ("protocol", "version", "led_count"))
Status = namedtuple(
    "Status",
    ("devices", "watchdog_tripped", "servo_echo", "uptime_ms", "link_errors", "servo_errors", "mux_address"),
)
# One-shot reading of the most used sensors (single I2C transaction).
Snapshot = namedtuple(
    "Snapshot", ("buttons", "tof_mm", "ultrasonic_mm", "floor_left", "floor_center", "floor_right", "battery_voltage")
)


class DonutBot:
    """The robot.

    ::

        from donutbot import DonutBot
        bot = DonutBot()
        bot.leds.fill((0, 0, 255))
        bot.motors.forward(50)

    :param i2c: bus connected to the ESP32. Default: ``machine.I2C(3, freq=100000)``.
    :param address: I2C address of the ESP32 firmware.
    :param check: verify at startup that the firmware answers and speaks the
        same protocol version (raises :class:`~donutbot.errors.LinkError` or
        :class:`~donutbot.errors.FirmwareMismatch`).
    :param wait_ms: how long to wait for the ESP32 at startup (it may boot
        after the STeaMi); ``None`` waits forever. Only used with ``check``.
    :param display: animate the STeaMi screen (eyes + live activity). Use
        False to keep the screen for your own drawings.

    Attributes: :attr:`motors`, :attr:`leds`, :attr:`floor_light`,
    :attr:`colors`, :attr:`distance`, :attr:`buttons`, :attr:`power`,
    :attr:`grove`, :attr:`display` (None if disabled or unavailable).
    """

    def __init__(self, i2c=None, address=p.DEFAULT_I2C_ADDRESS, check=True, wait_ms=0, display=True):
        if i2c is None:
            from machine import I2C

            i2c = I2C(DEFAULT_I2C_BUS, freq=DEFAULT_I2C_FREQ)
        self.link = Link(i2c, address)
        self.firmware = None

        self.motors = Motors(self.link)
        self.leds = Leds(self.link)
        self.floor_light = FloorLight(self.link)
        self.colors = ColorSensors(self.link)
        self.distance = DistanceSensors(self.link)
        self.buttons = Buttons(self.link)
        self.power = Power(self.link)
        self.grove = Grove(self.link)

        self.display = None
        if display:
            try:
                # Vittascience: __import__ so that the interface uploads the screen
                # modules only when the program itself imports donutbot_display.
                Display = __import__("donutbot_display").Display

                self.display = Display(self)
            except ImportError:  # not on a STeaMi (no screen driver)
                pass

        if check:
            try:
                self.connect(wait_ms)
            except Exception:
                if self.display is not None:
                    self.display.stop()
                raise

    # --- System ----------------------------------------------------------------

    def connect(self, wait_ms=None):
        """Waits until the ESP32 answers, for at most ``wait_ms`` (None = forever).

        Call it after a :class:`~donutbot.errors.LinkError` to resume once the
        ESP32 is back (after a reset, or when the robot is switched on again).
        The screen shows a sleepy face and "CONNEXION..." meanwhile.
        Returns the :class:`FirmwareInfo`.
        """
        start = ticks_ms()
        if self.display is not None:
            self.display.connecting = True
        try:
            while True:
                try:
                    self.firmware = self.hello()
                    if self.firmware.led_count != len(self.leds):
                        self.leds = Leds(self.link, self.firmware.led_count)
                    return self.firmware
                except LinkError:
                    if wait_ms is not None and ticks_diff(ticks_ms(), start) >= wait_ms:
                        raise
                    if self.display is not None:
                        self.display.say("CONNEXION...", 600)
                    sleep_ms(250)
        finally:
            if self.display is not None:
                self.display.connecting = False

    def hello(self):
        """Identifies the firmware. Returns a :class:`FirmwareInfo`."""
        data = self.link.transact(p.CMD_HELLO, response_len=7)
        if data[0:2] != p.HELLO_MAGIC:
            raise FirmwareMismatch("device at 0x%02X is not a DonutBot ESP32" % self.link.address)
        info = FirmwareInfo(data[2], "%d.%d.%d" % (data[3], data[4], data[5]), data[6])
        if info.protocol != p.VERSION:
            raise FirmwareMismatch(
                "firmware speaks protocol v%d, library expects v%d: update both together"
                % (info.protocol, p.VERSION)
            )
        return info

    def status(self):
        """Health of the robot. Returns a :class:`Status`.

        ``devices`` lists the hardware detected by the ESP32, e.g.
        ``["mux", "color_left", ..., "motor_right"]``.
        """
        data = self.link.transact(p.CMD_STATUS, response_len=12)
        devices, flags, uptime, link_err, servo_err, mux = struct.unpack("<HBIHHB", data)
        names = [name for bit, name in p.DEVICE_NAMES if devices & bit]
        return Status(
            names,
            bool(flags & p.FLAG_WATCHDOG_TRIPPED),
            bool(flags & p.FLAG_SERVO_ECHO),
            uptime,
            link_err,
            servo_err,
            mux,
        )

    def snapshot(self):
        """Reads buttons, distances, floor brightness and battery at once.

        Distances are None when out of range. Button presses seen here are
        also reported by ``bot.buttons.was_pressed()``.
        """
        data = self.link.transact(p.CMD_SNAPSHOT, response_len=16)
        held, pressed, tof, tof_st, us, us_st, wl, wc, wr, mv = struct.unpack("<BBHBHBHHHH", data)
        self.buttons._merge(held, pressed)
        return Snapshot(
            [n for n in BUTTON_NAMES if held & BUTTON_BITS[n]],
            tof if tof_st == p.READING_OK else None,
            us if us_st == p.READING_OK else None,
            wl,
            wc,
            wr,
            mv / 1000,
        )

    def set_watchdog(self, timeout_ms):
        """Stops the wheels if the STeaMi sends nothing for ``timeout_ms``.

        A safety net for programs that crash while the robot drives. Every
        library call counts as activity. 0 disables it (default).
        """
        if not 0 <= timeout_ms <= 0xFFFF:
            raise ValueError("timeout must be 0..65535 ms")
        self.link.transact(p.CMD_WATCHDOG, struct.pack("<H", timeout_ms))
        self.link.watchdog_ms = timeout_ms

    def reboot(self):
        """Restarts the ESP32 (about 1 s). Motors stop and LEDs turn off."""
        self.link.transact(p.CMD_REBOOT, p.REBOOT_MAGIC)

    def shutdown(self):
        """Stops the wheels and turns every light off (the face keeps living)."""
        self.motors.release()
        self.leds.off()
        self.floor_light.off()

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.shutdown()
        return False
