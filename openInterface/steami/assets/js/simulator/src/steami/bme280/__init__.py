"""BME280 readings from the STeaMi V1c environmental controls."""

from math import log
from time import ticks_diff, ticks_ms
from steami import Humidity, Pressure, Steami, Temperature
from bme280.const import FILTER_16, FILTER_OFF, OSRS_SKIP, OSRS_X16
from bme280.exceptions import BME280NotFound


class BME280:
    _standby_ms = (0.5, 62.5, 125, 250, 500, 1000)

    def __init__(self, i2c, address=0x76):
        bus = getattr(i2c, "_bus", 1)
        internal_ok = bus == 1 and Steami.release_name() == "V1c" and address == 0x76
        external_ok = bus == 3 and address in (0x76, 0x77)
        if not (internal_ok or external_ok):
            raise BME280NotFound("BME280 not found at address 0x%02X" % address)
        self.sea_level_pressure_hpa = 1013.25
        self._temperature = Temperature()
        self.set_temp_offset(0)
        self._pressure = Pressure()
        self._humidity = Humidity()
        self._period = None
        self._sample = None
        self._sample_time = 0

    def set_temp_offset(self, offset_c):
        self._temp_gain = 1.0
        self._temp_offset = float(offset_c)

    def device_id(self):
        return 0x60

    def set_continuous(self, standby=None):
        if standby is not None:
            if standby not in range(len(self._standby_ms)):
                raise ValueError("Invalid BME280 standby setting")
            self._period = self._standby_ms[standby]
        elif self._period is None:
            self._period = self._standby_ms[0]
        self._sample = None

    def set_oversampling(self, temperature=None, pressure=None, humidity=None):
        # The controls supply compensated readings rather than raw ADC samples.
        for value in (temperature, pressure, humidity):
            if value is not None and value not in range(OSRS_SKIP, OSRS_X16 + 1):
                raise ValueError("Invalid BME280 oversampling setting")

    def set_iir_filter(self, coefficient):
        if coefficient not in range(FILTER_OFF, FILTER_16 + 1):
            raise ValueError("Invalid BME280 IIR setting")

    def read_one_shot(self):
        self._sample_time = ticks_ms()
        self._sample = (self._temperature.read() * self._temp_gain + self._temp_offset), self._pressure.read(), self._humidity.read()
        return self._sample

    def read(self):
        if (self._period is None or self._sample is None
                or ticks_diff(ticks_ms(), self._sample_time) >= self._period):
            return self.read_one_shot()
        return self._sample

    def temperature(self):
        return self.read()[0]

    def pressure_hpa(self):
        return self.read()[1]

    def humidity(self):
        return self.read()[2]

    def altitude(self, sea_level_hpa=None, pressure_hpa=None):
        reference = self.sea_level_pressure_hpa if sea_level_hpa is None else sea_level_hpa
        if reference <= 0:
            raise ValueError("sea_level_hpa must be positive")
        pressure = self.pressure_hpa() if pressure_hpa is None else pressure_hpa
        return 44330.0 * (1.0 - (pressure / reference) ** 0.1903)

    def dew_point(self):
        temperature, _, humidity = self.read()
        return self.dew_point_from(temperature, humidity)

    @staticmethod
    def dew_point_from(temperature_c, humidity_pct):
        denominator = 243.04 + temperature_c
        if denominator == 0:
            return float("nan")
        gamma = log(max(humidity_pct, 0.01) / 100) + 17.625 * temperature_c / denominator
        return float("inf") if gamma == 17.625 else 243.04 * gamma / (17.625 - gamma)
