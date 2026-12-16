from steami import Battery, Led
import utime

led = Led()
batterie = Battery()


def allumer():
    led.on(Led.RED)


if not batterie.begin():
    print('Pas de jauge : ' + str(batterie.error()))
    while True:
        utime.sleep(1)
while True:
    allumer()
    utime.sleep(1)
