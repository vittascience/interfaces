// STeaMi - sys module extending Skulpt's builtin sys with MicroPython metadata.

const $builtinmodule = function (name) {
    const baseFactory = new Function(
        Sk.builtinFiles.files["src/builtin/sys.js"] + "\nreturn $builtinmodule;"
    )();
    const sys = baseFactory(name);
    const fields = ["name", "version", "_machine", "_mpy"];
    const values = [
        new Sk.builtin.str("micropython"),
        new Sk.builtin.tuple([
            new Sk.builtin.int_(1),
            new Sk.builtin.int_(29),
            new Sk.builtin.int_(0),
            new Sk.builtin.str(""),
        ]),
        new Sk.builtin.str("STEAM32-WB55 with STM32WB55RGV6"),
        new Sk.builtin.int_(6),
    ];
    const Implementation = Sk.misceval.buildClass(sys, (_, members) => {
        for (const [index, field] of fields.entries()) {
            const getter = new Sk.builtin.func(self => Sk.abstr.objectGetItem(self, new Sk.builtin.int_(index)));
            members[field] = Sk.misceval.callsimArray(Sk.builtin.property, [getter]);
        }
        members.__repr__ = new Sk.builtin.func(self => {
            const parts = fields.map((field, index) => {
                const value = Sk.abstr.objectGetItem(self, new Sk.builtin.int_(index));
                return field + "=" + Sk.ffi.remapToJs(Sk.builtin.repr(value));
            });
            return new Sk.builtin.str("(" + parts.join(", ") + ")");
        });
    }, "implementation", [Sk.builtin.tuple]);
    sys.implementation = Sk.misceval.callsimArray(Implementation, [new Sk.builtin.tuple(values)]);
    sys.platform = new Sk.builtin.str("pyboard");
    return sys;
};
