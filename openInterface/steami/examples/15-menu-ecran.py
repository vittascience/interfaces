"""
Interface: steami
Nom du projet: 15 - Menu défilant sur écran
Description: Fait défiler une liste d'entrées dans un menu graphique sur l'écran STeaMi.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="MDtx=IXC,B3saP;U:isx">elements</variable><variable id=".k,[I,ShTf+AR~H+xhZ}">choix</variable></variables><block type="on_start" id="G|Y$Ew^G1eowW:JV`=du" x="20" y="20"><statement name="DO"><block type="variables_set" id="mM+UyK3RU){R3d5-bqQ@"><field name="VAR" id="MDtx=IXC,B3saP;U:isx">elements</field><value name="VALUE"><block type="lists_create_with" id="ckrjYJp3KC9B-BaWL;@(" inline="false"><mutation items="7"></mutation><value name="ADD0"><block type="text" id="%_tm=,SDZwQs$2-pKb)U"><field name="TEXT">Accueil</field></block></value><value name="ADD1"><block type="text" id="ATDMC|I*CEhki|94.%7f"><field name="TEXT">Mesures</field></block></value><value name="ADD2"><block type="text" id="Wda*+_gG4u?FsKcwtM#2"><field name="TEXT">Graphe</field></block></value><value name="ADD3"><block type="text" id="uGF93F-5g.z?H%RR;`F6"><field name="TEXT">Boussole</field></block></value><value name="ADD4"><block type="text" id="|B[]g6-i}PB|JZ$^oIS-"><field name="TEXT">Montre</field></block></value><value name="ADD5"><block type="text" id="G%=P$zNZ4]CYDr%k!p;o"><field name="TEXT">Réglages</field></block></value><value name="ADD6"><block type="text" id="1yGC|SmcjkbP1L-,W?(U"><field name="TEXT">À propos</field></block></value></block></value><next><block type="variables_set" id="hQ~-e6%AkW3y:[~3_(u:"><field name="VAR" id=".k,[I,ShTf+AR~H+xhZ}">choix</field><value name="VALUE"><block type="math_number" id="K2o](QM!Ai2}cg%XE.xz"><field name="NUM">0</field></block></value></block></next></block></statement></block><block type="forever" id="+Ei~oaJbchpaGPF;O[g[" x="20" y="616"><statement name="DO"><block type="display_steami_clearOledScreen" id="q4WOo{7dK(+)R[D^|{Gd"><next><block type="display_steami_menu" id="Ej/ETjnqX`g#mISaw)NG"><value name="ITEMS"><block type="variables_get" id="Z6z{%0^0|EGxOjULgaf."><field name="VAR" id="MDtx=IXC,B3saP;U:isx">elements</field></block></value><value name="SELECTED"><block type="math_arithmetic" id="DOgdh|L|JoS18Gp~I?4B"><field name="OP">ADD</field><value name="A"><block type="variables_get" id="n?^e!2ICr*`-urh|o*3s"><field name="VAR" id=".k,[I,ShTf+AR~H+xhZ}">choix</field></block></value><value name="B"><block type="math_number" id="ein!V)2GT:DGt#(9S4V$"><field name="NUM">1</field></block></value></block></value><next><block type="display_steami_show" id="8e|axuGaU_xRjAEmL7FZ"><next><block type="variables_set" id="ej@F*5#GJL|y@pLw*A~`"><field name="VAR" id=".k,[I,ShTf+AR~H+xhZ}">choix</field><value name="VALUE"><block type="math_modulo" id="H5fcX6|i^h-P@%i?F{N`"><value name="DIVIDEND"><block type="math_arithmetic" id="DN4UeFV9.(MtCS%KrE(a"><field name="OP">ADD</field><value name="A"><block type="variables_get" id="=|=0B.KP@,q1g.dRCAc0"><field name="VAR" id=".k,[I,ShTf+AR~H+xhZ}">choix</field></block></value><value name="B"><block type="math_number" id="|sAXBB0W)m-eqZ)|^W)`"><field name="NUM">1</field></block></value></block></value><value name="DIVISOR"><block type="lists_length" id="5g7NBonl~4O~xY!HAl8W"><value name="VALUE"><block type="variables_get" id="}_,77T%ss-)Y^X$]3l+!"><field name="VAR" id="MDtx=IXC,B3saP;U:isx">elements</field></block></value></block></value></block></value><next><block type="io_pause" id="{q!EJ%tnRG)nT5P(Z.4~"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="kY81r*vh?ZDJxn:W)Uhq"><field name="NUM">800</field></block></value></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Screen
import utime

steami_screen = Screen()
steami_screen.begin()

elements = ['Accueil', 'Mesures', 'Graphe', 'Boussole', 'Montre', 'Réglages', 'À propos']
choix = 0

while True:
    steami_screen.clear()
    steami_screen.menu(elements, selected=choix)
    steami_screen.show()
    choix = (choix + 1) % len(elements)
    utime.sleep_ms(800)
