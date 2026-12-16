function getSpecificCompleterTrees() {
    const tree = {};
    const typeTree = {};
    const decorators = {};

    // Every module, class and signature below follows micropython-steami-lib:
    // .github/scripts/check-steami-autocomplete.py compares them with its sources.

    // Split "a, b=(1, 2), *c" at its top-level commas.
    function splitParams(params) {
        const out = [];
        let depth = 0;
        let current = "";
        for (const ch of params) {
            if ("([{".includes(ch)) depth++;
            if (")]}".includes(ch)) depth--;
            if (ch === "," && depth === 0) {
                out.push(current.trim());
                current = "";
            } else {
                current += ch;
            }
        }
        if (current.trim()) out.push(current.trim());
        return out;
    }

    // A function or method from its signature as the library writes it: the
    // snippet asks for the required parameters, by name ("*lines" as "lines").
    function fn(signature, returns, description) {
        const name = signature.slice(0, signature.indexOf("("));
        const required = splitParams(signature.slice(name.length + 1, -1))
            .filter((param) => !param.includes("=") && param !== "*" && !param.startsWith("**"))
            .map((param) => param.replace(/^\*/, ""));
        const placeholders = required.map((param, index) => "${" + (index + 1) + ":" + param + "}");
        const item = {
            value: name,
            meta: "-- <function>",
            title: signature,
            snippet: name + "(" + placeholders.join(", ") + ")"
        };
        if (returns) item.returns = returns;
        if (description) item.description = description;
        return item;
    }

    // The class entry and its constructor entry. options: description (of
    // the class), constructorDescription (defaults to that of the class),
    // parents (the classes it extends, nearest first).
    function cls(signature, meta, options = {}) {
        const name = signature.slice(0, signature.indexOf("("));
        const item = { value: name, meta, kind: "class" };
        const constructor = {
            ...fn(signature, name, options.constructorDescription || options.description),
            value: name + "()",
            meta: "constructor"
        };
        if (options.description) item.description = options.description;
        if (options.parents) {
            item.extends = options.parents;
            constructor.extends = options.parents;
        }
        return [item, constructor];
    }

    // A constant or an attribute.
    function attr(value, returns, meta, description) {
        const item = { value, meta: meta || "constant" };
        if (returns) item.returns = returns;
        if (description) item.description = description;
        return item;
    }

    // ----------------------------------------------------------------------
    // ssd1327
    // ----------------------------------------------------------------------

    tree.ssd1327 = [
        attr("SET_DISP_OFFSET", "int", "ssd1327", "SSD1327_SET_DISP_OFFSET"),
        attr("SET_SEG_REMAP", "int", "ssd1327", "SSD1327_SET_SEG_REMAP"),
        ...cls("SSD1327(width=128, height=128)", "ssd1327", { description: "SSD1327_CLASS_SSD1327" }),
        ...cls("SSD1327_I2C(width, height, i2c, address=0x3C)", "ssd1327", {
            description: "SSD1327_CLASS_SSD1327_I2C", parents: "SSD1327"
        }),
        // SSD1327_SPI is in ssd1327.device only: its members come through typeTree.
        ...cls("WS_OLED_128X128_I2C(i2c, address=0x3C)", "ssd1327", {
            description: "SSD1327_CLASS_WS_OLED_128X128_I2C", parents: ["SSD1327_I2C", "SSD1327"]
        }),
        ...cls("WS_OLED_128X128_SPI(spi, dc, res, cs)", "ssd1327", {
            description: "SSD1327_CLASS_WS_OLED_128X128_SPI", parents: ["SSD1327_SPI", "SSD1327"]
        }),
        {
            value: "const", meta: "ssd1327", kind: "submodule", content: [
                { value: "SET_COL_ADDR", description: "SSD1327_SET_COL_ADDR", returns: "int" },
                { value: "SET_SCROLL_DEACTIVATE", description: "SSD1327_SET_SCROLL_DEACTIVATE", returns: "int" },
                { value: "SET_ROW_ADDR", description: "SSD1327_SET_ROW_ADDR", returns: "int" },
                { value: "SET_CONTRAST", description: "SSD1327_SET_CONTRAST", returns: "int" },
                { value: "SET_SEG_REMAP", description: "SSD1327_SET_SEG_REMAP", returns: "int" },
                { value: "SET_DISP_START_LINE", description: "SSD1327_SET_DISP_START_LINE", returns: "int" },
                { value: "SET_DISP_OFFSET", description: "SSD1327_SET_DISP_OFFSET", returns: "int" },
                { value: "SET_DISP_MODE", description: "SSD1327_SET_DISP_MODE", returns: "int" },
                { value: "SET_MUX_RATIO", description: "SSD1327_SET_MUX_RATIO", returns: "int" },
                { value: "SET_FN_SELECT_A", description: "SSD1327_SET_FN_SELECT_A", returns: "int" },
                { value: "SET_DISP", description: "SSD1327_SET_DISP", returns: "int" },
                { value: "SET_PHASE_LEN", description: "SSD1327_SET_PHASE_LEN", returns: "int" },
                { value: "SET_DISP_CLK_DIV", description: "SSD1327_SET_DISP_CLK_DIV", returns: "int" },
                { value: "SET_SECOND_PRECHARGE", description: "SSD1327_SET_SECOND_PRECHARGE", returns: "int" },
                { value: "SET_GRAYSCALE_TABLE", description: "SSD1327_SET_GRAYSCALE_TABLE", returns: "int" },
                { value: "SET_GRAYSCALE_LINEAR", description: "SSD1327_SET_GRAYSCALE_LINEAR", returns: "int" },
                { value: "SET_PRECHARGE", description: "SSD1327_SET_PRECHARGE", returns: "int" },
                { value: "SET_VCOM_DESEL", description: "SSD1327_SET_VCOM_DESEL", returns: "int" },
                { value: "SET_FN_SELECT_B", description: "SSD1327_SET_FN_SELECT_B", returns: "int" },
                { value: "SET_COMMAND_LOCK", description: "SSD1327_SET_COMMAND_LOCK", returns: "int" },
                { value: "REG_CMD", description: "SSD1327_REG_CMD", returns: "int" },
                { value: "REG_DATA", description: "SSD1327_REG_DATA", returns: "int" }
            ]
        }
    ];

    typeTree.SSD1327 = [
        fn("init_display()", null, "SSD1327_INIT_DISPLAY"),
        fn("power_off()", null, "SSD1327_POWEROFF"),
        fn("power_on()", null, "SSD1327_POWERON"),
        fn("contrast(contrast)", null, "SSD1327_CONTRAST"),
        fn("rotate(rotate)", null, "SSD1327_ROTATE"),
        fn("invert(invert)", null, "SSD1327_INVERT"),
        fn("show()", null, "SSD1327_SHOW"),
        fn("show_rows(y, h)", null),
        fn("lookup(data)", null, "SSD1327_LOOKUP"),
        fn("linear_lookup()", null),
        fn("fill(col)", null, "SSD1327_FILL"),
        fn("pixel(x, y, col)", null, "SSD1327_PIXEL"),
        fn("line(x1, y1, x2, y2, col)", null, "SSD1327_LINE"),
        fn("scroll(dx, dy)", null, "SSD1327_SCROLL"),
        fn("text(string, x, y, col=15)", null, "SSD1327_TEXT"),
        fn("fill_rect(x, y, w, h, col)", null),
        fn("write_cmd()", null, "SSD1327_WRITE_CMD"),
        fn("write_data()", null, "SSD1327_WRITE_DATA")
    ];
    typeTree.SSD1327_I2C = [
        fn("write_cmd(cmd)", null, "SSD1327_I2C_WRITE_CMD"),
        fn("write_data(data_buf)", null, "SSD1327_I2C_WRITE_DATA")
    ];
    typeTree.SSD1327_SPI = [
        fn("reset()", null, "SSD1327_SPI_RESET"),
        fn("write_cmd(cmd)", null, "SSD1327_SPI_WRITE_CMD"),
        fn("write_data(buf)", null, "SSD1327_SPI_WRITE_DATA")
    ];

    // ----------------------------------------------------------------------
    // mcp23009e
    // ----------------------------------------------------------------------

    tree.mcp23009e = [
        ...cls("MCP23009E(i2c, address, reset_pin, interrupt_pin=None)", "mcp23009e", {
            description: "MCP23009E_CLASS_MCP23009E", constructorDescription: "MCP23009E_CONSTRUCTOR"
        }),
        ...cls("MCP23009Pin(mcp, pin_number, mode=-1, pull=-1, value=None)", "mcp23009e", {
            description: "MCP23009E_CLASS_MCP23009PIN", constructorDescription: "MCP23009PIN_CONSTRUCTOR"
        }),
        ...cls("MCP23009ActiveLowPin(mcp, pin_number, mode=None, pull=-1, value=None)", "mcp23009e", {
            description: "MCP23009E_CLASS_MCP23009ACTIVELOWPIN", constructorDescription: "MCP23009ACTIVELOWPIN_CONSTRUCTOR"
        }),
        {
            value: "const", meta: "mcp23009e", description: "MCP23009E_SUBMODULE_CONST", kind: "submodule", content: [
                ...cls("MCP23009Config(reg=0x00)", "mcp23009e.const"),
                { value: "MCP23009_BTN_DOWN", description: "MCP23009E_CONST_MCP23009_BTN_DOWN", returns: "int" },
                { value: "MCP23009_BTN_LEFT", description: "MCP23009E_CONST_MCP23009_BTN_LEFT", returns: "int" },
                { value: "MCP23009_BTN_RIGHT", description: "MCP23009E_CONST_MCP23009_BTN_RIGHT", returns: "int" },
                { value: "MCP23009_BTN_UP", description: "MCP23009E_CONST_MCP23009_BTN_UP", returns: "int" },
                { value: "MCP23009_DEFVAL", description: "MCP23009E_CONST_MCP23009_DEFVAL", returns: "int" },
                { value: "MCP23009_DIR_INPUT", description: "MCP23009E_CONST_MCP23009_DIR_INPUT", returns: "int" },
                { value: "MCP23009_DIR_OUTPUT", description: "MCP23009E_CONST_MCP23009_DIR_OUTPUT", returns: "int" },
                { value: "MCP23009_GPINTEN", description: "MCP23009E_CONST_MCP23009_GPINTEN", returns: "int" },
                { value: "MCP23009_GPIO", description: "MCP23009E_CONST_MCP23009_GPIO", returns: "int" },
                { value: "MCP23009_GPIO1", description: "MCP23009E_CONST_MCP23009_GPIO1", returns: "int" },
                { value: "MCP23009_GPIO2", description: "MCP23009E_CONST_MCP23009_GPIO2", returns: "int" },
                { value: "MCP23009_GPIO3", description: "MCP23009E_CONST_MCP23009_GPIO3", returns: "int" },
                { value: "MCP23009_GPIO4", description: "MCP23009E_CONST_MCP23009_GPIO4", returns: "int" },
                { value: "MCP23009_GPIO5", description: "MCP23009E_CONST_MCP23009_GPIO5", returns: "int" },
                { value: "MCP23009_GPIO6", description: "MCP23009E_CONST_MCP23009_GPIO6", returns: "int" },
                { value: "MCP23009_GPIO7", description: "MCP23009E_CONST_MCP23009_GPIO7", returns: "int" },
                { value: "MCP23009_GPIO8", description: "MCP23009E_CONST_MCP23009_GPIO8", returns: "int" },
                { value: "MCP23009_GPIOS", description: "MCP23009E_CONST_MCP23009_GPIOS", returns: "int" },
                { value: "MCP23009_GPPU", description: "MCP23009E_CONST_MCP23009_GPPU", returns: "int" },
                { value: "MCP23009_I2C_ADDR", description: "MCP23009E_CONST_MCP23009_I2C_ADDR", returns: "int" },
                { value: "MCP23009_INTCAP", description: "MCP23009E_CONST_MCP23009_INTCAP", returns: "int" },
                { value: "MCP23009_INTCON", description: "MCP23009E_CONST_MCP23009_INTCON", returns: "int" },
                { value: "MCP23009_INTCON_DEFVAL", description: "MCP23009E_CONST_MCP23009_INTCON_DEFVAL", returns: "int" },
                { value: "MCP23009_INTCON_PREVIOUS_STATE", description: "MCP23009E_CONST_MCP23009_INTCON_PREVIOUS_STATE", returns: "int" },
                { value: "MCP23009_INTEN_DISABLE", description: "MCP23009E_CONST_MCP23009_INTEN_DISABLE", returns: "int" },
                { value: "MCP23009_INTEN_ENABLE", description: "MCP23009E_CONST_MCP23009_INTEN_ENABLE", returns: "int" },
                { value: "MCP23009_INTF", description: "MCP23009E_CONST_MCP23009_INTF", returns: "int" },
                { value: "MCP23009_IOCON", description: "MCP23009E_CONST_MCP23009_IOCON", returns: "int" },
                { value: "MCP23009_IOCON_DISSLW", description: "MCP23009E_CONST_MCP23009_IOCON_DISSLW", returns: "int" },
                { value: "MCP23009_IOCON_INTCC", returns: "int" },
                { value: "MCP23009_IOCON_INTPOL", description: "MCP23009E_CONST_MCP23009_IOCON_INTPOL", returns: "int" },
                { value: "MCP23009_IOCON_ODR", description: "MCP23009E_CONST_MCP23009_IOCON_ODR", returns: "int" },
                { value: "MCP23009_IOCON_SEQOP", description: "MCP23009E_CONST_MCP23009_IOCON_SEQOP", returns: "int" },
                { value: "MCP23009_IODIR", description: "MCP23009E_CONST_MCP23009_IODIR", returns: "int" },
                { value: "MCP23009_IPOL", description: "MCP23009E_CONST_MCP23009_IPOL", returns: "int" },
                { value: "MCP23009_LOGIC_HIGH", description: "MCP23009E_CONST_MCP23009_LOGIC_HIGH", returns: "int" },
                { value: "MCP23009_LOGIC_LOW", description: "MCP23009E_CONST_MCP23009_LOGIC_LOW", returns: "int" },
                { value: "MCP23009_NO_PULLUP", description: "MCP23009E_CONST_MCP23009_NO_PULLUP", returns: "int" },
                { value: "MCP23009_OLAT", description: "MCP23009E_CONST_MCP23009_OLAT", returns: "int" },
                { value: "MCP23009_POL_INVERTED", description: "MCP23009E_CONST_MCP23009_POL_INVERTED", returns: "int" },
                { value: "MCP23009_POL_SAME", description: "MCP23009E_CONST_MCP23009_POL_SAME", returns: "int" },
                { value: "MCP23009_PULLUP", description: "MCP23009E_CONST_MCP23009_PULLUP", returns: "int" },
                { value: "__name__", meta: "mcp23009e.const", description: "MCP23009E_CONST_MODULE" }
            ]
        },
        { value: "__name__", meta: "mcp23009e", description: "MCP23009E_MODULE" }
    ];

    typeTree.MCP23009E = [
        fn("reset()", null, "MCP23009E_RESET"),
        fn("power_off()", null),
        fn("power_on()", null),
        fn("setup(gpx, direction, pullup=MCP23009_NO_PULLUP, polarity=MCP23009_POL_SAME)", null, "MCP23009E_SETUP"),
        fn("set_level(gpx, level)", null, "MCP23009E_SET_LEVEL"),
        fn("get_level(gpx)", "int", "MCP23009E_GET_LEVEL"),
        fn("set_iodir(value)", null, "MCP23009E_SET_IODIR"),
        fn("get_iodir()", "int", "MCP23009E_GET_IODIR"),
        fn("set_ipol(value)", null, "MCP23009E_SET_IPOL"),
        fn("get_ipol()", "int", "MCP23009E_GET_IPOL"),
        fn("set_gpinten(value)", null, "MCP23009E_SET_GPINTEN"),
        fn("get_gpinten()", "int", "MCP23009E_GET_GPINTEN"),
        fn("set_defval(value)", null, "MCP23009E_SET_DEFVAL"),
        fn("get_defval()", "int", "MCP23009E_GET_DEFVAL"),
        fn("set_intcon(value)", null, "MCP23009E_SET_INTCON"),
        fn("get_intcon()", "int", "MCP23009E_GET_INTCON"),
        fn("set_iocon(config)", null, "MCP23009E_SET_IOCON"),
        fn("get_iocon()", "int", "MCP23009E_GET_IOCON"),
        fn("set_gppu(value)", null, "MCP23009E_SET_GPPU"),
        fn("get_gppu()", "int", "MCP23009E_GET_GPPU"),
        fn("get_intf()", "int", "MCP23009E_GET_INTF"),
        fn("get_intcap()", "int", "MCP23009E_GET_INTCAP"),
        fn("set_gpio(value)", null, "MCP23009E_SET_GPIO"),
        fn("get_gpio()", "int", "MCP23009E_GET_GPIO"),
        fn("set_olat(value)", null, "MCP23009E_SET_OLAT"),
        fn("get_olat()", "int", "MCP23009E_GET_OLAT"),
        fn("interrupt_on_change(gpx, callback)", null, "MCP23009E_INTERRUPT_ON_CHANGE"),
        fn("interrupt_on_falling(gpx, callback)", null, "MCP23009E_INTERRUPT_ON_FALLING"),
        fn("interrupt_on_rising(gpx, callback)", null, "MCP23009E_INTERRUPT_ON_RAISING"),
        fn("interrupt_on_raising(gpx, callback)", null, "MCP23009E_INTERRUPT_ON_RAISING"),
        fn("disable_interrupt(gpx)", null, "MCP23009E_DISABLE_INTERRUPT"),
        fn("watch_changes(mask, callback)", null),
        fn("watched()", "int"),
        fn("interrupt_event()", null, "MCP23009E_INTERRUPT_EVENT")
    ];

    const pinConstants = ["IN", "OUT", "PULL_UP", "IRQ_FALLING", "IRQ_RISING"].map((name) => attr(name, "int"));

    typeTree.MCP23009Pin = [
        ...pinConstants,
        attr("IRQ_LOW_LEVEL", "int"),
        attr("IRQ_HIGH_LEVEL", "int"),
        fn("init(mode=-1, pull=-1, value=None)", null, "MCP23009PIN_INIT"),
        fn("value(x=None)", "int", "MCP23009PIN_VALUE"),
        fn("on()", null, "MCP23009PIN_ON"),
        fn("off()", null, "MCP23009PIN_OFF"),
        fn("toggle()", null, "MCP23009PIN_TOGGLE"),
        fn("irq(handler=None, trigger=IRQ_FALLING | IRQ_RISING, hard=False)", null, "MCP23009PIN_IRQ"),
        fn("irq_level()", "int"),
        fn("mode(mode=None)", "int", "MCP23009PIN_MODE"),
        fn("pull(pull=None)", "int", "MCP23009PIN_PULL")
    ];

    typeTree.MCP23009ActiveLowPin = [
        ...pinConstants,
        fn("init(mode=-1, pull=-1, value=None)", null, "MCP23009ACTIVELOWPIN_INIT"),
        fn("value(x=None)", "int", "MCP23009ACTIVELOWPIN_VALUE"),
        fn("on()", null, "MCP23009ACTIVELOWPIN_ON"),
        fn("off()", null, "MCP23009ACTIVELOWPIN_OFF"),
        fn("toggle()", null, "MCP23009ACTIVELOWPIN_TOGGLE"),
        fn("irq(handler=None, trigger=IRQ_FALLING | IRQ_RISING, hard=False)", null, "MCP23009ACTIVELOWPIN_IRQ"),
        fn("irq_level()", "int"),
        fn("mode(mode=None)", "int", "MCP23009ACTIVELOWPIN_MODE"),
        fn("pull(pull=None)", "int", "MCP23009ACTIVELOWPIN_PULL"),
        attr("pin_number", "int", "property", "MCP23009ACTIVELOWPIN_PIN_NUMBER")
    ];

    typeTree.MCP23009Config = [
        fn("set_seqop()", null), fn("clear_seqop()", null), fn("has_seqop()", "bool"),
        fn("set_odr()", null), fn("clear_odr()", null), fn("has_odr()", "bool"),
        fn("set_intpol()", null), fn("clear_intpol()", null), fn("has_intpol()", "bool"),
        fn("set_intcc()", null), fn("clear_intcc()", null), fn("has_intcc()", "bool"),
        fn("get_register_value()", "int")
    ];

    // ----------------------------------------------------------------------
    // vl53l1x
    // ----------------------------------------------------------------------

    tree.vl53l1x = [
        ...cls("VL53L1X(i2c, address=VL53L1X_I2C_DEFAULT_ADDR)", "vl53l1x")
    ];

    typeTree.VL53L1X = [
        fn("device_id()", "int"), fn("reset()", null), fn("power_off()", null), fn("power_on()", null),
        fn("start_ranging()", null), fn("stop_ranging()", null), fn("data_ready()", "bool"),
        // 0 when the measure is not valid; range_status() then tells why (0 = valid).
        fn("distance_mm()", "int"), fn("range_status()", "int"), fn("read()", "int")
    ];

    // ----------------------------------------------------------------------
    // steami
    // ----------------------------------------------------------------------

    // Methods of steami.handle.Handle, shared by every function class.
    const handleMethods = {
        "begin()": "bool", "is_available()": "bool", "status()": "str", "error()": "str", "chip()": "str"
    };
    // Function classes: constructor, then methods (signature: return type).
    const steamiFunctions = {
        "Temperature()": { "read()": "float", "set_offset(offset_c)": null },
        "Humidity()": { "read()": "float", "dew_point()": "float" },
        "Pressure()": { "read()": "float", "altitude(sea_level_hpa=1013.25)": "float" },
        "Distance()": { "read()": "int", "cm()": "float" },
        "Battery()": {
            "percent()": "int", "capacity()": "int", "full_capacity()": "int", "voltage()": "float",
            "current()": "int", "is_charging()": "bool", "health()": "int", "temperature()": "float",
            "minutes_left()": "int"
        },
        "Accelerometer()": {
            "read()": "Vector", "x()": "float", "y()": "float", "z()": "float", "strength()": "float",
            "is_shaken(threshold_g=2)": "bool", "is_falling(threshold_g=0.3)": "bool", "orientation()": "str"
        },
        "Gyroscope()": { "read()": "Vector", "x()": "float", "y()": "float", "z()": "float" },
        "Magnetometer()": {
            "read()": "Vector", "x()": "float", "y()": "float", "z()": "float", "strength()": "float",
            "calibrate(seconds=12, save=False)": "bool"
        },
        "Compass()": {
            "heading()": "float", "heading_tilt_compensated()": "float", "direction()": "str",
            "calibrate(seconds=12, save=False)": "bool", "set_declination(deg)": null
        },
        "Light()": { "read()": "int" },
        "Proximity()": { "read()": "int", "is_near(threshold_mm=100)": "bool" },
        "Color()": { "read()": "tuple", "red()": "int", "green()": "int", "blue()": "int", "rgb()": "tuple" },
        "Gesture()": { "read(timeout_ms=0)": "str", "name(direction)": "str" },
        "Buttons()": {
            "is_pressed(name)": "bool", "was_pressed(name)": "bool", "was_released(name)": "bool",
            "get_presses(name)": "int", "wait_for_press(timeout_ms=None)": "str"
        },
        "Pad(pad)": { "set_input(pullup=True)": null, "set_output()": null, "read()": "int", "write(value)": null },
        "UsbFile()": { "set_name(name, ext=\"CSV\")": "bool", "write_line(text)": "bool", "is_empty()": "bool", "clear()": "bool" },
        "Microphone()": {
            "end()": null, "read()": "float", "dbfs()": "float", "peak()": "int", "is_loud(threshold_db=70)": "bool",
            "level_ready()": "bool", "set_window(ms)": null, "window()": "int", "set_offset(db)": null,
            "offset()": "float", "set_volume(v)": "bool", "volume()": "int", "frequency(min_db=50)": "float",
            "readinto(buf)": "int"
        },
        "Radio()": {
            "name()": "str", "advertise(name=None, value=None, size=2)": null, "set_interval(ms=_INTERVAL_MS)": null,
            "stop_advertising()": null, "set_group(group)": null, "send(text)": null,
            "send_value(name, value)": null, "show_activity(screen, on=True)": null, "sending()": "bool",
            "receive()": "tuple", "listen(on=True)": null, "scan(duration_ms)": "int",
            "devices(prefix=\"\")": "list", "rssi(name)": "int", "value(name)": null, "received(name)": "bool",
            "set_max_age(ms=_MAX_AGE_MS)": null, "end()": null
        },
        "Screen()": {
            "text_height(scale=1)": "int", "text_width(text, scale=1)": "int", "u(v)": "int",
            "title(text, color=GRAY)": null,
            "value(val, unit=None, at=\"CENTER\", label=None, color=WHITE, scale=2, y_offset=0)": null,
            "subtitle(*lines, color=DARK)": null, "bar(val, max_val=100, y_offset=0, color=LIGHT)": null,
            "gauge(val, min_val=0, max_val=100, color=LIGHT, arc_width=None)": null,
            "graph(data, min_val=0, max_val=100, color=LIGHT)": null, "menu(items, selected=0, color=WHITE)": null,
            "compass(heading, color=LIGHT)": null, "watch(hours, minutes, seconds=0, color=LIGHT)": null,
            "face(expression, compact=False, color=(255, 255, 0))": null, "text(text, at=\"CENTER\", color=WHITE, scale=1)": null,
            "line(x1, y1, x2, y2, color=WHITE)": null, "circle(x, y, r, color=WHITE, fill=False)": null,
            "rect(x, y, w, h, color=WHITE, fill=False)": null,
            "triangle(x0, y0, x1, y1, x2, y2, color=WHITE, fill=False)": null,
            "arc(cx, cy, r, start_deg, sweep_deg, color=WHITE, width=1)": null, "pixel(x, y, color=WHITE)": null,
            "clear(color=BLACK)": null, "show()": null,
            "scroll(text, delay_ms=80, color=None)": null
        }
    };
    // Constants and properties of the function classes (name: type).
    const steamiAttributes = {
        Gesture: { NONE: "str", LEFT: "str", RIGHT: "str", UP: "str", DOWN: "str", NEAR: "str", FAR: "str" },
        Screen: {
            CHAR_W: "int", CHAR_H: "int", width: "int", height: "int", center: "tuple", radius: "int",
            max_chars: "int", k: "int"
        }
    };
    // Classes of constants (steami.const), whose values are texts.
    const steamiConstants = {
        Release: ["UNKNOWN", "V1A", "V1B", "V1C", "V1AB"],
        Chip: [
            "BME280", "WSEN_HIDS", "WSEN_PADS", "APDS9960", "VL53L1X", "ISM330DL", "LIS2MDL", "BQ27441",
            "MCP23009E", "SSD1327", "GC9A01", "IMP34DT05", "DAPLINK"
        ],
        Function: [
            "TEMPERATURE", "HUMIDITY", "PRESSURE", "DISTANCE", "ACCELEROMETER", "GYROSCOPE", "MAGNETOMETER",
            "COMPASS", "LIGHT", "PROXIMITY", "COLOR", "GESTURE", "BATTERY", "BUTTONS", "PADS", "USB_FILE",
            "SCREEN", "MICROPHONE"
        ],
        Status: ["OK", "NOT_STARTED", "NOT_RESPONDING", "NOT_ON_THIS_BOARD", "UNKNOWN_BOARD", "NO_MEMORY"],
        Origin: ["NONE", "FORCED", "CONFIG", "PROBE"]
    };
    // The shared board instance Steami (steami.board._Board).
    const boardMethods = {
        "begin(release=None)": "str", "end()": null, "release()": "str", "release_name()": "str",
        "origin()": "str", "revision()": "int", "is_prototype()": "bool", "schematic_index()": "int",
        "is_v1c()": "bool", "is_v1ab()": "bool", "has(function)": "bool", "print_info()": null,
        "set_logger(fn)": null, "last_error()": "str", "report(who, code, detail)": null,
        "i2c()": "I2C@machine", "config()": null, "claim(chip)": "str", "calibrated(chip)": "bool",
        "calibrate(chip)": "bool", "display()": null, "bme280()": null, "wsen_hids()": null,
        "wsen_pads()": null, "apds9960()": null, "vl53l1x()": null, "ism330dl()": null, "lis2mdl()": null,
        "bq27441()": null, "mcp23009e()": null, "daplink_bridge()": null, "daplink_flash()": null,
        "imp34dt05()": null
    };

    tree.steami = [
        fn("tone(frequency, duration_ms=0)", null),
        fn("no_tone()", null),
        fn("key_from_text(text)", "tuple"),
        { value: "Steami", meta: "steami", returns: "Steami" },
        ...["P24", "P25", "P28", "P29"].map((pad) => attr("PAD_" + pad, "int")),
        ...cls("Vector(x, y, z)", "steami"),
        ...cls("Led()", "steami")
    ];
    typeTree.Steami = Object.entries(boardMethods).map(([signature, returns]) => fn(signature, returns));
    typeTree.Vector = ["x", "y", "z"].map((name) => attr(name, "float", "property"));
    typeTree.Led = [
        ...["RED", "GREEN", "BLUE"].map((name) => attr(name, "str")),
        fn("on(color)", null), fn("off(color=None)", null), fn("toggle(color)", null)
    ];
    for (const [constructor, methods] of Object.entries(steamiFunctions)) {
        const name = constructor.slice(0, constructor.indexOf("("));
        tree.steami.push(...cls(constructor, "steami"));
        typeTree[name] = [
            ...Object.entries(steamiAttributes[name] || {}).map(([value, returns]) => attr(value, returns)),
            ...Object.entries({ ...handleMethods, ...methods }).map(([signature, returns]) => fn(signature, returns))
        ];
    }
    for (const [name, values] of Object.entries(steamiConstants)) {
        // No constructor entry: "returns" lets the editor complete "Release.".
        tree.steami.push({ value: name, meta: "steami", kind: "class", returns: name });
        typeTree[name] = values.map((value) => attr(value, "str"));
    }

    return { tree, typeTree, decorators };
};
