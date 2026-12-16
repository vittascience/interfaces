"""
Interface: steami
Nom du projet: 13 - Batterie sur écran
Description: Affiche le pourcentage de charge, une barre de niveau et la tension de la batterie en mV.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="PCLYc#/qXXQT5sP{$B;$">volts</variable><variable id="a4Okam/%E23G1{XfRixr">text</variable><variable id="v:yT{0Hmb88iqn^LMZ)P">percent</variable></variables><block type="on_start" id="|TJwQp*l|f{i!rJ=^)wE" x="20" y="20"></block><block type="forever" id="k9A,YNh9:sFc4wQ%gqOF" x="20" y="201"><statement name="DO"><block type="variables_set" id="6%eI|#??W+}W!||fnW[g"><field name="VAR" id="PCLYc#/qXXQT5sP{$B;$">volts</field><value name="VALUE"><block type="sensors_steami_battery" id="~;B=6Z$vHsPDQu{Gb/]w"><field name="DATA_TYPE">voltage</field></block></value><next><block type="variables_set" id="`aS*s*2tG2afi9*%/hY}"><field name="VAR" id="a4Okam/%E23G1{XfRixr">text</field><value name="VALUE"><block type="logic_ternary" id="Hhf9TYrz%eS?VX;A3{~f"><value name="IF"><block type="logic_compare" id="A$ije8_fcNFa1O$~w,Ne"><field name="OP">NEQ</field><value name="A"><block type="variables_get" id="vN68Ixy-M]pM9Uf4w2{3"><field name="VAR" id="PCLYc#/qXXQT5sP{$B;$">volts</field></block></value><value name="B"><block type="variables_get" id="j7QTZFCws#Vk{kuE1+]e"><field name="VAR" id="PCLYc#/qXXQT5sP{$B;$">volts</field></block></value></block></value><value name="THEN"><block type="text" id="m@NP#Y2ce8N=NsFfT!^,"><field name="TEXT">--</field></block></value><value name="ELSE"><block type="text_join_simple" id="?:kxlw,l7@R}c#_)+;2j"><mutation items="2"></mutation><value name="ADD0"><block type="math_round" id=".TJ8n?}Y(V17i@Wp?XFU"><field name="OP">ROUND</field><value name="NUM"><block type="math_arithmetic" id="BU+L*s@cpAbWT|r9$#ZP"><field name="OP">MULTIPLY</field><value name="A"><block type="variables_get" id="e]iCvDRk{y6z7:,5XQ_}"><field name="VAR" id="PCLYc#/qXXQT5sP{$B;$">volts</field></block></value><value name="B"><block type="math_number" id="-U`dgVmNNs.HLexX1c_#"><field name="NUM">1000</field></block></value></block></value></block></value><value name="ADD1"><block type="text" id="`VFj+DE=(0:mzOxCE;dP"><field name="TEXT"> mV</field></block></value></block></value></block></value><next><block type="variables_set" id="m$u0]E$Yuw/^s1,{fR%."><field name="VAR" id="v:yT{0Hmb88iqn^LMZ)P">percent</field><value name="VALUE"><block type="sensors_steami_battery" id="q=;!:r*`}Usp_1h,JZbR"><field name="DATA_TYPE">percent</field></block></value><next><block type="display_steami_clearOledScreen" id="L9x$s2/Nj?|7Odd?xj0)"><next><block type="display_steami_title" id="#df?Xx,VRWI!XIZ-zl0_"><value name="TEXT"><block type="text" id="SQ.pVsRFVr`0vfw,G-*/"><field name="TEXT">Battery</field></block></value><next><block type="display_steami_value" id="jKaMwWL:%N(1,7@,%CNK"><value name="VALUE"><block type="variables_get" id="`U#P:UFp,vK|~Y9MYqM7"><field name="VAR" id="v:yT{0Hmb88iqn^LMZ)P">percent</field></block></value><value name="UNIT"><block type="text" id="/9Ljg:v~Iua+#U#CBRW["><field name="TEXT">%</field></block></value><next><block type="display_steami_bar" id="s_eKpI=nY|oLw?;7=TNm"><value name="VALUE"><block type="variables_get" id="d-}E=xtsa7:BY0F5/L);"><field name="VAR" id="v:yT{0Hmb88iqn^LMZ)P">percent</field></block></value><value name="MAX"><block type="math_number" id="{#Oit3kx|lYii+m*PqQl"><field name="NUM">100</field></block></value><next><block type="display_steami_subtitle" id="A(!1$ZyzlSjvb?5M[~yQ"><value name="TEXT"><block type="variables_get" id="@hK[D*vI5,s.#4`};r[o"><field name="VAR" id="a4Okam/%E23G1{XfRixr">text</field></block></value><next><block type="display_steami_show" id="J]pfJ9pGzkyS3LR[O]1h"><next><block type="io_pause" id="K]YxeWx){7YMcLyzd,W$"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="pMeWr|XBOm=m|zw|14[t"><field name="NUM">1000</field></block></value></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Battery
from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()
steami_battery = Battery()

while True:
    volts = steami_battery.voltage()
    text = '--' if volts != volts else str(round(volts * 1000)) + ' mV'
    percent = steami_battery.percent()
    steami_screen.clear()
    steami_screen.title('Battery')
    steami_screen.value(percent, unit='%')
    steami_screen.bar(percent, 100)
    steami_screen.subtitle(*str(text).split('\n'))
    steami_screen.show()
    utime.sleep_ms(1000)
