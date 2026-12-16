"""STM32 machine APIs with the simulated STeaMi internal I2C bus."""

from machine_stm32 import *
from machine_stm32 import I2C as _STM32I2C, Pin as _STM32Pin, SPI as _STM32SPI
from steami import Led, _i2c_addresses

from daplink_bridge import DaplinkBridge
from daplink_bridge.const import DAPLINK_BRIDGE_DEFAULT_ADDR
from daplink_flash import DaplinkFlash

PWRON_RESET = 1
HARD_RESET = 2
WDT_RESET = 3
DEEPSLEEP_RESET = 4
SOFT_RESET = 5

_reset_cause = PWRON_RESET
_backup_memory = [0] * 20
_irq_state = 1


def idle():
    pass


def disable_irq():
    global _irq_state
    previous = _irq_state
    _irq_state = 0
    return previous


def enable_irq(state=1):
    global _irq_state
    _irq_state = int(bool(state))


def reset_cause():
    return _reset_cause


def mem_backup():
    return _backup_memory


def lightsleep(ms=None):
    from mcp23009e import _lightsleep
    _lightsleep(float("inf") if ms is None else ms)


def deepsleep(ms=None):
    global _reset_cause
    _reset_cause = DEEPSLEEP_RESET
    lightsleep(ms)


class WDT:
    def __init__(self, id=0, timeout=5000):
        if id != 0:
            raise ValueError("WDT id must be 0")
        if not 1 <= timeout <= 32767:
            raise ValueError("WDT timeout must be between 1 and 32767 ms")
        self._timeout = int(timeout)

    def feed(self):
        return None


class Pin(_STM32Pin):
    IRQ_RISING = 1
    IRQ_FALLING = 2

    def irq(self, handler=None, trigger=IRQ_RISING | IRQ_FALLING, *, hard=False):
        from _steami_gpio import pin_irq
        pin_irq(self._name, self, handler, trigger, hard)
        return self

    def __init__(self, pin, *args, **kwargs):
        self._name = pin
        self._speaker = pin == "SPEAKER"
        self._led_color = {"LED_RED": "RED", "LED_GREEN": "GREEN", "LED_BLUE": "BLUE"}.get(pin)
        if self._led_color is None:
            super().__init__(pin, *args, **kwargs)
        else:
            self._led = Led()
            self.value(kwargs.get("value", 0))

    def value(self, state=None):
        if self._led_color is None:
            return super().value() if state is None else super().value(state)
        if state is None:
            return int(self._led_state)
        self._led_state = bool(state)
        output = self._led.on if self._led_state else self._led.off
        output(self._led_color)

    def on(self):
        return super().on() if self._led_color is None else self.value(1)

    def off(self):
        return super().off() if self._led_color is None else self.value(0)


class RTC:
    def datetime(self, value=None):
        from _steami_gpio import rtc_datetime
        return rtc_datetime(value)


class Timer:
    ONE_SHOT = 0
    PERIODIC = 1

    def __init__(self, id=-1, **kwargs):
        if id != -1:
            raise ValueError("Only virtual timer -1 is available")
        self._id = None
        if kwargs:
            self.init(**kwargs)

    def init(self, *, mode=PERIODIC, period=-1, freq=None, callback=None, hard=False):
        from _steami_gpio import start_timer
        if mode not in (self.ONE_SHOT, self.PERIODIC):
            raise ValueError("Invalid timer mode")
        if freq is not None:
            if freq <= 0:
                raise ValueError("Timer frequency must be positive")
            period = 1000 / freq
        if period < 0:
            raise ValueError("Set the timer period or frequency")
        self.deinit()
        if callback is not None:
            self._id = start_timer(self, callback, max(1, int(period)), mode == self.PERIODIC, hard)

    def deinit(self):
        from _steami_gpio import stop_timer
        if self._id is not None:
            stop_timer(self._id)
            self._id = None


class PWM:
    _channels = {"P1": (2, 1), "P3": (2, 3), "P5": (17, 1), "P7": (1, 2),
                 "P8": (2, 1), "P10": (16, 1), "P11": (1, 1)}
    _frequencies = {}
    _duties = {}

    def __init__(self, pin, *, freq=1000, duty_u16=0, duty_ns=None):
        self._pin = pin._name if isinstance(pin, Pin) else pin
        if self._pin not in self._channels:
            raise ValueError("Pin does not support PWM")
        self._timer, self._channel = self._channels[self._pin]
        self.freq(freq)
        if duty_ns is None:
            self.duty_u16(duty_u16)
        else:
            self.duty_ns(duty_ns)

    def freq(self, value=None):
        if value is None:
            return self._frequencies[self._timer]
        if value <= 0:
            raise ValueError("PWM frequency must be positive")
        self._frequencies[self._timer] = int(value)

    def duty_u16(self, value=None):
        from _steami_gpio import set_pwm
        key = (self._timer, self._channel)
        if value is None:
            return self._duties[key]
        if not 0 <= value <= 65535:
            raise ValueError("PWM duty must be between 0 and 65535")
        self._duties[key] = int(value)
        for pin, channel in self._channels.items():
            if channel == key:
                set_pwm(pin, self._duties[key])

    def duty_ns(self, value=None):
        period = 1000000000 / self.freq()
        if value is None:
            return round(self.duty_u16() * period / 65535)
        self.duty_u16(round(value * 65535 / period))

    def deinit(self):
        self.duty_u16(0)


class I2C(_STM32I2C):
    _aliases = {"I2CINT": 1, "I2CEXT": 3}

    def __init__(self, port, **kwargs):
        if isinstance(port, str):
            if port not in self._aliases:
                raise ValueError("machine.I2C(%r) doesn't exist" % (port,))
            port = self._aliases[port]
        super().__init__(port)
        self._bus = port
        self._pending_read = b""

    def scan(self):
        return _i2c_addresses() if self._bus == 1 else []

    def _bridge(self, address):
        if self._bus != 1 or address != DAPLINK_BRIDGE_DEFAULT_ADDR:
            raise OSError("No simulated I2C device at 0x%02X" % address)
        return DaplinkBridge(self, address)

    def readfrom_mem(self, address, register, length):
        bridge = self._bridge(address)
        registers = {0x01: bridge.device_id, 0x80: bridge._status, 0x81: bridge.read_error}
        if register not in registers or length != 1:
            raise OSError("Unsupported simulated DAPLink register read")
        return bytes([registers[register]()])

    def writeto_mem(self, address, register, data):
        bridge = self._bridge(address)
        if len(data) != 2 or register not in (0x20, 0x31):
            raise OSError("Unsupported simulated DAPLink register write")
        offset = data[0] * 256 + data[1]
        if register == 0x20:
            self._pending_read = DaplinkFlash(bridge).read_sector(offset)
        else:
            self._pending_read = bridge._read_config_page(offset)

    def readfrom(self, address, length):
        self._bridge(address)
        data = self._pending_read[:length]
        self._pending_read = b""
        return data + b"\xff" * (length - len(data))

    def writeto(self, address, data):
        bridge = self._bridge(address)
        command = data[0] if data else None
        if command == 0x10 and len(data) == 1:
            DaplinkFlash(bridge).clear_flash()
        elif command == 0x32 and len(data) == 1:
            bridge.clear_config()
        elif command == 0x30 and len(data) >= 4 and data[3] <= min(28, len(data) - 4):
            offset = data[1] * 256 + data[2]
            bridge.write_config(data[4:4 + data[3]], offset)
        else:
            raise OSError("Unsupported simulated DAPLink command")
        return len(data)


class SPI(_STM32SPI):
    _aliases = {"SPIINT": 1, "SPIEXT": 2}

    def __init__(self, id=-1, baudrate=500000, polarity=0, phase=0, bits=8, firstbit=0, **kwargs):
        if isinstance(id, str):
            if id not in self._aliases:
                raise ValueError("machine.SPI(%r) doesn't exist" % (id,))
            id = self._aliases[id]
        super().__init__(id, baudrate, polarity, phase, bits)
        self._bus = id
        self._firstbit = firstbit

    def init(self, baudrate=500000, polarity=0, phase=0, bits=8, firstbit=0, **kwargs):
        self.baudrate = baudrate
        self.polarity = 1 if polarity else 0
        self.phase = 1 if phase else 0
        self.bits = 16 if bits == 16 else 8
        self._firstbit = firstbit

    def read(self, nbytes, write=0x00):
        return bytes([write & 0xFF] * int(nbytes))

    def readinto(self, buf, write=0x00):
        fill = write & 0xFF
        for index in range(len(buf)):
            buf[index] = fill

    def write(self, buf):
        return None

    def write_readinto(self, write_buf, read_buf):
        if len(write_buf) != len(read_buf):
            raise ValueError("write and read buffers must have the same length")
        for index in range(len(write_buf)):
            read_buf[index] = write_buf[index]


class UART:
    _aliases = {"UART2": 1, "UART1": 2, "LP1": 2}

    def __init__(self, id, baudrate=9600, bits=8, parity=None, stop=1, **kwargs):
        if isinstance(id, str):
            if id not in self._aliases:
                raise ValueError("machine.UART(%r) doesn't exist" % (id,))
            id = self._aliases[id]
        if id not in (1, 2):
            raise ValueError("machine.UART(%r) doesn't exist" % (id,))
        self._id = id
        self._rx = bytearray()
        self.init(baudrate=baudrate, bits=bits, parity=parity, stop=stop, **kwargs)

    def init(self, baudrate=9600, bits=8, parity=None, stop=1, **kwargs):
        self._baudrate = int(baudrate)
        self._bits = int(bits)
        self._parity = parity
        self._stop = int(stop)
        self._timeout = kwargs.get("timeout", 0)

    def deinit(self):
        self._rx = bytearray()

    def any(self):
        return len(self._rx)

    def write(self, buf):
        if isinstance(buf, str):
            data = buf.encode()
        elif isinstance(buf, (bytes, bytearray)):
            data = bytes(buf)
        else:
            data = bytes(buf)
        # USART1 (UART(1) / Jacdac) ties TX and RX together in half-duplex.
        if self._id == 1:
            self._rx.extend(data)
        return len(data)

    def read(self, nbytes=None):
        if not self._rx:
            return None
        if nbytes is None or nbytes >= len(self._rx):
            data = bytes(self._rx)
            self._rx = bytearray()
            return data
        data = bytes(self._rx[:nbytes])
        self._rx = bytearray(self._rx[nbytes:])
        return data

    def readline(self):
        if not self._rx:
            return None
        raw = bytes(self._rx)
        pos = raw.find(b"\n")
        if pos == -1:
            self._rx = bytearray()
            return raw
        self._rx = bytearray(raw[pos + 1:])
        return raw[:pos + 1]

    def readinto(self, buf, nbytes=None):
        if not self._rx:
            return None
        limit = len(buf) if nbytes is None else min(len(buf), int(nbytes))
        chunk = self.read(limit)
        if chunk is None:
            return None
        for index, value in enumerate(chunk):
            buf[index] = value
        return len(chunk)
