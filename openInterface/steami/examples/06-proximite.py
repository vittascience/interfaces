"""
Interface: steami
Nom du projet: 6 - Détection de proximité
Description: Lit la proximité d'un objet et signale dans la console lorsqu'il passe sous 100 mm.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="Fn{`nEEy6=liysvn7v$u">valeur</variable></variables><block type="on_start" id="~qjNDsaEKh(3#g2wQi3B" x="20" y="20"></block><block type="forever" id="xe9V/,=:f5Ap5*KMY}SI" x="20" y="201"><statement name="DO"><block type="variables_set" id="h*J^^uKyl?w,lZc/$tcZ"><field name="VAR" id="Fn{`nEEy6=liysvn7v$u">valeur</field><value name="VALUE"><block type="sensors_steami_proximity" id="o;9cvz}4j@Q+txr(sPek"></block></value><next><block type="controls_if" id="]ZeYC??(yGj9EcCe2gDN"><mutation else="1"></mutation><value name="IF0"><block type="sensors_steami_isNear" id="y#sG]ZH3A(:j9uC:D.rp"><value name="THRESHOLD"><block type="math_number" id="V2c2A-U*3updyMwas[@_"><field name="NUM">100</field></block></value></block></value><statement name="DO0"><block type="communication_serialWrite" id="tO/u.97H{oQ]iQ1Hy_1l"><mutation newlines="false"></mutation><value name="TEXT"><block type="text_join_simple" id="d1rh#9guE4ecb@5!W?bA"><mutation items="2"></mutation><value name="ADD0"><block type="variables_get" id="GDgD_*XH4**@.^Q~U=nL"><field name="VAR" id="Fn{`nEEy6=liysvn7v$u">valeur</field></block></value><value name="ADD1"><block type="text" id="CQq#]i=20y=0zRM]sCHq"><field name="TEXT"> proche</field></block></value></block></value></block></statement><statement name="ELSE"><block type="communication_serialWrite" id=",/%H.|PuIypCgbjz4};O"><mutation newlines="false"></mutation><value name="TEXT"><block type="variables_get" id="7Dp7ZO#S5FzLPdDE9+Dk"><field name="VAR" id="Fn{`nEEy6=liysvn7v$u">valeur</field></block></value></block></statement><next><block type="io_pause" id="Z@Fjqt`;Cx-O5Olyji~+"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="|N%~g$QN:}2GW*60o:Pz"><field name="NUM">200</field></block></value></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Proximity
import utime

steami_proximity = Proximity()

while True:
    valeur = steami_proximity.read()
    if steami_proximity.is_near(100):
        print(str(valeur) + ' proche')
    else:
        print(str(valeur))
    utime.sleep_ms(200)
