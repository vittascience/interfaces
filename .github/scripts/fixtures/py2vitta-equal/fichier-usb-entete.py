from steami import Temperature
from steami import UsbFile
import utime

steami_temperature = Temperature()
steami_usbfile = UsbFile()

steami_usbfile.set_name('MESURES', 'CSV')
if steami_usbfile.is_empty():
    steami_usbfile.write_line(str('temperature_C'))

while True:
    steami_usbfile.write_line(str(steami_temperature.read()))
    utime.sleep(10)
