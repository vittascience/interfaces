import pyb
import utime

p0 = pyb.ADC('P0')

while True:
    print(str(p0.read() / 4096 * 3.3))
    utime.sleep(1)
