# Projets d'exemple STeaMi

Ce dossier rassemble **15 projets d'exemple STeaMi** prêts à être importés dans l'interface Vittascience (`Interface: steami`, `Toolbox: vittascience`, `Mode: blocks`).

Tous les exemples proviennent du [wiki STeaMi](https://wiki.steami.cc), utilisent la bibliothèque portable `steami` et fonctionnent sur les trois révisions matérielles **V1a, V1b et V1c**. Ils ont été convertis en blocs natifs (sans bloc générique) et vérifiés dans le simulateur STeaMi.

Les cinq anciens identifiants hérités de l'interface `wb55` ont été retirés de `openInterface/steami/assets/js/constants/main/init.js` (`EXAMPLE_PROJECT_LINKS = []`). Une fois ces 15 projets publiés sous l'interface `steami`, leurs identifiants `link` peuvent être ajoutés dans `EXAMPLE_PROJECT_LINKS`.

## Liste des 15 exemples

| # | Fichier | Titre | Usage couvert | Source (wiki STeaMi) |
| --- | --- | --- | --- | --- |
| 1 | `01-ecran-compteur.py` | 1 - Compteur sur écran | Écran (`Screen` : titre, sous-titre et compteur) | [`hello_world.py`](https://wiki.steami.cc/docs/software/micropython/exemples/steami-screen/#screenhelloworld) |
| 2 | `02-led-rgb.py` | 2 - LED RGB : couleurs et clignotement | LED RGB (`Led` : 7 couleurs et `toggle`) | [`led.py`](https://wiki.steami.cc/docs/software/micropython/exemples/steami-board/#led) |
| 3 | `03-boutons-compteur.py` | 3 - Boutons : compteur d'appuis | Boutons A et flèche UP (`Buttons.get_presses`) | [Boutons](https://wiki.steami.cc/docs/software/micropython/io/#lire-les-sept-boutons) |
| 4 | `04-distance-jauge-ecran.py` | 4 - Distance et jauge sur écran | Distance VL53L1X + jauge circulaire (`Distance`, `Screen.gauge`) | [Écran, jauge](https://wiki.steami.cc/docs/software/micropython/ecran/#jauge) |
| 5 | `05-distance-graphe-ecran.py` | 5 - Distance et courbe défilante | Distance + graphe glissant (`Distance`, `Screen.graph`) | [Écran, graphe](https://wiki.steami.cc/docs/software/micropython/ecran/#graphe) |
| 6 | `06-proximite.py` | 6 - Détection de proximité | Proximité et seuil proche (`Proximity.read`, `is_near`) | [Distance, proximité](https://wiki.steami.cc/docs/software/micropython/capteurs/distance/#mesurer-la-proximité) |
| 7 | `07-temperature-barre-ecran.py` | 7 - Température et barre de confort | Température + barre sur écran (`Temperature`, `Screen.bar`) | [`comfort_bar_demo.py`](https://wiki.steami.cc/docs/software/micropython/exemples/steami-screen/#screentemperature) |
| 8 | `08-humidite-point-rosee.py` | 8 - Humidité et point de rosée | Humidité et point de rosée (`Humidity.dew_point`) | [Environnement, point de rosée](https://wiki.steami.cc/docs/software/micropython/capteurs/environnement/#le-point-de-rosée) |
| 9 | `09-pression-altitude.py` | 9 - Pression atmosphérique et altitude | Pression en hPa et altitude estimée (`Pressure.read`, `altitude`) | [`pressure.py`](https://wiki.steami.cc/docs/software/micropython/exemples/steami-board/#pressure) |
| 10 | `10-microphone-frequence.py` | 10 - Microphone : fréquence dominante | Microphone PDM IMP34DT05 (`Microphone.frequency`) | [Microphone, fréquence dominante](https://wiki.steami.cc/docs/software/micropython/capteurs/microphone/#la-fréquence-dominante) |
| 11 | `11-orientation-chute.py` | 11 - Accéléromètre : orientation et chute | IMU ISM330DLC (`Accelerometer.orientation`, `is_falling`) | [Mouvement, orientation et chute](https://wiki.steami.cc/docs/software/micropython/capteurs/mouvement/#orientation-et-chute) |
| 12 | `12-boussole-ecran.py` | 12 - Boussole sur écran | Magnétomètre/boussole + rose des vents (`Compass`, `Screen.compass`) | [Écran, boussole](https://wiki.steami.cc/docs/software/micropython/ecran/#boussole) |
| 13 | `13-batterie-ecran.py` | 13 - Batterie sur écran | Jauge batterie BQ27441 + barre (`Battery`, `Screen.bar`) | [`battery_demo.py`](https://wiki.steami.cc/docs/software/micropython/exemples/steami-screen/#screenbattery) |
| 14 | `14-horloge-ecran.py` | 14 - Horloge analogique sur écran | Montre à aiguilles animée (`Screen.watch`, `utime`) | [Écran, montre](https://wiki.steami.cc/docs/software/micropython/ecran/#montre) |
| 15 | `15-menu-ecran.py` | 15 - Menu défilant sur écran | Menu graphique et navigation circulaire (`Screen.menu`) | [Écran, menu](https://wiki.steami.cc/docs/software/micropython/ecran/#menu) |
