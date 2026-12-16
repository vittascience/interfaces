"""ISM330DL motion readings backed by STeaMi simulator controls."""

from steami import Accelerometer, Gyroscope, Temperature


class ISM330DL:
    def __init__(self, i2c, address=0x6B):
        if address != 0x6B:
            raise OSError("ISM330DL not detected at address 0x%02X" % address)
        self._accelerometer = Accelerometer()
        self._gyroscope = Gyroscope()
        self._temperature = Temperature()
        self._temp_gain = 1.0
        self._temp_offset = 0.0
        self.set_accel_offset()

    def acceleration_g(self):
        sensor = self._accelerometer
        x, y, z = self._accel_offset
        return sensor.x() - x, sensor.y() - y, sensor.z() - z

    def set_accel_offset(self, ox=0.0, oy=0.0, oz=0.0):
        self._accel_offset = float(ox), float(oy), float(oz)

    def get_accel_offset(self):
        return self._accel_offset

    def gyroscope_dps(self):
        sensor = self._gyroscope
        return sensor.x(), sensor.y(), sensor.z()

    def temperature(self):
        return self._temperature.read() * self._temp_gain + self._temp_offset

    def set_temp_offset(self, offset_c):
        self._temp_gain = 1.0
        self._temp_offset = float(offset_c)

    def orientation(self):
        x, y, z = self.acceleration_g()
        for value, positive, negative in (
            (z, "SCREEN_DOWN", "SCREEN_UP"),
            (x, "TOP_EDGE_DOWN", "BOTTOM_EDGE_DOWN"),
            (y, "RIGHT_EDGE_DOWN", "LEFT_EDGE_DOWN"),
        ):
            if value > 0.75:
                return positive
            if value < -0.75:
                return negative
        return "MOVING"

    def motion(self):
        x, y, z = self.gyroscope_dps()
        if abs(z) > max(abs(x), abs(y)):
            value, positive, negative = z, "TURNING RIGHT", "TURNING LEFT"
        elif abs(x) > abs(y):
            value, positive, negative = x, "TILTING LEFT", "TILTING RIGHT"
        else:
            value, positive, negative = y, "TILTING DOWN", "TILTING UP"
        if abs(value) <= 10:
            return "STABLE", 0
        return (positive if value > 0 else negative), abs(value)

    def power_off(self):
        # The controls represent sampled values, with no physical power state.
        pass
