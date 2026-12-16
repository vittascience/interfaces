const $builtinmodule = function () {
    return {
        dumps: new Sk.builtin.func(value =>
            new Sk.builtin.str(JSON.stringify(Sk.ffi.remapToJs(value)))),
        loads: new Sk.builtin.func(value => {
            try {
                return Sk.ffi.remapToPy(JSON.parse(value.v));
            } catch (_) {
                throw new Sk.builtin.ValueError("The config zone contains invalid JSON");
            }
        })
    };
};
