from time import sleep_ms

from steami import Buttons, Humidity, Screen

ecran = Screen()
ecran.begin()
capteur = Humidity()
boutons = Buttons()
elements = ['Jauge', 'Barre', 'Graphe']
mesures = []
choix = 0

while True:
    h = capteur.read()
    mesures.append(h)
    if boutons.was_pressed('DOWN'):
        choix = (choix + 1) % len(elements)
    ecran.clear()
    if choix == 0:
        ecran.gauge(h, min_val=0, max_val=100)
    elif choix == 1:
        ecran.bar(h)
    else:
        ecran.graph(mesures, max_val=100)
    ecran.subtitle(capteur.chip())
    ecran.show()
    sleep_ms(500)
    ecran.clear()
    ecran.menu(elements, selected=choix)
    ecran.show()
    sleep_ms(500)
