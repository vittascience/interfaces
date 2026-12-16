"""int() d'un produit sans parenthèses en trop, str() d'un appel gardé dans une variable (steamicc/interfaces#187)."""

from steami import Screen

ecran = Screen()
ecran.begin()

a = 3
b = 2.5
x = 1.234
n = int(a * b)
t = str(round(x, 1))
ecran.clear()
ecran.subtitle('n = ' + str(int(a * b)), 't = ' + t)
ecran.show()
print(str(n))
