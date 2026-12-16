"""
Interface: steami
Nom du projet: 10 - Microphone : fréquence dominante
Description: Mesure la fréquence sonore dominante en hertz avec le microphone PDM IMP34DT05.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="z-{~`Gh`UT+Y9|Z?5uAF">hz</variable></variables><block type="on_start" id=")G)wABS^ZERu|u6op`3O" x="20" y="20"></block><block type="forever" id="S6Pq.|M{T()+C!9_F.0]" x="20" y="201"><statement name="DO"><block type="variables_set" id="-7r$GNH?LLK=2Liu=Aj@"><field name="VAR" id="z-{~`Gh`UT+Y9|Z?5uAF">hz</field><value name="VALUE"><block type="sensors_steami_microphoneFrequency" id="6(D_4C9#i#d=l/.v0ED8"></block></value><next><block type="controls_if" id="PMu%1bp#?m:ZmKR.Q)@N"><mutation else="1"></mutation><value name="IF0"><block type="logic_compare" id="OAYUu~^8/?nrDKtl#Y^K"><field name="OP">NEQ</field><value name="A"><block type="variables_get" id="{_]N;7)64X5j:?R8#(vg"><field name="VAR" id="z-{~`Gh`UT+Y9|Z?5uAF">hz</field></block></value><value name="B"><block type="variables_get" id="aF|3lI-/8OTw%@f5LY_x"><field name="VAR" id="z-{~`Gh`UT+Y9|Z?5uAF">hz</field></block></value></block></value><statement name="DO0"><block type="communication_serialWrite" id="[_mBzO0D#aI/DEwGu9x?"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="|$l5%rl^O0c-73Y}{ja6"><field name="TEXT">son trop faible</field></block></value></block></statement><statement name="ELSE"><block type="communication_serialWrite" id=",LEA~BAu?GUUNV.{AbE_"><mutation newlines="false"></mutation><value name="TEXT"><block type="text_join_simple" id="f_|KL%eQ(l?=#5!~Xq^1"><mutation items="2"></mutation><value name="ADD0"><block type="math_round" id="tu(es4i,A]`;%vmY~_k8"><field name="OP">ROUND</field><value name="NUM"><block type="variables_get" id="[H`@3EKLab6i#a~qaybP"><field name="VAR" id="z-{~`Gh`UT+Y9|Z?5uAF">hz</field></block></value></block></value><value name="ADD1"><block type="text" id="NwEd/nPUZ%cZOU`Z,jEA"><field name="TEXT"> Hz</field></block></value></block></value></block></statement><next><block type="io_pause" id="03O?3IJGu6|eRyTIW[o["><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="geMt7]tCv=i3b%6TJ-43"><field name="NUM">200</field></block></value></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Microphone
import utime

steami_microphone = Microphone()

while True:
    hz = steami_microphone.frequency()
    if hz != hz:
        print('son trop faible')
    else:
        print(str(round(hz)) + ' Hz')
    utime.sleep_ms(200)
