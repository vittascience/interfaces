from steami import Radio
from steami import Screen
from steami import Buttons
import utime

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
steami_buttons = Buttons()

def pad(number):
    s = str(number)
    while len(s) < 8:
        s = '0' + str(s)
    return s

def simple_hash(message):
    h = 12345678
    for c in message:
        h = h + ord(c)
        h = h * 37
        h = h % 100000000
    return pad(h)

steami_radio.set_group(0)
steami_screen.clear()
steami_screen.title('Émettrice')
steami_screen.subtitle(*str(steami_radio.name()).split('\n'))
steami_screen.show()
steami_radio.show_activity(steami_screen)

while True:
    if steami_buttons.was_pressed('A'):
        steami_radio.send(str(simple_hash('password')))
    if steami_buttons.was_pressed('B'):
        steami_radio.send(str(simple_hash('NIMPORTE QUOI')))
    utime.sleep_ms(50)
