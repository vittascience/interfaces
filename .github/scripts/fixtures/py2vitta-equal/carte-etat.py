"""État de la carte, adresses I2C, échantillons et seuil du microphone (steamicc/interfaces#157)."""

from array import array

from steami import Microphone, Steami

micro = Microphone()

Steami.print_info()
print('Révision : ' + str(Steami.revision()) + ', trouvée par : ' + Steami.origin())
print('Adresses : ' + str(Steami.i2c().scan()))
tampon = array('h', bytes(2 * 1600))
n = micro.readinto(tampon)
if n == 0:
    print('Pas de microphone : ' + micro.error())
else:
    print(str(n) + ' échantillons, le premier : ' + str(tampon[0]))
print('Fréquence : ' + str(micro.frequency(60)))
