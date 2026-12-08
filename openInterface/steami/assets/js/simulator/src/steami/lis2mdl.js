// STeaMi - LIS2MDL module: values of the sliders of its simulator module

const $builtinmodule = function () {
    const value = (id, suffix) => Number(Simulator.getSliderValue(id, suffix));
    const tuple = (...values) => new Sk.builtin.tuple(values.map(v => new Sk.builtin.float_(v)));
    const methods = {
        magnetic_field_ut: () => tuple(value('lis2mdl', '_x'), value('lis2mdl', '_y'), value('lis2mdl', '_z')),
        temperature: () => new Sk.builtin.float_(value('lis2mdl-temp', ''))
    };

    const lis2mdl = { __name__: new Sk.builtin.str("lis2mdl") };
    lis2mdl.LIS2MDL = Sk.misceval.buildClass(lis2mdl, function ($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function (self, i2c) {
            self.i2c = i2c;
            return Sk.builtin.none.none$;
        });
        for (const [name, method] of Object.entries(methods)) {
            $loc[name] = new Sk.builtin.func(function (self) {
                return method();
            });
        }
    }, "LIS2MDL", []);
    return lis2mdl;
};
