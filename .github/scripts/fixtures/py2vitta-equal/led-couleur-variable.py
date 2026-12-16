from time import sleep

from steami import Led

DUREE_S = 0.5

leds = Led()


def allumer(couleur):
    leds.on(couleur)
    sleep(DUREE_S)
    leds.toggle(couleur)


try:
    allumer(Led.BLUE)
    allumer(Led.RED)
    allumer(Led.GREEN)
finally:
    leds.off()
