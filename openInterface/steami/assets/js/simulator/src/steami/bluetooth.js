// bluetooth module of the simulated STeaMi.
//
// The BLE stub of the WB55 simulator (micropython/bluetooth.js), kept as it is where a program already ran on it
// (active, irq, stm32_ble_uart), plus what a program that advertises a GATT service needs to load and run, as the
// Bluetooth thermometer block does: UUID from an integer, the address of the board, advertising, the registration
// of the services and the value of the characteristics (gatts_write, gatts_read). Nothing goes on the air and no
// phone connects: the calls answer as the board does, and the value stays in the page.
// steami.Radio is not here: it has its own simulation in steami.js (a localStorage page shared by the editors).

var $builtinmodule = function () {

    var bluetooth = {};

    var local_data = {
        BLE: {
            state: false
        }
    };

    // Value of the characteristics written by gatts_write(), by handle.
    var characteristicValues = {};
    var nextHandle = 1;

    bluetooth.__name__ = new Sk.builtin.str("ubluetooth");

    // flag constants
    bluetooth.FLAG_READ = new Sk.builtin.int_(2);
    bluetooth.FLAG_WRITE = new Sk.builtin.int_(8);
    bluetooth.FLAG_NOTIFY = new Sk.builtin.int_(16);
    bluetooth.FLAG_INDICATE = new Sk.builtin.int_(32);
    bluetooth.FLAG_WRITE_NO_RESPONSE = new Sk.builtin.int_(4);

    const ADDR_MODE_PUBLIC = 0x00;
    // The same address as the Radio of the simulator (STeaMi-0000).
    const MAC = new Uint8Array(6);

    function notImplemented(name) {
        return new Sk.builtin.func(function () {
            throw new Sk.builtin.NotImplementedError("BLE." + name + "() is not yet implemented");
        });
    }

    bluetooth.BLE = new Sk.misceval.buildClass(bluetooth, function ($gbl, $loc) {

        var BLE__init__ = function (self) {
        };

        BLE__init__.co_varnames = ['self'];
        BLE__init__.$defaults = [];

        $loc.__init__ = new Sk.builtin.func(BLE__init__);

        $loc.active = new Sk.builtin.func(function (self, state) {
            if (state !== undefined) {
                Sk.builtin.pyCheckType("state", "boolean", Sk.builtin.checkBool(state));
                local_data.BLE.state = state.v;
            } else {
                return new Sk.builtin.bool(local_data.BLE.state);
            }
        });

        var config = function (self, name, addr_mode) {
            Sk.builtin.pyCheckArgsLen("config", arguments.length, 2, 3);
            Sk.builtin.pyCheckType("name", "string", Sk.builtin.checkString(name));
            if (name.v == "mac") {
                return new Sk.builtin.tuple([new Sk.builtin.int_(ADDR_MODE_PUBLIC), new Sk.builtin.bytes(MAC)]);
            }
            throw new Sk.builtin.ValueError("unkown config param");
        };

        config.co_varnames = ['self', 'name', 'addr_mode'];
        config.$defaults = [new Sk.builtin.int_(ADDR_MODE_PUBLIC)];

        $loc.config = new Sk.builtin.func(config);

        $loc.irq = new Sk.builtin.func(function (self, callback) {
            Sk.builtin.pyCheckArgsLen("irq", arguments.length, 2, 2);
            Sk.builtin.pyCheckType("callback", "callable", Sk.builtin.checkCallable(callback));
            self.irq = callback.func_code;
        });

        // The advertisement is accepted and goes nowhere: gap_advertise(interval_us, adv_data=..., connectable=...).
        var gap_advertise = function (self, interval_us, adv_data, resp_data, connectable) {
            return Sk.builtin.none.none$;
        };

        gap_advertise.co_varnames = ['self', 'interval_us', 'adv_data', 'resp_data', 'connectable'];
        gap_advertise.$defaults = [Sk.builtin.none.none$, Sk.builtin.none.none$, Sk.builtin.bool.true$];

        $loc.gap_advertise = new Sk.builtin.func(gap_advertise);

        // ((value_handle, ...), ...): one tuple of handles per service, a handle per characteristic (and descriptor).
        $loc.gatts_register_services = new Sk.builtin.func(function (self, services) {
            Sk.builtin.pyCheckArgsLen("gatts_register_services", arguments.length, 2, 2);
            Sk.builtin.pyCheckType("services", "iterable", Sk.builtin.checkIterable(services));
            const list = Sk.misceval.arrayFromIterable(services);
            // stm32_ble_uart.js (shared with the WB55 simulator) gives the service itself, (uuid, characteristics),
            // not a tuple of services, and takes the two handles of the stub as they were.
            if (list.length > 0 && !(list[0] instanceof Sk.builtin.tuple)) {
                return new Sk.builtin.tuple(["tx_handle", "rx_handle"]);
            }
            const handles = [];
            for (const service of list) {
                const characteristics = Sk.misceval.arrayFromIterable(service.v[1]);
                handles.push(new Sk.builtin.tuple(characteristics.map(() => new Sk.builtin.int_(nextHandle++))));
            }
            return new Sk.builtin.tuple(handles);
        });

        $loc.gatts_write = new Sk.builtin.func(function (self, value_handle, data) {
            Sk.builtin.pyCheckArgsLen("gatts_write", arguments.length, 3, 4);
            characteristicValues[value_handle.v] = data;
            return Sk.builtin.none.none$;
        });

        $loc.gatts_read = new Sk.builtin.func(function (self, value_handle) {
            Sk.builtin.pyCheckArgsLen("gatts_read", arguments.length, 2, 2);
            return characteristicValues[value_handle.v] || new Sk.builtin.bytes(new Uint8Array(0));
        });

        for (const name of ["gap_connect", "gap_scan", "gap_disconnect", "gatts_notify", "gatts_indicate",
            "gatts_set_buffer", "gattc_discover_services", "gattc_discover_characteristics",
            "gattc_discover_descriptors", "gattc_read", "gattc_write", "gattc_exchange_mtu"]) {
            $loc[name] = notImplemented(name);
        }

    });

    // UUID(0x181A) as in MicroPython, or UUID("6E400001-B5A3-F393-E0A9-E50E24DCCA9E").
    bluetooth.UUID = new Sk.misceval.buildClass(bluetooth, function ($gbl, $loc) {

        var UUID__init__ = function (self, addr) {
            Sk.builtin.pyCheckArgsLen("__init__", arguments.length, 2, 2);
            if (!Sk.builtin.checkString(addr) && !Sk.builtin.checkInt(addr)) {
                throw new Sk.builtin.TypeError("addr must be an integer or a string");
            }
            self.addr = addr.v;
        };

        UUID__init__.co_varnames = ['self', 'addr'];
        UUID__init__.$defaults = [];

        $loc.__init__ = new Sk.builtin.func(UUID__init__);

    });

    return bluetooth;
};
