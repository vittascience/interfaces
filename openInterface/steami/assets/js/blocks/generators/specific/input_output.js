/** @fileoverview STeaMi button and buzzer generators. */

Blockly.Python.io_steami_onSwitchButtonState = function (block) {
    const button = block.getFieldValue("SWITCH").replace(/_BUTTON$/, "");
    const released = block.getFieldValue("STATE") === "RELEASED";
    const condition = steamiInstance("Buttons") + `.is_pressed('${button}')`;
    const branch = Blockly.Python.statementToCode(block, "DO") || Blockly.Python.PASS;
    return `if ${released ? "not " : ""}${condition}:` + NEWLINE + branch;
};

Blockly.Python.io_steami_buttonPressed = (block) =>
    steamiReading("Buttons", `is_pressed('${block.getFieldValue("BUTTON")}')`);

Blockly.Python.io_steami_buttonWasPressed = (block) =>
    steamiReading("Buttons", `was_pressed('${block.getFieldValue("BUTTON")}')`);

// Empty timeout: wait_for_press() waits without end (steamicc/interfaces#164).
Blockly.Python.io_steami_waitForButton = (block) =>
    steamiReading("Buttons", `wait_for_press(${steamiValue(block, "TIMEOUT", "")})`);

Blockly.Python.io_steami_tone = function (block) {
    steamiImport("tone");
    const frequency = steamiValue(block, "FREQ", "440");
    const duration = steamiValue(block, "DURATION", "0");
    return `tone(int(${frequency}), int(${duration}))` + NEWLINE;
};

Blockly.Python.io_steami_noTone = function () {
    steamiImport("no_tone");
    return "no_tone()" + NEWLINE;
};

Blockly.Python.io_steami_ticksDiff = function (block) {
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    const end = steamiValue(block, 'END', 'None');
    const start = steamiValue(block, 'START', 'None');
    return [`utime.ticks_diff(${end}, ${start})`, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python.io_steami_release = function () {
    steamiImport("Steami");
    return ["Steami.release_name()", Blockly.Python.ORDER_ATOMIC];
};

function steamiPad(block) {
    const pin = block.getFieldValue("PAD");
    steamiImport("Pad");
    steamiImport(pin);
    const instance = "steami_" + pin.toLowerCase();
    Blockly.Python.addInit(instance, `${instance} = Pad(${pin})`);
    return instance;
}

Blockly.Python.io_steami_padInput = (block) =>
    steamiPad(block) + ".set_input(" + block.getFieldValue("PULLUP") + ")" + NEWLINE;
Blockly.Python.io_steami_padOutput = (block) => steamiPad(block) + ".set_output()" + NEWLINE;
Blockly.Python.io_steami_padRead = (block) => [steamiPad(block) + ".read()", Blockly.Python.ORDER_ATOMIC];
Blockly.Python.io_steami_padWrite = (block) =>
    steamiPad(block) + ".write(" + steamiValue(block, "VALUE", "0") + ")" + NEWLINE;

Blockly.Python.io_steami_buttonWasReleased = (block) =>
    steamiReading("Buttons", `was_released('${block.getFieldValue("BUTTON")}')`);

Blockly.Python.io_steami_buttonPressCount = (block) =>
    steamiReading("Buttons", `get_presses('${block.getFieldValue("BUTTON")}')`);

const STEAMI_BUTTON_METHODS = new Set(["is_pressed", "was_pressed", "was_released"]);

Blockly.Python.io_steami_buttonStateDynamic = (block) => {
    const method = block.getFieldValue("METHOD");
    const safeMethod = STEAMI_BUTTON_METHODS.has(method) ? method : "is_pressed";
    return steamiReading("Buttons", `${safeMethod}(${steamiValue(block, "BUTTON", "'A'")})`);
};

Blockly.Python.io_steami_buttonPressCountDynamic = (block) =>
    steamiReading("Buttons", `get_presses(${steamiValue(block, "BUTTON", "'A'")})`);

Blockly.Python.io_steami_hasFunction = function (block) {
    steamiImport("Steami");
    steamiImport("Function");
    return [`Steami.has(Function.${block.getFieldValue("FUNCTION")})`, Blockly.Python.ORDER_ATOMIC];
};

const STEAMI_HANDLE_CLASSES = new Set([
    "Temperature", "Humidity", "Pressure", "Distance", "Proximity", "Battery",
    "Accelerometer", "Gyroscope", "Magnetometer", "Compass", "Light", "Color",
    "Gesture", "Buttons", "Microphone", "Screen", "UsbFile"
]);
const STEAMI_HANDLE_INFO_METHODS = new Set(["chip", "error"]);
const STEAMI_CHIPS = new Set([
    "BME280", "WSEN_HIDS", "WSEN_PADS", "APDS9960", "VL53L1X", "ISM330DL",
    "LIS2MDL", "BQ27441", "MCP23009E", "SSD1327", "GC9A01", "IMP34DT05", "DAPLINK"
]);
const STEAMI_STATUSES = new Set([
    "OK", "NOT_STARTED", "NOT_RESPONDING", "NOT_ON_THIS_BOARD", "UNKNOWN_BOARD", "NO_MEMORY"
]);

Blockly.Python.io_steami_handleInfo = function (block) {
    const cls = block.getFieldValue("HANDLE");
    const info = block.getFieldValue("INFO");
    const safeCls = STEAMI_HANDLE_CLASSES.has(cls) ? cls : "Screen";
    const safeInfo = STEAMI_HANDLE_INFO_METHODS.has(info) ? info : "chip";
    return steamiReading(safeCls, `${safeInfo}()`);
};

// The screen begins in its init: the statement block starts the other functions.
Blockly.Python.io_steami_handleBegin = function (block) {
    const cls = block.getFieldValue("HANDLE");
    const safeCls = STEAMI_HANDLE_CLASSES.has(cls) && cls !== "Screen" ? cls : "Temperature";
    return steamiInstance(safeCls) + ".begin()" + NEWLINE;
};

Blockly.Python.io_steami_handleBeginStatus = function (block) {
    const cls = block.getFieldValue("HANDLE");
    return steamiReading(STEAMI_HANDLE_CLASSES.has(cls) ? cls : "Temperature", "begin()");
};

// The pin declared as the digital read block declares it, with its pull-up
// resistor: one declaration per pin (same init key as the digital read block).
Blockly.Python.io_steami_readDigitalPinPullUp = function (block) {
    const pins = Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()];
    const pin = block.getFieldValue("PIN") || pins[0][1];
    const pinName = (pins.find((p) => p[1] == pin) || pins[0])[0].toLowerCase();
    Blockly.Python.addImport("machine", IMPORT_MACHINE);
    Blockly.Python.addInit(pin + "_IN", `${pinName} = machine.Pin(${pin}, machine.Pin.IN, machine.Pin.PULL_UP)`);
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_steami_boardBegin = function () {
    steamiImport("Steami");
    return "Steami.begin()" + NEWLINE;
};

Blockly.Python.io_steami_boardIsV1c = function () {
    steamiImport("Steami");
    return ["Steami.is_v1c()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_steami_chip = function (block) {
    steamiImport("Chip");
    const chip = block.getFieldValue("CHIP");
    return [`Chip.${STEAMI_CHIPS.has(chip) ? chip : "BME280"}`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.io_steami_status = function (block) {
    steamiImport("Status");
    const status = block.getFieldValue("STATUS");
    return [`Status.${STEAMI_STATUSES.has(status) ? status : "OK"}`, Blockly.Python.ORDER_ATOMIC];
};

// With CHIP left empty, the default chip needs its import too.
function steamiClaimedChip(block) {
    steamiImport("Steami");
    const chip = Blockly.Python.valueToCode(block, "CHIP", Blockly.Python.ORDER_NONE);
    if (chip) return chip;
    steamiImport("Chip");
    return "Chip.BME280";
}

Blockly.Python.io_steami_boardClaim = function (block) {
    return `Steami.claim(${steamiClaimedChip(block)})` + NEWLINE;
};

Blockly.Python.io_steami_boardClaimStatus = function (block) {
    return [`Steami.claim(${steamiClaimedChip(block)})`, Blockly.Python.ORDER_ATOMIC];
};

// The board report and its configuration zone (steamicc/interfaces#157).
Blockly.Python.io_steami_printInfo = function () {
    steamiImport("Steami");
    return "Steami.print_info()" + NEWLINE;
};

Blockly.Python.io_steami_boardRevision = function () {
    steamiImport("Steami");
    return ["Steami.revision()", Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python.io_steami_boardOrigin = function () {
    steamiImport("Steami");
    return ["Steami.origin()", Blockly.Python.ORDER_FUNCTION_CALL];
};

// The configuration zone of the DAPLink chip, through Steami.config() (steami_config of the library): None without
// a zone, so each block goes through a helper function (FUNCTIONS_STEAMI) rather than call it directly.
Blockly.Python.io_steami_boardName = function () {
    steamiImport("Steami");
    Blockly.Python.addFunction("steami_board_name", FUNCTIONS_STEAMI.BOARD_NAME);
    return ["steami_board_name()", Blockly.Python.ORDER_FUNCTION_CALL];
};

// The zone is read again before the write, so that a failed read cannot erase the calibrations: load_strict()
// raises, where load() would give an empty zone that save() writes back.
Blockly.Python.io_steami_setBoardName = function (block) {
    steamiImport("Steami");
    Blockly.Python.addFunction("steami_set_board_name", FUNCTIONS_STEAMI.SET_BOARD_NAME);
    return `steami_set_board_name(${steamiTextArg(block, "NAME")})` + NEWLINE;
};

Blockly.Python.io_steami_calibrationStored = function (block) {
    steamiImport("Steami");
    Blockly.Python.addFunction("steami_calibration_stored", FUNCTIONS_STEAMI.CALIBRATION_STORED);
    return [`steami_calibration_stored('${block.getFieldValue("SENSOR")}')`, Blockly.Python.ORDER_FUNCTION_CALL];
};

// The addresses answering on a bus: the internal one shared with the steami
// classes, or the external one the Grove blocks declare.
Blockly.Python.io_steami_i2cScan = function (block) {
    if (block.getFieldValue("BUS") === "EXT") {
        Blockly.Python.addImport("machine", IMPORT_MACHINE);
        Blockly.Python.addInit("steami_external_i2c", 'steami_external_i2c = machine.I2C("I2CEXT", freq=100000)');
        return ["steami_external_i2c.scan()", Blockly.Python.ORDER_FUNCTION_CALL];
    }
    steamiImport("Steami");
    return ["Steami.i2c().scan()", Blockly.Python.ORDER_FUNCTION_CALL];
};

// Runs a text as Python code. A text typed in the block goes through the usual text writer, which escapes its quotes,
// backslashes and line breaks (the kit's injection text has an apostrophe and a line break) and uses quotation marks
// when the text holds apostrophes. The micro:bit block raises a global flag instead, which writes the text between
// quotation marks without any escape and stays raised when the code is not a typed text.
Blockly.Python.io_steami_exec = function (block) {
    const code = Blockly.Python.valueToCode(block, "CODE", Blockly.Python.ORDER_NONE) || "''";
    return `exec(${code})` + NEWLINE;
};
