"""Une LED sur P10 en PWM : rapport cyclique en pourcentage, ramené entre 0 et 100 (steamicc/interfaces#156)."""

import machine
import utime

pwm_p10 = machine.PWM(machine.Pin('P10'), freq=100, duty_u16=0)

pwm_p10.freq(int(1000 / 2))
pwm_p10.duty_u16(32768)
utime.sleep_ms(500)
for niveau in range(0, 101, 10):
    pwm_p10.duty_u16(int(min(max(niveau, 0), 100) * 65535 / 100))
    utime.sleep_ms(30)
pwm_p10.duty_u16(0)
