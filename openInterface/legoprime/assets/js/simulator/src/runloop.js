// runloop module for LEGO® Education SPIKE™ Prime (async/await are removed by code_friendly.js)

const $builtinmodule = function () {

    const runloop = {};
    runloop.__name__ = new Sk.builtin.str("runloop");

    runloop.sleep_ms = new Sk.builtin.func(function (delay) {
        Sk.builtin.pyCheckArgsLen("sleep_ms", arguments.length, 1, 1);
        return Simulator.sleep_ms(Sk.ffi.remapToJs(delay));
    });

    // tasks given as functions by code_friendly.js; several tasks run together, each one going on at the pauses of the others
    runloop.run = new Sk.builtin.func(function (...tasks) {
        if (tasks.length === 1) return Sk.misceval.callsimOrSuspend(tasks[0]);
        return Sk.misceval.promiseToSuspension(Promise.all(tasks.map(task => Sk.misceval.callsimAsync({ "Sk.debug": Simulator.doStep }, task)))
            .then(() => Sk.builtin.none.none$));
    });

    return runloop;
};
