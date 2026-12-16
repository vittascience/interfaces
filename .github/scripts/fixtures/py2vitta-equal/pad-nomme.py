from time import sleep

from steami import PAD_P24, Pad

pad = Pad(PAD_P24)

pad.set_input(True)

while True:
    print(str(pad.read()))
    sleep(1)
