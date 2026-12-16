from steami import Radio
import utime

radio = Radio()
radio.set_group(2)
while True:
    radio.send('hi')
    radio.send_value('', 3)
    radio.send_value('t', 2.5)
    utime.sleep_ms(100)
