"""DAPLink API backed by isolated, in-memory simulator storage."""

from daplink_bridge.const import (
    CONFIG_SIZE, DAPLINK_BRIDGE_DEFAULT_ADDR, DAPLINK_BRIDGE_WHO_AM_I_VAL,
)

_config = bytearray(b"\xff" * CONFIG_SIZE)


class DaplinkBridge:
    def __init__(self, i2c, address=DAPLINK_BRIDGE_DEFAULT_ADDR):
        self.i2c = i2c
        self.address = address

    def _check_address(self):
        if self.address != DAPLINK_BRIDGE_DEFAULT_ADDR:
            raise OSError("No simulated DAPLink at 0x%02X" % self.address)

    def device_id(self):
        self._check_address()
        return DAPLINK_BRIDGE_WHO_AM_I_VAL

    def firmware_version(self):
        return (0, 0) if self.address == DAPLINK_BRIDGE_DEFAULT_ADDR else None

    def firmware_release_name(self):
        return "dev" if self.firmware_version() else None

    def busy(self):
        return bool(self._status() & 0x80)

    def _status(self):
        self._check_address()
        return 1  # Version command is available. Operations are synchronous.

    def _error(self):
        self._check_address()
        return 0

    def read_error(self):
        return self._error()

    def has_config_zone(self):
        return self.address == DAPLINK_BRIDGE_DEFAULT_ADDR

    def clear_config(self):
        self._check_address()
        _config[:] = b"\xff" * CONFIG_SIZE

    def write_config(self, data, offset=0):
        self._check_address()
        if isinstance(data, str):
            data = data.encode()
        if not 0 <= offset < CONFIG_SIZE:
            raise ValueError("offset out of range: %d" % offset)
        if offset + len(data) > CONFIG_SIZE:
            raise ValueError("data exceeds config zone boundary")
        _config[offset:offset + len(data)] = data

    def read_config(self):
        self._check_address()
        return bytes(_config).split(b"\xff", 1)[0]

    def _read_config_page(self, offset):
        self._check_address()
        if not 0 <= offset < CONFIG_SIZE:
            raise ValueError("offset out of range: %d" % offset)
        data = bytes(_config[offset:offset + 256])
        return data + b"\xff" * (256 - len(data))
