const TOOLBOX_SCRATCH_CATEGORIES = [
    {
        "kind": "category",
        "toolboxitemid": "display",
        "name": "%{BKY_CATEGORY_APPEARANCE}",
        "style": "display_category",
        "cssConfig": {
            "icon": "icon_blockly svgIcon"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "sound",
        "name": "%{BKY_CATEGORY_SOUND}",
        "style": "sound_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-music"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "control",
        "name": "%{BKY_CATEGORY_CONTROL}",
        "style": "control_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-code-branch"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "communication",
        "name": "%{BKY_CATEGORY_COMMUNICATION}",
        "style": "communication_category",
        "cssConfig": {
            "icon": "icon_blockly far fa-comment-dots"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "sensors",
        "name": "%{BKY_CATEGORY_SENSORS}",
        "style": "sensors_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-plug"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "robots",
        "name": "%{BKY_CATEGORY_ROBOTS}",
        "style": "robots_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-robot"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "math",
        "name": "%{BKY_CATEGORY_OPERATORS}",
        "style": "math_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-calculator"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "text",
        "name": "%{BKY_CATEGORY_TEXT}",
        "style": "text_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-font"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "variables",
        "name": "%{BKY_CATEGORY_VARIABLES}",
        "custom": "VARIABLE",
        "style": "variable_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-cog"
        }
    },
    {
        "kind": "category",
        "toolboxitemid": "lists",
        "name": "%{BKY_CATEGORY_LISTS}",
        "style": "lists_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-list"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "procedures",
        "name": "%{BKY_CATEGORY_PROCEDURES}",
        "custom": "PROCEDURE",
        "style": "procedure_category",
        "cssConfig": {
            "icon": "icon_blockly svgIcon"
        }
    },
    {
        "kind": "category",
        "toolboxitemid": "exception",
        "name": "%{BKY_CATEGORY_EXCEPTION}",
        "style": "exception_category",
        "cssConfig": {
            "icon": "icon_blockly fa fa-circle-exclamation"
        },
        "contents": []
    }
];

const TOOLBOX_SCRATCH_SUBCATEGORIES = {};

const TOOLBOX_SCRATCH_CONTENT = {
    "display": [
        {
            "label": "%{BKY_SUBCATEGORY_STEAMI}",
            "blocks": [
                'display_steami_addOledText',
                'display_steami_textPixels',
                'display_steami_textAt',
                'display_steami_scroll',
                'display_steami_setOledPixel',
                'display_steami_drawOledLine',
                'display_steami_setOledBackground',
                'display_steami_clearOledScreen',
                'display_steami_circle',
                'display_steami_rectangle',
                'display_steami_show',
                'display_steami_title',
                'display_steami_value',
                'display_steami_gauge',
                'display_steami_bar',
                'display_steami_subtitle',
                'display_steami_graph',
                'display_steami_menu',
                'display_steami_compass',
                'display_steami_watch',
                'display_steami_face',
                'display_steami_textHeight',
                'display_steami_textWidth',
                'display_steami_dimension',
                'display_steami_center',
                'display_steami_toPixels',
                'display_steami_triangle',
                'display_steami_arc',
                'display_steami_screenColor',
                'display_steami_screenColorRgb',
                'display_steami_ledOn',
                'display_steami_ledOff',
                'display_steami_ledToggle',
                'display_steami_ledOnDynamic',
                'display_steami_ledOffDynamic',
                'display_steami_ledToggleDynamic',
                'display_steami_ledColor'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_LED}",
            "blocks": [
                'display_setGroveSocketLed'
            ]
        }
    ],
    "sound": [
        {
            "label": "%{BKY_SUBCATEGORY_STEAMI}",
            "blocks": [
                'io_steami_tone',
                'io_steami_noTone'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_COMPUTER}",
            "blocks": [
                'communication_playComputerMusic',
                'communication_playComputerFrequency',
                'communication_stopComputerMusic',
            ]
        }
    ],
    "control": [
        {
            "blocks": [
                'io_pause',
                'io_waitUntil'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_LOOPS}",
            "blocks": [
                'scratch_forever',
                'controls_repeat',
                'controls_whileUntil',
                'controls_for',
                'controls_forEach',
                'controls_flow_statements'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_LOGIC}",
            "blocks": [
                'controls_if',
                'controls_if-else',
                'logic_ternary'
            ]
        }
    ],
    "communication": [
        {
            "label": "%{BKY_SUBCATEGORY_STEAMI}",
            "blocks": [
                'communication_steami_usb_name',
                'communication_steami_usb_write',
                'communication_steami_usb_clear',
                'communication_steami_usb_clearOk',
                'communication_steami_usb_isEmpty'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_SERIAL_CONNECTION}",
            "blocks": [
                'communication_serialWrite',
                'communication_graphSerialWrite'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_INTEGRATED_RADIO}",
            "blocks": [
                'communication_steami_radio_config',
                'communication_steami_radio_sendString',
                'communication_steami_radio_sendNumber',
                'communication_steami_radio_sendValue',
                'communication_steami_radio_onStringReceived',
                'communication_steami_radio_onNumberReceived',
                'communication_steami_radio_onValueReceived',
                'communication_steami_radio_showActivity'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_BLUETOOTH_BLE}",
            "blocks": [
                'communication_steami_radio_advertise',
                'communication_steami_radio_interval',
                'communication_steami_radio_stopAdvertising',
                'communication_steami_radio_listen',
                'communication_steami_radio_received',
                'communication_steami_radio_value',
                'communication_steami_radio_rssi',
                'communication_steami_radio_devices',
                'communication_steami_radio_scan',
                'communication_steami_radio_name',
                'communication_steami_thermometer',
                'communication_BLE_SendData',
                'communication_BLE_ReadData'
            ]
        }
    ],
    "sensors": [
        {
            "label": "%{BKY_SUBCATEGORY_TIME}",
            "blocks": [
                'io_initChronometer',
                'io_getChronometer'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_STEAMI}",
            "blocks": [
                'io_steami_onSwitchButtonState',
                'io_steami_buttonPressed',
                'io_steami_buttonWasPressed',
                'io_steami_buttonWasReleased',
                'io_steami_buttonPressCount',
                'io_steami_hasFunction',
                'io_steami_handleBegin',
                'io_steami_handleBeginStatus',
                'io_steami_waitForButton',
                'io_steami_release',
                'io_steami_boardRevision',
                'io_steami_boardOrigin',
                'io_steami_boardName',
                'io_steami_setBoardName',
                'io_steami_calibrationStored',
                'io_steami_printInfo',
                'io_steami_i2cScan',
                'io_steami_padInput',
                'io_steami_padOutput',
                'io_steami_padRead',
                'io_steami_padWrite',
                'io_steami_exec',
                'sensors_steami_temperature',
                'sensors_steami_humidity',
                'sensors_steami_pressure',
                'sensors_steami_distance',
                'sensors_steami_battery',
                'sensors_steami_batteryCharging',
                'sensors_steami_acceleration',
                'sensors_steami_rotation',
                'sensors_steami_magneticField',
                'sensors_steami_shaken',
                'sensors_steami_compassHeading',
                'sensors_steami_compassHeadingTilt',
                'sensors_steami_compassDirection',
                'sensors_steami_compassCalibrate',
                'sensors_steami_light',
                'sensors_steami_color',
                'sensors_steami_gesture',
                'sensors_steami_microphoneLevel',
                'sensors_steami_microphoneLoud',
                'sensors_steami_microphoneFrequency',
                'sensors_steami_microphoneBuffer',
                'sensors_steami_microphoneReadInto',
                'sensors_steami_proximity',
                'sensors_steami_isNear',
                'sensors_steami_dewPoint',
                'sensors_steami_orientation',
                'sensors_steami_falling',
                'sensors_steami_magnetometerCalibrate',
                'sensors_steami_compassCalibrationOk',
                'sensors_steami_magnetometerCalibrationOk'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_PINS}",
            "blocks": [
                'io_digital_signal',
                'io_readDigitalPin',
                'io_steami_readDigitalPinPullUp',
                'io_writeDigitalPin',
                'io_readAnalogPin',
                'io_writePwm',
                'io_setPwm',
                'io_stopPwm',
                'io_readPulseIn',
                'io_getVoltage'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_EXTERNAL_INPUTS}",
            "blocks": [
                'io_getGroveButton',
                'io_getGroveSwitch',
                'io_getGroveTactile',
                'io_getGroveRotaryAngle',
                'io_getGroveSlidePotentiometer',
                'io_getGroveColoredButton',
                'io_setGroveColoredButton',
                'io_getGroveThumbJoystick'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_SENSORS_GAS}",
            "blocks": [
                'sensors_getSgp30Gas',
                'sensors_getMultichannelGas',
                'sensors_SCD30_readData',
                'sensors_SCD30_forcedCalibration',
                'sensors_getParticulateMatter'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_SENSORS_CLIMATE}",
            "blocks": [
                'sensors_getBmp280Data',
                'sensors_TH02readData',
                'sensors_SHT31readData',
                'sensors_getGroveMoisture',
                'sensors_getGroveTemperature',
                'sensors_getGroveWaterAmount',
                'sensors_getRainGauge',
                'sensors_getAnemometer'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_SENSORS_SOUNDLIGHT}",
            "blocks": [
                'sensors_getSi1145Light',
                'sensors_colorSensor_getData',
                'sensors_getGroveLight',
                'sensors_getUVindex',
                'sensors_getGroveSound'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_SENSORS_DISTANCEMOVEMENT}",
            "blocks": [
                'sensors_VL53L0X_getRangeMillimeters',
                'sensors_getGroveLineFinder',
                'sensors_getGroveMotion',
                'sensors_getGroveTilt',
                'sensors_getPiezoVibration'
            ]
        }
    ],
    "robots": [
        {
            "label": "%{BKY_SUBCATEGORY_MOTORS}",
            "blocks": [
                'actuators_setServoAngle',
                'actuators_continuousServo_setSpeed',
                'actuators_setGroveRelayState'
            ]
        }
    ],
    "math": [
        {
            "blocks": [
                'math_number',
                'math_arithmetic-add',
                'math_arithmetic-minus',
                'math_arithmetic-multiply',
                'math_arithmetic-divide',
                'logic_compare-gte',
                'logic_compare-lte',
                'logic_compare-eq',
                'logic_operation-and',
                'logic_operation-or',
                'logic_negate',
                'logic_boolean',
                'logic_null',
                'math_random_int',
                'math_single',
                'math_trig',
                'math_constant',
                'math_number_property',
                'math_map',
                'math_round',
                'math_round_ndigits',
                'math_modulo',
                'math_steami_intDivide',
                'math_constrain',
                'math_random_float',
                'math_atan2'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_ENCRYPTION}",
            "blocks": [
                'math_RSA_generate_keys',
                'math_RSA_cipher_message',
                'math_RSA_decipher_message',
                'communication_steami_keyFromText'
            ]
        }
    ],
    "text": [
        {
            "blocks": [
                'text_comment',
                'text',
                'text_join',
                'text_newline',
                'text_append',
                'text_split',
                'text_length',
                'text_isEmpty',
                'text_includesSubstr',
                'text_indexOf',
                'text_charAt',
                'text_steami_ord',
                'text_getSubstring',
                'text_count_characters',
                'text_changeCase',
                'text_trim',
                'text_count',
                'text_replace',
                'text_reverse',
                'text_random_string'
            ]
        },
        {
            "label": "%{BKY_SUBCATEGORY_ENCRYPTION}",
            "blocks": [
                'text_caesar_cipher',
                'text_caesar_cipher_brute_force'
            ],
        }
    ],
    "variables": "customized",
    "lists": [
        {
            "blocks": [
                'lists_create_with-0',
                'lists_create_with',
                'lists_repeat',
                'lists_length',
                'lists_isEmpty',
                'math_on_list',
                'lists_reverse',
                'lists_indexOf',
                'lists_getIndex',
                'lists_append',
                'lists_setIndex',
                'lists_getSublist',
                'lists_split',
                'lists_sort'
            ]
        }
    ],
    "procedures": "customized",
    "exception": [{
        "blocks": [
            'exception_raise',
            'exception_exception',
            'exception_type',
            'exception_try'
        ]
    }]
};

const TOOLBOX_SCRATCH_CONTENT_SIMPLE = TOOLBOX_SCRATCH_CONTENT;
