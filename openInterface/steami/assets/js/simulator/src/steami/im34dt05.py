"""Microphone pilot driven by the simulator level and frequency controls."""

from math import isnan, log10, sqrt
from steami import (
    Microphone, _microphone_available, _microphone_level_offset, _microphone_overruns,
    _set_microphone_level_offset,
)

SAMPLE_RATE = 16000
SLOT_AUTO = 0


def compute_rms(buffer):
    return sqrt(sum(sample * sample for sample in buffer) / len(buffer)) if len(buffer) else 0.0


def rms_to_dbfs(rms):
    if isnan(rms):
        return rms
    return max(-120.0, 20 * log10(sqrt(2) * rms / 32768)) if rms > 0 else -120.0


def db_spl_from_dbfs(dbfs, volume, offset=0):
    return dbfs + 120 - 20 * log10(2 * volume) + offset if volume else float("nan")


class IMP34DT05:
    def __init__(self):
        self._microphone = Microphone()
        self._running = False

    def begin(self, sample_rate=SAMPLE_RATE):
        if sample_rate != SAMPLE_RATE:
            raise ValueError("Only 16000 Hz is supported")
        self._running = self._microphone.begin()
        return self._running

    def end(self):
        self._running = False

    def is_running(self):
        return self._running

    def sample_rate(self):
        return SAMPLE_RATE

    def set_level_window_ms(self, ms):
        self._microphone.set_window(ms)

    def level_window_ms(self):
        return self._microphone.window()

    def level_ready(self):
        return self._running and self._microphone.level_ready()

    def level(self):
        if not self._running:
            return float("nan"), 0, float("nan"), float("nan")
        peak = self._microphone.peak()
        return peak / sqrt(2), peak, self._microphone.dbfs(), self._microphone.read()

    def level_dbfs(self):
        return self.level()[2]

    def level_db_spl(self):
        return self.level()[3]

    def dominant_frequency_hz(self):
        if not self._running:
            return float("nan")
        return self._microphone.frequency(min_db=0)

    def readinto(self, buffer, block=False):
        if not self._running:
            return 0
        return self._microphone._read_signal(buffer, block)

    def available(self):
        return _microphone_available() if self._running else 0

    def overruns(self):
        return _microphone_overruns()

    def set_level_offset(self, offset):
        _set_microphone_level_offset(offset)

    def level_offset(self):
        return _microphone_level_offset()

    def set_volume(self, volume):
        return self._microphone.set_volume(volume)

    def volume(self):
        return self._microphone.volume()


_shared = None


def _shared_microphone():
    """The driver Steami.imp34dt05() shares, started again when it was stopped."""
    global _shared
    if _shared is None:
        _shared = IMP34DT05()
    if not _shared.is_running():
        _shared.begin()
    return _shared


def _forget_shared_microphone():
    global _shared
    if _shared is not None:
        _shared.end()
    _shared = None
