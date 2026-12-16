/** @fileoverview STeaMi screen generators. */

function steamiScreenCoordinates(block, screen, ...inputs) {
    return inputs.map((input) => `${screen}.u(${steamiValue(block, input, "0")})`).join(", ");
}

// The optional colour input of a drawing (steamicc/interfaces#151): empty, the
// call keeps the library's default colour and its code is the one written
// before the input existed.
function steamiColorKeyword(block) {
    const color = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE);
    return color ? `, color=${color}` : "";
}

// The « plein » box of the rectangle and the circle: unticked, nothing is
// written (fill=False is the library default).
function steamiFillKeyword(block) {
    return block.getFieldValue("FILL") === "TRUE" ? ", fill=True" : "";
}

Blockly.Python.display_steami_addOledText = function (block) {
    const screen = steamiInstance("Screen");
    const text = steamiTextArg(block, "TEXT");
    const at = steamiScreenCoordinates(block, screen, "X", "Y");
    return `${screen}.text(${text}, at=(${at})${steamiColorKeyword(block)})` + NEWLINE + `${screen}.show()` + NEWLINE;
};

Blockly.Python.display_steami_setOledPixel = function (block) {
    const screen = steamiInstance("Screen");
    const state = steamiValue(block, "STATE", "0");
    const at = steamiScreenCoordinates(block, screen, "X", "Y");
    const color = `((255, 255, 255) if (${state}) else (0, 0, 0))`;
    return `${screen}.pixel(${at}, ${color})` + NEWLINE + `${screen}.show()` + NEWLINE;
};

Blockly.Python.display_steami_drawOledLine = function (block) {
    const screen = steamiInstance("Screen");
    const coords = steamiScreenCoordinates(block, screen, "XA", "YA", "XB", "YB");
    return `${screen}.line(${coords}${steamiColorKeyword(block)})` + NEWLINE + `${screen}.show()` + NEWLINE;
};

// A clear() only fills the frame in memory: the "clear screen" and "background"
// blocks add a show() unless the screen is surely refreshed right after them.
// That show() would otherwise send a blank frame before the next one: the
// screen flickers (steamicc/interfaces#101).
//
// The next blocks are walked as a small must-reach analysis with three states:
// - SHOWS: every path refreshes the screen before it can wait or leave;
// - FALLTHROUGH: every path runs on to the next block, nothing shown yet;
// - ABORT: a path may wait, loop with no end, leave (return, break, raise) or
//   run unknown code: the cleared screen would stay hidden meanwhile.
const STEAMI_SHOWS = "shows";
const STEAMI_FALLTHROUGH = "fallthrough";
const STEAMI_ABORT = "abort";

// Value blocks that wait for the user, a sensor or the USB flash. The few
// milliseconds a first reading may take (begin() on first use) do not count.
const STEAMI_BLOCKING_VALUES = new Set([
    "io_steami_waitForButton",
    "sensors_steami_gestureTimeout",
    "sensors_steami_compassCalibrationOk",
    "sensors_steami_magnetometerCalibrationOk",
    "communication_steami_usb_nameOk",
    "communication_steami_usb_clearOk",
]);

// Values made of code the blocks do not know (raw expressions, generic calls).
const STEAMI_UNKNOWN_VALUE = /^(untranslatable_expression|call_expression)/;

// Blocks that draw and show at once.
const STEAMI_SELF_SHOWING = new Set([
    "display_steami_addOledText",
    "display_steami_setOledPixel",
    "display_steami_drawOledLine",
]);

// Statements that neither wait nor leave: computations and one-shot outputs
// (a print takes a few milliseconds on the serial port, as a sensor reading).
// Every other display_steami_* statement only draws in the frame.
const STEAMI_STRAIGHT_STATEMENTS = new Set([
    "variables_set",
    "variables_increment",
    "communication_serialWrite",
    "math_change",
    "lists_setIndex",
    "lists_append",
    "lists_reverse",
    "lists_sort",
    "lists_getIndex",
    "text_append",
    "text_comment",
    "comment_docstrings",
    "controls_pass_statements",
    "io_initChronometer",
    "io_steami_tone",
    "io_steami_noTone",
    "io_steami_padInput",
    "io_steami_padOutput",
    "io_steami_padWrite",
]);

// Blocks that run their DO branch when an event is polled, as an if without else: the button states and the
// radio messages (their helper only reads the messages already heard, it does not wait).
const STEAMI_EVENT_BLOCKS = new Set([
    "io_steami_onSwitchButtonState",
    "communication_steami_radio_onStringReceived",
    "communication_steami_radio_onNumberReceived",
    "communication_steami_radio_onValueReceived",
]);

// Loops that end: they may run zero times, so they never show for sure.
const STEAMI_FINITE_LOOPS = new Set(["controls_repeat", "controls_for", "controls_forEach"]);

// Screen methods that only draw in the frame, as raw code keeps them (ex: a
// colour the blocks cannot express).
const STEAMI_SCREEN_DRAWING = "title|subtitle|value|gauge|bar|graph|menu|compass|watch|face|text|pixel|line|circle|rect|triangle|arc|clear";

// A call to a function of the program is trusted not to wait in the values
// of a screen block only, as before (ex: `une_decimale(...)` in the value of
// the weather station); elsewhere, as unknown code, it may wait.
function steamiHasBlockingValue(block) {
    const trustsCalls = block.type.startsWith("display_steami_");
    return block.inputList.some((input) => {
        if (input.connection?.type !== Blockly.ConnectionType.INPUT_VALUE) return false;
        const target = input.connection.targetBlock();
        return target && target.getDescendants(false).some((b) => STEAMI_BLOCKING_VALUES.has(b.type)
            || STEAMI_UNKNOWN_VALUE.test(b.type) || (!trustsCalls && b.type.startsWith("procedures_call")));
    });
}

// The names raw code gives to the screen of the blocks: steami_screen, and the
// program's variable that code-to-blocks rewrites into `ecran = steami_screen`.
function steamiScreenNames(workspace) {
    const names = new Set(["steami_screen"]);
    for (const raw of workspace.getBlocksByType("untranslatable_block", false)) {
        const alias = (raw.getFieldValue("CODE") || "").trim().match(/^([A-Za-z_]\w*)\s*=\s*steami_screen$/);
        if (alias && raw.isEnabled()) names.add(alias[1]);
    }
    return names;
}

// One raw line calling the screen of the blocks, with no call in its arguments.
function steamiRawScreenCall(block) {
    const call = (block.getFieldValue("CODE") || "").trim()
        .match(new RegExp(`^([A-Za-z_]\\w*)\\.(show|${STEAMI_SCREEN_DRAWING})\\(([^()\\n;]*)\\)$`));
    if (!call || !steamiScreenNames(block.workspace).has(call[1])) return STEAMI_ABORT;
    if (call[2] === "show") return call[3].trim() === "" ? STEAMI_SHOWS : STEAMI_ABORT;
    return STEAMI_FALLTHROUGH;
}

function steamiBranches(block) {
    if (STEAMI_EVENT_BLOCKS.has(block.type)) return {names: ["DO"], exhaustive: false};
    const names = [];
    for (let i = 0; block.getInput("IF" + i); i++) names.push("DO" + i);
    const exhaustive = Boolean(block.getInput("ELSE"));
    if (exhaustive) names.push("ELSE");
    return {names, exhaustive};
}

function steamiAnalyzeBlock(block) {
    if (steamiHasBlockingValue(block)) return STEAMI_ABORT;
    const type = block.type;
    // A clear or a background is shown too: by its own show(), or by the show
    // that surely follows it.
    // scroll() flushes only the rows of its line and blocks until the text has passed: it does not show what is
    // drawn before it, and a show that would come after it comes too late for that. Like a wait.
    if (type === "display_steami_scroll") return STEAMI_ABORT;
    if (type === "display_steami_show" || type === "display_steami_clearOledScreen"
        || type === "display_steami_setOledBackground" || STEAMI_SELF_SHOWING.has(type)) return STEAMI_SHOWS;
    if (type.startsWith("display_steami_") || STEAMI_STRAIGHT_STATEMENTS.has(type)) return STEAMI_FALLTHROUGH;
    if (type === "untranslatable_block") return steamiRawScreenCall(block);
    if (type === "controls_if" || STEAMI_EVENT_BLOCKS.has(type)) {
        const {names, exhaustive} = steamiBranches(block);
        const states = names.map((name) => steamiAnalyzeChain(block.getInputTargetBlock(name)));
        if (states.includes(STEAMI_ABORT)) return STEAMI_ABORT;
        // A missing else runs on: only every branch of an if/else shows for sure.
        return exhaustive && states.every((state) => state === STEAMI_SHOWS) ? STEAMI_SHOWS : STEAMI_FALLTHROUGH;
    }
    if (STEAMI_FINITE_LOOPS.has(type)) {
        // Each turn reaches its end or a show (then the screen is up to date).
        return steamiAnalyzeChain(block.getInputTargetBlock("DO")) === STEAMI_ABORT ? STEAMI_ABORT : STEAMI_FALLTHROUGH;
    }
    return STEAMI_ABORT;
}

function steamiAnalyzeChain(first) {
    for (let block = first; block; block = block.getNextBlock()) {
        // Blockly generates no code for a disabled block and runs on with the next one.
        if (!block.isEnabled()) continue;
        const state = steamiAnalyzeBlock(block);
        if (state !== STEAMI_FALLTHROUGH) return state;
    }
    return STEAMI_FALLTHROUGH;
}

// True when the screen is surely shown after this block, before the program
// can wait or leave. A chain that runs to the end of an if branch goes on
// after the if: the show may follow it there.
function steamiShowFollows(block) {
    let state = steamiAnalyzeChain(block.getNextBlock());
    for (let inner = block; state === STEAMI_FALLTHROUGH;) {
        // The block holding this chain in one of its statement inputs. Out of a
        // loop, a function or the program, the show would come too late.
        const parent = inner.getSurroundParent();
        if (!parent || (parent.type !== "controls_if" && !STEAMI_EVENT_BLOCKS.has(parent.type))) break;
        state = steamiAnalyzeChain(parent.getNextBlock());
        inner = parent;
    }
    return state === STEAMI_SHOWS;
}

Blockly.Python.display_steami_clearOledScreen = function (block) {
    const screen = steamiInstance("Screen");
    if (steamiShowFollows(block)) {
        return `${screen}.clear()` + NEWLINE;
    }
    return `${screen}.clear()` + NEWLINE + `${screen}.show()` + NEWLINE;
};

Blockly.Python.display_steami_setOledBackground = function (block) {
    const screen = steamiInstance("Screen");
    const color = block.getFieldValue("BACKGROUND") === "1" ? "(255, 255, 255)" : "(0, 0, 0)";
    if (steamiShowFollows(block)) {
        return `${screen}.clear(${color})` + NEWLINE;
    }
    return `${screen}.clear(${color})` + NEWLINE + `${screen}.show()` + NEWLINE;
};

Blockly.Python.display_steami_circle = function (block) {
    const screen = steamiInstance("Screen");
    const coords = steamiScreenCoordinates(block, screen, "X", "Y", "RADIUS");
    return `${screen}.circle(${coords}${steamiColorKeyword(block)}${steamiFillKeyword(block)})` + NEWLINE;
};

Blockly.Python.display_steami_rectangle = function (block) {
    const screen = steamiInstance("Screen");
    const coords = steamiScreenCoordinates(block, screen, "X", "Y", "WIDTH", "HEIGHT");
    return `${screen}.rect(${coords}${steamiColorKeyword(block)}${steamiFillKeyword(block)})` + NEWLINE;
};

Blockly.Python.display_steami_show = () => steamiInstance("Screen") + ".show()" + NEWLINE;

Blockly.Python.display_steami_title = function (block) {
    const screen = steamiInstance("Screen");
    return `${screen}.title(${steamiTextArg(block, "TEXT")})` + NEWLINE;
};

// Like the micro:bit's display.scroll(): str() around anything that is not a text. The method flushes the
// middle band itself and blocks until the text has left the screen (no show() of its own to add).
Blockly.Python.display_steami_scroll = function (block) {
    const screen = steamiInstance("Screen");
    return `${screen}.scroll(${steamiTextArg(block, "TEXT")})` + NEWLINE;
};

// The label is optional (steamicc/interfaces#164): empty, nothing is written,
// and the value keeps the code written before the input existed.
Blockly.Python.display_steami_value = function (block) {
    const screen = steamiInstance("Screen");
    const value = steamiValue(block, "VALUE", "0");
    const label = block.getInputTargetBlock("LABEL") ? `, label=${steamiTextArg(block, "LABEL")}` : "";
    return `${screen}.value(${value}, unit=${steamiTextArg(block, "UNIT")}${label}${steamiColorKeyword(block)})` + NEWLINE;
};

Blockly.Python.display_steami_gauge = function (block) {
    const screen = steamiInstance("Screen");
    const value = steamiValue(block, "VALUE", "0");
    const min = steamiValue(block, "MIN", "0");
    const max = steamiValue(block, "MAX", "100");
    return `${screen}.gauge(${value}, ${min}, ${max}${steamiColorKeyword(block)})` + NEWLINE;
};

Blockly.Python.display_steami_bar = function (block) {
    const screen = steamiInstance("Screen");
    const value = steamiValue(block, "VALUE", "0");
    const max = steamiValue(block, "MAX", "100");
    return `${screen}.bar(${value}, ${max})` + NEWLINE;
};

function steamiLed(block, method) {
    const led = steamiInstance("Led");
    const color = block.getFieldValue("COLOR");
    return `${led}.${method}(${color === "ALL" ? "" : "Led." + color})` + NEWLINE;
}

Blockly.Python.display_steami_ledOn = (block) => steamiLed(block, "on");
Blockly.Python.display_steami_ledOff = (block) => steamiLed(block, "off");
Blockly.Python.display_steami_ledToggle = (block) => steamiLed(block, "toggle");

// The colour from a value (a variable, a parameter, the LED colour block).
function steamiLedDynamic(block, method) {
    const led = steamiInstance("Led");
    return `${led}.${method}(${steamiValue(block, "COLOR", "Led.RED")})` + NEWLINE;
}

Blockly.Python.display_steami_ledOnDynamic = (block) => steamiLedDynamic(block, "on");
Blockly.Python.display_steami_ledOffDynamic = (block) => steamiLedDynamic(block, "off");
Blockly.Python.display_steami_ledToggleDynamic = (block) => steamiLedDynamic(block, "toggle");

const STEAMI_LED_COLORS = new Set(["RED", "GREEN", "BLUE"]);

Blockly.Python.display_steami_ledColor = function (block) {
    steamiImport("Led");
    const color = block.getFieldValue("COLOR");
    return [`Led.${STEAMI_LED_COLORS.has(color) ? color : "RED"}`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.display_steami_subtitle = function (block) {
    const screen = steamiInstance("Screen");
    // A plain text block's field may hold real newlines (multi-line subtitle).
    // quote_ turns them into line continuations and a triple-quoted literal
    // would get Blockly's indentation inside the string: emit a one-line
    // literal with escaped newlines instead.
    const target = block.getInputTargetBlock("TEXT");
    if (target && target.type === "text") {
        const raw = target.getFieldValue("TEXT")
            .replace(/\\/g, "\\\\")
            .replace(/\r/g, "\\r")
            .replace(/\n/g, "\\n");
        // Same quoting as Python's repr(), like the normalizer's ast.unparse.
        const literal = !raw.includes("'") ? `'${raw}'`
            : !raw.includes('"') ? `"${raw}"` : `'${raw.replace(/'/g, "\\'")}'`;
        // The split is only needed when the literal holds several lines.
        return target.getFieldValue("TEXT").includes("\n")
            ? `${screen}.subtitle(*str(${literal}).split('\\n'))` + NEWLINE
            : `${screen}.subtitle(${literal})` + NEWLINE;
    }
    const text = steamiValue(block, "TEXT", "''");
    return `${screen}.subtitle(*str(${text}).split('\\n'))` + NEWLINE;
};

Blockly.Python.display_steami_graph = function (block) {
    const screen = steamiInstance("Screen");
    const data = steamiValue(block, "DATA", "[10, 20, 15, 30]");
    const min = steamiValue(block, "MIN", "0");
    const max = steamiValue(block, "MAX", "100");
    return `${screen}.graph(${data}, ${min}, ${max})` + NEWLINE;
};

Blockly.Python.display_steami_menu = function (block) {
    const screen = steamiInstance("Screen");
    const items = steamiValue(block, "ITEMS", "['A', 'B', 'C']");
    // The block counts from 1, the library from 0: written as the library names
    // it, `selected=choix` for `choix + 1`, `selected=1` for 2.
    const target = block.getInputTargetBlock("SELECTED");
    const one = (b) => b && b.type === "math_number" && Number(b.getFieldValue("NUM")) === 1;
    let selected;
    if (target && target.type === "math_number" && Number.isInteger(Number(target.getFieldValue("NUM")))) {
        selected = String(Number(target.getFieldValue("NUM")) - 1);
    } else if (target && target.type === "math_arithmetic" && target.getFieldValue("OP") === "ADD"
        && one(target.getInputTargetBlock("B")) && target.getInputTargetBlock("A")) {
        selected = Blockly.Python.valueToCode(target, "A", Blockly.Python.ORDER_NONE);
    } else {
        selected = `int(${steamiValue(block, "SELECTED", "1")}) - 1`;
    }
    return `${screen}.menu(${items}, selected=${selected})` + NEWLINE;
};

Blockly.Python.display_steami_compass = function (block) {
    const screen = steamiInstance("Screen");
    return `${screen}.compass(${steamiValue(block, "HEADING", "45")})` + NEWLINE;
};

Blockly.Python.display_steami_watch = function (block) {
    const screen = steamiInstance("Screen");
    const hours = steamiValue(block, "HOURS", "10");
    const minutes = steamiValue(block, "MINUTES", "30");
    const seconds = steamiValue(block, "SECONDS", "15");
    return `${screen}.watch(${hours}, ${minutes}, ${seconds})` + NEWLINE;
};

Blockly.Python.display_steami_face = function (block) {
    const screen = steamiInstance("Screen");
    const expression = block.getFieldValue("EXPRESSION");
    const compact = block.getFieldValue("SIZE");
    return `${screen}.face('${expression}', compact=${compact})` + NEWLINE;
};

Blockly.Python.display_steami_faceCustom = function (block) {
    const screen = steamiInstance("Screen");
    const expression = steamiValue(block, "EXPRESSION", "'happy'");
    const compact = steamiValue(block, "COMPACT", "False");
    return `${screen}.face(${expression}, compact=${compact})` + NEWLINE;
};

Blockly.Python.display_steami_textHeight = function (block) {
    const scale = steamiValue(block, "SCALE", "");
    return steamiReading("Screen", scale ? `text_height(${scale})` : "text_height()");
};

Blockly.Python.display_steami_textWidth = function (block) {
    const text = steamiValue(block, "TEXT", "''");
    const scale = steamiValue(block, "SCALE", "");
    return steamiReading("Screen", scale ? `text_width(${text}, ${scale})` : `text_width(${text})`);
};

Blockly.Python.display_steami_textPixels = function (block) {
    // Real pixels: unlike display_steami_addOledText, no u() scaling and no show().
    const screen = steamiInstance("Screen");
    const text = steamiTextArg(block, "TEXT");
    const x = steamiValue(block, "X", "0");
    const y = steamiValue(block, "Y", "0");
    return `${screen}.text(${text}, at=(${x}, ${y})${steamiColorKeyword(block)})` + NEWLINE;
};

Blockly.Python.display_steami_dimension = function (block) {
    const prop = block.getFieldValue("PROP");
    return steamiReading("Screen", ["width", "height", "radius", "max_chars"].includes(prop) ? prop : "width");
};

Blockly.Python.display_steami_center = () => steamiReading("Screen", "center");

Blockly.Python.display_steami_toPixels = function (block) {
    return steamiReading("Screen", `u(${steamiValue(block, "VALUE", "0")})`);
};

Blockly.Python.math_steami_intDivide = function (block) {
    const order = Blockly.Python.ORDER_MULTIPLICATIVE;
    const a = Blockly.Python.valueToCode(block, "A", order) || "0";
    const b = Blockly.Python.valueToCode(block, "B", order) || "1";
    return [`${a} // ${b}`, order];
};

// The code of a character: ord(c). A text longer than one character raises TypeError, as ord does.
Blockly.Python.text_steami_ord = function (block) {
    const char = Blockly.Python.valueToCode(block, "CHAR", Blockly.Python.ORDER_NONE) || "'a'";
    return [`ord(${char})`, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python.display_steami_triangle = function (block) {
    const screen = steamiInstance("Screen");
    const coords = steamiScreenCoordinates(block, screen, "X0", "Y0", "X1", "Y1", "X2", "Y2");
    const fill = block.getFieldValue("FILL");
    return `${screen}.triangle(${coords}${steamiColorKeyword(block)}, fill=${fill})` + NEWLINE;
};

Blockly.Python.display_steami_arc = function (block) {
    const screen = steamiInstance("Screen");
    const coords = steamiScreenCoordinates(block, screen, "X", "Y", "RADIUS");
    const start = steamiValue(block, "START", "0");
    const sweep = steamiValue(block, "SWEEP", "90");
    const width = steamiValue(block, "WIDTH", "1");
    return `${screen}.arc(${coords}, ${start}, ${sweep}, width=${screen}.u(${width}))` + NEWLINE;
};

const STEAMI_TEXT_POSITIONS = new Set(["CENTER", "N", "NE", "E", "SE", "S", "SW", "W", "NW"]);

// A text at a named position: the library centres it or puts it against an edge.
Blockly.Python.display_steami_textAt = function (block) {
    const screen = steamiInstance("Screen");
    const text = steamiTextArg(block, "TEXT");
    const at = block.getFieldValue("AT");
    return `${screen}.text(${text}, at='${STEAMI_TEXT_POSITIONS.has(at) ? at : "CENTER"}'${steamiColorKeyword(block)})` + NEWLINE;
};

// The colour constants of steami_screen, imported as a program imports them.
const STEAMI_SCREEN_COLORS = new Set(["WHITE", "LIGHT", "GRAY", "DARK", "BLACK", "RED", "GREEN", "BLUE", "YELLOW"]);

Blockly.Python.display_steami_screenColor = function (block) {
    const field = block.getFieldValue("COLOR");
    const color = STEAMI_SCREEN_COLORS.has(field) ? field : "WHITE";
    Blockly.Python.addImport("steami_screen_" + color, "from steami_screen import " + color);
    return [color, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.display_steami_screenColorRgb = function (block) {
    const r = steamiValue(block, "R", "0");
    const g = steamiValue(block, "G", "0");
    const b = steamiValue(block, "B", "0");
    return [`(${r}, ${g}, ${b})`, Blockly.Python.ORDER_ATOMIC];
};
