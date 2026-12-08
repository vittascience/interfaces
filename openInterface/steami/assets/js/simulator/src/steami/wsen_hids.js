// STeaMi - WSEN_HIDS module: values of the sliders of its simulator module

const $builtinmodule = function () {
    const value = (id, suffix) => Number(Simulator.getSliderValue(id, suffix));
    const tuple = (...values) => new Sk.builtin.tuple(values.map(v => new Sk.builtin.float_(v)));
    const methods = {
        read_one_shot: () => tuple(value('wsen-hids', '_hum'), value('wsen-hids', '_temp'))
    };

    const wsen_hids = { __name__: new Sk.builtin.str("wsen_hids") };
    wsen_hids.WSEN_HIDS = Sk.misceval.buildClass(wsen_hids, function ($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function (self, i2c) {
            self.i2c = i2c;
            return Sk.builtin.none.none$;
        });
        for (const [name, method] of Object.entries(methods)) {
            $loc[name] = new Sk.builtin.func(function (self) {
                return method();
            });
        }
    }, "WSEN_HIDS", []);
    return wsen_hids;
};
