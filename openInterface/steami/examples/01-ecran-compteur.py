"""
Interface: steami
Nom du projet: 1 - Compteur sur écran
Description: Affiche un titre, un sous-titre et un compteur incrémenté chaque seconde sur l'écran STeaMi.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="}xFO57-u**rZ_%dFJ06^">counter</variable></variables><block type="on_start" id="ek4Uk,L69c5~w)rdF!5K" x="20" y="20"><statement name="DO"><block type="variables_set" id="b];zfw]Nj2M~pWhl;VaL"><field name="VAR" id="}xFO57-u**rZ_%dFJ06^">counter</field><value name="VALUE"><block type="math_number" id="DqJhM?7*Gr%rQ%/[G0Rd"><field name="NUM">0</field></block></value></block></statement></block><block type="forever" id="pK`l8%L:pp_X]c-5}M,?" x="20" y="225"><statement name="DO"><block type="display_steami_clearOledScreen" id="=e..oM`KS4/TE2g[5i]("><next><block type="display_steami_title" id="WK*t/v^,5ECl?PT(rofo"><value name="TEXT"><block type="text" id="/hFa+?hyLm$s7bdzkB5A"><field name="TEXT">HELLO</field></block></value><next><block type="display_steami_subtitle" id="{?ux(EP|7##Roc][5PS1"><value name="TEXT"><block type="text" id="EiVOP))A0^Z}IpVp1p)T"><field name="TEXT">screen
Hello world</field></block></value><next><block type="display_steami_value" id="ZnD~cT32nGBzFelM0$^:"><value name="VALUE"><block type="variables_get" id="Cs{7eHw8XhrkBsk5Vl3#"><field name="VAR" id="}xFO57-u**rZ_%dFJ06^">counter</field></block></value><value name="UNIT"><block type="text" id="FCb=)oO;t)yTzIbckiJS"><field name="TEXT"></field></block></value><next><block type="display_steami_show" id="*-^%k4;-^?j9MbJyh+$!"><next><block type="variables_increment" id="{~(VS|R@qVB4ug}A*hIx"><field name="VAR" id="}xFO57-u**rZ_%dFJ06^">counter</field><value name="DELTA"><block type="math_number" id="qkZmBBo@`M/A~{e)c!Lb"><field name="NUM">1</field></block></value><next><block type="io_pause" id="pgcqfN0x9-uP@eX,qQJ^"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="{:$@=]E:H;6Q+4|MYxNJ"><field name="NUM">1000</field></block></value></block></next></block></next></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()

counter = 0

while True:
    steami_screen.clear()
    steami_screen.title('HELLO')
    steami_screen.subtitle(*str('screen\nHello world').split('\n'))
    steami_screen.value(counter, unit='')
    steami_screen.show()
    counter = counter + 1
    utime.sleep_ms(1000)
