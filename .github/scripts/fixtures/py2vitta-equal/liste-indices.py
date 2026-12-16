"""Des éléments de liste lus, écrits et retirés à un indice calculé (steamicc/interfaces#159, #158)."""

from time import sleep_ms

from steami import Microphone, Screen

ecran = Screen()
ecran.begin()
micro = Microphone()
noms = ['DO', 'RE', 'MI', 'FA']
mesures = [0, 0, 0, 0]
grille = [[0, 0], [0, 0]]
indice = 0

while True:
    ecran.clear()
    ecran.title(str(noms[int(indice)]))
    mesures[int(indice)] = round(micro.read())
    grille[int(indice / 2)][int(indice % 2)] = indice
    mesures[int(indice)] += 1
    ecran.subtitle(str(micro.read()))
    ecran.show()
    mesures.append(indice)
    ancienne = mesures.pop(0)
    derniere = mesures.pop()
    mesures.append(0)
    print(str(ancienne + derniere))
    indice = (indice + 1) % 4
    sleep_ms(200)
