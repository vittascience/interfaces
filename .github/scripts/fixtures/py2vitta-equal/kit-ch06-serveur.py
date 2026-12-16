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

def caesar_cipher(text, shift, mode):
    result = ''
    for c in text:
        if c.isalpha():
            decalage = shift % 26
            if mode == 'DECODE':
                decalage = -decalage
            base = ord('A') if c.isupper() else ord('a')
            result = result + chr((ord(c) - base + decalage) % 26 + base)
        else:
            result = result + c
    return result

steami_radio_asked.append(2)

steami_radio.set_group(0)
identifiants = ['abcdef', 'ghijkl', 'mnopqr', 'stuvwx']
soldes = ['cent vingt cinq', 'quarante six', 'mille trois cents quarante quatre', 'trois']
steami_screen.clear()
steami_screen.title('Serveur')
steami_screen.subtitle(*str(steami_radio.name()).split('\n'))
steami_screen.show()
steami_radio.show_activity(steami_screen)

while True:
    name, value = steami_radio_take(2)
    if name != None:
        if caesar_cipher(name, 3, 'DECODE') == 'demande_solde':
            try:
                index_solde = identifiants.index(caesar_cipher(value, 3, 'DECODE'))
                steami_radio.send_value(caesar_cipher('reponse_solde', 3, 'ENCODE'), caesar_cipher(soldes[int(index_solde)], 3, 'ENCODE'))
            except:
                steami_radio.send_value(caesar_cipher('reponse_solde', 3, 'ENCODE'), caesar_cipher('erreur', 3, 'ENCODE'))
    utime.sleep_ms(50)
