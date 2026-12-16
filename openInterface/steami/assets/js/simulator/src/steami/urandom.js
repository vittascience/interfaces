const $builtinmodule = function () {
    return {
        getrandbits: new Sk.builtin.func(function (bits) {
            const count = Sk.misceval.asIndexOrThrow(bits);
            if (count < 0 || count > 32) {
                throw new Sk.builtin.ValueError("number of bits must be between 0 and 32");
            }
            const word = crypto.getRandomValues(new Uint32Array(1))[0];
            return new Sk.builtin.int_(count === 0 ? 0 : word >>> (32 - count));
        })
    };
};
