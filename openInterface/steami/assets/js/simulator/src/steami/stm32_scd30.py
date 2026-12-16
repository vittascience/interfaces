"""Adapt the simulated Grove SCD30 to the hardware driver's startup API."""

from _steami_scd30_base import SCD30 as _SCD30, SCD30_I2C_ADDR


class SCD30(_SCD30):
    def start_continous_measurement(self, ambient_pressure=0):
        """The simulator reads measurements from the sliders."""

    def set_forced_recalibration(self, co2ppm):
        """Simulated slider readings do not require recalibration."""
