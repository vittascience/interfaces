"""
Interface: steami
Nom du projet: 14 - Horloge analogique sur écran
Description: Affiche une montre à aiguilles animée à partir de l'horloge interne de la carte.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><variables><variable id="WLeKlVWi8:9mq_SB9*4v">DEPART</variable><variable id="88,C.8XgmF+X|oB?MnHV">s</variable></variables><block type="on_start" id="ulAZYLo)VB{MW/tjxd,}" x="20" y="20"><statement name="DO"><block type="variables_set" id="m~d~qz*.F[!Z~9HVnL*."><field name="VAR" id="WLeKlVWi8:9mq_SB9*4v">DEPART</field><value name="VALUE"><block type="math_arithmetic" id="Hzk?V{3X,77`$T}?zy^r"><field name="OP">ADD</field><value name="A"><block type="math_arithmetic" id="#X0kt|4OZor.E3Z.0OeN"><field name="OP">MULTIPLY</field><value name="A"><block type="math_number" id="p9_4gsLk]iig:tKfMOvn"><field name="NUM">14</field></block></value><value name="B"><block type="math_number" id="}nTMEU?cI8!;((2u(+Av"><field name="NUM">3600</field></block></value></block></value><value name="B"><block type="math_arithmetic" id="uoE}73S2f|YG!D{`D}@Q"><field name="OP">MULTIPLY</field><value name="A"><block type="math_number" id="tzzLEov=:5NJm}t|bRNF"><field name="NUM">30</field></block></value><value name="B"><block type="math_number" id="bE.@_U=#3=Us#Ogqu}c0"><field name="NUM">60</field></block></value></block></value></block></value></block></statement></block><block type="forever" id="XT?*!iEVmhTA]rKKXium" x="20" y="289"><statement name="DO"><block type="variables_set" id="5g]$~`jCpC}ZStpCbcj0"><field name="VAR" id="88,C.8XgmF+X|oB?MnHV">s</field><value name="VALUE"><block type="math_arithmetic" id="n0=SPnKCDY`)pa$}kqpR"><field name="OP">ADD</field><value name="A"><block type="variables_get" id="JGn#}oMe/()/}6^z@``j"><field name="VAR" id="WLeKlVWi8:9mq_SB9*4v">DEPART</field></block></value><value name="B"><block type="math_round" id="Gblbl_*@`zC8Ym(OWjRc"><field name="OP">ROUNDDOWN</field><value name="NUM"><block type="math_arithmetic" id=":s!v`1zNsUsZU,dHR@zm"><field name="OP">DIVIDE</field><value name="A"><block type="io_getChronometer" id="Yk?BPoFs*.Q22k(x$EB]"><field name="UNIT">MILLI</field></block></value><value name="B"><block type="math_number" id="~hKzZUL}Q:f,iEG#BwxR"><field name="NUM">1000</field></block></value></block></value></block></value></block></value><next><block type="display_steami_clearOledScreen" id="R#q#875!@b_{WrHs4Dx1"><next><block type="display_steami_watch" id="KRW`h=@tKom3F{^9w|{L"><value name="HOURS"><block type="math_modulo" id="fHXkMb)rf8(@0ohO5Y^#"><value name="DIVIDEND"><block type="math_round" id="(?8,N|:5ROs~],W~c*}."><field name="OP">ROUNDDOWN</field><value name="NUM"><block type="math_arithmetic" id="{M4Trk8c1-9.*nZ4w+EV"><field name="OP">DIVIDE</field><value name="A"><block type="variables_get" id="#R{C#LcvC1VE}9P%Y`08"><field name="VAR" id="88,C.8XgmF+X|oB?MnHV">s</field></block></value><value name="B"><block type="math_number" id="#0K:CbjN}R4fcd#Nq.94"><field name="NUM">3600</field></block></value></block></value></block></value><value name="DIVISOR"><block type="math_number" id="={|-DMd1cq1^@F!:ghFt"><field name="NUM">24</field></block></value></block></value><value name="MINUTES"><block type="math_modulo" id=")YRhnp^B9]W5K+)u0[d6"><value name="DIVIDEND"><block type="math_round" id="S5Qi||wNKz.N8XY*sLoh"><field name="OP">ROUNDDOWN</field><value name="NUM"><block type="math_arithmetic" id="sC$2)!y7{E;(aN7BhYcA"><field name="OP">DIVIDE</field><value name="A"><block type="variables_get" id="T/4Zy_Uwl`p}EWz)2PZ)"><field name="VAR" id="88,C.8XgmF+X|oB?MnHV">s</field></block></value><value name="B"><block type="math_number" id="xD0Y)hCwyLcM.{{,T[ga"><field name="NUM">60</field></block></value></block></value></block></value><value name="DIVISOR"><block type="math_number" id="lJ4hBpoJOp+*W|we8nqj"><field name="NUM">60</field></block></value></block></value><value name="SECONDS"><block type="math_modulo" id="!?;==v)]cZQUdPG$j]oi"><value name="DIVIDEND"><block type="variables_get" id="T*BvR%{Vodfa;!;_Ua0H"><field name="VAR" id="88,C.8XgmF+X|oB?MnHV">s</field></block></value><value name="DIVISOR"><block type="math_number" id="Q`boT*[C(jvF$BM4O9-O"><field name="NUM">60</field></block></value></block></value><next><block type="display_steami_show" id="sRKPcDMAWcnM=o{(p@fW"><next><block type="io_pause" id="RBSt4gSdv1eXjsEgOb0_"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="qcb|BM(j~V?TuwSg04*l"><field name="NUM">500</field></block></value></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

import math
import utime
from steami import Screen

t0 = utime.ticks_ms()

steami_screen = Screen()
steami_screen.begin()

DEPART = 14 * 3600 + 30 * 60

while True:
    s = DEPART + math.floor(utime.ticks_diff(utime.ticks_ms(), t0) / 1000)
    steami_screen.clear()
    steami_screen.watch(math.floor(s / 3600) % 24, math.floor(s / 60) % 60, s % 60)
    steami_screen.show()
    utime.sleep_ms(500)
