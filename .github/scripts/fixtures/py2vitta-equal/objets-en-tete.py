from time import sleep_ms

from steami import Distance, Screen

PAUSE_MS = 200

capteur = Distance()
capteur.begin()
ecran = Screen()
ecran.begin()

while True:
    ecran.clear()
    ecran.value(capteur.read(), unit='mm')
    ecran.show()
    sleep_ms(PAUSE_MS)
