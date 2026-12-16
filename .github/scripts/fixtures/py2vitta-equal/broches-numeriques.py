from time import sleep_ms

from machine import Pin

led = Pin('P0', Pin.OUT)
contact = Pin('P1', Pin.IN, Pin.PULL_UP)

for _ in range(10):
    niveau = contact.value()
    print('P1 relié à GND' if niveau == 0 else "P1 en l'air")
    led.on()
    sleep_ms(250)
    led.off()
    sleep_ms(250)
