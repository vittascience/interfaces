/**
 * @fileoverview excluded_blocks.js. The main function "retreive_all_blocks()" is called during the Python2Blocks initialization async initParser() after the interface is completely loaded.
 * @author: Nixoals (Nicolas G.)
 */
// array to be filled with all the blocks that are not in the authorized blocks
const EXCLUDED_BLOCKS_FOR_TRADUCTION = [];

// The blocks without hand written translation are translated by the templates learned from their generators
// (interfaces/assets/js/code2blocks/python/learnedTranslations.js): checked for this interface, they do not lock the editor.
const LEARNED_REVERSE_TRANSLATION = true;

// to modify each time we add a new block in reverse translation

const AUTHORIZED_BLOCKS_DISPLAY = [
    "display_defineNeopixel",
    "display_controlNeopixelLed",
    "display_controlColorNeopixelLed",
    "display_stm32_controlColorLed",
    "display_steami_addOledText",
    "display_steami_setOledPixel",
    "display_steami_drawOledLine",
    "display_steami_setOledBackground",
    "display_steami_clearOledScreen",
    "display_steami_circle",
    "display_steami_rectangle",
    "display_steami_show",
    "display_steami_title",
    "display_steami_value",
    "display_steami_gauge",
    "display_steami_bar",
    "display_steami_ledOn",
    "display_steami_ledOff",
    "display_steami_ledToggle",
    "display_steami_ledOnDynamic",
    "display_steami_ledOffDynamic",
    "display_steami_ledToggleDynamic",
    "display_steami_ledColor",
    "display_steami_subtitle",
    "display_steami_graph",
    "display_steami_menu",
    "display_steami_compass",
    "display_steami_watch",
    "display_steami_face",
    "display_steami_triangle",
    "display_steami_arc",
    "display_steami_center",
    "display_steami_dimension",
    "display_steami_textHeight",
    "display_steami_textPixels",
    "display_steami_textWidth",
    "display_steami_toPixels",
    "display_steami_textAt",
    "display_steami_scroll",
    "display_steami_screenColor",
    "display_steami_screenColorRgb",
];

const AUTHORIZED_BLOCKS_SENSORS = [
    "sensors_steami_distance",
    "sensors_steami_temperature",
    "sensors_steami_humidity",
    "sensors_steami_pressure",
    "sensors_steami_battery",
    "sensors_steami_batteryCharging",
    "sensors_steami_acceleration",
    "sensors_steami_rotation",
    "sensors_steami_magneticField",
    "sensors_steami_shaken",
    "sensors_steami_compassHeading",
    "sensors_steami_compassHeadingTilt",
    "sensors_steami_compassDirection",
    "sensors_steami_compassCalibrate",
    "sensors_steami_compassCalibrationOk",
    "sensors_steami_light",
    "sensors_steami_color",
    "sensors_steami_gesture",
    "sensors_steami_microphoneLevel",
    "sensors_steami_microphoneLoud",
    "sensors_steami_microphoneFrequency",
    "sensors_steami_microphoneBuffer",
    "sensors_steami_microphoneReadInto",
    "sensors_steami_proximity",
    "sensors_steami_isNear",
    "sensors_steami_dewPoint",
    "sensors_steami_orientation",
    "sensors_steami_falling",
    "sensors_steami_magnetometerCalibrate",
    "sensors_steami_magnetometerCalibrationOk",
];

const AUTHORIZED_BLOCKS_IO = [
    "io_pause",
    "io_waitUntil",
    "io_initChronometer",
    "io_initChronometer_simple",
    "io_getChronometer",
    "io_digital_signal",
    "io_writeDigitalPin",
    "io_steami_onSwitchButtonState",
    "io_steami_buttonPressed",
    "io_steami_buttonWasPressed",
    "io_steami_buttonWasReleased",
    "io_steami_buttonPressCount",
    "io_steami_waitForButton",
    "io_steami_tone",
    "io_steami_noTone",
    "io_steami_release",
    "io_steami_padInput",
    "io_steami_padOutput",
    "io_steami_padRead",
    "io_steami_padWrite",
    "io_steami_hasFunction",
    "io_steami_handleBegin",
    "io_steami_handleBeginStatus",
    "io_steami_printInfo",
    "io_steami_boardRevision",
    "io_steami_boardOrigin",
    "io_steami_boardName",
    "io_steami_setBoardName",
    "io_steami_calibrationStored",
    "io_steami_i2cScan",
];

const AUTHORIZED_BLOCKS_ACTUATORS = [
];

const AUTHORIZED_BLOCKS_COMMUNICATION = [
    "communication_serialWrite",
    "communication_graphSerialWrite",
    "communication_graphSerialWrite_datasFormat",
    "communication_steami_usb_name",
    "communication_steami_usb_write",
    "communication_steami_usb_clear",
    "communication_steami_usb_clearOk",
    "communication_steami_usb_isEmpty",
    "communication_steami_radio_advertise",
    "communication_steami_radio_interval",
    "communication_steami_radio_stopAdvertising",
    "communication_steami_radio_listen",
    "communication_steami_radio_scan",
    "communication_steami_radio_received",
    "communication_steami_radio_value",
    "communication_steami_radio_rssi",
    "communication_steami_radio_devices",
    "communication_steami_radio_name",
    // Its generator writes the screen init: a learned (not authorized) block would make the translation ignore that
    // init, and the screen blocks of the program would stay code (steamicc/interfaces#224).
    "communication_steami_radio_showActivity",
    // Their generators take any expression: a learned translation leaves the call generic (steamicc/interfaces#226).
    "communication_steami_radio_sendString",
    "communication_steami_radio_sendNumber",
    "communication_steami_radio_sendValue",
    "communication_steami_thermometer",
];

/**
 * List of all authorized blocks (concatenation of all the authorized blocks by category)
*/
const AUTHORIZED_BLOCKS = [...AUTHORIZED_BLOCKS_DISPLAY, ...AUTHORIZED_BLOCKS_SENSORS, ...AUTHORIZED_BLOCKS_IO, ...AUTHORIZED_BLOCKS_ACTUATORS, ...AUTHORIZED_BLOCKS_COMMUNICATION];

/**
 * List of all excluded categories that should be automatically added to reverse traduction
 */
const excludedCategories = ['loops', 'logic', 'math', 'text', 'lists', 'variables', 'procedures', 'exception'];
