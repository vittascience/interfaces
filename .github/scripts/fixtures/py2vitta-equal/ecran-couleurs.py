"""Écran : des bandes de couleur, un texte en haut et un disque plein (steamicc/interfaces#151)."""

from steami import Screen
from steami_screen import BLUE, DARK, GRAY, GREEN, LIGHT, RED, WHITE, YELLOW

ecran = Screen()
ecran.begin()

ORANGE = (255, 165, 0)
couleurs = [WHITE, LIGHT, GRAY, DARK, RED, GREEN, BLUE, YELLOW, ORANGE]

y = 19
for couleur in couleurs:
    ecran.rect(ecran.u(0), ecran.u(y), ecran.u(128), ecran.u(10), couleur, fill=True)
    y = y + 10
ecran.text('Couleurs', 'N', YELLOW)
ecran.circle(ecran.u(64), ecran.u(64), ecran.u(8), (0, 0, 0), True)
ecran.show()
