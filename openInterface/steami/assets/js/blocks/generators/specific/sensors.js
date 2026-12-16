/** @fileoverview STeaMi sensor generators. */

const STEAMI_CLASSES = [
    "Temperature", "Humidity", "Pressure", "Distance", "Battery", "Accelerometer",
    "Gyroscope", "Magnetometer", "Compass", "Light", "Color", "Gesture",
    "Buttons", "Microphone", "Screen", "Proximity", "Led", "UsbFile"
];

Blockly.Python.addReservedWords([
    ...STEAMI_CLASSES,
    ...STEAMI_CLASSES.map((name) => "steami_" + name.toLowerCase()),
    "Steami", "Function", "Chip", "Status", "tone", "no_tone", "Pad", "PAD_P24", "PAD_P25", "PAD_P28", "PAD_P29",
    "steami_pad_p24", "steami_pad_p25", "steami_pad_p28", "steami_pad_p29", "steami_external_i2c",
    // The radio instance and the helper of the radio messages (generators/specific/communication.js): a variable of
    // the program must not take their names.
    "Radio", "steami_radio", "steami_radio_take", "steami_radio_pending", "steami_radio_asked", "steami_radio_seen"
].join(","));

// The instances the blocks create are reserved names: a variable block naming
// one of them (`show_lines(steami_screen, ...)` in code kept as is) reads that
// instance, instead of a new variable renamed `steami_screen2`.
const STEAMI_INSTANCE_NAMES = new Set([
    ...STEAMI_CLASSES.map((name) => "steami_" + name.toLowerCase()),
    "steami_pad_p24", "steami_pad_p25", "steami_pad_p28", "steami_pad_p29", "steami_external_i2c", "steami_radio"
]);
const genericVariablesGet = Blockly.Python.variables_get;
Blockly.Python.variables_get = function (block) {
    const name = block.getField("VAR")?.getVariable?.()?.name;
    return STEAMI_INSTANCE_NAMES.has(name) ? [name, Blockly.Python.ORDER_ATOMIC] : genericVariablesGet.call(this, block);
};

Blockly.Python.sensors_steami_temperature = () => steamiReading("Temperature", "read()");
Blockly.Python.sensors_steami_humidity = () => steamiReading("Humidity", "read()");
Blockly.Python.sensors_steami_pressure = (block) => steamiReading("Pressure", block.getFieldValue("DATA_TYPE") + "()");
Blockly.Python.sensors_steami_battery = (block) => steamiReading("Battery", block.getFieldValue("DATA_TYPE") + "()");
Blockly.Python.sensors_steami_batteryCharging = () => steamiReading("Battery", "is_charging()");
Blockly.Python.sensors_steami_acceleration = (block) => steamiReading("Accelerometer", block.getFieldValue("DATA_TYPE") + "()");
Blockly.Python.sensors_steami_rotation = (block) => steamiReading("Gyroscope", block.getFieldValue("DATA_TYPE") + "()");
Blockly.Python.sensors_steami_magneticField = (block) => steamiReading("Magnetometer", block.getFieldValue("DATA_TYPE") + "()");

const STEAMI_AXES_SENSORS = new Set(["Accelerometer", "Gyroscope", "Magnetometer"]);

Blockly.Python.sensors_steami_axes = (block) => {
    const sensor = block.getFieldValue("SENSOR");
    return steamiReading(STEAMI_AXES_SENSORS.has(sensor) ? sensor : "Accelerometer", "read()");
};
Blockly.Python.sensors_steami_shaken = () => steamiReading("Accelerometer", "is_shaken()");
Blockly.Python.sensors_steami_compassHeading = () => steamiReading("Compass", "heading()");
Blockly.Python.sensors_steami_compassHeadingTilt = () => steamiReading("Compass", "heading_tilt_compensated()");
Blockly.Python.sensors_steami_compassDirection = () => steamiReading("Compass", "direction()");
Blockly.Python.sensors_steami_compassCalibrate = (block) => steamiCalibration(block, "Compass");
Blockly.Python.sensors_steami_light = () => steamiReading("Light", "read()");
Blockly.Python.sensors_steami_color = (block) => steamiReading("Color", block.getFieldValue("DATA_TYPE") + "()");
Blockly.Python.sensors_steami_colorRgb = () => steamiReading("Color", "read()");
Blockly.Python.sensors_steami_gesture = () => steamiReading("Gesture", "read()");
Blockly.Python.sensors_steami_gestureTimeout = (block) =>
    steamiReading("Gesture", `read(${steamiValue(block, "TIMEOUT", "0")})`);
Blockly.Python.sensors_steami_microphoneLevel = () => steamiReading("Microphone", "read()");
Blockly.Python.sensors_steami_microphoneLoud = () => steamiReading("Microphone", "is_loud()");
// Empty threshold: frequency() and its 50 dB SPL (steamicc/interfaces#157).
Blockly.Python.sensors_steami_microphoneFrequency = (block) =>
    steamiReading("Microphone", `frequency(${steamiValue(block, "MIN_DB", "")})`);
Blockly.Python.sensors_steami_microphoneWindow = (block) =>
    steamiInstance("Microphone") + `.set_window(${steamiValue(block, "MS", "200")})` + NEWLINE;
Blockly.Python.sensors_steami_microphoneReady = () => steamiReading("Microphone", "level_ready()");
Blockly.Python.sensors_steami_microphonePeak = () => steamiReading("Microphone", "peak()");
Blockly.Python.sensors_steami_microphoneLoudThreshold = (block) =>
    steamiReading("Microphone", `is_loud(${steamiValue(block, "THRESHOLD", "70")})`);

// A buffer of samples for readinto(): array('h') of 16-bit signed integers,
// 16 samples per millisecond (steamicc/interfaces#157).
function steamiSampleArray() {
    Blockly.Python.addImport("array", "from array import array");
}

function steamiSampleBuffer(size) {
    steamiSampleArray();
    return `array('h', bytes(2 * ${size}))`;
}

Blockly.Python.sensors_steami_microphoneBuffer = function (block) {
    const size = Blockly.Python.valueToCode(block, "SIZE", Blockly.Python.ORDER_MULTIPLICATIVE) || "1600";
    return [steamiSampleBuffer(size), Blockly.Python.ORDER_FUNCTION_CALL];
};

// Empty buffer input: the 1600 samples (100 ms) the toolbox puts there.
Blockly.Python.sensors_steami_microphoneReadInto = (block) =>
    steamiReading("Microphone", `readinto(${steamiValue(block, "BUFFER", "") || steamiSampleBuffer("1600")})`);

Blockly.Python.sensors_steami_distance = function (block) {
    switch (block.getFieldValue("UNIT")) {
        case "Centimeter":
            return steamiReading("Distance", "cm()");
        case "Meter":
            return [steamiInstance("Distance") + ".cm() / 100", Blockly.Python.ORDER_MULTIPLICATIVE];
        default:
            return steamiReading("Distance", "read()");
    }
};

Blockly.Python.sensors_steami_proximity = () => steamiReading("Proximity", "read()");
Blockly.Python.sensors_steami_isNear = (block) =>
    steamiReading("Proximity", `is_near(${steamiValue(block, "THRESHOLD", "100")})`);
Blockly.Python.sensors_steami_dewPoint = () => steamiReading("Humidity", "dew_point()");
Blockly.Python.sensors_steami_orientation = () => steamiReading("Accelerometer", "orientation()");
Blockly.Python.sensors_steami_falling = () => steamiReading("Accelerometer", "is_falling()");
Blockly.Python.sensors_steami_magnetometerCalibrate = (block) => steamiCalibration(block, "Magnetometer");

function steamiCalibration(block, name) {
    const save = block.getFieldValue("SAVE") === "True";
    return steamiInstance(name) + (save ? ".calibrate(save=True)" : ".calibrate()") + NEWLINE;
}

function steamiCalibrationResult(block, name) {
    const seconds = steamiValue(block, "SECONDS", "12");
    const save = block.getFieldValue("SAVE");
    return steamiReading(name, `calibrate(${seconds}, save=${save})`);
}

Blockly.Python.sensors_steami_compassCalibrationOk = (block) => steamiCalibrationResult(block, "Compass");
Blockly.Python.sensors_steami_magnetometerCalibrationOk = (block) => steamiCalibrationResult(block, "Magnetometer");

const STEAMI_CALIBRATE_SENSORS = new Set(["Compass", "Magnetometer"]);

Blockly.Python.sensors_steami_calibrateDuration = function (block) {
    const sensor = block.getFieldValue("SENSOR");
    const name = STEAMI_CALIBRATE_SENSORS.has(sensor) ? sensor : "Compass";
    const seconds = steamiValue(block, "SECONDS", "12");
    const save = block.getFieldValue("SAVE") === "True";
    return steamiInstance(name) + (save ? `.calibrate(${seconds}, save=True)` : `.calibrate(${seconds})`) + NEWLINE;
};

/** Initialize an external Grove sensor on the edge/STEMMA/Qwiic I2C bus. */
function steamiGroveI2cSensor(name, module, importStatement, constructor, extraArgs = '') {
    Blockly.Python.addImport('machine', IMPORT_MACHINE);
    Blockly.Python.addImport(module, importStatement);
    // "I2CEXT" is the firmware's name for the external bus (I2C3: STEMMA/Qwiic
    // connectors and edge pins P19/P20), defined by the STeaMi board files.
    Blockly.Python.addInit('steami_external_i2c', 'steami_external_i2c = machine.I2C("I2CEXT", freq=100000)');
    Blockly.Python.addInit(name, name + ' = ' + constructor + '(i2c=steami_external_i2c' + extraArgs + ')');
}

function steamiGroveTemperature(block, code) {
    switch (block.getFieldValue("UNIT")) {
        case "FAHRENHEIT":
            return [code + "*9/5 + 32", Blockly.Python.ORDER_ADDITIVE];
        case "KELVIN":
            return [code + " + 273.15", Blockly.Python.ORDER_ADDITIVE];
        default:
            return [code, Blockly.Python.ORDER_ATOMIC];
    }
}

Blockly.Python.sensors_getSgp30Gas = function (block) {
    steamiGroveI2cSensor('sgp30', 'stm32_sgp30', IMPORT_STM32_SGP30, 'SGP30');
    const method = block.getFieldValue("GAS") === "CO2" ? "co2_equivalent" : "total_organic_compound";
    return ["sgp30." + method + "()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getMultichannelGas = function (block) {
    steamiGroveI2cSensor('multichannel', 'stm32_gas', IMPORT_STM32_GAS, 'GAS');
    return ["multichannel.calc_gas(multichannel." + block.getFieldValue("GAS") + ")", Blockly.Python.ORDER_ATOMIC];
};

function steamiGroveScd30() {
    steamiGroveI2cSensor('scd30', 'stm32_scd30', IMPORT_STM32_SCD30, 'SCD30');
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addPowerOn('scd30', 'scd30.start_continous_measurement()');
}

Blockly.Python.sensors_SCD30_readData = function (block) {
    steamiGroveScd30();
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addInit('scd30_data', 'scd30_data = [0, 0, 0]');
    Blockly.Python.addInit('t_scd', 't_scd = utime.ticks_ms()');
    Blockly.Python.addFunction('scd30_read', FUNCTIONS_WB55.DEF_SCD30_READ);
    const data = block.getFieldValue("DATA");
    if (data === "TEMP") return steamiGroveTemperature(block, "scd30_read(1)");
    return [data === "CO2" ? "scd30_read(0)" : "scd30_read(2)", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_SCD30_forcedCalibration = function (block) {
    steamiGroveScd30();
    Blockly.Python.addFunction('scd30_calibrateSensor', FUNCTIONS_WB55.DEF_SCD30_CALIBRATE);
    const co2ppm = Blockly.Python.valueToCode(block, "DEFAULT", Blockly.Python.ORDER_ATOMIC) || "0";
    return "scd30_calibrateSensor(" + co2ppm + ")" + NEWLINE;
};

Blockly.Python.sensors_getParticulateMatter = function (block) {
    steamiGroveI2cSensor('hm330x', 'stm32_hm330x', IMPORT_STM32_HM330X, 'HM330X');
    return ["hm330x.getData(" + block.getFieldValue("TYPE") + ")", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getBmp280Data = function (block) {
    steamiGroveI2cSensor('bmp280', 'stm32_bmp280', IMPORT_STM32_BMP280, 'BMP280', ', addr=' + block.getFieldValue("ADDR"));
    Blockly.Python.addPowerOn('bmp280', 'bmp280.set_default_measure()');
    const data = block.getFieldValue("DATA");
    if (data === "TEMP") return steamiGroveTemperature(block, "bmp280.temperature()");
    return [data === "PRESS" ? "bmp280.pressure()" : "bmp280.altitude()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_TH02readData = function (block) {
    steamiGroveI2cSensor('th02', 'stm32_th02', IMPORT_STM32_TH02, 'TH02');
    if (block.getFieldValue("DATA") === "TEMP") return steamiGroveTemperature(block, "th02.get_temperature()");
    return ["th02.get_humidity()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_SHT31readData = function (block) {
    steamiGroveI2cSensor('sht31', 'stm32_sht31', IMPORT_STM32_SHT31, 'SHT31');
    if (block.getFieldValue("DATA") === "TEMP") return steamiGroveTemperature(block, "sht31.get_temp_humi()[0]");
    return ["sht31.get_temp_humi()[1]", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getSi1145Light = function (block) {
    steamiGroveI2cSensor('si1145', 'stm32_si1145', IMPORT_STM32_SI1145, 'SI1145');
    const method = {UV: "read_uv", VIS: "read_visible", IR: "read_ir"}[block.getFieldValue("LIGHT")];
    return ["si1145." + method + "()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_colorSensor_getData = function (block) {
    steamiGroveI2cSensor('colorSensor', 'stm32_colorSensor', 'from stm32_colorSensor import TCS34725', 'TCS34725');
    return ["colorSensor.html_rgb(colorSensor.read(raw=True))[" + block.getFieldValue("DATA") + "]", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_VL53L0X_getRangeMillimeters = function (block) {
    steamiGroveI2cSensor('vl53l0x', 'stm32_vl53l0x', IMPORT_STM32_VL53L0X, 'VL53L0X');
    const reading = "vl53l0x.getRangeMillimeters()";
    switch (block.getFieldValue("UNIT")) {
        case "Centimeter":
            return [reading + "/10", Blockly.Python.ORDER_MULTIPLICATIVE];
        case "Meter":
            return [reading + "/1000", Blockly.Python.ORDER_MULTIPLICATIVE];
        default:
            return [reading, Blockly.Python.ORDER_ATOMIC];
    }
};
