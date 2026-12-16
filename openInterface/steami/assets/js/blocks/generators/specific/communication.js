/**
 * @fileoverview Communication generators for STeaMi.
 */

// Serial write: no str() around text (literal, join, release name).
Blockly.Python.communication_serialWrite = function (block) {
    const text = steamiTextArg(block, "TEXT");
    let newlines = block.getFieldValue("NEWLINES");
    newlines = newlines === null ? 0 : parseInt(newlines);
    const suffix = newlines ? ` + '${"\\n".repeat(newlines)}'` : "";
    return `print(${text}${suffix})` + NEWLINE;
};

Blockly.Python.communication_steami_withOpen = function (block) {
    const path = steamiValue(block, 'PATH', 'None');
    const mode = steamiValue(block, 'MODE', '');
    const file = Blockly.Python.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
    const body = Blockly.Python.statementToCode(block, 'DO') || Blockly.Python.PASS;
    const args = mode ? `${path}, ${mode}` : path;
    return `with open(${args}) as ${file}:` + NEWLINE + body;
};

Blockly.Python.communication_steami_fileWrite = function (block) {
    const file = Blockly.Python.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
    const text = steamiValue(block, 'TEXT', "''");
    return `${file}.write(${text})` + NEWLINE;
};

// Legacy log blocks: no longer in the toolbox, still defined so that saved
// projects load. They write to the same USB drive file as the
// communication_steami_usb_* blocks, through steami.UsbFile.
function steamiLegacyLogFile() {
    const file = steamiInstance("UsbFile");
    Blockly.Python.addInit("steami_usbfile_legacy_name", `${file}.set_name('DATA', 'CSV')`);
    return file;
}

Blockly.Python.communication_log_setLabel = function (block) {
    const file = steamiLegacyLogFile();
    const items = [];
    for (let i = 0; i < block.itemCount_; i++) {
        items.push(`str(${steamiValue(block, "ADD" + i, "''")})`);
    }
    return `${file}.write_line(${items.join(" + ',' + ") || "''"})` + NEWLINE;
};

Blockly.Python.communication_log_addData = Blockly.Python.communication_log_setLabel;

Blockly.Python.communication_log_deleteLogs = () => steamiLegacyLogFile() + ".clear()" + NEWLINE;

Blockly.Python.communication_steami_usb_name = function (block) {
    const file = steamiInstance("UsbFile");
    const name = steamiValue(block, "NAME", "'DATA'");
    const ext = steamiValue(block, "EXT", "'CSV'");
    return `${file}.set_name(${name}, ${ext})` + NEWLINE;
};

Blockly.Python.communication_steami_usb_nameOk = function (block) {
    const name = steamiValue(block, "NAME", "'DATA'");
    const ext = steamiValue(block, "EXT", "'CSV'");
    return steamiReading("UsbFile", `set_name(${name}, ${ext})`);
};

Blockly.Python.communication_steami_usb_write = function (block) {
    const file = steamiInstance("UsbFile");
    return `${file}.write_line(str(${steamiValue(block, "TEXT", "''")}))` + NEWLINE;
};

Blockly.Python.communication_steami_usb_clear = () => steamiInstance("UsbFile") + ".clear()" + NEWLINE;

Blockly.Python.communication_steami_usb_clearOk = () => steamiReading("UsbFile", "clear()");

Blockly.Python.communication_steami_usb_isEmpty = () => steamiReading("UsbFile", "is_empty()");

// Bluetooth between boards: steami.Radio, one instance steami_radio.
// No name: advertise(value=...), the board's own name (Radio.name()). size=1
// only from the menu: an int8; a text ignores it.
Blockly.Python.communication_steami_radio_advertise = function (block) {
    const radio = steamiInstance("Radio");
    const name = steamiValue(block, "NAME", "");
    const value = steamiValue(block, "VALUE", "");
    const args = [];
    if (name) args.push(name);
    if (value) args.push(name ? value : `value=${value}`);
    if (value && block.getFieldValue("SIZE") === "1") args.push("size=1");
    return `${radio}.advertise(${args.join(", ")})` + NEWLINE;
};

Blockly.Python.communication_steami_radio_interval = (block) =>
    steamiInstance("Radio") + `.set_interval(${steamiValue(block, "MS", "100")})` + NEWLINE;

Blockly.Python.communication_steami_radio_stopAdvertising = () =>
    steamiInstance("Radio") + ".stop_advertising()" + NEWLINE;

Blockly.Python.communication_steami_radio_listen = (block) =>
    steamiInstance("Radio") + (block.getFieldValue("STATE") === "STOP" ? ".listen(False)" : ".listen()") + NEWLINE;

Blockly.Python.communication_steami_radio_scan = (block) =>
    steamiInstance("Radio") + `.scan(${steamiValue(block, "MS", "200")})` + NEWLINE;

Blockly.Python.communication_steami_radio_received = (block) =>
    steamiReading("Radio", `received(${steamiValue(block, "NAME", "''")})`);

Blockly.Python.communication_steami_radio_value = (block) =>
    steamiReading("Radio", `value(${steamiValue(block, "NAME", "''")})`);

Blockly.Python.communication_steami_radio_rssi = (block) =>
    steamiReading("Radio", `rssi(${steamiValue(block, "NAME", "''")})`);

// Empty prefix: devices(), every device heard.
Blockly.Python.communication_steami_radio_devices = (block) =>
    steamiReading("Radio", `devices(${steamiValue(block, "PREFIX", "")})`);

Blockly.Python.communication_steami_radio_name = () => steamiReading("Radio", "name()");

// Radio messages between boards (steami.Radio set_group, send, send_value, receive, show_activity), shaped like the
// micro:bit radio blocks. The three "if received" blocks share one helper, steami_radio_take(want): it keeps at most one
// message pending, so that a message goes to the block that asks for its kind (0 string, 1 number, 2 value) and not to
// the first block polled. Each block registers its kind once, before the program (steami_radio_asked): a pending message
// that no block of the program asks for is dropped, it would block the next ones. A message that a block of the program
// asks for, but that none took, is dropped too once every block of the asked kind has seen it and one sees it again
// (steami_radio_seen against steami_radio_asked: one full turn of the loop passed and no reachable block of its kind took it).
// `!= None` and not `is not None`: py2vitta writes the comparison that way, and the helper must come back unchanged.
function steamiRadioTake(want, block) {
    steamiInstance("Radio");
    Blockly.Python.addFunction("steami_radio_take", FUNCTIONS_STEAMI.RADIO_TAKE);
    // One registration per block (not per kind): the helper counts the blocks of a kind, so that a message is dropped
    // only after a full turn (each block of the kind has seen it once), not when two blocks of one kind follow each other.
    Blockly.Python.addPowerOn("steami_radio_asked_" + want + "_" + block.id, `steami_radio_asked.append(${want})`);
    return `steami_radio_take(${want})`;
}

function steamiRadioVariable(block, field) {
    return Blockly.Python.nameDB_.getName(block.getFieldValue(field), Blockly.VARIABLE_CATEGORY_NAME);
}

Blockly.Python.communication_steami_radio_config = (block) =>
    steamiInstance("Radio") + `.set_group(${steamiValue(block, "GROUP", "0")})` + NEWLINE;

// Like micro:bit: str() around anything that is not a text block.
Blockly.Python.communication_steami_radio_sendString = (block) =>
    steamiInstance("Radio") + `.send(${steamiTextArg(block, "STR")})` + NEWLINE;

// A number has no name: send_value('', n); the receiver tells it from a named value.
Blockly.Python.communication_steami_radio_sendNumber = (block) =>
    steamiInstance("Radio") + `.send_value('', ${steamiValue(block, "N", "0")})` + NEWLINE;

// Like micro:bit (radio_sendValue): a value that is neither a number, a text nor a boolean (a list, a certificate)
// goes as text, str() around it. A number, a text or a boolean stays as it is, and a block of an unknown type too.
function steamiRadioValue(block) {
    const code = steamiValue(block, "VALUE", "0");
    const target = block.getInputTargetBlock("VALUE");
    const check = target && target.outputConnection && target.outputConnection.getCheck();
    const plain = !check || ["Number", "String", "Boolean"].some((type) => check.includes(type));
    return plain ? code : `str(${code})`;
}

Blockly.Python.communication_steami_radio_sendValue = (block) =>
    steamiInstance("Radio") + `.send_value(${steamiValue(block, "NAME", "''")}, ${steamiRadioValue(block)})` + NEWLINE;

Blockly.Python.communication_steami_radio_onStringReceived = function (block) {
    const take = steamiRadioTake(0, block);
    const data = steamiRadioVariable(block, "VAR");
    const body = Blockly.Python.statementToCode(block, "DO") || Blockly.Python.PASS;
    return `${data} = ${take}` + NEWLINE + `if ${data} != None:` + NEWLINE + body;
};

Blockly.Python.communication_steami_radio_onNumberReceived = function (block) {
    const take = steamiRadioTake(1, block);
    const data = steamiRadioVariable(block, "VAR");
    const body = Blockly.Python.statementToCode(block, "DO") || Blockly.Python.PASS;
    return `${data} = ${take}` + NEWLINE + `if ${data} != None:` + NEWLINE + body;
};

Blockly.Python.communication_steami_radio_onValueReceived = function (block) {
    const take = steamiRadioTake(2, block);
    const name = steamiRadioVariable(block, "VAR_NAME");
    const value = steamiRadioVariable(block, "VAR_VALUE");
    const body = Blockly.Python.statementToCode(block, "DO") || Blockly.Python.PASS;
    return `${name}, ${value} = ${take}` + NEWLINE + `if ${name} != None:` + NEWLINE + body;
};

// The helpers of the common RSA and Caesar cipher blocks (loaded before this file), in the form the Python to blocks translation
// recognizes: same code, written as ast.unparse prints it (constants/generators/functions.js).
Object.assign(FUNCTIONS, {
    DEF_MATH_GCD: FUNCTIONS_STEAMI.RSA_GCD,
    DEF_MATH_GCDE: FUNCTIONS_STEAMI.RSA_GCDE,
    DEF_MATH_IS_PRIME: FUNCTIONS_STEAMI.RSA_IS_PRIME,
    DEF_MATH_GENERATE_PRIME: FUNCTIONS_STEAMI.RSA_GENERATE_PRIME,
    DEF_MATH_RSA_GENERATE_KEYS: FUNCTIONS_STEAMI.RSA_GENERATE_KEYS,
    DEF_MATH_MOD_POW: FUNCTIONS_STEAMI.RSA_MOD_POW,
    DEF_MATH_RSA_CIPHER_MESSAGE: FUNCTIONS_STEAMI.RSA_CIPHER,
    DEF_MATH_RSA_DECIPHER_MESSAGE: FUNCTIONS_STEAMI.RSA_DECIPHER,
    // The helpers of the Caesar cipher blocks, the same way (steamicc/interfaces#230).
    DEF_TEXT_CAESAR_CIPHER: FUNCTIONS_STEAMI.CAESAR_CIPHER,
    DEF_TEXT_CAESAR_CIPHER_BRUTE_FORCE: FUNCTIONS_STEAMI.CAESAR_CIPHER_BRUTE_FORCE,
});

// A key written as a text, such as "(3233, 17)" or "3233 17", read back as the pair (n, e) the RSA blocks use. The
// library function reads the text itself (no eval) and raises ValueError when it is not a key: an empty input gives
// the example key (the library's blocks test runs every block with empty inputs, and an empty text is not a key).
Blockly.Python.communication_steami_keyFromText = function (block) {
    steamiImport("key_from_text");
    return [`key_from_text(${steamiValue(block, "TEXT", "'(3233, 17)'")})`, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python.communication_steami_radio_showActivity = () => {
    const radio = steamiInstance("Radio");
    return `${radio}.show_activity(${steamiInstance("Screen")})` + NEWLINE;
};

// Bluetooth thermometer for a phone: the standard Environmental Sensing service (0x181A) and its Temperature
// characteristic (0x2A6E, int16 in hundredths of a degree, read), as the micropython-steami-sample example
// ble-temperature, but with bluetooth.BLE and no asyncio so that the block can be called in a loop. The factory
// steami_ble_thermometer() runs once, before the program (the powers slot, after the helper functions), and starts the advertisement; its irq starts it
// again after a disconnection. It keeps its state in a closure, with no global variable that py2vitta would rename.
// Like steami.Radio, it takes ble.irq and the radio: a program uses it, steami.Radio or the phone link (UART_BLE),
// not several.
Blockly.Python.communication_steami_thermometer = function (block) {
    // The value first: its sensor is initialized before the thermometer.
    const temperature = steamiValue(block, "TEMPERATURE", "0");
    Blockly.Python.addImport("bluetooth", IMPORT_BLUETOOTH);
    Blockly.Python.addFunction("steami_ble_thermometer", FUNCTIONS_STEAMI.BLE_THERMOMETER);
    Blockly.Python.addPowerOn("steami_ble_publish", "steami_ble_publish = steami_ble_thermometer()");
    return `steami_ble_publish(${temperature})` + NEWLINE;
};
