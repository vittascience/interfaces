// ESP32 - esp32_my9221 module

const $builtinmodule = function (name) {

    const esp32_my9221 = {};

    esp32_my9221.__name__ = new Sk.builtin.str('esp32_my9221');

    esp32_my9221.MY9221 = new Sk.misceval.buildClass(esp32_my9221, function ($gbl, $loc) {

        MY9221__init__ = function (self, di, dcki, reverse) {
            Sk.builtin.pyCheckArgsLen("__init__", arguments.length, 3, 4);
            Sk.builtin.pyCheckType("reverse", "boolean", Sk.builtin.checkBool(reverse));
            self.reverse = false;
            self.di = di.pin;
            self.dcki = dcki.pin;
            addBars(self.di);
        };

        // module of the bar: its id has the pin of the code (ex: ledBar_1 for p1), which can differ from the pin number
        const barModule = function (di) {
            return document.getElementById('ledBar_' + di) || [...document.querySelectorAll('[id^="ledBar_"]')].find((el) => /^ledBar_[^_]+$/.test(el.id)) || null;
        };

        const barsOf = function (di) {
            const module = barModule(di);
            return module ? module.querySelectorAll(':scope > div.module-body.body-output > div.ledBar-container > div.ledBar') : [];
        };

        // the 10 bars of the module, added when the module is in the mosaic (it may appear after the creation of the object)
        const addBars = function (di) {
            const htmlString = `
                <div class="ledBar-container">
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                </div>`;
            const ledBarModule = barModule(di)?.querySelector(':scope > div.module-body.body-output');
            if (ledBarModule && !ledBarModule.querySelector('.ledBar-container')) ledBarModule.insertAdjacentHTML('afterbegin', htmlString);
        };

        MY9221__init__.co_varnames = ['self', 'di', 'dcki', 'reverse'];
        MY9221__init__.$defaults = [new Sk.builtin.bool(false)];

        $loc.__init__ = new Sk.builtin.func(MY9221__init__);

        /**
         * Colore les barres dans une direction donnée jusqu'à un indice spécifié.
         * @param {number} index - L'indice jusqu'auquel colorer les barres.
         * @param {string} direction - La direction 'greenToRed' : 0 ou 1.
         */
        const colorLedBarsUntil = function (pinClock, index, direction = 0) {
            addBars(pinClock);
            const ledBars = barsOf(pinClock);

            // Vérifie que l'index est valide
            if (index < 0 || index > ledBars.length) {
                console.error('Index hors des limites des barres.');
                return;
            }

            ledBarReset(pinClock);

            if (!direction) {
                // Mode Rouge -> Vert (de gauche à droite)
                ledBars.forEach((bar, i) => {
                    if (i > index) {
                        return;
                    } else if (i === 0) {
                        bar.style.backgroundColor = 'red'; // Première barre rouge
                    } else if (i === 1) {
                        bar.style.backgroundColor = 'orange'; // Deuxième barre orange
                    } else {
                        bar.style.backgroundColor = 'green'; // Les autres barres vertes
                    }
                });
            } else {
                // Mode Vert -> Rouge (de droite à gauche)
                const totalBars = ledBars.length;
                index = index + 1;
                for (let i = totalBars - index; i < totalBars; i++) {
                    if (i === 0) {
                        ledBars[i].style.backgroundColor = 'red'; // Barre rouge
                    } else if (i === 1) {
                        ledBars[i].style.backgroundColor = 'orange'; // Barre orange
                    } else {
                        ledBars[i].style.backgroundColor = 'green'; // Barres vertes
                    }
                }
            }
        };

        const ledBarReset = function (pinClock) {
            const ledBars = barsOf(pinClock);
            // Réinitialise toutes les barres
            ledBars.forEach((bar) => {
                bar.style.backgroundColor = ''; // Réinitialise les barres non concernées
            });
        };

        $loc.level = new Sk.builtin.func(function (self, level) {
            const mod = Simulator.getModuleByKey('ledBar');
            Simulator.setAnimator(mod, mod.id + '_' + self.di, level.v);
            const lebBarIndex = Math.round(level.v);
            if (lebBarIndex === 0) {
                ledBarReset(self.di);
            } else if (lebBarIndex - 1 >= 0) {
                colorLedBarsUntil(self.di, lebBarIndex - 1, self.reverse);
            }
        });

        $loc.reverse = new Sk.builtin.func(function (self, state) {
            self.reverse = state.v;
        });

    }, 'MY9221', []);

    return esp32_my9221;
};