"""
Interface: steami
Nom du projet: 2 - LED RGB : couleurs et clignotement
Description: Allume successivement les 7 couleurs de la LED RGB puis fait clignoter la LED bleue.
Toolbox: vittascience
Mode: blocks

Blocks: <xml xmlns="https://developers.google.com/blockly/xml"><block type="on_start" id="5l[UlA)a9~HDW=c@6;%3" x="20" y="20"></block><block type="forever" id="5@4C[!_o#3:-34F}LCVC" x="20" y="201"><statement name="DO"><block type="communication_serialWrite" id="7J4_T!aD`}2mzTQD~+,s"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="9:UNh,5$oa$OpS*J}PKV"><field name="TEXT">red</field></block></value><next><block type="display_steami_ledOff" id="U)]uTK.oogabMIE$*E(s"><field name="COLOR">ALL</field><next><block type="display_steami_ledOn" id=".J=C+7+eXf8ff`K2/Qo7"><field name="COLOR">RED</field><next><block type="io_pause" id="W@BP{;sPGl({E]Hf:bum"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="a?dBup%g|RvM!Yg!D-1q"><field name="NUM">500</field></block></value><next><block type="communication_serialWrite" id="w[T$4sg$8P?u}J:IR%]M"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="}E.lCigPgg{sU%|ExG`U"><field name="TEXT">green</field></block></value><next><block type="display_steami_ledOff" id="=H#}!Rt]/9*{eW.P9|#r"><field name="COLOR">ALL</field><next><block type="display_steami_ledOn" id="x5{Y`eJhVLu#7{3ql:5^"><field name="COLOR">GREEN</field><next><block type="io_pause" id="qr-gB|DhUv3N_2Jvvben"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="C7/yEhbf|Y7k$0UMMCrp"><field name="NUM">500</field></block></value><next><block type="communication_serialWrite" id="[Q}-!Dv^UR?*bYm~H@XU"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="}nYu,OL?sE`z(hB^{p^t"><field name="TEXT">blue</field></block></value><next><block type="display_steami_ledOff" id="aTrtN1%D{9jVBOI5DM1o"><field name="COLOR">ALL</field><next><block type="display_steami_ledOn" id="R}7Yl*my_gkR(fyRkdPl"><field name="COLOR">BLUE</field><next><block type="io_pause" id="Q-Za+?G3WX/g+ObH__6u"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="z3?M:cnA7r4{utg$1l_6"><field name="NUM">500</field></block></value><next><block type="communication_serialWrite" id="O:yx4m3Z5[mA)6vVl_^*"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="#WWYFqbJxij4gS%7s.Ig"><field name="TEXT">yellow</field></block></value><next><block type="display_steami_ledOff" id="]:i+w07KH|2B8kTI}_;9"><field name="COLOR">ALL</field><next><block type="display_steami_ledOn" id="~.i9MFA*I@[b0G/!vduO"><field name="COLOR">RED</field><next><block type="display_steami_ledOn" id="wgH|^X@+og~ktq`z{Nc8"><field name="COLOR">GREEN</field><next><block type="io_pause" id="Gl295mvW;u;LOIhZyz1R"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="WK**E{4=]-EytelRyQ%{"><field name="NUM">500</field></block></value><next><block type="communication_serialWrite" id="p~QTdv(}+fSo=z`f@%!8"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="v9w`e6Ho2g#*=Y5v!-TO"><field name="TEXT">cyan</field></block></value><next><block type="display_steami_ledOff" id="Q2l}8a@-m$6m76r,4_JG"><field name="COLOR">ALL</field><next><block type="display_steami_ledOn" id="lm0ov^#9Y$Mx8e]FUbcu"><field name="COLOR">GREEN</field><next><block type="display_steami_ledOn" id="((Z:d*@.VzGghgvAG~;["><field name="COLOR">BLUE</field><next><block type="io_pause" id="20ewwczN=vW,q*st2UH:"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="l76tztFrDzBO{W~,{G-P"><field name="NUM">500</field></block></value><next><block type="communication_serialWrite" id="QwOYiGTt*$?wM58$6+]T"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="h#fYXB9W:`DM66cvIZHT"><field name="TEXT">magenta</field></block></value><next><block type="display_steami_ledOff" id="+-?{8{7GDchQK55Z*v%Y"><field name="COLOR">ALL</field><next><block type="display_steami_ledOn" id="Yp|Rj0Rl.p.4$Po=NABL"><field name="COLOR">RED</field><next><block type="display_steami_ledOn" id="or;SRApaF~_UXj-H8WHr"><field name="COLOR">BLUE</field><next><block type="io_pause" id="2@d5tNB#7N0~OuDy?:VK"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="q3c,FQ;cufgY2UNl99Gd"><field name="NUM">500</field></block></value><next><block type="communication_serialWrite" id="y5vf=k;4.$OaYv|r!0]0"><mutation newlines="false"></mutation><value name="TEXT"><block type="text" id="a-0ie0_:B6Q*BS^9Xb7C"><field name="TEXT">white</field></block></value><next><block type="display_steami_ledOff" id="qdYzslVU2M[RMe}Xs0;l"><field name="COLOR">ALL</field><next><block type="display_steami_ledOn" id="Vi@+2@TKzVC.Xr*sR(0J"><field name="COLOR">RED</field><next><block type="display_steami_ledOn" id="i.3_ban.Rm1(R7Z?tSU)"><field name="COLOR">GREEN</field><next><block type="display_steami_ledOn" id="0nMwH@gw2FpNNjIpKMb-"><field name="COLOR">BLUE</field><next><block type="io_pause" id="r!/TXhW.Z|5t@9CjjWu6"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="e9,B=!:SR:VaKHRggk=?"><field name="NUM">500</field></block></value><next><block type="display_steami_ledOff" id="Jf8tsA~Z2j:bt9JO,W,("><field name="COLOR">ALL</field><next><block type="controls_repeat" id="WP7Z@Hj7!`Bna?IyjJi@"><value name="TIMES"><block type="math_number" id=":x0HTFeQda+_O_tVZnz7"><field name="NUM">6</field></block></value><statement name="DO"><block type="display_steami_ledToggle" id="Mt?OOtK8XA2JgVGe[4;3"><field name="COLOR">BLUE</field><next><block type="io_pause" id="nn[ZUey[/kS9x31fV]p;"><field name="UNIT">MILLI</field><value name="TIME"><block type="math_number" id="C%ENj:[%1`_]Gn%D$}EP"><field name="NUM">150</field></block></value></block></next></block></statement></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></next></block></statement></block></xml>

Projet généré par Vittascience.
Ce fichier contient le code textuel ainsi que le code blocs. Il peut être importé de nouveau
sur l'interface https://vittascience.com/steami

"""

from steami import Led
import utime

steami_led = Led()

while True:
    print('red')
    steami_led.off()
    steami_led.on(Led.RED)
    utime.sleep_ms(500)
    print('green')
    steami_led.off()
    steami_led.on(Led.GREEN)
    utime.sleep_ms(500)
    print('blue')
    steami_led.off()
    steami_led.on(Led.BLUE)
    utime.sleep_ms(500)
    print('yellow')
    steami_led.off()
    steami_led.on(Led.RED)
    steami_led.on(Led.GREEN)
    utime.sleep_ms(500)
    print('cyan')
    steami_led.off()
    steami_led.on(Led.GREEN)
    steami_led.on(Led.BLUE)
    utime.sleep_ms(500)
    print('magenta')
    steami_led.off()
    steami_led.on(Led.RED)
    steami_led.on(Led.BLUE)
    utime.sleep_ms(500)
    print('white')
    steami_led.off()
    steami_led.on(Led.RED)
    steami_led.on(Led.GREEN)
    steami_led.on(Led.BLUE)
    utime.sleep_ms(500)
    steami_led.off()
    for count in range(6):
        steami_led.toggle(Led.BLUE)
        utime.sleep_ms(150)
