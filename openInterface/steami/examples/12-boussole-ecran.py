"""
Interface: steami
Nom du projet: 12 - Boussole sur écran
Description: Affiche le cap magnétique en temps réel sur une rose des vents graphique.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id=".Kd[mh0]QK[s9*h7N^,+">cap</variable></variables><block type="on_start" id="_#@~UJj-v[B=%Q=?%pUX" x="20" y="20"></block><block type="forever" id="pP{[2ZQd/2BiL3NcQ$OY" x="20" y="201"><statement name="DO"><block type="variables_set" id="8Xl9=$=,xZJXLCBczAYw"><field name="VAR" id=".Kd[mh0]QK[s9*h7N^,+">cap</field><value name="VALUE"><block type="sensors_steami_compassHeading" id="r+4UhZB.K}v5NM4$F#^/"></block></value><next><block type="display_steami_clearOledScreen" id="Fnm827;zNl4HbxU$M:oV"><next><block type="display_steami_compass" id=")ggw`f%MA5Ma7p`q*UmK"><value name="HEADING"><block type="variables_get" id="J[yd3?U2a|K{k](Jh}U}"><field name="VAR" id=".Kd[mh0]QK[s9*h7N^,+">cap</field></block></value><next><block type="display_steami_show" id="anQ3^^P2}}{DeFi;S}B9"><next><block type="io_pause" id="At8Gf([X8@fP3_/zmgo8"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="W[Rv{H5d+T[fJ#hDQJnw"><field name="NUM">100</field></block></value></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Compass
from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()
steami_compass = Compass()

while True:
    cap = steami_compass.heading()
    steami_screen.clear()
    steami_screen.compass(cap)
    steami_screen.show()
    utime.sleep_ms(100)
