from steami import Screen

steami_screen = Screen()
steami_screen.begin()


def afficher(texte):
    steami_screen.clear()
    steami_screen.title(texte)
    steami_screen.show()


afficher('Bonjour')
