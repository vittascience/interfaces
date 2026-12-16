"""
Interface: steami
Nom du projet: 7 - Température et barre de confort
Description: Affiche la température ambiante en degrés Celsius et une barre de progression sur l'écran.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="y^/UfY+J9;^6.s#}Zvo(">celsius</variable><variable id="3TOb;_og?2xk/8}W_=i@">temp</variable></variables><block type="on_start" id="lCJLFdZccCJ,a_u~_E1_" x="20" y="20"></block><block type="forever" id="+.52iZA*}ujS3LWIouq)" x="20" y="201"><statement name="DO"><block type="variables_set" id="^,IXT6e^]!hf@lECQ.j}"><field name="VAR" id="y^/UfY+J9;^6.s#}Zvo(">celsius</field><value name="VALUE"><block type="sensors_steami_temperature" id="fhF@uG16P;cp*SGL-@ik"></block></value><next><block type="display_steami_clearOledScreen" id="[]m^Thb`_Z`g#6%lqF@a"><next><block type="display_steami_title" id="nkXaPMBnWkd[$pbd@Q%L"><value name="TEXT"><block type="text" id="$(JB#Uym.mUSmxM^tWC#"><field name="TEXT">Temp</field></block></value><next><block type="controls_if" id="[9UP~z1tC1-4t}/5kz9w"><mutation else="1"></mutation><value name="IF0"><block type="logic_compare" id="dn?,Drd5lyEvEE-^fZgt"><field name="OP">NEQ</field><value name="A"><block type="variables_get" id="n{z+C%~T;/9xkPn@^FsZ"><field name="VAR" id="y^/UfY+J9;^6.s#}Zvo(">celsius</field></block></value><value name="B"><block type="variables_get" id="Bm9%c:JQk4#@F;!7(0#,"><field name="VAR" id="y^/UfY+J9;^6.s#}Zvo(">celsius</field></block></value></block></value><statement name="DO0"><block type="display_steami_value" id=";6#499JCA#vZs8q/%hNr"><value name="VALUE"><block type="text" id="cR}J!JcAeoV!^+,FL#[N"><field name="TEXT">--</field></block></value><value name="UNIT"><block type="text" id="4{7UGii*3ZenU5U8zaZl"><field name="TEXT">C</field></block></value></block></statement><statement name="ELSE"><block type="variables_set" id="pNd_w+a`r6ecbXJccudc"><field name="VAR" id="3TOb;_og?2xk/8}W_=i@">temp</field><value name="VALUE"><block type="math_round_ndigits" id="E1U?(!Z[KsES~lQrc}mZ"><value name="NUM"><block type="variables_get" id="?2+.wKx5Ai%z*sh[,p8)"><field name="VAR" id="y^/UfY+J9;^6.s#}Zvo(">celsius</field></block></value><value name="DIGITS"><block type="math_number" id="Aj}KUuKp^Xbz%p!GeMhf"><field name="NUM">1</field></block></value></block></value><next><block type="display_steami_value" id="s)(mcL^)mvE!;JOp?!,5"><value name="VALUE"><block type="variables_get" id="[viIIZ}Icx~4otlT4#n)"><field name="VAR" id="3TOb;_og?2xk/8}W_=i@">temp</field></block></value><value name="UNIT"><block type="text" id="Rf?7t:P3C:3h$)_nGli/"><field name="TEXT">C</field></block></value><next><block type="display_steami_bar" id="AYx!6^EN8|BcWWuLotV%"><value name="VALUE"><block type="variables_get" id="GJ=!]Ov=7-smbBpzC1[t"><field name="VAR" id="3TOb;_og?2xk/8}W_=i@">temp</field></block></value><value name="MAX"><block type="math_number" id="5.mx[krOZE1,$f$RxAD1"><field name="NUM">40</field></block></value></block></next></block></next></block></statement><next><block type="display_steami_show" id="UHDQ{HOe`A)hDV8oczt{"><next><block type="io_pause" id="An%ev/N=%rXvTpGh^_Ml"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="%]#y/mEAfe5#_{]t4X!q"><field name="NUM">100</field></block></value></block></next></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Temperature
from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()
steami_temperature = Temperature()

while True:
    celsius = steami_temperature.read()
    steami_screen.clear()
    steami_screen.title('Temp')
    if celsius != celsius:
        steami_screen.value('--', unit='C')
    else:
        temp = round(celsius, 1)
        steami_screen.value(temp, unit='C')
        steami_screen.bar(temp, 40)
    steami_screen.show()
    utime.sleep_ms(100)
