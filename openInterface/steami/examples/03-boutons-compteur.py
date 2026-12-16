"""
Interface: steami
Nom du projet: 3 - Boutons : compteur d'appuis
Description: Compte chaque seconde les appuis sur le bouton A et sur la flèche UP du D-PAD.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="(Mo+lq7$n_Xe(}i%RNiA">_</variable><variable id="Yv+h6F,Rq,NRXk*QHurP">a</variable><variable id="cj/76QXtsxjuy=G7Nog:">haut</variable></variables><block type="on_start" id="iWGFMj^J!N)(mapVLN7a" x="44" y="8"><statement name="DO"><block type="variables_set" id="yF9~h;iT5j|ghlY%]hsK"><field name="VAR" id="(Mo+lq7$n_Xe(}i%RNiA">_</field><value name="VALUE"><block type="io_steami_buttonPressCount" id="[l*J)VvgLrHX_oQQ^;A/"><field name="BUTTON">A</field></block></value><next><block type="communication_serialWrite" id="=C^|BUlewYdhsV9F|Hpi"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="Y9hQ9Ba:LxDne7qf%)%V"><field name="TEXT">Taper plusieurs fois sur A ou sur UP, pendant 10 secondes</field></block></value><next><block type="controls_repeat" id="o`9ss_wV6|5n(KZpI-)b"><value name="TIMES"><block type="math_number" id="~iK`i!e2]-=YLnUVttB7"><field name="NUM">10</field></block></value><statement name="DO"><block type="io_pause" id=",@b8%at#}|2~wgDMGXug"><field name="UNIT">SEC</field><value name="TIME"><block type="math_number" id="5yLb~kdNVaW}nP[^EsuV"><field name="NUM">1</field></block></value><next><block type="variables_set" id="2UgP3:[Nn[tFHuH*Y~v/"><field name="VAR" id="Yv+h6F,Rq,NRXk*QHurP">a</field><value name="VALUE"><block type="io_steami_buttonPressCount" id="43?PWOI{$jPh5Wbn83}{"><field name="BUTTON">A</field></block></value><next><block type="variables_set" id="G(h`JvO)l-r$gH`2_7hx"><field name="VAR" id="cj/76QXtsxjuy=G7Nog:">haut</field><value name="VALUE"><block type="io_steami_buttonPressCount" id="V;@;e/.%S~g~Rj1,TgMB"><field name="BUTTON">UP</field></block></value><next><block type="communication_serialWrite" id="u`j4,k-$E94DexuG{VOD"><mutation newlines="false"></mutation><value name="TEXT"><block type="text_join_simple" id="mih(@11-NlbCi6`LSWP+"><mutation items="5"></mutation><value name="ADD0"><block type="text" id="F@PtMX6V:x~T:nTbC!|i"><field name="TEXT">A : </field></block></value><value name="ADD1"><block type="variables_get" id="o:l?3+YJBpB5*cG}V;ET"><field name="VAR" id="Yv+h6F,Rq,NRXk*QHurP">a</field></block></value><value name="ADD2"><block type="text" id="W73nor^NPG1,7avK?O7I"><field name="TEXT"> appui(s), UP : </field></block></value><value name="ADD3"><block type="variables_get" id="ht%/c+)2O.[fMV7-+T}N"><field name="VAR" id="cj/76QXtsxjuy=G7Nog:">haut</field></block></value><value name="ADD4"><block type="text" id="TOChBl?t+CW:d=N,0tQ}"><field name="TEXT"> appui(s)</field></block></value></block></value></block></next></block></next></block></next></block></statement></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Buttons
import utime

steami_buttons = Buttons()

_2 = steami_buttons.get_presses('A')
print('Taper plusieurs fois sur A ou sur UP, pendant 10 secondes')
for count in range(10):
    utime.sleep(1)
    a = steami_buttons.get_presses('A')
    haut = steami_buttons.get_presses('UP')
    print('A : ' + str(a) + ' appui(s), UP : ' + str(haut) + ' appui(s)')
