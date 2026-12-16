from steami import Radio
import machine
from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)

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

def afficher(etat):
    steami_screen.clear()
    steami_screen.title('Coffre-fort')
    steami_screen.subtitle(*str(steami_radio.name()).split('\n'))
    steami_screen.text(str(etat), at='CENTER')
    steami_screen.show()

steami_radio.set_group(0)
FERME = -90
OUVERT = 0
hash_mdp = '77323989'
servo_p10.duty_u16(int((1550 + min(max(FERME, -90), 90) * 950 / 90) * 65535 / 20000))
afficher('fermé')
steami_radio.show_activity(steami_screen)

while True:
    stringData = steami_radio_take(0)
    if stringData != None:
        if stringData == hash_mdp:
            servo_p10.duty_u16(int((1550 + min(max(OUVERT, -90), 90) * 950 / 90) * 65535 / 20000))
            afficher('ouvert')
    utime.sleep_ms(50)
