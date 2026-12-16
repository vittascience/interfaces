"""
Interface: steami
Nom du projet: 11 - Accéléromètre : orientation et chute
Description: Détecte les changements d'orientation de la carte et les chutes libres avec l'accéléromètre.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="Idv;cI1J+7Vz|qMMI,bc">derniere</variable><variable id="uPt`p;8J{jCOILgKvNoE">position</variable></variables><block type="on_start" id="#Ek8T!c$O,5!6{V=b-C#" x="20" y="20"><statement name="DO"><block type="variables_set" id="yCNn,|W+{Mk.Ex(YPwah"><field name="VAR" id="Idv;cI1J+7Vz|qMMI,bc">derniere</field><value name="VALUE"><block type="logic_null" id="X4(e8E4)QbIujlxPPt]l"></block></value></block></statement></block><block type="forever" id="zz-WsN[xjznd6a4a@_6p" x="20" y="225"><statement name="DO"><block type="controls_if" id="d}h6H$aN]@#QzK,i7aGX"><value name="IF0"><block type="sensors_steami_falling" id="x*nt$JDYCq7zbQa_X24d"></block></value><statement name="DO0"><block type="communication_serialWrite" id="R04hGHiTvcs:|*j`YFO*"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id=",jqXuLO4*oo;]L74J5@a"><field name="TEXT">Chute !</field></block></value></block></statement><next><block type="variables_set" id=")M/QAn=Pr%42PShw8|=E"><field name="VAR" id="uPt`p;8J{jCOILgKvNoE">position</field><value name="VALUE"><block type="sensors_steami_orientation" id="43I5KupRbpQp0gVzN.JP"></block></value><next><block type="controls_if" id="KDohyRCs=wd#E|Bk.ri5"><value name="IF0"><block type="logic_compare" id=".oN*_]!HwVb4[_YK{17Z"><field name="OP">NEQ</field><value name="A"><block type="variables_get" id="/_*f4l8)]9ny)kD89)o3"><field name="VAR" id="uPt`p;8J{jCOILgKvNoE">position</field></block></value><value name="B"><block type="variables_get" id="^Zn[eu*hP=dgrd{nd@d%"><field name="VAR" id="Idv;cI1J+7Vz|qMMI,bc">derniere</field></block></value></block></value><statement name="DO0"><block type="communication_serialWrite" id="N:.tpoZut)Hou_,4%m6)"><mutation newlines="false"></mutation><value name="TEXT"><block type="variables_get" id="`XP2-}4:tFVUVkj.x?.u"><field name="VAR" id="uPt`p;8J{jCOILgKvNoE">position</field></block></value><next><block type="variables_set" id="g=D.vP^t)HQ^|:bcLUij"><field name="VAR" id="Idv;cI1J+7Vz|qMMI,bc">derniere</field><value name="VALUE"><block type="variables_get" id="V76D43u!3#1bN-dsg2[k"><field name="VAR" id="uPt`p;8J{jCOILgKvNoE">position</field></block></value></block></next></block></statement><next><block type="io_pause" id="[x+oD)N1zC~nk#]X*yO3"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="Kl[nRrqd8$nKb25iDfd1"><field name="NUM">10</field></block></value></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Accelerometer
import utime

steami_accelerometer = Accelerometer()

derniere = None

while True:
    if steami_accelerometer.is_falling():
        print('Chute !')
    position = steami_accelerometer.orientation()
    if position != derniere:
        print(str(position))
        derniere = position
    utime.sleep_ms(10)
