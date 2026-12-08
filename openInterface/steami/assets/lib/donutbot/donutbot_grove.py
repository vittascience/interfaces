"""Grove connectors of the robot: analog (G_A1), digital (G_D1) and I2C (G_I2C).

They are wired to the ESP32; the STeaMi reaches them through the link.
"""

import struct

import donutbot_protocol as p
from donutbot_errors import CommandError

_MODES = {
    "in": p.PIN_IN,
    "in_pullup": p.PIN_IN_PULLUP,
    "in_pulldown": p.PIN_IN_PULLDOWN,
    "out": p.PIN_OUT,
}


class GroveI2C:
    """The Grove I2C connector, with a subset of the ``machine.I2C`` API.

    Most MicroPython sensor drivers only use these methods, so they can be
    given ``bot.grove.i2c`` instead of a real bus. Transfers are limited to
    27 bytes per call (register address included for writes). The robot's multiplexer
    (0x70-0x77) also answers on this bus.
    """

    MAX_READ = p.MAX_RESPONSE_PAYLOAD
    MAX_WRITE = p.MAX_REQUEST_PAYLOAD - 1

    def __init__(self, link):
        self._link = link

    def scan(self):
        """Addresses of the devices that acknowledge, like ``machine.I2C.scan``."""
        bitmap = self._link.transact(p.CMD_GROVE_I2C_SCAN, response_len=16, timeout_ms=150)
        return [a for a in range(0x08, 0x78) if bitmap[a >> 3] & (1 << (a & 7))]

    def writeto(self, addr, buf, stop=True):
        """Writes ``buf`` to device ``addr``. Returns the number of bytes ("acks")."""
        buf = bytes(buf)
        if len(buf) > self.MAX_WRITE:
            raise ValueError("at most %d bytes per write" % self.MAX_WRITE)
        self._io(p.CMD_GROVE_I2C_WRITE, bytes((addr,)) + buf, 0)
        return len(buf)

    def readfrom(self, addr, nbytes, stop=True):
        """Reads ``nbytes`` from device ``addr``."""
        return self._read(addr, b"", nbytes)

    def readfrom_into(self, addr, buf, stop=True):
        buf[:] = self.readfrom(addr, len(buf))

    def writeto_mem(self, addr, memaddr, buf, addrsize=8):
        """Writes ``buf`` to register ``memaddr`` of device ``addr``."""
        self.writeto(addr, self._memaddr(memaddr, addrsize) + bytes(buf))

    def readfrom_mem(self, addr, memaddr, nbytes, addrsize=8):
        """Reads ``nbytes`` from register ``memaddr`` of device ``addr``."""
        return self._read(addr, self._memaddr(memaddr, addrsize), nbytes)

    def readfrom_mem_into(self, addr, memaddr, buf, addrsize=8):
        buf[:] = self.readfrom_mem(addr, memaddr, len(buf), addrsize)

    def _read(self, addr, reg, nbytes):
        if not 1 <= nbytes <= self.MAX_READ:
            raise ValueError("read 1..%d bytes per call" % self.MAX_READ)
        return self._io(p.CMD_GROVE_I2C_READ, bytes((addr, nbytes)) + reg, nbytes)

    def _io(self, cmd, payload, response_len):
        try:
            return self._link.transact(cmd, payload, response_len, timeout_ms=60)
        except CommandError as exc:
            if exc.status == p.STATUS_IO_ERROR:
                raise OSError(19, "ENODEV: no ACK from I2C device 0x%02X" % payload[0]) from None
            raise

    @staticmethod
    def _memaddr(memaddr, addrsize):
        if addrsize == 8:
            return bytes((memaddr & 0xFF,))
        if addrsize == 16:
            return bytes((memaddr >> 8, memaddr & 0xFF))
        raise ValueError("addrsize must be 8 or 16")


class Grove:
    """Analog, digital and I2C Grove connectors."""

    def __init__(self, link):
        self._link = link
        self._mode = "in"
        #: The Grove I2C connector, see :class:`GroveI2C`.
        self.i2c = GroveI2C(link)

    # --- Analog (G_A1, ESP32 GPIO33) -------------------------------------------

    def analog_read(self):
        """Voltage on the analog connector in millivolts (0..~3100)."""
        return self._analog()[0]

    def analog_read_raw(self):
        """Raw 12-bit ADC value (0..4095)."""
        return self._analog()[1]

    def _analog(self):
        return struct.unpack("<HH", self._link.transact(p.CMD_GROVE_ANALOG, response_len=4))

    # --- Digital (G_D1, ESP32 GPIO2) -------------------------------------------

    @property
    def digital_mode(self):
        """``"in"``, ``"in_pullup"``, ``"in_pulldown"`` or ``"out"``."""
        return self._mode

    @digital_mode.setter
    def digital_mode(self, mode):
        self.set_digital_mode(mode)

    def set_digital_mode(self, mode, value=None):
        """Configures the digital pin; ``value`` sets the initial output level."""
        if mode not in _MODES:
            raise ValueError("mode must be one of %s" % ", ".join(_MODES))
        payload = bytes((_MODES[mode],)) if value is None else bytes((_MODES[mode], 1 if value else 0))
        self._link.transact(p.CMD_GROVE_DIGITAL_MODE, payload)
        self._mode = mode

    def digital_write(self, value):
        """Drives the digital pin high (truthy) or low. The pin must be ``"out"``."""
        if self._mode != "out":
            raise ValueError("set digital_mode = 'out' first")
        self._link.transact(p.CMD_GROVE_DIGITAL_WRITE, bytes((1 if value else 0,)))

    def digital_read(self):
        """Level of the digital pin: 0 or 1."""
        return self._link.transact(p.CMD_GROVE_DIGITAL_READ, response_len=1)[0]
