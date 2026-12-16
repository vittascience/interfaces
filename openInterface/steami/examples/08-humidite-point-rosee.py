"""
Interface: steami
Nom du projet: 8 - Humidité et point de rosée
Description: Calcule et affiche chaque seconde le point de rosée en degrés Celsius dans la console.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id=":xxoGJv$ebg?HN7%(FJU">rosee</variable></variables><block type="on_start" id="#pv`,/Z/h,qpHJ*JR55A" x="20" y="20"></block><block type="forever" id="?,kcre786`?z;iDFH{Et" x="20" y="201"><statement name="DO"><block type="variables_set" id="+[aYKCvq%!HbTN[`yyCX"><field name="VAR" id=":xxoGJv$ebg?HN7%(FJU">rosee</field><value name="VALUE"><block type="sensors_steami_dewPoint" id="SP!X:dUkgdr${/4stvb]"></block></value><next><block type="controls_if" id="iG:$GzDS0l/ORn?W7ZNB"><value name="IF0"><block type="logic_compare" id="!;*PyI@u?3L^|gXosr!!"><field name="OP">EQ</field><value name="A"><block type="variables_get" id=")?63)xjTou-C-]tS^{qs"><field name="VAR" id=":xxoGJv$ebg?HN7%(FJU">rosee</field></block></value><value name="B"><block type="variables_get" id="c[^a:Uok,iMeO}yNK0[="><field name="VAR" id=":xxoGJv$ebg?HN7%(FJU">rosee</field></block></value></block></value><statement name="DO0"><block type="communication_serialWrite" id="H)7-k@y*]wEpS4}PNV[S"><mutation newlines="false"></mutation><value name="TEXT"><block type="text_join_simple" id="lw+:v2{O,6NIZv##?WQj"><mutation items="3"></mutation><value name="ADD0"><block type="text" id="*B:`H+5=%*rwduOob/-]"><field name="TEXT">point de rosée : </field></block></value><value name="ADD1"><block type="math_round_ndigits" id=":,RV$F@:iJ=%;MMc[3il"><value name="NUM"><block type="variables_get" id="3J`TfAC3U4[8cI?+;Bga"><field name="VAR" id=":xxoGJv$ebg?HN7%(FJU">rosee</field></block></value><value name="DIGITS"><block type="math_number" id="|XmnxaF@slEY|-Pwhd^+"><field name="NUM">1</field></block></value></block></value><value name="ADD2"><block type="text" id="/,56!(/Wzw]SH,Zwe/J8"><field name="TEXT"> °C</field></block></value></block></value></block></statement><next><block type="io_pause" id="5VDO]L5mwNIPE9:JuJPe"><field name="UNIT">SEC</field><value name="TIME"><block type="math_number" id="|e]#W@[4c`=Km$lF6z7g"><field name="NUM">1</field></block></value></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Humidity
import utime

steami_humidity = Humidity()

while True:
    rosee = steami_humidity.dew_point()
    if rosee == rosee:
        print('point de rosée : ' + str(round(rosee, 1)) + ' °C')
    utime.sleep(1)
