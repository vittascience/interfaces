from steami import Screen
from steami import Buttons
import utime

steami_screen = Screen()
steami_screen.begin()
steami_buttons = Buttons()

while True:
    steami_screen.clear()
    if steami_buttons.is_pressed('A'):
        steami_screen.face('happy', compact=False)
    elif steami_buttons.was_pressed('B'):
        steami_screen.face('sad', compact=True)
    else:
        steami_screen.title("l'écran")
        steami_screen.subtitle("l'eau")
        print(str(steami_buttons.get_presses('UP')))
    steami_screen.show()
    utime.sleep_ms(100)
