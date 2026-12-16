from steami import Battery, Led
import utime

batterie = Battery()
led = Led()


def attendre():
    utime.sleep(1)


def mesurer():
    return batterie.current()


while True:
    led.toggle(Led.GREEN)
    print(str(mesurer()))
    attendre()
