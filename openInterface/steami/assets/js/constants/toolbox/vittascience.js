const TOOLBOX_VITTASCIENCE_CATEGORIES = [
    {
        "kind": "category",
        "toolboxitemid": "display",
        "name": "%{BKY_CATEGORY_DISPLAY}",
        "style": "display_category",
        "cssConfig": {
            "icon": "icon_blockly svgIcon"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "io",
        "name": "%{BKY_CATEGORY_IO}",
        "style": "io_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-exchange-alt"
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
        "toolboxitemid": "actuators",
        "name": "%{BKY_CATEGORY_ACTUATORS}",
        "style": "actuators_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-fan"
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
        "kind": "sep",
        "id": "sep1",
    },
    {
        "kind": "category",
        "toolboxitemid": "logic",
        "name": "%{BKY_CATEGORY_LOGIC}",
        "style": "logic_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-code-branch"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "loops",
        "name": "%{BKY_CATEGORY_LOOPS}",
        "style": "loops_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-redo-alt"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "math",
        "name": "%{BKY_CATEGORY_MATH}",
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

const TOOLBOX_VITTASCIENCE_SUBCATEGORIES = {
    "display": [
        {
            "kind": "category",
            "toolboxitemid": "display_steami",
            "name": "%{BKY_SUBCATEGORY_STEAMI}",
            "style": "display_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "display_leds",
            "name": "%{BKY_SUBCATEGORY_LED}",
            "style": "display_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        }
    ],
    "io": [
        {
            "kind": "category",
            "toolboxitemid": "io_steami",
            "name": "%{BKY_SUBCATEGORY_STEAMI}",
            "style": "io_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "io_time",
            "name": "%{BKY_SUBCATEGORY_TIME}",
            "style": "io_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-clock"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "io_pins",
            "name": "%{BKY_SUBCATEGORY_PINS}",
            "style": "io_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "io_external_inputs",
            "name": "%{BKY_SUBCATEGORY_EXTERNAL_INPUTS}",
            "style": "io_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-toggle-on"
            },
            "contents": []
        }
    ],
    "communication": [
        {
            "kind": "category",
            "toolboxitemid": "communication_serial_connection",
            "name": "%{BKY_SUBCATEGORY_SERIAL_CONNECTION}",
            "style": "communication_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-terminal"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "communication_radio",
            "name": "%{BKY_SUBCATEGORY_INTEGRATED_RADIO}",
            "style": "communication_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-tower-broadcast"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "communication_bluetooth_ble",
            "name": "%{BKY_SUBCATEGORY_SHORT_BLUETOOTH}",
            "style": "communication_category",
            "cssConfig": {
                "icon": "icon_blockly fab fa-bluetooth-b"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "communication_log_log",
            "name": "%{BKY_SUBCATEGORY_DATA_LOGGING}",
            "style": "communication_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-file-lines"
            },
            "contents": []
        }
    ],
    "sensors": [
        {
            "kind": "category",
            "toolboxitemid": "sensors_steami",
            "name": "%{BKY_SUBCATEGORY_STEAMI}",
            "style": "sensors_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "sensors_sensors_gas",
            "name": "%{BKY_SUBCATEGORY_SHORT_GAS}",
            "style": "sensors_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-smog"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "sensors_sensors_climate",
            "name": "%{BKY_SUBCATEGORY_SHORT_WEATHER}",
            "style": "sensors_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-temperature-half"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "sensors_sensors_soundlight",
            "name": "%{BKY_SUBCATEGORY_SHORT_SOUND_LIGHT}",
            "style": "sensors_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "sensors_sensors_distancemovement",
            "name": "%{BKY_SUBCATEGORY_SHORT_DISTANCE_MOVEMENT}",
            "style": "sensors_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-ruler"
            },
            "contents": []
        }
    ],
    "actuators": [
        {
            "kind": "category",
            "toolboxitemid": "actuators_motors",
            "name": "%{BKY_SUBCATEGORY_MOTORS}",
            "style": "actuators_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-gears"
            },
            "contents": []
        }
    ],
    "robots": [
        {
            "kind": "category",
            "toolboxitemid": "donutbot",
            "name": "Donutbot",
            "style": "robots_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-robot"
            },
            "contents": []
        }
    ],
    "math": [
        {
            "kind": "category",
            "toolboxitemid": "math_calculations",
            "name": "%{BKY_TOOLBOX_LABEL_CALCULATIONS}",
            "style": "math_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-calculator"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "math_rounding",
            "name": "%{BKY_SUBCATEGORY_SHORT_ROUNDING}",
            "style": "math_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-ruler-horizontal"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "math_random",
            "name": "%{BKY_TOOLBOX_LABEL_RANDOM}",
            "style": "math_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-dice"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "math_encryption",
            "name": "%{BKY_SUBCATEGORY_ENCRYPTION}",
            "style": "math_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-lock"
            },
            "contents": []
        }
    ],
    "text": [
        {
            "kind": "category",
            "toolboxitemid": "text_create",
            "name": "%{BKY_TOOLBOX_LABEL_CREATE}",
            "style": "text_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-pen"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "text_search",
            "name": "%{BKY_TOOLBOX_LABEL_SEARCH}",
            "style": "text_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-magnifying-glass"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "text_transform",
            "name": "%{BKY_TOOLBOX_LABEL_TRANSFORM}",
            "style": "text_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-wand-magic-sparkles"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "text_encryption",
            "name": "%{BKY_SUBCATEGORY_ENCRYPTION}",
            "style": "text_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-lock"
            },
            "contents": []
        }
    ],
    "lists": [
        {
            "kind": "category",
            "toolboxitemid": "lists_create",
            "name": "%{BKY_TOOLBOX_LABEL_CREATE}",
            "style": "lists_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-plus"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "lists_read",
            "name": "%{BKY_TOOLBOX_LABEL_READ}",
            "style": "lists_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-eye"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "lists_modify",
            "name": "%{BKY_TOOLBOX_LABEL_MODIFY}",
            "style": "lists_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-pen-to-square"
            },
            "contents": []
        }
    ]
};

const TOOLBOX_VITTASCIENCE_CONTENT = {
    "display": [
        {
            "subCategoryId": "display_steami",
            "contents": [
                {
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
                }
            ]
        },
        {
            "subCategoryId": "display_leds",
            "contents": [
                {
                    "blocks": [
                        'display_setGroveSocketLed'
                    ]
                }
            ]
        }
    ],
    "io": [
        {
            "subCategoryId": "io_steami",
            "contents": [
                {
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
                        'io_steami_tone',
                        'io_steami_noTone',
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
                        'io_steami_exec'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "io_time",
            "contents": [
                {
                    "blocks": [
                        'io_pause',
                        'io_waitUntil',
                        'io_initChronometer',
                        'io_getChronometer'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "io_pins",
            "contents": [
                {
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
                }
            ]
        },
        {
            "subCategoryId": "io_external_inputs",
            "contents": [
                {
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
                }
            ]
        }
    ],
    "communication": [
        {
            "subCategoryId": "communication_serial_connection",
            "contents": [
                {
                    "blocks": [
                        'communication_serialWrite',
                        'communication_graphSerialWrite',
                        'communication_playComputerMusic',
                        'communication_playComputerFrequency',
                        'communication_stopComputerMusic'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "communication_radio",
            "contents": [
                {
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
                }
            ]
        },
        {
            "subCategoryId": "communication_bluetooth_ble",
            "contents": [
                {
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
            ]
        },
        {
            "subCategoryId": "communication_log_log",
            "contents": [
                {
                    "blocks": [
                        'communication_steami_usb_name',
                        'communication_steami_usb_write',
                        'communication_steami_usb_clear',
                        'communication_steami_usb_clearOk',
                        'communication_steami_usb_isEmpty'
                    ]
                }
            ]
        }
    ],
    "sensors": [
        {
            "subCategoryId": "sensors_steami",
            "contents": [
                {
                    "blocks": [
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
                }
            ]
        },
        {
            "subCategoryId": "sensors_sensors_gas",
            "contents": [
                {
                    "blocks": [
                        'sensors_getSgp30Gas',
                        'sensors_getMultichannelGas',
                        'sensors_SCD30_readData',
                        'sensors_SCD30_forcedCalibration',
                        'sensors_getParticulateMatter'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "sensors_sensors_climate",
            "contents": [
                {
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
                }
            ]
        },
        {
            "subCategoryId": "sensors_sensors_soundlight",
            "contents": [
                {
                    "blocks": [
                        'sensors_getSi1145Light',
                        'sensors_colorSensor_getData',
                        'sensors_getGroveLight',
                        'sensors_getUVindex',
                        'sensors_getGroveSound'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "sensors_sensors_distancemovement",
            "contents": [
                {
                    "blocks": [
                        'sensors_VL53L0X_getRangeMillimeters',
                        'sensors_getGroveLineFinder',
                        'sensors_getGroveMotion',
                        'sensors_getGroveTilt',
                        'sensors_getPiezoVibration'
                    ]
                }
            ]
        }
    ],
    "actuators": [
        {
            "subCategoryId": "actuators_motors",
            "contents": [
                {
                    "blocks": [
                        'actuators_setServoAngle',
                        'actuators_continuousServo_setSpeed',
                        'actuators_setGroveRelayState'
                    ]
                }
            ]
        }
    ],
    "robots": [
        {
            "subCategoryId": 'donutbot',
            "contents": [{
                "label": "%{BKY_SUBCATEGORY_DONUTBOT_MOTORS}",
                "blocks": [
                    'robots_donutbot_setGo',
                    'robots_donutbot_controlMotor',
                    'robots_donutbot_turnTo',
                    'robots_donutbot_turnToAngle',
                    'robots_donutbot_stopMotors',
                    'robots_donutbot_releaseMotors',
                    'robots_donutbot_moveOneSquareForward',
                    'robots_donutbot_moveOneSquareBackward',
                    'robots_donutbot_turnLeft',
                    'robots_donutbot_turnRight'
                ]
            },
            {
                "label": "%{BKY_SUBCATEGORY_DONUTBOT_SENSORS}",
                "blocks": [
                    'robots_donutbot_readDistance',
                    'robots_donutbot_getUltrasonicRange',
                    'robots_donutbot_lineDetectorFunction',
                    'robots_donutbot_lineDetector',
                    'robots_donutbot_lineDetectorThreshold',
                    'robots_donutbot_colorDetector',
                    'robots_donutbot_colorDetector_average',
                    'robots_donutbot_colorDetector_name'
                ]
            },
            {
                "label": "%{BKY_SUBCATEGORY_DONUTBOT_LED_RGB}",
                "blocks": [
                    'robots_donutbot_neopixel_setPaletteColor',
                    'robots_donutbot_neopixel_setColor',
                    'robots_donutbot_blinkRobot',
                    'robots_donutbot_neopixel_setRainbow'
                ]
            },
            {
                "label": "%{BKY_SUBCATEGORY_DONUTBOT_IO}",
                "blocks": [
                    'robots_donutbot_buttons_onPressed'
                ]
            }],
        }
    ],
    "logic": [
        {
            "blocks": [
                'controls_if',
                'controls_if-else',
                'logic_compare-eq',
                'logic_operation-and',
                'logic_negate',
                'logic_boolean',
                'logic_null',
                'logic_ternary'
            ]
        }
    ],
    "loops": [
        {
            "blocks": [
                'forever',
                'controls_repeat',
                'controls_whileUntil',
                'controls_for',
                'controls_forEach',
                'controls_flow_statements'
            ]
        }
    ],
    "math": [
        {
            "subCategoryId": "math_calculations",
            "contents": [{
                "blocks": [
                    'math_number',
                    'math_arithmetic-add',
                    'math_single',
                    'math_trig',
                    'math_constant',
                    'math_number_property',
                    'math_modulo',
                    'math_steami_intDivide',
                    'math_atan2'
                ]
            }]
        },
        {
            "subCategoryId": "math_rounding",
            "contents": [{
                "blocks": [
                    'math_map',
                    'math_round',
                    'math_round_ndigits',
                    'math_constrain'
                ]
            }]
        },
        {
            "subCategoryId": "math_random",
            "contents": [{
                "blocks": [
                    'math_random_int',
                    'math_random_float'
                ]
            }]
        },
        {
            "subCategoryId": "math_encryption",
            "contents": [{
                "blocks": [
                    'math_RSA_generate_keys',
                    'math_RSA_cipher_message',
                    'math_RSA_decipher_message',
                    'communication_steami_keyFromText'
                ]
            }]
        }
    ],
    "text": [
        {
            "subCategoryId": "text_create",
            "contents": [{
                "blocks": [
                    'text_comment',
                    'text',
                    'text_join',
                    'text_newline',
                    'text_append'
                ]
            }]
        },
        {
            "subCategoryId": "text_search",
            "contents": [{
                "blocks": [
                    'text_length',
                    'text_isEmpty',
                    'text_includesSubstr',
                    'text_indexOf',
                    'text_charAt',
                    'text_steami_ord',
                    'text_count_characters',
                    'text_count'
                ]
            }]
        },
        {
            "subCategoryId": "text_transform",
            "contents": [{
                "blocks": [
                    'text_split',
                    'text_getSubstring',
                    'text_changeCase',
                    'text_trim',
                    'text_replace',
                    'text_reverse',
                    'text_random_string'
                ]
            }]
        },
        {
            "subCategoryId": "text_encryption",
            "contents": [{
                "blocks": [
                    'text_caesar_cipher',
                    'text_caesar_cipher_brute_force'
                ]
            }]
        }
    ],
    "variables": "customized",
    "lists": [
        {
            "subCategoryId": "lists_create",
            "contents": [{
                "blocks": [
                    'lists_create_with-0',
                    'lists_create_with',
                    'lists_repeat',
                    'lists_split'
                ]
            }]
        },
        {
            "subCategoryId": "lists_read",
            "contents": [{
                "blocks": [
                    'lists_length',
                    'lists_isEmpty',
                    'math_on_list',
                    'lists_indexOf',
                    'lists_getIndex',
                    'lists_getSublist'
                ]
            }]
        },
        {
            "subCategoryId": "lists_modify",
            "contents": [{
                "blocks": [
                    'lists_reverse',
                    'lists_append',
                    'lists_setIndex',
                    'lists_sort'
                ]
            }]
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

const TOOLBOX_VITTASCIENCE_CONTENT_SIMPLE = TOOLBOX_VITTASCIENCE_CONTENT;