const $builtinmodule = function () {
    // Match the format constants in the Python framebuf compatibility module.
    const MONO_HMSB = 2;
    const GS4_HMSB = 5;

    function bitmap(data, stride, format) {
        const bits = format.v === GS4_HMSB ? 4 : 1;
        const mask = (1 << bits) - 1;
        const lowBitFirst = format.v === MONO_HMSB;
        const shift = bit => lowBitFirst ? bit & 7 : 8 - bits - (bit & 7);

        return {
            read(x, y) {
                const bit = x * bits;
                const index = y * stride.v + (bit >> 3);
                return (data.v[index].v >> shift(bit)) & mask;
            },
            write(x, y, color) {
                const bit = x * bits;
                const index = y * stride.v + (bit >> 3);
                const offset = shift(bit);
                const value = (data.v[index].v & ~(mask << offset)) |
                    ((bits === 1 ? Number(color !== 0) : color & mask) << offset);
                data.v[index] = new Sk.builtin.int_(value);
            },
        };
    }

    return {
        read: new Sk.builtin.func(function (data, stride, format, x, y) {
            return new Sk.builtin.int_(bitmap(data, stride, format).read(x.v, y.v));
        }),
        fill_mono: new Sk.builtin.func(function (data, stride, format, left, top, right, bottom, color) {
            const target = bitmap(data, stride, format);
            const value = Number(Sk.misceval.isTrue(color));
            for (let y = top.v; y < bottom.v; y++) {
                for (let x = left.v; x < right.v; x++) target.write(x, y, value);
            }
            return Sk.builtin.none.none$;
        }),
        blit: new Sk.builtin.func(function (
            data, stride, format, source, sourceStride, sourceFormat, x, y, left, top, right, bottom, key
        ) {
            const target = bitmap(data, stride, format);
            const input = bitmap(source, sourceStride, sourceFormat);
            for (let sy = top.v; sy < bottom.v; sy++) {
                for (let sx = left.v; sx < right.v; sx++) {
                    const value = input.read(sx, sy);
                    if (value !== key.v) target.write(x.v + sx, y.v + sy, value);
                }
            }
            return Sk.builtin.none.none$;
        }),
    };
};
