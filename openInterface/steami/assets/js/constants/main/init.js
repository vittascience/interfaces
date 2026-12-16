//name
const INTERFACE_NAME = "steami";
//code
const DEFAULT_XML_START = {
    "vittascience": '<xml xmlns="https://developers.google.com/blockly/xml"><block type="on_start" id="G[=T#8yqB70`NFgYq}GP" deletable="false" x="0" y="0"></block><block type="forever" id="o[WN]+eeF.OUxGch67@8" x="200" y="0"></block></xml>',
    "scratch": '<xml xmlns="https://developers.google.com/blockly/xml"><block type="scratch_on_start" id="G[=T#8yqB70`NFgYq}GP" deletable="false" x="0" y="0"><next><block type="scratch_forever" id="o[WN]+eeF.OUxGch67@8"></block></next></block></xml>'
};
const DEFAULT_CODE_START = 'from machine import *\nfrom pyb import *\n\nwhile True:\n  pass';
//modes
const MODE_CODE = "code";
const MODE_BLOCKS = "blocks";
const MODE_MIXED = "mixed";
const MODE_CODE_ONLY = "codeOnly";
const MODE_CONSOLE_ONLY = "consoleOnly";
const MODE_SIMU_ONLY = "simuOnly";
//toolbox
const TOOLBOX_STYLE_VITTA = "vittascience";
const TOOLBOX_STYLE_SCRATCH = "scratch";
const TOOLBOX_STYLE_DEFAULT = TOOLBOX_STYLE_VITTA;
//board
const BOARD_STEAMI = "steami";
const BOARD_SHIELD_GROVE = "shield-grove"
const BOARD_DEFAULT = BOARD_STEAMI;
//standalone_blocks
const BLOCKS_OUTSIDE_SCOPE = ["on_start", "forever", "scratch_on_start", "procedures_defnoreturn", "procedures_defreturn"];
//example projects (add verified STeaMi project link IDs once published from openInterface/steami/examples/)
const EXAMPLE_PROJECT_LINKS = [];
//adc
const READ_ANALOG_MAX_VALUE = 4095;
const PWM_MAX_DUTY = 255;
//libraries
const LIBRARIES_PATH = {
    'stm32_donutbot': "/donutbot",
    'donutbot_robot': "/donutbot",
    'donutbot_colors': "/donutbot",
    'donutbot_compat': "/donutbot",
    'donutbot_errors': "/donutbot",
    'donutbot_grove': "/donutbot",
    'donutbot_lights': "/donutbot",
    'donutbot_link': "/donutbot",
    'donutbot_motors': "/donutbot",
    'donutbot_protocol': "/donutbot",
    'donutbot_sensors': "/donutbot",
    'donutbot_display': "/donutbot",
    'donutbot_face': "/donutbot"
};
//boards
const INTERFACE_BOARDS = {
    [BOARD_STEAMI]: {
        "id": BOARD_STEAMI,
        "link": 'STeaMi.svg',
        "name": "STeaMi"
    }
};
//simulator
const SIMULATOR_DEFAULT_BOARD = INTERFACE_BOARDS[BOARD_DEFAULT];
const SIMULATOR_DEFAULT_ROBOT = 'Alphabot';
//firmware
const STEAMI_FIRMWARE_VERSION = "v0.71.0";
const STEAMI_FIRMWARE_FILE = "steami-micropython-firmware-v0.71.0.bin";
//serial
const SERIAL_OPTIONS = {
    chunkSizes: {
        write: {
            'default': 0.125 // KiB (reduced compared to default STM32)
        },
        readingDelayPerKiB: {
            'default': 150 // ms (increased compared to default STM32)
        }
    },
    boardsFilter: [
        { usbVendorId: 0xd28, usbProductId: 0x204 }, // STeaMi
    ]
};
