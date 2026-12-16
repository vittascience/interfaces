"""BQ27441 measurements backed by the STeaMi simulator battery controls."""

from steami import Battery


class BQ27441:
    def __init__(self, i2c, capacity_mAh=650, address=0x55, gpout_pin=None):
        if address != 0x55:
            raise OSError("BQ27441 not detected at I2C address 0x%02X" % address)
        self.i2c = i2c
        self.address = address
        self.gpout_pin = gpout_pin
        self.capacity_mAh = capacity_mAh
        self._battery = Battery()

    def state_of_charge(self):
        return int(self._battery.percent())

    def voltage_mv(self):
        return round(self._battery.voltage() * 1000)

    def current_average(self):
        return int(self._battery.current())

    def capacity_full(self):
        return int(self._battery.full_capacity())

    def capacity_remaining(self):
        return int(self._battery.capacity())

    def state_of_health(self):
        return int(self._battery.health())

    def temperature(self):
        return self._battery.temperature()
