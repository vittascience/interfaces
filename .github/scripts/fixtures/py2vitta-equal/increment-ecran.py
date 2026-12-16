"""Une ligne de texte de plus à chaque tour, sans show() entre clear() et le dessin (steamicc/interfaces#187)."""

from steami import Screen

ecran = Screen()
ecran.begin()

ecran.clear()
y = 80
for ligne in range(3):
    ecran.text('Bonjour', (60, y))
    y = y + 20
ecran.show()
