// STeaMi - WSEN_PADS module: values of the sliders of its simulator module

const $builtinmodule = function () {
    const value = (id, suffix) => Number(Simulator.getSliderValue(id, suffix));
    const tuple = (...values) => new Sk.builtin.tuple(values.map(v => new Sk.builtin.float_(v)));
    const methods = {
        read: () => tuple(value('wsen-pads', '_p'), value('wsen-pads', '_temp'))
    };

    const wsen_pads = { __name__: new Sk.builtin.str("wsen_pads") };
    wsen_pads.WSEN_PADS = Sk.misceval.buildClass(wsen_pads, function ($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function (self, i2c) {
            self.i2c = i2c;
            return Sk.builtin.none.none$;
        });
        for (const [name, method] of Object.entries(methods)) {
            $loc[name] = new Sk.builtin.func(function (self) {
                return method();
            });
        }
    }, "WSEN_PADS", []);
    return wsen_pads;
};
