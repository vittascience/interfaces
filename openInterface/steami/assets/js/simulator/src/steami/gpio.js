const $builtinmodule = function () {
    const none = Sk.builtin.none.none$;
    const timers = new Set();
    function stopTimer(id) {
        clearInterval(id);
        timers.delete(id);
    }
    const names = {A_BUTTON: "a", B_BUTTON: "b", MENU_BUTTON: "menu", P5: "a", P11: "b"};
    function dispatch(handler, arg, hard, disable) {
        try {
            Sk.misceval.callsimArray(handler, [arg]);
        } catch (error) {
            if (hard) disable();
            Sk.output(String(error) + "\n");
        }
    }

    Simulator.Mosaic.specific.stopSteamiGpio = () => {
        for (const id of timers) stopTimer(id);
        $(".ui-slider").off(".steamiPinIrq");
    };

    let rtcOffset = Date.UTC(2015, 0, 1) - Date.now();

    return {
        rtc_datetime: new Sk.builtin.func(value => {
            if (value !== none) {
                const [year, month, day, , hours, minutes, seconds, micros] =
                    Sk.misceval.arrayFromIterable(value).map(part => part.v);
                rtcOffset = Date.UTC(year, month - 1, day, hours, minutes, seconds, micros / 1000) - Date.now();
                return none;
            }
            const date = new Date(Date.now() + rtcOffset);
            return new Sk.builtin.tuple([
                date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(),
                (date.getUTCDay() + 6) % 7 + 1, date.getUTCHours(), date.getUTCMinutes(),
                date.getUTCSeconds(), date.getUTCMilliseconds() * 1000,
            ].map(part => new Sk.builtin.int_(part)));
        }),
        pin_irq: new Sk.builtin.func((pin, target, handler, trigger, hard) => {
            const name = names[pin.v];
            const selector = name ? "#steami-" + name + "-button_slider" : "#read-digital_" + pin.v + "_slider";
            const slider = $(selector);
            const disable = () => slider.off("slidechange.steamiPinIrq");
            disable();
            if (handler === none || !slider.hasClass("ui-slider")) return none;

            const read = () => {
                const state = Number(slider.slider("value"));
                return name ? 1 - state : state;
            };
            let last = read();
            slider.on("slidechange.steamiPinIrq", () => {
                const state = read();
                const edge = state === last ? 0 : state ? 1 : 2;
                last = state;
                if (!edge || !(edge & trigger.v) || Simulator.stop_flag) return;
                dispatch(handler, target, Sk.misceval.isTrue(hard), disable);
                Simulator.Mosaic.specific.wakeSteami?.();
            });
            return none;
        }),
        start_timer: new Sk.builtin.func((target, handler, delay, periodic, hard) => {
            const id = setInterval(() => {
                if (Simulator.stop_flag || !Sk.misceval.isTrue(periodic)) stopTimer(id);
                if (!Simulator.stop_flag) dispatch(handler, target, Sk.misceval.isTrue(hard), () => stopTimer(id));
            }, delay.v);
            timers.add(id);
            return new Sk.builtin.int_(id);
        }),
        stop_timer: new Sk.builtin.func(id => {
            stopTimer(id.v);
            return none;
        }),
        schedule: new Sk.builtin.func((handler, arg) => {
            const id = setTimeout(() => {
                timers.delete(id);
                if (!Simulator.stop_flag) dispatch(handler, arg, false);
            }, 0);
            timers.add(id);
            return none;
        }),
        set_pwm: new Sk.builtin.func((pin, duty) => {
            const id = "pwm_" + pin.v;
            const module = Simulator.getModuleByKey("pwm");
            if (document.getElementById(id) && module) {
                Simulator.setAnimator(module, id, Math.round(duty.v * PWM_MAX_DUTY / 65535));
            }
            return Sk.builtin.none.none$;
        }),
    };
};
