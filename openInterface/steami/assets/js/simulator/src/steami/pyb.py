"""STM32 pyb APIs with PWM routed to the STeaMi buzzer on SPEAKER."""

from pyb_stm32 import *
from pyb_stm32 import Timer as _STM32Timer
from steami import no_tone, tone


class _SpeakerChannel:
    def __init__(self, timer, duty):
        self._timer = timer
        self.pulse_width_percent(duty)

    def pulse_width_percent(self, duty=None):
        if duty is None:
            return self._duty
        if not 0 <= duty <= 100:
            raise ValueError("PWM duty cycle must be between 0 and 100")
        self._duty = duty
        self._update()

    def _update(self):
        if self._duty:
            tone(self._timer.freq())
        else:
            no_tone()


class Timer(_STM32Timer):
    def __init__(self, id, freq=64000000):
        super().__init__(id, freq)
        self._speaker = None

    def channel(self, channel, mode=_STM32Timer.UP, pin=None, pulse_width_percent=0):
        if getattr(pin, "_speaker", False) and mode == self.PWM:
            self._speaker = _SpeakerChannel(self, pulse_width_percent)
            return self._speaker
        return super().channel(channel, mode, pin, pulse_width_percent)

    def freq(self, frequency=None):
        if frequency is None:
            return super().freq()
        super().freq(frequency)
        if self._speaker is not None and self._speaker.pulse_width_percent():
            self._speaker._update()

    def deinit(self):
        if self._speaker is not None:
            self._speaker.pulse_width_percent(0)
        super().deinit()
