// STeaMi - apds9960 module

const $builtinmodule = function () {

    const apds9960 = {};
    const py = Sk.ffi.remapToPy;
    const js = Sk.ffi.remapToJs;
    const none = Sk.builtin.none.none$;

    apds9960.__name__ = new Sk.builtin.str("apds9960");

    apds9960.APDS9960_DIR_NONE = new Sk.builtin.int_(0);
    apds9960.APDS9960_DIR_LEFT = new Sk.builtin.int_(1);
    apds9960.APDS9960_DIR_RIGHT = new Sk.builtin.int_(2);
    apds9960.APDS9960_DIR_UP = new Sk.builtin.int_(3);
    apds9960.APDS9960_DIR_DOWN = new Sk.builtin.int_(4);
    apds9960.APDS9960_DIR_NEAR = new Sk.builtin.int_(5);
    apds9960.APDS9960_DIR_FAR = new Sk.builtin.int_(6);
    apds9960.APDS9960_DIR_ALL = new Sk.builtin.int_(7);

    const gestureMap = {
        NONE: apds9960.APDS9960_DIR_NONE,
        LEFT: apds9960.APDS9960_DIR_LEFT,
        RIGHT: apds9960.APDS9960_DIR_RIGHT,
        UP: apds9960.APDS9960_DIR_UP,
        DOWN: apds9960.APDS9960_DIR_DOWN,
        NEAR: apds9960.APDS9960_DIR_NEAR,
        FAR: apds9960.APDS9960_DIR_FAR,
    };

    function readOptical(channel, fallback = 0) {
        if (Simulator.Mosaic.steamiRelease === "V1c") {
            throw new Sk.builtin.OSError("[Errno 19] ENODEV");
        }
        const id = "steami-optical-" + channel;
        if (document.getElementById(id)) {
            return Math.round(Number(Simulator.getSliderValue(id)));
        }
        if (typeof Simulator.Mosaic.specific.getSteamiAnalogInput === "function") {
            try {
                return Math.round(Number(Simulator.Mosaic.specific.getSteamiAnalogInput(id)));
            } catch (_) {
                return fallback;
            }
        }
        return fallback;
    }

    function register(target, name, args, fn, defaults = []) {
        fn.co_varnames = args;
        fn.$defaults = defaults;
        target[name] = new Sk.builtin.func(fn);
    }

    apds9960.uAPDS9960 = new Sk.misceval.buildClass(apds9960, function ($gbl, $loc) {

        register($loc, "__init__", ["self", "i2c", "address", "valid_id"], function (self, i2c, address) {
            Sk.builtin.pyCheckArgsLen("__init__", arguments.length, 2, 4);
            const addr = js(address);
            if (Simulator.Mosaic.steamiRelease === "V1c" || addr !== 0x39) {
                throw new Sk.builtin.OSError("[Errno 19] ENODEV");
            }
            self.i2c = i2c;
            self.address = addr;
            self.dev_id = 0xAB;
            self.threshold = 50;
            self.led_drive = 0;
            self.led_boost = 0;
            self.proximity_gain = 2;
            self.ambient_light_gain = 1;
            self.powered = false;
            self.light_enabled = false;
            self.proximity_enabled = false;
            self.gesture_enabled = false;
            return none;
        }, [new Sk.builtin.int_(0x39), none]);

        register($loc, "device_id", ["self"], self => py(self.dev_id));
        register($loc, "power_on", ["self"], self => { self.powered = true; return none; });
        register($loc, "power_off", ["self"], self => { self.powered = false; return none; });
        register($loc, "data_ready", ["self"], () => py(true));
        register($loc, "light_ready", ["self"], () => py(true));
        register($loc, "proximity_ready", ["self"], () => py(true));

        register($loc, "enable_light_sensor", ["self", "interrupts"], self => {
            self.ambient_light_gain = 1;
            self.powered = true;
            self.light_enabled = true;
            return none;
        }, [py(true)]);

        register($loc, "disable_light_sensor", ["self"], self => {
            self.light_enabled = false;
            return none;
        });

        register($loc, "ambient_light", ["self"], self => {
            self.powered = true;
            self.light_enabled = true;
            return new Sk.builtin.int_(readOptical("light", 500));
        });

        register($loc, "red_light", ["self"], self => {
            self.powered = true;
            self.light_enabled = true;
            return new Sk.builtin.int_(readOptical("red", 0));
        });

        register($loc, "green_light", ["self"], self => {
            self.powered = true;
            self.light_enabled = true;
            return new Sk.builtin.int_(readOptical("green", 0));
        });

        register($loc, "blue_light", ["self"], self => {
            self.powered = true;
            self.light_enabled = true;
            return new Sk.builtin.int_(readOptical("blue", 0));
        });

        register($loc, "set_proximity_int_low_threshold", ["self", "threshold"], (self, threshold) => {
            self.threshold = js(threshold);
            return none;
        });
        register($loc, "set_prox_int_low_thresh", ["self", "threshold"], (self, threshold) => {
            self.threshold = js(threshold);
            return none;
        });
        register($loc, "set_prox_int_high_thresh", ["self", "threshold"], () => none);

        register($loc, "set_led_drive", ["self", "drive"], (self, drive) => {
            self.led_drive = js(drive) & 0x03;
            return none;
        });
        register($loc, "get_led_drive", ["self"], self => py(self.led_drive));

        register($loc, "set_led_boost", ["self", "boost"], (self, boost) => {
            self.led_boost = js(boost) & 0x03;
            return none;
        });
        register($loc, "get_led_boost", ["self"], self => py(self.led_boost));

        register($loc, "set_proximity_gain", ["self", "gain"], (self, gain) => {
            self.proximity_gain = js(gain) & 0x03;
            return none;
        });
        register($loc, "get_proximity_gain", ["self"], self => py(self.proximity_gain));

        register($loc, "set_ambient_light_gain", ["self", "drive"], (self, drive) => {
            self.ambient_light_gain = js(drive) & 0x03;
            return none;
        });
        register($loc, "get_ambient_light_gain", ["self"], self => py(self.ambient_light_gain));

        register($loc, "enable_proximity_sensor", ["self", "interrupts"], self => {
            self.proximity_gain = 2;
            self.led_drive = 0;
            self.powered = true;
            self.proximity_enabled = true;
            return none;
        }, [py(true)]);

        register($loc, "disable_proximity_sensor", ["self"], self => {
            self.proximity_enabled = false;
            return none;
        });

        register($loc, "proximity", ["self"], self => {
            self.powered = true;
            self.proximity_enabled = true;
            return new Sk.builtin.int_(Math.max(0, Math.min(255, readOptical("proximity", 0))));
        });

        register($loc, "enable_gesture_sensor", ["self", "interrupts"], self => {
            self.powered = true;
            self.proximity_enabled = true;
            self.gesture_enabled = true;
            return none;
        }, [py(true)]);

        register($loc, "disable_gesture_sensor", ["self"], self => {
            self.gesture_enabled = false;
            return none;
        });

        register($loc, "is_gesture_available", ["self"], self => {
            if (Simulator.Mosaic.steamiRelease === "V1c") {
                throw new Sk.builtin.OSError("[Errno 19] ENODEV");
            }
            return py(Boolean(self.powered && self.gesture_enabled
                && Simulator.Mosaic.pendingSteamiGesture
                && Simulator.Mosaic.pendingSteamiGesture !== "NONE"));
        });

        register($loc, "gesture", ["self"], self => {
            if (Simulator.Mosaic.steamiRelease === "V1c") {
                throw new Sk.builtin.OSError("[Errno 19] ENODEV");
            }
            if (!self.powered || !self.gesture_enabled) {
                return apds9960.APDS9960_DIR_NONE;
            }
            const name = Simulator.Mosaic.takeSteamiGesture();
            return gestureMap[name] || apds9960.APDS9960_DIR_NONE;
        });

    }, "uAPDS9960", []);

    apds9960.APDS9960 = apds9960.uAPDS9960;

    return apds9960;
};
