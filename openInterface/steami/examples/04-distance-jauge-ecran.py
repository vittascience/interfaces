"""
Interface: steami
Nom du projet: 4 - Distance et jauge sur écran
Description: Mesure la distance au capteur VL53L1X et l'affiche avec une jauge circulaire sur l'écran.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="+I}fM@r#flWLORGlok_o">mm</variable></variables><block type="on_start" id="CjVrr)BZOeR7qR7(ipcT" x="20" y="20"></block><block type="forever" id="!0cSh0-6Umed5)I)+P4?" x="20" y="201"><statement name="DO"><block type="variables_set" id="Qic!~(4@[WMS%n4,g1Aq"><field name="VAR" id="+I}fM@r#flWLORGlok_o">mm</field><value name="VALUE"><block type="sensors_steami_distance" id="KcM8;o4^ko*c$Ict5-Uq"><field name="UNIT">Millimeter</field></block></value><next><block type="display_steami_clearOledScreen" id="Jg`EdgH_35*,f?9FvWoT"><next><block type="display_steami_gauge" id="d2pZdOxeOiL=/y]hkcJd"><value name="VALUE"><block type="variables_get" id="HW@0L),%dw*Liq]6a!F1"><field name="VAR" id="+I}fM@r#flWLORGlok_o">mm</field></block></value><value name="MIN"><block type="math_number" id="AP6rF++_h4RXT]XV7u,d"><field name="NUM">0</field></block></value><value name="MAX"><block type="math_number" id="oPH7|T4Ja1PtseI;(MqL"><field name="NUM">1000</field></block></value><next><block type="display_steami_value" id="tbe1zW1y7h}DEZGxs6r."><value name="VALUE"><block type="logic_ternary" id="zW06ldXES{~(XYjMjkYk"><value name="IF"><block type="logic_compare" id="2J`g3siRt0QYyA;kEF9-"><field name="OP">GTE</field><value name="A"><block type="variables_get" id="s2::NC2zHu9d,[[nxd}`"><field name="VAR" id="+I}fM@r#flWLORGlok_o">mm</field></block></value><value name="B"><block type="math_number" id=")I!mf]1k-q5o)b#ZV=pt"><field name="NUM">0</field></block></value></block></value><value name="THEN"><block type="variables_get" id="Fl=;7d@Z8b%B8-B0mad]"><field name="VAR" id="+I}fM@r#flWLORGlok_o">mm</field></block></value><value name="ELSE"><block type="text" id="lK8Q/yr$a=mc#QQ!S{6r"><field name="TEXT">--</field></block></value></block></value><value name="UNIT"><block type="text" id="Lr%n4L}zQX@toa`~eqTt"><field name="TEXT">mm</field></block></value><next><block type="display_steami_title" id="I|c~KI^||Hlm$VsZor;:"><value name="TEXT"><block type="text" id="l-J|b1Hjb^Dk(h#3[^6}"><field name="TEXT">Distance</field></block></value><next><block type="display_steami_show" id="Drgb{,s6`=FrzV6!M-)m"><next><block type="io_pause" id="KhA?vIyxEbsvu@sa4D6i"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="_U1kc4TXqKw#iN):JT6X"><field name="NUM">100</field></block></value></block></next></block></next></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Distance
from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()
steami_distance = Distance()

while True:
    mm = steami_distance.read()
    steami_screen.clear()
    steami_screen.gauge(mm, 0, 1000)
    steami_screen.value(mm if mm >= 0 else '--', unit='mm')
    steami_screen.title('Distance')
    steami_screen.show()
    utime.sleep_ms(100)
