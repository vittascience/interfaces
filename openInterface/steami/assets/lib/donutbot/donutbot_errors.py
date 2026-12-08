"""Exceptions raised by the donutbot library."""

from donutbot_protocol import STATUS_NAMES


class DonutBotError(Exception):
    """Base class of every donutbot error."""


class LinkError(DonutBotError):
    """The ESP32 did not answer, or only with corrupted frames.

    Check the I2C wiring (SDA, SCL, GND), that the ESP32 is powered and runs
    the DonutBot firmware.
    """


class CommandError(DonutBotError):
    """The ESP32 received the command but rejected it."""

    def __init__(self, cmd, status):
        self.cmd = cmd
        self.status = status
        super().__init__(
            "command 0x%02X rejected: %s" % (cmd, STATUS_NAMES.get(status, "status 0x%02X" % status))
        )


class FirmwareMismatch(DonutBotError):
    """The ESP32 firmware speaks another protocol version than this library."""
