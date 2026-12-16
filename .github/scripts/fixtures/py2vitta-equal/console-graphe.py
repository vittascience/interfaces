from steami import Temperature
import utime

steami_temperature = Temperature()

print('Bonjour !')

while True:
    print('@Graph:Température:' + str(steami_temperature.read()) + '|')
    utime.sleep_ms(50)
    print('T = ' + str(steami_temperature.read()) + ' °C')
    utime.sleep(1)
