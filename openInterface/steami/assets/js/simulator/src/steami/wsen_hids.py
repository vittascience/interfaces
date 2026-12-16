"""WSEN-HIDS readings from the STeaMi temperature and humidity controls."""

from time import ticks_diff, ticks_ms
from steami import Humidity, Steami, Temperature


class WSEN_HIDS:
    ODR_1_HZ = 1
    ODR_7_HZ = 2
    ODR_12_5_HZ = 3

    def __init__(self, i2c, address=0x5F, check_device=True, enable_bdu=True,
                 avg_t=4, avg_h=4):
        if Steami.release_name() == "V1c" or address != 0x5F:
            raise OSError("WSEN-HIDS not found at I2C address 0x%02X" % address)
        self._humidity = Humidity()
        self._temperature = Temperature()
        self.set_temp_offset(0)
        self._period = 0
        self._powered = True
        self._last_read = ticks_ms()

    def set_temp_offset(self, offset_c):
        self._temp_gain = 1.0
        self._temp_offset = float(offset_c)

    def device_id(self):
        return 0xBC

    def read(self):
        self._last_read = ticks_ms()
        return self._humidity.read(), (self._temperature.read() * self._temp_gain + self._temp_offset)

    def read_one_shot(self, timeout_ms=200):
        return self.read()

    def humidity(self):
        return self.read()[0]

    def temperature(self):
        return self.read()[1]

    def set_continuous(self, odr=ODR_1_HZ):
        periods = {self.ODR_1_HZ: 1000, self.ODR_7_HZ: 143, self.ODR_12_5_HZ: 80}
        if odr not in periods:
            raise ValueError("Invalid ODR for continuous mode")
        self._period = periods[odr]
        self.power_on()
        self._last_read = ticks_ms()

    def data_ready(self):
        return (self._powered and self._period > 0
                and ticks_diff(ticks_ms(), self._last_read) >= self._period)

    def power_on(self):
        self._powered = True

    def power_off(self):
        self._powered = False

    def enable_heater(self, enabled=True):
        # Humidity changes are driven by the simulator control.
        pass
