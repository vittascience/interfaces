"""Small shims so the library also runs on CPython (host unit tests)."""

try:
    from micropython import const
except ImportError:  # CPython

    def const(value):
        return value


try:
    from time import sleep_ms, sleep_us, ticks_add, ticks_diff, ticks_ms
except ImportError:  # CPython
    import time as _time

    def ticks_ms():
        return int(_time.monotonic() * 1000)

    def ticks_add(ticks, delta):
        return ticks + delta

    def ticks_diff(end, start):
        return end - start

    def sleep_ms(ms):
        _time.sleep(ms / 1000)

    def sleep_us(us):
        _time.sleep(us / 1000000)


try:
    from random import getrandbits
except ImportError:  # some ports only ship urandom
    from urandom import getrandbits


def rand():
    """Uniform float in [0, 1)."""
    return getrandbits(16) / 65536


try:
    from collections import namedtuple
except ImportError:  # very old MicroPython ports
    from ucollections import namedtuple  # noqa: F401
