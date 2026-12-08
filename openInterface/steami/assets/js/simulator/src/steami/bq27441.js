// STeaMi - BQ27441 module: values of the sliders of its simulator module

const $builtinmodule = function () {
    const value = (id, suffix) => Number(Simulator.getSliderValue(id, suffix));
    const tuple = (...values) => new Sk.builtin.tuple(values.map(v => new Sk.builtin.float_(v)));
    const methods = {
        state_of_charge: () => new Sk.builtin.int_(value('bq27441', '_soc')),
        voltage_mv: () => new Sk.builtin.int_(value('bq27441', '_v')),
        current_average: () => new Sk.builtin.int_(value('bq27441', '_i')),
        // capacity of the battery of the STeaMi (mAh), the remaining part follows the charge
        capacity_full: () => new Sk.builtin.int_(1000),
        capacity_remaining: () => new Sk.builtin.int_(Math.round(value('bq27441', '_soc') * 10))
    };

    const bq27441 = { __name__: new Sk.builtin.str("bq27441") };
    bq27441.BQ27441 = Sk.misceval.buildClass(bq27441, function ($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function (self, i2c) {
            self.i2c = i2c;
            return Sk.builtin.none.none$;
        });
        for (const [name, method] of Object.entries(methods)) {
            $loc[name] = new Sk.builtin.func(function (self) {
                return method();
            });
        }
    }, "BQ27441", []);
    return bq27441;
};
