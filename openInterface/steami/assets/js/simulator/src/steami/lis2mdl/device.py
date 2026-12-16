"""Simulated LIS2MDL field and heading, driven by the magnetic-field sliders."""

from math import atan2, cos, degrees, sin, sqrt
from time import sleep_ms
from steami import Magnetometer, Temperature


class LIS2MDL:
    _UT_PER_UNIT = 0.15
    _DIRECTIONS = ("N", "NE", "E", "SE", "S", "SW", "W", "NW")

    def __init__(self, i2c, address=0x1E, odr_hz=10, temp_comp=True,
                 low_power=False, drdy_enable=False):
        if address != 0x1E:
            raise OSError("LIS2MDL not detected at address 0x%02X" % address)
        self.i2c = i2c
        self.address = address
        self._sensor = Magnetometer()
        self._temperature = Temperature()
        self.set_temp_offset(0)
        self.calibrate_reset()
        self.set_continuous(odr_hz)
        self._declination_deg = 0.0
        self._heading_offset_deg = 0.0
        self.set_heading_filter(0)

    def set_declination(self, deg):
        self._declination_deg = float(deg)

    def set_heading_offset(self, deg):
        self._heading_offset_deg = float(deg)

    def set_temp_offset(self, offset_c):
        self._temp_gain = 1.0
        self._temp_offset = float(offset_c)

    def temperature(self):
        return self._temperature.read() * self._temp_gain + self._temp_offset

    def magnetic_field(self):
        sensor = self._sensor
        return tuple(int(round(value / self._UT_PER_UNIT))
                     for value in (sensor.x(), sensor.y(), sensor.z()))

    def magnetic_field_ut(self):
        return tuple(value * self._UT_PER_UNIT for value in self.magnetic_field())

    def magnitude_ut(self):
        return sqrt(sum(value * value for value in self.magnetic_field_ut()))

    def power_off(self):
        self._mode = "idle"

    def power_on(self, mode="continuous"):
        self._mode = mode if mode == "single" else "continuous"

    def set_odr(self, hz):
        self._odr_hz = hz if hz in (10, 20, 50, 100) else 10

    def set_continuous(self, hz=10):
        self.set_odr(hz)
        self.power_on()

    def get_mode(self):
        return self._mode

    def read_one_shot(self):
        field = self.magnetic_field()
        self.power_off()
        return field

    def calibrate_reset(self):
        self.x_off = self.y_off = self.z_off = 0.0
        self.x_scale = self.y_scale = self.z_scale = 1.0

    def _calibrate_minmax(self, axes, samples, delay_ms):
        if samples < 1:
            raise ValueError("samples must be >= 1")
        low = [float("inf")] * len(axes)
        high = [-float("inf")] * len(axes)
        for _ in range(samples):
            for index, value in enumerate(self.magnetic_field()[:len(axes)]):
                low[index] = min(low[index], value)
                high[index] = max(high[index], value)
            sleep_ms(delay_ms)
        for axis, minimum, maximum in zip(axes, low, high):
            setattr(self, axis + "_off", (maximum + minimum) / 2)
            setattr(self, axis + "_scale", (maximum - minimum) / 2 or 1.0)

    def calibrate_minmax_2d(self, samples=300, delay_ms=20):
        self._calibrate_minmax("xy", samples, delay_ms)

    def calibrate_minmax_3d(self, samples=600, delay_ms=20):
        self._calibrate_minmax("xyz", samples, delay_ms)

    MIN_CALIBRATION_RANGE_LSB = 200

    def unturned_axis(self, flat=False):
        scales = (("X", self.x_scale), ("Y", self.y_scale), ("Z", self.z_scale))
        for axis, scale in scales[:2] if flat else scales:
            if not 2 * scale >= self.MIN_CALIBRATION_RANGE_LSB:
                return axis
        return None

    def calibrate_apply(self, x, y, z):
        return ((x - self.x_off) / (self.x_scale or 1),
                (y - self.y_off) / (self.y_scale or 1),
                (z - self.z_off) / (self.z_scale or 1))

    def calibrated_field(self):
        return self.calibrate_apply(*self.magnetic_field())

    def calibrate_quality(self, samples_check=200, delay_ms=10):
        if samples_check < 1:
            raise ValueError("samples_check must be >= 1")
        measurements = []
        radii = []
        for _ in range(samples_check):
            sample = self.calibrated_field()
            measurements.append(sample)
            radii.append(sqrt(sample[0] ** 2 + sample[1] ** 2))
            sleep_ms(delay_ms)

        def stats(values):
            mean = sum(values) / len(values)
            deviation = sqrt(sum((value - mean) ** 2 for value in values) / len(values))
            return mean, deviation

        (mx, sx), (my, sy), (mz, sz) = [stats(axis) for axis in zip(*measurements)]
        radius, radius_std = stats(radii)
        return {
            "mean_xy": (mx, my), "mean_z": mz,
            "std_xy": (sx, sy), "std_z": sz,
            "r_mean_xy": radius, "r_std_xy": radius_std,
            "anisotropy_xy": max(sx, sy) / (min(sx, sy) + 1e-9),
        }

    def set_heading_filter(self, alpha):
        self._alpha = min(1.0, max(0.0, alpha))
        self._direction = None

    def _filter_heading(self, angle):
        if self._alpha:
            u, v = cos(angle), sin(angle)
            if self._direction is not None:
                old_u, old_v = self._direction
                u = (1 - self._alpha) * old_u + self._alpha * u
                v = (1 - self._alpha) * old_v + self._alpha * v
                length = sqrt(u * u + v * v)
                if length > 1e-6:
                    u, v = u / length, v / length
            self._direction = u, v
            angle = atan2(v, u)
        angle = (degrees(angle) + self._heading_offset_deg + self._declination_deg) % 360.0
        return 0.0 if angle >= 360.0 else angle


    def heading_flat_only(self):
        x, y, _ = self.calibrated_field()
        return self._filter_heading(atan2(-x, y))

    def heading_from_vectors_tilt(self, x, y, z, ax, ay, az, calibrated=True):
        gravity = sqrt(ax * ax + ay * ay + az * az)
        if not gravity > 0:
            return float("nan")
        if calibrated:
            x, y, z = self.calibrate_apply(x, y, z)
        # Map acceleration to the board's right, top, and up axes.
        right, top, up = -ay / gravity, -ax / gravity, -az / gravity
        vertical_field = -z
        projected_up = x * right + y * top + vertical_field * up
        east = vertical_field * right - x * up
        north = y - top * projected_up
        return self._filter_heading(atan2(east, north))

    def heading_with_tilt_compensation(self, read_accel):
        x, y, z = self.magnetic_field()
        ax, ay, az = read_accel()
        return self.heading_from_vectors_tilt(x, y, z, ax, ay, az)

    def direction_label(self, angle=None):
        heading = self.heading_flat_only() if angle is None else angle
        return self._DIRECTIONS[int((heading + 22.5) // 45) % 8]
