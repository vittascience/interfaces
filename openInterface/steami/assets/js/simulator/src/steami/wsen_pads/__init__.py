"""WSEN-PADS readings from the STeaMi pressure and temperature controls."""

from steami import Pressure, Steami, Temperature
from wsen_pads.const import ODR_1_HZ, ODR_200_HZ
from wsen_pads.exceptions import WSENPADSDeviceNotFound


class WSEN_PADS:
    def __init__(self, i2c, address=0x5D):
        if Steami.release_name() == "V1c" or address != 0x5D:
            raise WSENPADSDeviceNotFound(
                "WSEN-PADS not found at I2C address 0x%02X" % address)
        self._pressure = Pressure()
        self._temperature = Temperature()
        self.set_temp_offset(0)

    def set_temp_offset(self, offset_c):
        self._temp_gain = 1.0
        self._temp_offset = float(offset_c)

    def device_id(self):
        return 0xB3

    def pressure_hpa(self):
        return self._pressure.read()

    def pressure_pa(self):
        return self.pressure_hpa() * 100

    def pressure_kpa(self):
        return self.pressure_hpa() / 10

    def temperature(self):
        return (self._temperature.read() * self._temp_gain + self._temp_offset)

    def read(self):
        return self.pressure_hpa(), self.temperature()

    def read_one_shot(self, low_noise=False):
        return self.read()

    def set_continuous(self, odr=ODR_1_HZ, low_noise=False, low_pass=False,
                       low_pass_strong=False):
        if odr not in range(ODR_1_HZ, ODR_200_HZ + 1):
            raise ValueError("Invalid ODR for continuous mode")
