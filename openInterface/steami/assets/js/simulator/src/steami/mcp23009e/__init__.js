// STeaMi - mcp23009e module

const $builtinmodule = function () {
    const mcp23009e = {__name__: new Sk.builtin.str("mcp23009e")};
    const none = Sk.builtin.none.none$;
    const integer = value => new Sk.builtin.int_(value);
    const channels = ["pad-p28", "pad-p29", "pad-p24", "pad-p25",
        "right-button", "down-button", "left-button", "up-button"];
    const pins = channels.map(() => ({direction: 1, pullup: 1, latch: 1, polarity: 0}));

    function pinIndex(pin) {
        const index = Sk.ffi.remapToJs(pin);
        if (!Number.isInteger(index) || !pins[index]) {
            throw new Sk.builtin.ValueError("GPIO must be between 0 and 7");
        }
        return index;
    }

    function register(locals, name, args, implementation, defaults = []) {
        implementation.co_varnames = args;
        implementation.$defaults = defaults;
        locals[name] = new Sk.builtin.func(implementation);
    }

    function setup(index, direction, pullup, polarity) {
        pins[index].direction = Sk.ffi.remapToJs(direction);
        pins[index].pullup = Number(Sk.misceval.isTrue(pullup));
        pins[index].polarity = Number(Sk.misceval.isTrue(polarity));
    }

    function read(index) {
        const {direction, pullup, latch, polarity} = pins[index];
        if (direction === 0) return integer(latch);
        const id = "steami-" + channels[index];
        let level = index < 4 ? pullup : 1;
        if (document.getElementById(id)) {
            const value = Number(Simulator.getSliderValue(id));
            level = index < 4 ? value : Number(!value);
        }
        // IPOL inverts the level read on an input.
        return integer(level ^ polarity);
    }

    function write(index, value) {
        const pin = pins[index];
        pin.latch = Number(Sk.misceval.isTrue(value));
        const id = "steami-" + channels[index];
        if (index < 4 && pin.direction === 0 && document.getElementById(id + "_slider")) {
            Simulator.setSliderValue(id, pin.latch);
        }
        return none;
    }

    let wake;
    let interruptFlags = 0;
    let capturedLevels = 0;

    function watch(index, edges, callback) {
        const slider = $("#steami-" + channels[index] + "_slider");
        slider.off("slidechange.steamiExpander");
        if (!callback) return;
        let previous = Sk.ffi.remapToJs(read(index));
        slider.on("slidechange.steamiExpander", () => {
            const level = Sk.ffi.remapToJs(read(index));
            if (level === previous) return;
            previous = level;
            if (Simulator.stop_flag || !(edges & (level ? 2 : 1))) return;
            interruptFlags |= 1 << index;
            capturedLevels = pins.reduce((bits, _, pin) => bits | (Sk.ffi.remapToJs(read(pin)) << pin), 0);
            try {
                callback(integer(level));
            } finally {
                wake?.();
            }
        });
    }

    mcp23009e._lightsleep = new Sk.builtin.func(duration =>
        Sk.misceval.promiseToSuspension(new Promise(resolve => {
            const deadline = performance.now() + Sk.ffi.remapToJs(duration);
            const finish = () => {
                clearInterval(timer);
                wake = undefined;
                Simulator.Mosaic.specific.wakeSteami = undefined;
                resolve(none);
            };
            const timer = setInterval(() => {
                if (Simulator.stop_flag || performance.now() >= deadline) finish();
            }, 20);
            wake = finish;
            Simulator.Mosaic.specific.wakeSteami = finish;
        })));

    mcp23009e.MCP23009E = Sk.misceval.buildClass(mcp23009e, (_globals, locals) => {
        register(locals, "__init__", ["self", "i2c", "address", "reset_pin", "interrupt_pin"], (self, i2c, address, resetPin, interruptPin) => {
            self.i2c = i2c;
            self.i2c_addr = address;
            self.reset_pin = resetPin;
            self.interrupt_pin = interruptPin;
            return none;
        }, [none, integer(0x20), none, none]);
        register(locals, "setup", ["self", "gpx", "direction", "pullup", "polarity"],
            (_self, pin, direction, pullup, polarity) => {
                setup(pinIndex(pin), direction, pullup, polarity);
                return none;
            }, [integer(0), integer(0)]);
        register(locals, "get_level", ["self", "btn_pin"], (_self, pin) => read(pinIndex(pin)));
        register(locals, "set_level", ["self", "btn_pin", "level"], (_self, pin, level) => write(pinIndex(pin), level));
        for (const [name, edges] of [["falling", 1], ["rising", 2], ["change", 3]]) {
            register(locals, "interrupt_on_" + name, ["self", "pin", "callback"], (_, pin, callback) => {
                watch(pinIndex(pin), edges, callback === none ? null : level =>
                    Sk.misceval.callsimArray(callback, edges === 3 ? [level] : []));
                return none;
            });
        }
        register(locals, "disable_interrupt", ["self", "pin"], (_self, pin) => {
            watch(pinIndex(pin), 0);
            return none;
        });
        register(locals, "get_intf", ["self"], () => integer(interruptFlags));
        register(locals, "get_intcap", ["self"], () => {
            interruptFlags = 0;
            return integer(capturedLevels);
        });

    }, "MCP23009E", []);

    mcp23009e.MCP23009Pin = Sk.misceval.buildClass(mcp23009e, (_globals, locals) => {
        locals.IN = integer(1);
        locals.OUT = integer(0);
        locals.PULL_UP = integer(1);
        locals.IRQ_FALLING = integer(1);
        locals.IRQ_RISING = integer(2);
        register(locals, "irq", ["self", "handler", "trigger", "hard"], (self, handler, trigger, _hard) => {
            self.irqLevel = none;
            watch(self.index, Sk.ffi.remapToJs(trigger), handler === none ? null : level => {
                self.irqLevel = level;
                Sk.misceval.callsimArray(handler, [self]);
            });
            return self;
        }, [none, integer(3), Sk.builtin.bool.false$]);
        register(locals, "irq_level", ["self"], self => self.irqLevel ?? none);

        const init = (self, mode, pull, value) => {
            const pin = pins[self.index];
            if (Sk.ffi.remapToJs(mode) !== -1) pin.direction = Sk.ffi.remapToJs(mode);
            if (Sk.ffi.remapToJs(pull) !== -1) pin.pullup = Number(Sk.misceval.isTrue(pull));
            if (value !== none && pin.direction === 0) write(self.index, value);
            return none;
        };
        register(locals, "__init__", ["self", "mcp", "pin_number", "mode", "pull", "value"],
            (self, _mcp, pin, mode, pull, value) => {
                self.index = pinIndex(pin);
                return init(self, mode, pull, value);
            }, [integer(-1), integer(-1), none]);
        register(locals, "init", ["self", "mode", "pull", "value"], init, [integer(-1), integer(-1), none]);
        const access = (self, value) => value === none ? read(self.index) : write(self.index, value);
        register(locals, "value", ["self", "x"], access, [none]);
        register(locals, "__call__", ["self", "x"], access, [none]);
        register(locals, "on", ["self"], self => write(self.index, integer(1)));
        register(locals, "off", ["self"], self => write(self.index, integer(0)));
        register(locals, "toggle", ["self"], self => write(self.index, integer(1 - Sk.ffi.remapToJs(read(self.index)))));
    }, "MCP23009Pin", []);

    return mcp23009e;
};
