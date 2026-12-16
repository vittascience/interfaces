"""
Interface: steami
Nom du projet: 9 - Pression atmosphérique et altitude
Description: Mesure la pression en hectopascals et estime l'altitude barométrique en mètres.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="09!$qyx.3?@Ib.@+%Hgz">hpa</variable></variables><block type="on_start" id="k}t.GiY%Sfps?dlLk$5h" x="20" y="20"></block><block type="forever" id="q(c]hxu8/Tz8n7s^g;0`" x="20" y="201"><statement name="DO"><block type="variables_set" id="{Zld]r2aeokq%dopgT`U"><field name="VAR" id="09!$qyx.3?@Ib.@+%Hgz">hpa</field><value name="VALUE"><block type="sensors_steami_pressure" id="TJ%gp|tBa$kz:Z{w?9WP"><field name="DATA_TYPE">read</field></block></value><next><block type="controls_if" id="X.,-xRvHD]8@vj^=2!cB"><value name="IF0"><block type="logic_compare" id="jawvH@+@+oL)t0i6+}2k"><field name="OP">EQ</field><value name="A"><block type="variables_get" id="^66~}mBhRJTNOIqE_KXs"><field name="VAR" id="09!$qyx.3?@Ib.@+%Hgz">hpa</field></block></value><value name="B"><block type="variables_get" id="$QR.{Qk-|EJ(syuGRT88"><field name="VAR" id="09!$qyx.3?@Ib.@+%Hgz">hpa</field></block></value></block></value><statement name="DO0"><block type="communication_serialWrite" id="k*v;avLEd2/@[H*;o/C="><mutation newlines="false"></mutation><value name="TEXT"><block type="text_join_simple" id="FFUC+ny{kqZ7{aXxz!,~"><mutation items="4"></mutation><value name="ADD0"><block type="math_round_ndigits" id=":EIIOvQtbvu1LZ=keW~]"><value name="NUM"><block type="variables_get" id="-3we=5]4Fqo}?fCq$vvL"><field name="VAR" id="09!$qyx.3?@Ib.@+%Hgz">hpa</field></block></value><value name="DIGITS"><block type="math_number" id="3Sb?J[6c4PbS`M0wtd33"><field name="NUM">1</field></block></value></block></value><value name="ADD1"><block type="text" id="s5l//$;)$nM[32o:/ir7"><field name="TEXT"> hPa, </field></block></value><value name="ADD2"><block type="math_round" id="9y=oo4v=,j{1UWhY5bjl"><field name="OP">ROUND</field><value name="NUM"><block type="sensors_steami_pressure" id="9dZ.ahYuM-_=b7Gx?w(`"><field name="DATA_TYPE">altitude</field></block></value></block></value><value name="ADD3"><block type="text" id="R%!lvvtoQjL6av6qmZ_("><field name="TEXT"> m</field></block></value></block></value></block></statement><next><block type="io_pause" id="qsVgi#F%$JUV:O|`SYJK"><field name="UNIT">SEC</field><value name="TIME"><block type="math_number" id=",FNhvh[/#izyWO868-;1"><field name="NUM">1</field></block></value></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Pressure
import utime

steami_pressure = Pressure()

while True:
    hpa = steami_pressure.read()
    if hpa == hpa:
        print(str(round(hpa, 1)) + ' hPa, ' + str(round(steami_pressure.altitude())) + ' m')
    utime.sleep(1)
