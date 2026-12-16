"""Étiquette de la valeur, délai d'un appui, cap compensé et compteur du module (steamicc/interfaces#164)."""

from steami import Buttons, Compass, Led, Screen

ecran = Screen()
boussole = Compass()
boutons = Buttons()
leds = Led()


def dessiner(appuis, ligne, aide):
    ecran.clear()
    ecran.title('Appuis')
    ecran.value(appuis, unit='fois', label='TOTAL')
    ecran.subtitle(ligne, aide)
    ecran.show()


if ecran.begin():
    print('Écran prêt')
else:
    print("Pas d'écran :", ecran.error())
leds.off(Led.RED)
if boussole.calibrate(5):
    print('Boussole étalonnée')
appuis = 0
while True:
    nom = boutons.wait_for_press(10000)
    if nom is None or nom == 'MENU':
        break
    appuis += 1
    cap = boussole.heading_tilt_compensated()
    dessiner(appuis, str(nom) + ' ' + str(round(cap)), 'MENU : fin')
