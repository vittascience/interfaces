"""
Interface: steami
Nom du projet: 5 - Distance et courbe défilante
Description: Trace en temps réel la courbe des 30 dernières mesures de distance sur l'écran.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="!x/wv!r8xvL%%^JF!`b5">mesures</variable><variable id="MI^ZW~`.,W*[##S.$UbY">mm</variable></variables><block type="on_start" id="[~=qoI{O/85L@GK*(N//" x="20" y="20"><statement name="DO"><block type="variables_set" id="1@.ByfUtdNNr!Z1OBDmu"><field name="VAR" id="!x/wv!r8xvL%%^JF!`b5">mesures</field><value name="VALUE"><block type="lists_create_with" id="-nn3zwjdpFOG9?EWIW)C"><mutation items="0"></mutation></block></value></block></statement></block><block type="forever" id="1vM5hGuHVY;A,0st/L*!" x="20" y="225"><statement name="DO"><block type="variables_set" id="qng4`ihk#e~yW8~lFk_M"><field name="VAR" id="MI^ZW~`.,W*[##S.$UbY">mm</field><value name="VALUE"><block type="sensors_steami_distance" id="Ua._;%*^V1*,R#g[V)~!"><field name="UNIT">Millimeter</field></block></value><next><block type="controls_if" id="zs@nP8e1pNr.wvSA+P+R"><value name="IF0"><block type="logic_compare" id="kC3}pasDX%x-[]6*g4FM"><field name="OP">GTE</field><value name="A"><block type="variables_get" id="V^A+jE}g4jcX5q@t#.3O"><field name="VAR" id="MI^ZW~`.,W*[##S.$UbY">mm</field></block></value><value name="B"><block type="math_number" id="}jv5)yR!V[TFneCjg+?,"><field name="NUM">0</field></block></value></block></value><statement name="DO0"><block type="lists_append" id="2c9#GegSQX@F=iXU+R%Q"><value name="LIST"><block type="variables_get" id="uUce*0@F)[#cJLXo_pA0"><field name="VAR" id="!x/wv!r8xvL%%^JF!`b5">mesures</field></block></value><value name="VALUE"><block type="variables_get" id="QYODsLu#As)7MH`rK^:|"><field name="VAR" id="MI^ZW~`.,W*[##S.$UbY">mm</field></block></value><next><block type="controls_if" id="gr(W#:#L`J^EmFGvOH?v"><value name="IF0"><block type="logic_compare" id="Awe|.B`S,|[@fLD9D/M?"><field name="OP">GT</field><value name="A"><block type="lists_length" id="CCeeUEeE]pje22w0H!=I"><value name="VALUE"><block type="variables_get" id="hk2r3[QYeRdy8NoNVk7A"><field name="VAR" id="!x/wv!r8xvL%%^JF!`b5">mesures</field></block></value></block></value><value name="B"><block type="math_number" id="W[9]myHPN1*a]ZK/|}|m"><field name="NUM">30</field></block></value></block></value><statement name="DO0"><block type="lists_getIndex" id="?7jCk)9C@S`yop+t2R~!"><mutation statement="true" at="false" mode="false"></mutation><field name="WHERE">FIRST</field><value name="VALUE"><block type="variables_get" id="sX+=*Ceqr)W5jUWFW_]I"><field name="VAR" id="!x/wv!r8xvL%%^JF!`b5">mesures</field></block></value></block></statement></block></next></block></statement><next><block type="display_steami_clearOledScreen" id="+}lgGekjO9`)0]P1NK:b"><next><block type="display_steami_graph" id="rA7Z)r7eMztqICTZA1;m"><value name="DATA"><block type="variables_get" id="YOX6vH{IX(iB8qMz=5CC"><field name="VAR" id="!x/wv!r8xvL%%^JF!`b5">mesures</field></block></value><value name="MIN"><block type="math_number" id="o@Yv[YxXY7cIe0=c`j]q"><field name="NUM">0</field></block></value><value name="MAX"><block type="math_number" id="UA7Wi=Qan%=c5A~DA/Tr"><field name="NUM">1000</field></block></value><next><block type="display_steami_subtitle" id="4/Tv0.Sc@mPs*goWA/RL"><value name="TEXT"><block type="text" id="W~GYKV)UdD9F2[=9S0LU"><field name="TEXT">Distance</field></block></value><next><block type="display_steami_show" id="@Zw:_n3KCTg8ina4vj.a"><next><block type="io_pause" id="zxcC1v{^rK/H,VQ/6$l#"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="VcFN?EE{;;RpZw_u2PVD"><field name="NUM">500</field></block></value></block></next></block></next></block></next></block></next></block></next></block></next></block></statement></block></xml>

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

mesures = []

while True:
    mm = steami_distance.read()
    if mm >= 0:
        mesures.append(mm)
        if len(mesures) > 30:
            mesures.pop(0)
    steami_screen.clear()
    steami_screen.graph(mesures, 0, 1000)
    steami_screen.subtitle('Distance')
    steami_screen.show()
    utime.sleep_ms(500)
