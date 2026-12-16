"""Une jauge et une valeur colorées par une fonction du programme (steamicc/interfaces#151)."""

from time import sleep_ms

from steami import Microphone, Screen
from steami_screen import GREEN, RED, YELLOW

ecran = Screen()
ecran.begin()
micro = Microphone()


def couleur(db):
    if db >= 80:
        return RED
    if db >= 60:
        return YELLOW
    return GREEN


while True:
    db = micro.read()
    ecran.clear()
    ecran.gauge(db, 30, 100, color=couleur(db))
    ecran.title('SOUND')
    ecran.value(round(db), unit='dB', color=couleur(db))
    ecran.show()
    sleep_ms(200)
