"""Un thermomètre Bluetooth : la température de la carte, lue par un téléphone (service Environmental Sensing)."""

from steami import Temperature
import bluetooth
import utime

steami_temperature = Temperature()

def steami_ble_thermometer():
    ble = bluetooth.BLE()
    ble.active(True)
    handle = ble.gatts_register_services(((bluetooth.UUID(6170), ((bluetooth.UUID(10862), bluetooth.FLAG_READ),)),))[0][0]
    name = 'STeaMi-{:02X}{:02X}'.format(*ble.config('mac')[1][-2:]).encode()
    advert = bytes([2, 1, 6, 3, 3, 26, 24, len(name) + 1, 9]) + name

    def irq(event, data):
        if event == 2:
            ble.gap_advertise(250000, adv_data=advert, connectable=True)

    def publish(celsius):
        if celsius == celsius:
            hundredths = int(celsius * 100)
            ble.gatts_write(handle, bytes([hundredths & 255, hundredths >> 8 & 255]))
    ble.irq(irq)
    ble.gap_advertise(250000, adv_data=advert, connectable=True)
    return publish

steami_ble_publish = steami_ble_thermometer()

while True:
    steami_ble_publish(steami_temperature.read())
    utime.sleep_ms(1000)
