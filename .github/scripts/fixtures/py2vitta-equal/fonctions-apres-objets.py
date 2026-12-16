from steami import Led, Microphone, Screen

FENETRE_MS = 10
ecran = Screen()
ecran.begin()
leds = Led()
leds.off(Led.BLUE)
micro = Microphone()
micro.set_window(FENETRE_MS)


def dessiner(niveau):
    ecran.clear()
    ecran.title('SON')
    ecran.value(niveau)
    ecran.show()


while True:
    dessiner(round(micro.read()))
