from steami import Screen

steami_screen = Screen()
steami_screen.begin()

steami_screen.clear()
steami_screen.circle(steami_screen.u(64), steami_screen.u(64), steami_screen.u(40))
steami_screen.rect(steami_screen.u(34), steami_screen.u(34), steami_screen.u(60), steami_screen.u(60))
steami_screen.line(steami_screen.u(24), steami_screen.u(64), steami_screen.u(104), steami_screen.u(64))
steami_screen.show()
steami_screen.triangle(steami_screen.u(64), steami_screen.u(24), steami_screen.u(29), steami_screen.u(84), steami_screen.u(99), steami_screen.u(84), fill=False)
steami_screen.show()
