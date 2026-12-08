// STeaMi - ISM330DL module: values of the sliders of its simulator module

const $builtinmodule = function () {
    const value = (id, suffix) => Number(Simulator.getSliderValue(id, suffix));
    const tuple = (...values) => new Sk.builtin.tuple(values.map(v => new Sk.builtin.float_(v)));
    const methods = {
        acceleration_g: () => tuple(value('ism330dl-acc', '_x'), value('ism330dl-acc', '_y'), value('ism330dl-acc', '_z')),
        gyroscope_dps: () => tuple(value('ism330dl-gyro', '_x'), value('ism330dl-gyro', '_y'), value('ism330dl-gyro', '_z')),
        temperature: () => new Sk.builtin.float_(value('ism330dl-temp', ''))
    };

    const ism330dl = { __name__: new Sk.builtin.str("ism330dl") };
    ism330dl.ISM330DL = Sk.misceval.buildClass(ism330dl, function ($gbl, $loc) {
        $loc.__init__ = new Sk.builtin.func(function (self, i2c) {
            self.i2c = i2c;
            return Sk.builtin.none.none$;
        });
        for (const [name, method] of Object.entries(methods)) {
            $loc[name] = new Sk.builtin.func(function (self) {
                return method();
            });
        }
    }, "ISM330DL", []);
    return ism330dl;
};
