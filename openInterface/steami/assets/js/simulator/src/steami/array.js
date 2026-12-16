/** Mutable MicroPython arrays, including signed PCM samples initialized from bytes. */
const $builtinmodule = function () {
    const module = {};
    const py = Sk.ffi.remapToPy;
    const none = Sk.builtin.none.none$;
    const formats = {
        b: ["getInt8", "setInt8", 1], B: ["getUint8", "setUint8", 1],
        h: ["getInt16", "setInt16", 2], H: ["getUint16", "setUint16", 2],
        i: ["getInt32", "setInt32", 4], I: ["getUint32", "setUint32", 4],
        l: ["getInt32", "setInt32", 4], L: ["getUint32", "setUint32", 4],
        f: ["getFloat32", "setFloat32", 4], d: ["getFloat64", "setFloat64", 8]
    };

    module.array = Sk.misceval.buildClass(module, (_, methods) => {
        methods.__init__ = new Sk.builtin.func((self, typecode, initializer) => {
            const format = formats[typecode.v];
            if (!format) throw new Sk.builtin.ValueError("invalid array typecode");
            self.typecode = typecode;
            Sk.abstr.sattr(self, py("typecode"), typecode);
            let values = [];
            if (initializer instanceof Sk.builtin.bytes) {
                const [get, , width] = format;
                const bytes = initializer.v;
                const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
                if (view.byteLength % width) {
                    throw new Sk.builtin.ValueError("bytes length is not aligned to the array element size");
                }
                for (let offset = 0; offset < view.byteLength; offset += width) {
                    values.push(py(view[get](offset, true)));
                }
            } else if (initializer !== undefined) {
                values = Sk.misceval.arrayFromIterable(initializer);
            }
            self.values = new Sk.builtin.list(values);
            self._toUint8Array = () => {
                const [, set, width] = format;
                const items = self.values.v;
                const buffer = new ArrayBuffer(items.length * width);
                const view = new DataView(buffer);
                for (let index = 0; index < items.length; index++) {
                    view[set](index * width, Sk.ffi.remapToJs(items[index]), true);
                }
                return new Uint8Array(buffer);
            };
            return none;
        });
        methods.tobytes = new Sk.builtin.func(self => new Sk.builtin.bytes(self._toUint8Array()));
        methods.__len__ = new Sk.builtin.func(self => py(self.values.v.length));
        methods.__iter__ = new Sk.builtin.func(self => Sk.abstr.iter(self.values));
        methods.__getitem__ = new Sk.builtin.func((self, index) => Sk.abstr.objectGetItem(self.values, index));
        methods.__setitem__ = new Sk.builtin.func((self, index, value) =>
            Sk.abstr.objectSetItem(self.values, index, value));
        methods.append = new Sk.builtin.func((self, value) => {
            self.values.v.push(value);
            return none;
        });
        methods.extend = new Sk.builtin.func((self, values) => {
            for (const value of Sk.misceval.arrayFromIterable(values)) self.values.v.push(value);
            return none;
        });
    }, "array", []);
    return module;
};
