"""Simulated MicroPython gc module matching the STM32WB55RG heap size."""

_TOTAL_HEAP = 155328
_BASE_ALLOC = 1408
_enabled = True
_threshold = -1


def collect():
    return None


def enable():
    global _enabled
    _enabled = True


def disable():
    global _enabled
    _enabled = False


def isenabled():
    return _enabled


def threshold(amount=None):
    global _threshold
    if amount is None:
        return _threshold
    _threshold = int(amount)
    return None


def mem_alloc():
    return _BASE_ALLOC


def mem_free():
    return _TOTAL_HEAP - _BASE_ALLOC
