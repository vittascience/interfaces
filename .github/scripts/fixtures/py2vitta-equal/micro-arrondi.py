from steami import Screen
from steami import Microphone
import utime

steami_screen = Screen()
steami_screen.begin()
steami_microphone = Microphone()

while True:
    steami_screen.clear()
    steami_screen.title('Son')
    steami_screen.value(round(steami_microphone.read()), unit='dB')
    steami_screen.show()
    print(str(round(steami_microphone.read())))
    utime.sleep_ms(500)
