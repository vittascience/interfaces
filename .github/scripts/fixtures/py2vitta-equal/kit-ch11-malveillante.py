from steami import Radio

steami_radio = Radio()

steami_radio.set_group(1)
calcul = "1+1\nsteami_screen.face('skull')"
steami_radio.send_value('CALCUL', calcul)
