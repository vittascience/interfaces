from steami import Battery, Led
import utime

batterie = Battery()
led = Led()
n = 0

while True:
    led.toggle(Led.RED)
    utime.sleep(0.5)
    n = n + 1
    if n >= 6:
        break

while True:
    print(str(batterie.current()))
    utime.sleep(1)
