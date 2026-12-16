from steami import Led
import utime

led = Led()
n = 0


def clignoter(couleur, duree):
    led.toggle(couleur)
    utime.sleep(duree)
    led.toggle(couleur)
    utime.sleep(duree)


while True:
    clignoter(Led.RED, 0.2)
    n = n + 1
    if n >= 3:
        break

while True:
    clignoter(Led.BLUE, 0.5)
    n = n - 1
    if n <= 0:
        break

while True:
    clignoter(Led.GREEN, 1)
