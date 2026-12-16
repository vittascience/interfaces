from steami import Gesture, Microphone, Screen

ecran = Screen()
ecran.begin()
micro = Microphone()
gestes = Gesture()
micro.begin()

if micro.error() != '':
    print('Pas de microphone :', micro.error())
a_des_gestes = gestes.begin()
while True:
    ecran.clear()
    if a_des_gestes:
        ecran.title('gestes')
    ecran.value(round(micro.read()), unit='dB')
    ecran.show()
