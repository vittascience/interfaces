"""The STeaMi USB file in browser memory."""

from steami import _VirtualUsbFile


class DaplinkFlash:
    def __init__(self, bridge):
        # Match the real driver, which only contacts the bridge when used.
        self._bridge = bridge
        self._file = _VirtualUsbFile()

    def set_filename(self, name, ext):
        self._bridge._check_address()
        self._file.set_filename(name, ext)

    def get_filename(self):
        self._bridge._check_address()
        return self._file.get_filename()

    def clear_flash(self):
        self._bridge._check_address()
        self._file.clear()

    def write(self, data):
        self._bridge._check_address()
        return self._file.write(data)

    def write_line(self, text):
        return self.write(text + "\n")

    def read_sector(self, sector):
        if not 0 <= sector < 32768:
            raise ValueError("sector out of range")
        self._bridge._check_address()
        offset = sector * 256
        data = self._file.bytes()[offset:offset + 256]
        return data + b"\xff" * (256 - len(data))

    def read(self, length=None):
        self._bridge._check_address()
        data = self._file.bytes()
        if length is None:
            return data.split(b"\xff", 1)[0]
        length = max(0, min(length, 8 * 1024 * 1024))
        data = data[:length]
        return data + b"\xff" * (length - len(data))
