"""Une valeur formatée, une mesure en texte et un maximum décimal (steamicc/interfaces#153)."""

from time import sleep_ms

from steami import Microphone, Screen

ecran = Screen()
ecran.begin()
micro = Microphone()
le_plus_fort = 0.0

while True:
    db = micro.read()
    if db > le_plus_fort:
        le_plus_fort = db
    ecran.clear()
    ecran.title('SOUND')
    if db == db:  # faux pour nan
        ecran.value('{:.0f}'.format(db), unit='dB SPL')
    else:
        ecran.value(str(micro.read()), unit='dB SPL')  # écrit nan, et non --
    ecran.show()
    sleep_ms(200)
