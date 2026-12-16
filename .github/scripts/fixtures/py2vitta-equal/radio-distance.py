"""Deux cartes en Bluetooth : annoncer sa distance, afficher celle de l'autre carte (steamicc/interfaces#171)."""

from time import sleep_ms

from steami import Distance, Radio, Screen

ecran = Screen()
ecran.begin()
capteur = Distance()
radio = Radio()

print('Nom Bluetooth : ' + radio.name())
radio.set_interval(200)
radio.listen()
while True:
    mm = capteur.read()
    radio.advertise('STeaMi-A', mm)
    ecran.clear()
    ecran.title('RADIO')
    if radio.received('STeaMi-B'):
        ecran.value(radio.value('STeaMi-B'), unit='mm')
        print('Signal : ' + str(radio.rssi('STeaMi-B')) + ' dBm')
    else:
        ecran.subtitle('B muette')
    ecran.show()
    print('Cartes : ' + str(radio.devices('STeaMi')))
    sleep_ms(500)
