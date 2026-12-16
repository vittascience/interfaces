from steami import Screen
from steami import Steami
from steami import Function

steami_screen = Screen()
steami_screen.begin()

steami_screen.clear()
print(Steami.release_name())
steami_screen.title(Steami.release_name())
if Steami.has(Function.DISTANCE):
    steami_screen.subtitle('distance : oui')
else:
    steami_screen.subtitle('distance : non')
steami_screen.show()
