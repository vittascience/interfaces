// micro:bit - Yahboom Bit:bot module, simulation of lib/robot/yahboom_bitbot.py

const $builtinmodule = function (name) {

    const yahboom_bitbot = {};
    yahboom_bitbot.__name__ = new Sk.builtin.str("yahboom_bitbot");

    const clamp = (value, min, max) => Math.max(min, Math.min(max, Math.trunc(value)));

    // The robot simulator reads the PWM of the motors (Robots.YahboomBitBot.getMotorSpeed).
    yahboom_bitbot.set_wheels = new Sk.builtin.func(function (left, right) {
        const robot = Robots.YahboomBitBot;
        robot.motorLeft.pwm = clamp(left.v, -255, 255);
        robot.motorRight.pwm = clamp(right.v, -255, 255);
        for (const side of ['Left', 'Right']) {
            const mod = Simulator.getModuleByKey('mb-yahboombitbot-motor' + side);
            Simulator.setAnimator(mod, mod.id, robot['motor' + side].pwm);
        }
        return new Sk.builtin.none();
    });

    yahboom_bitbot.stop = new Sk.builtin.func(function () {
        return Sk.misceval.callsimArray(yahboom_bitbot.set_wheels, [new Sk.builtin.int_(0), new Sk.builtin.int_(0)]);
    });

    yahboom_bitbot.headlights = new Sk.builtin.func(function (r, g, b) {
        const mod = Simulator.getModuleByKey('mb-yahboombitbot-headlights');
        Simulator.setAnimator(mod, mod.id, [r, g, b].map(c => clamp(c.v, 0, 255)));
        return new Sk.builtin.none();
    });

    yahboom_bitbot.servo = new Sk.builtin.func(function (index, angle) {
        const mod = Simulator.getModuleByKey('mb-yahboombitbot-servo' + index.v);
        if (mod) Simulator.setAnimator(mod, mod.id, clamp(angle.v, 0, 180));
        return new Sk.builtin.none();
    });

    yahboom_bitbot.track = new Sk.builtin.func(function (side) {
        const sideId = side.v === "left" ? "Left" : "Right";
        return new Sk.builtin.int_(Simulator.getSliderValue('mb-yahboombitbot-finder' + sideId, '_v') === 1 ? 1 : 0);
    });

    yahboom_bitbot.distance = new Sk.builtin.func(function () {
        const duration = Simulator.getSliderValue('mb-yahboombitbot-ultrasonic', '_t');
        return new Sk.builtin.float_(duration > 0 ? Math.round(duration * 0.343 / 2) / 10 : 0);
    });

    return yahboom_bitbot;
};
