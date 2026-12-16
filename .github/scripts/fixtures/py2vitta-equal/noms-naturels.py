from steami import Screen, Buttons
import utime

ecran = Screen()
ecran.begin()
boutons = Buttons()

while True:
    ecran.clear()
    if boutons.is_pressed('A'):
        ecran.title('A')
    ecran.show()
    utime.sleep_ms(100)
