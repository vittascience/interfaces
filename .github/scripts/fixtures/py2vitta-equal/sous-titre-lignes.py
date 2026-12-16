from steami import Battery, Screen

batterie = Battery()
ecran = Screen()
ecran.begin()

if not batterie.begin():
    ecran.clear()
    ecran.title('Batterie')
    ecran.subtitle('Pas de jauge', batterie.error())
    ecran.show()
else:
    ecran.clear()
    ecran.subtitle('ligne 1', 'ligne 2')
    ecran.show()
    courant = batterie.current()
    ecran.clear()
    ecran.subtitle('Mesure', 'Conso: ' + str(round(courant, 1)) + ' mA')
    ecran.show()
