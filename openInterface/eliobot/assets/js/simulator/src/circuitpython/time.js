// Eliobot - time module of CircuitPython (sleep in seconds, monotonic clock)

const $builtinmodule = function () {

    const time = {};
    time.__name__ = new Sk.builtin.str('time');

    time.sleep = new Sk.builtin.func(function (delay) {
        Sk.builtin.pyCheckArgsLen("sleep", arguments.length, 1, 1);
        Sk.builtin.pyCheckType("delay", "float", Sk.builtin.checkNumber(delay));
        return Simulator.sleep_ms(Sk.ffi.remapToJs(delay) * 1000);
    });

    // seconds since the start of the program
    time.monotonic = new Sk.builtin.func(function () {
        return new Sk.builtin.float_((Date.now() - Simulator.startTime) / 1000);
    });

    time.monotonic_ns = new Sk.builtin.func(function () {
        return new Sk.builtin.int_((Date.now() - Simulator.startTime) * 1000000);
    });

    time.time = new Sk.builtin.func(function () {
        return new Sk.builtin.int_(Math.floor(Date.now() / 1000));
    });

    return time;
};
