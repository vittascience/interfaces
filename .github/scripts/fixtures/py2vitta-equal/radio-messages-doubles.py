from steami import Radio
from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()

def steami_radio_take(want):
    if not steami_radio_pending:
        heard = steami_radio.receive()
        if heard != None:
            steami_radio_pending.append(heard)
            steami_radio_seen.clear()
    if not steami_radio_pending:
        return None if want < 2 else (None, None)
    message = steami_radio_pending[0]
    if message[0] == 0:
        kind = 0
    elif message[0] == 3 and message[1] == '':
        kind = 3
    elif message[1]:
        kind = 2
    else:
        kind = 1
    if kind == want:
        steami_radio_pending.pop(0)
        return message[2] if want < 2 else (message[1], message[2])
    if kind not in steami_radio_asked or len([w for w in steami_radio_seen if w == want]) >= len([k for k in steami_radio_asked if k == want]):
        steami_radio_pending.pop(0)
    else:
        steami_radio_seen.append(want)
    return None if want < 2 else (None, None)

steami_radio_pending = []
steami_radio_asked = []
steami_radio_seen = []

steami_radio_asked.append(0)
steami_radio_asked.append(0)
steami_radio_asked.append(1)
steami_radio_asked.append(2)

n = 0
steami_radio.set_group(3)
steami_radio.show_activity(steami_screen)

while True:
    n = n + 1
    steami_radio.send('salut')
    steami_radio.send(str(n))
    steami_radio.send_value('', n)
    steami_radio.send_value('compteur', n)
    stringData = steami_radio_take(0)
    if stringData != None:
        print(str(stringData))
    stringData = steami_radio_take(0)
    if stringData != None:
        print(str(stringData))
    numberData = steami_radio_take(1)
    if numberData != None:
        print(str(numberData))
    name, value = steami_radio_take(2)
    if name != None:
        print(str(name) + str(value))
    utime.sleep_ms(100)

