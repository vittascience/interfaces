from time import sleep

from steami import Buttons

boutons = Buttons()
boutons.get_presses('A')
tours = 3

for _ in range(tours):
    for i in range(2):
        sleep(1)
        print('A : ' + str(boutons.get_presses('A')))
