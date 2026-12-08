/**
 * @fileoverview mBuild modules blocks for CyberPi (cyberpi.<module> APIs).
 * The common first field INDEX is the place of the module on the mBuild chain (1 to 8).
 */

Blockly.defineBlocksWithJsonArray([
        {
            "type": "mbuild_button_is_press",
            "message0": "%{BKY_MBUILD_BUTTON_IS_PRESS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_BUTTON_IS_PRESS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_get_count",
            "message0": "%{BKY_MBUILD_GET_COUNT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SENSOR",
                    "options": [
                        [
                            "%{BKY_MBUILD_GET_COUNT_SENSOR_BUTTON}",
                            "button"
                        ],
                        [
                            "%{BKY_MBUILD_GET_COUNT_SENSOR_PIR}",
                            "pir"
                        ],
                        [
                            "%{BKY_MBUILD_GET_COUNT_SENSOR_MAGNETIC_SENSOR}",
                            "magnetic_sensor"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_GET_COUNT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_reset_count",
            "message0": "%{BKY_MBUILD_RESET_COUNT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SENSOR",
                    "options": [
                        [
                            "%{BKY_MBUILD_RESET_COUNT_SENSOR_BUTTON}",
                            "button"
                        ],
                        [
                            "%{BKY_MBUILD_RESET_COUNT_SENSOR_PIR}",
                            "pir"
                        ],
                        [
                            "%{BKY_MBUILD_RESET_COUNT_SENSOR_MAGNETIC_SENSOR}",
                            "magnetic_sensor"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_RESET_COUNT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_sensor_get",
            "message0": "%{BKY_MBUILD_SENSOR_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SENSOR",
                    "options": [
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_LIGHT_SENSOR}",
                            "light_sensor"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_SOUND_SENSOR}",
                            "sound_sensor"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_SLIDER}",
                            "slider"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_ULTRASONIC}",
                            "ultrasonic"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_RANGING_SENSOR}",
                            "ranging_sensor"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_SOIL_SENSOR}",
                            "soil_sensor"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_TEMP_SENSOR}",
                            "temp_sensor"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_FLAME_SENSOR}",
                            "flame_sensor"
                        ],
                        [
                            "%{BKY_MBUILD_SENSOR_GET_SENSOR_MQ2}",
                            "mq2"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_SENSOR_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_detect_is",
            "message0": "%{BKY_MBUILD_DETECT_IS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SENSOR",
                    "options": [
                        [
                            "%{BKY_MBUILD_DETECT_IS_SENSOR_PIR}",
                            "pir"
                        ],
                        [
                            "%{BKY_MBUILD_DETECT_IS_SENSOR_FLAME_SENSOR}",
                            "flame_sensor"
                        ],
                        [
                            "%{BKY_MBUILD_DETECT_IS_SENSOR_MAGNETIC_SENSOR}",
                            "magnetic_sensor"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_DETECT_IS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_mq2_is_detect",
            "message0": "%{BKY_MBUILD_MQ2_IS_DETECT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "LEVEL",
                    "options": [
                        [
                            "%{BKY_MBUILD_MQ2_IS_DETECT_LEVEL_HIGH}",
                            "high"
                        ],
                        [
                            "%{BKY_MBUILD_MQ2_IS_DETECT_LEVEL_LOW}",
                            "low"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_MQ2_IS_DETECT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_humiture_get",
            "message0": "%{BKY_MBUILD_HUMITURE_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_HUMITURE_GET_DATA_GET_TEMP}",
                            "get_temp"
                        ],
                        [
                            "%{BKY_MBUILD_HUMITURE_GET_DATA_GET_HUMIDITY}",
                            "get_humidity"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_HUMITURE_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_angle_sensor_get",
            "message0": "%{BKY_MBUILD_ANGLE_SENSOR_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_ANGLE_SENSOR_GET_DATA_GET}",
                            "get"
                        ],
                        [
                            "%{BKY_MBUILD_ANGLE_SENSOR_GET_DATA_GET_SPEED}",
                            "get_speed"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_ANGLE_SENSOR_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_angle_sensor_is",
            "message0": "%{BKY_MBUILD_ANGLE_SENSOR_IS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DIR",
                    "options": [
                        [
                            "%{BKY_MBUILD_ANGLE_SENSOR_IS_DIR_IS_CLOCKWISE}",
                            "is_clockwise"
                        ],
                        [
                            "%{BKY_MBUILD_ANGLE_SENSOR_IS_DIR_IS_ANTICLOCKWISE}",
                            "is_anticlockwise"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_ANGLE_SENSOR_IS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_angle_sensor_reset",
            "message0": "%{BKY_MBUILD_ANGLE_SENSOR_RESET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_ANGLE_SENSOR_RESET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_joystick_get",
            "message0": "%{BKY_MBUILD_JOYSTICK_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "%{BKY_MBUILD_JOYSTICK_GET_AXIS_GET_X}",
                            "get_x"
                        ],
                        [
                            "%{BKY_MBUILD_JOYSTICK_GET_AXIS_GET_Y}",
                            "get_y"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_JOYSTICK_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_joystick_is",
            "message0": "%{BKY_MBUILD_JOYSTICK_IS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DIR",
                    "options": [
                        [
                            "%{BKY_MBUILD_JOYSTICK_IS_DIR_IS_UP}",
                            "is_up"
                        ],
                        [
                            "%{BKY_MBUILD_JOYSTICK_IS_DIR_IS_DOWN}",
                            "is_down"
                        ],
                        [
                            "%{BKY_MBUILD_JOYSTICK_IS_DIR_IS_LEFT}",
                            "is_left"
                        ],
                        [
                            "%{BKY_MBUILD_JOYSTICK_IS_DIR_IS_RIGHT}",
                            "is_right"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_JOYSTICK_IS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_multi_touch_is_touch",
            "message0": "%{BKY_MBUILD_MULTI_TOUCH_IS_TOUCH_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "CH",
                    "options": [
                        [
                            "%{BKY_MBUILD_MULTI_TOUCH_IS_TOUCH_CH_ANY}",
                            "'any'"
                        ],
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_MULTI_TOUCH_IS_TOUCH_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_multi_touch_reset",
            "message0": "%{BKY_MBUILD_MULTI_TOUCH_RESET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "LEVEL",
                    "options": [
                        [
                            "%{BKY_MBUILD_MULTI_TOUCH_RESET_LEVEL_LOW}",
                            "low"
                        ],
                        [
                            "%{BKY_MBUILD_MULTI_TOUCH_RESET_LEVEL_MIDDLE}",
                            "middle"
                        ],
                        [
                            "%{BKY_MBUILD_MULTI_TOUCH_RESET_LEVEL_HIGH}",
                            "high"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_MULTI_TOUCH_RESET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_dual_rgb_is_color",
            "message0": "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "CH",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "COLOR",
                    "options": [
                        [
                            "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_COLOR_WHITE}",
                            "white"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_COLOR_RED}",
                            "red"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_COLOR_YELLOW}",
                            "yellow"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_COLOR_GREEN}",
                            "green"
                        ],
                        [
                            "cyan",
                            "cyan"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_COLOR_BLUE}",
                            "blue"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_COLOR_PURPLE}",
                            "purple"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_COLOR_BLACK}",
                            "black"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_DUAL_RGB_IS_COLOR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_dual_rgb_get",
            "message0": "%{BKY_MBUILD_DUAL_RGB_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "CH",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_DUAL_RGB_GET_DATA_RED}",
                            "red"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_GET_DATA_GREEN}",
                            "green"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_GET_DATA_BLUE}",
                            "blue"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_GET_DATA_LIGHT}",
                            "light"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_GET_DATA_GRAY_LEVEL}",
                            "gray_level"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_DUAL_RGB_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_dual_rgb_set_led",
            "message0": "%{BKY_MBUILD_DUAL_RGB_SET_LED_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "COLOR",
                    "options": [
                        [
                            "%{BKY_MBUILD_DUAL_RGB_SET_LED_COLOR_WHITE}",
                            "white"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_SET_LED_COLOR_RED}",
                            "red"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_SET_LED_COLOR_YELLOW}",
                            "yellow"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_SET_LED_COLOR_GREEN}",
                            "green"
                        ],
                        [
                            "cyan",
                            "cyan"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_SET_LED_COLOR_BLUE}",
                            "blue"
                        ],
                        [
                            "%{BKY_MBUILD_DUAL_RGB_SET_LED_COLOR_PURPLE}",
                            "purple"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_DUAL_RGB_SET_LED_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_dual_rgb_off_led",
            "message0": "%{BKY_MBUILD_DUAL_RGB_OFF_LED_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_DUAL_RGB_OFF_LED_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_motion_sensor_is",
            "message0": "%{BKY_MBUILD_MOTION_SENSOR_IS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MOTION",
                    "options": [
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_IS_MOTION_IS_SHAKE}",
                            "is_shake"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_IS_MOTION_IS_TILTLEFT}",
                            "is_tiltleft"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_IS_MOTION_IS_TILTRIGHT}",
                            "is_tiltright"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_IS_MOTION_IS_TILTUP}",
                            "is_tiltup"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_IS_MOTION_IS_TILTDOWN}",
                            "is_tiltdown"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_IS_MOTION_IS_FACEUP}",
                            "is_faceup"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_IS_MOTION_IS_FACEDOWN}",
                            "is_facedown"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_MOTION_SENSOR_IS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_motion_sensor_get",
            "message0": "%{BKY_MBUILD_MOTION_SENSOR_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_GET_DATA_GET_ROLL}",
                            "get_roll"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_GET_DATA_GET_PITCH}",
                            "get_pitch"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_GET_DATA_GET_YAW}",
                            "get_yaw"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_GET_DATA_GET_SHAKEVAL}",
                            "get_shakeval"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_MOTION_SENSOR_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_motion_sensor_get_axis",
            "message0": "%{BKY_MBUILD_MOTION_SENSOR_GET_AXIS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_GET_AXIS_DATA_GET_ACCEL}",
                            "get_accel"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_GET_AXIS_DATA_GET_GYRO}",
                            "get_gyro"
                        ],
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_GET_AXIS_DATA_GET_ROTATION}",
                            "get_rotation"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "x",
                            "x"
                        ],
                        [
                            "y",
                            "y"
                        ],
                        [
                            "z",
                            "z"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_MOTION_SENSOR_GET_AXIS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_motion_sensor_reset_rotation",
            "message0": "%{BKY_MBUILD_MOTION_SENSOR_RESET_ROTATION_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "%{BKY_MBUILD_MOTION_SENSOR_RESET_ROTATION_AXIS_ALL}",
                            "all"
                        ],
                        [
                            "x",
                            "x"
                        ],
                        [
                            "y",
                            "y"
                        ],
                        [
                            "z",
                            "z"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_MOTION_SENSOR_RESET_ROTATION_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_science_get",
            "message0": "%{BKY_MBUILD_SCIENCE_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_HUMITURE_GET_TEMP}",
                            "humiture_get_temp"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_HUMITURE_GET_HUMIDITY}",
                            "humiture_get_humidity"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_SOIL_GET}",
                            "soil_get"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_SOIL_GET_RESISTANCE}",
                            "soil_get_resistance"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_MQ2_GET}",
                            "mq2_get"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_FLAME_GET}",
                            "flame_get"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_ATMOS_GET}",
                            "atmos_get"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_ATMOS_GET_ALTITUDE}",
                            "atmos_get_altitude"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_COMPASS_GET_ANGLE}",
                            "compass_get_angle"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_GET_DATA_TOUCH_GET_RESISTANCE}",
                            "touch_get_resistance"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_SCIENCE_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_science_is",
            "message0": "%{BKY_MBUILD_SCIENCE_IS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_SCIENCE_IS_DATA_PIR_IS_ACTIVE}",
                            "pir_is_active"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_IS_DATA_FLAME_IS_ACTIVE}",
                            "flame_is_active"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_IS_DATA_MQ2_IS_ACTIVE}",
                            "mq2_is_active"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_IS_DATA_COMPASS_IS_ACTIVE}",
                            "compass_is_active"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_IS_DATA_SOIL_GET_ADC_VALUE}",
                            "soil_get_adc_value"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_IS_DATA_TOUCH_GET_ADC_VALUE}",
                            "touch_get_adc_value"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_SCIENCE_IS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_science_compass_get",
            "message0": "%{BKY_MBUILD_SCIENCE_COMPASS_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "x",
                            "x"
                        ],
                        [
                            "y",
                            "y"
                        ],
                        [
                            "z",
                            "z"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_SCIENCE_COMPASS_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_science_mq2_on",
            "message0": "%{BKY_MBUILD_SCIENCE_MQ2_ON_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "THRESHOLD",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SCIENCE_MQ2_ON_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_science_mq2_off",
            "message0": "%{BKY_MBUILD_SCIENCE_MQ2_OFF_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SCIENCE_MQ2_OFF_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_science_compass_calibrate",
            "message0": "%{BKY_MBUILD_SCIENCE_COMPASS_CALIBRATE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "STATE",
                    "options": [
                        [
                            "%{BKY_MBUILD_SCIENCE_COMPASS_CALIBRATE_STATE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_MBUILD_SCIENCE_COMPASS_CALIBRATE_STATE_0}",
                            "0"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SCIENCE_COMPASS_CALIBRATE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_set_mode",
            "message0": "%{BKY_MBUILD_CAMERA_SET_MODE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_SET_MODE_MODE_COLOR}",
                            "color"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_SET_MODE_MODE_LINE}",
                            "line"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_CAMERA_SET_MODE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_learn",
            "message0": "%{BKY_MBUILD_CAMERA_LEARN_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SIGN",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_CAMERA_LEARN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_detect_sign",
            "message0": "%{BKY_MBUILD_CAMERA_DETECT_SIGN_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SIGN",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_CAMERA_DETECT_SIGN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_detect_sign_location",
            "message0": "%{BKY_MBUILD_CAMERA_DETECT_SIGN_LOCATION_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SIGN",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "LOCATION",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_DETECT_SIGN_LOCATION_LOCATION_MIDDLE}",
                            "middle"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_DETECT_SIGN_LOCATION_LOCATION_UP}",
                            "up"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_DETECT_SIGN_LOCATION_LOCATION_DOWN}",
                            "down"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_DETECT_SIGN_LOCATION_LOCATION_LEFT}",
                            "left"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_DETECT_SIGN_LOCATION_LOCATION_RIGHT}",
                            "right"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_CAMERA_DETECT_SIGN_LOCATION_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_get_sign",
            "message0": "%{BKY_MBUILD_CAMERA_GET_SIGN_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "SIGN",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_GET_SIGN_DATA_X}",
                            "x"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_SIGN_DATA_Y}",
                            "y"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_SIGN_DATA_WIDE}",
                            "wide"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_SIGN_DATA_HIGHT}",
                            "hight"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_CAMERA_GET_SIGN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_detect_label",
            "message0": "%{BKY_MBUILD_CAMERA_DETECT_LABEL_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "LABEL",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_CAMERA_DETECT_LABEL_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_get_label",
            "message0": "%{BKY_MBUILD_CAMERA_GET_LABEL_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "LABEL",
                    "check": "Number"
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LABEL_DATA_X}",
                            "x"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LABEL_DATA_Y}",
                            "y"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_CAMERA_GET_LABEL_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_set_line",
            "message0": "%{BKY_MBUILD_CAMERA_SET_LINE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_SET_LINE_MODE_BLACK}",
                            "black"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_SET_LINE_MODE_WHITE}",
                            "white"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_CAMERA_SET_LINE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_detect_cross",
            "message0": "%{BKY_MBUILD_CAMERA_DETECT_CROSS_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_CAMERA_DETECT_CROSS_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_get_line",
            "message0": "%{BKY_MBUILD_CAMERA_GET_LINE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_CROSS_X}",
                            "get_cross_x"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_CROSS_Y}",
                            "get_cross_y"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_CROSS_ROAD}",
                            "get_cross_road"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_VECTOR_START_X}",
                            "get_vector_start_x"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_VECTOR_START_Y}",
                            "get_vector_start_y"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_VECTOR_END_X}",
                            "get_vector_end_x"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_VECTOR_END_Y}",
                            "get_vector_end_y"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_VECTOR_ANGLE}",
                            "get_vector_angle"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_LINE_DATA_GET_FOLLOW_VECTOR_DIFF_SPEED}",
                            "get_follow_vector_diff_speed"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_CAMERA_GET_LINE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_get_cross_angle",
            "message0": "%{BKY_MBUILD_CAMERA_GET_CROSS_ANGLE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "SN",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_CAMERA_GET_CROSS_ANGLE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_set_vector_angle",
            "message0": "%{BKY_MBUILD_CAMERA_SET_VECTOR_ANGLE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "ANGLE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_CAMERA_SET_VECTOR_ANGLE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_set_kp",
            "message0": "%{BKY_MBUILD_CAMERA_SET_KP_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "KP",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_CAMERA_SET_KP_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_get_diff_speed",
            "message0": "%{BKY_MBUILD_CAMERA_GET_DIFF_SPEED_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "TARGET",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_GET_DIFF_SPEED_TARGET_SIGN}",
                            "sign"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_GET_DIFF_SPEED_TARGET_LABEL}",
                            "label"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "ID",
                    "check": "Number"
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "x",
                            "x"
                        ],
                        [
                            "y",
                            "y"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "VALUE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_CAMERA_GET_DIFF_SPEED_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_is_lock",
            "message0": "%{BKY_MBUILD_CAMERA_IS_LOCK_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "TARGET",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_IS_LOCK_TARGET_SIGN}",
                            "sign"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_IS_LOCK_TARGET_LABEL}",
                            "label"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "ID",
                    "check": "Number"
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "x",
                            "x"
                        ],
                        [
                            "y",
                            "y"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "VALUE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_CAMERA_IS_LOCK_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_light",
            "message0": "%{BKY_MBUILD_CAMERA_LIGHT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "STATE",
                    "options": [
                        [
                            "%{BKY_MBUILD_CAMERA_LIGHT_STATE_OPEN_LIGHT}",
                            "open_light"
                        ],
                        [
                            "%{BKY_MBUILD_CAMERA_LIGHT_STATE_CLOSE_LIGHT}",
                            "close_light"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_CAMERA_LIGHT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_camera_reset",
            "message0": "%{BKY_MBUILD_CAMERA_RESET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_CAMERA_RESET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_matrix_show",
            "message0": "%{BKY_MBUILD_LED_MATRIX_SHOW_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "IMAGE",
                    "check": "String"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_MATRIX_SHOW_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_matrix_print",
            "message0": "%{BKY_MBUILD_LED_MATRIX_PRINT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_LED_MATRIX_PRINT_MODE_PRINT}",
                            "print"
                        ],
                        [
                            "%{BKY_MBUILD_LED_MATRIX_PRINT_MODE_PRINT_UNTIL_DONE}",
                            "print_until_done"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "TEXT",
                    "check": "String"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_MATRIX_PRINT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_matrix_print_at",
            "message0": "%{BKY_MBUILD_LED_MATRIX_PRINT_AT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "TEXT",
                    "check": "String"
                },
                {
                    "type": "input_value",
                    "name": "X",
                    "check": "Number"
                },
                {
                    "type": "input_value",
                    "name": "Y",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_MATRIX_PRINT_AT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_matrix_set_pixel",
            "message0": "%{BKY_MBUILD_LED_MATRIX_SET_PIXEL_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "STATE",
                    "options": [
                        [
                            "%{BKY_MBUILD_LED_MATRIX_SET_PIXEL_STATE_ON}",
                            "on"
                        ],
                        [
                            "%{BKY_MBUILD_LED_MATRIX_SET_PIXEL_STATE_OFF}",
                            "off"
                        ],
                        [
                            "%{BKY_MBUILD_LED_MATRIX_SET_PIXEL_STATE_TOGGLE}",
                            "toggle"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "X",
                    "check": "Number"
                },
                {
                    "type": "input_value",
                    "name": "Y",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_MATRIX_SET_PIXEL_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_matrix_clear",
            "message0": "%{BKY_MBUILD_LED_MATRIX_CLEAR_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_MATRIX_CLEAR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_rgb_led_on",
            "message0": "%{BKY_MBUILD_RGB_LED_ON_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "COLOR",
                    "check": "Colour"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_RGB_LED_ON_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_rgb_led_off",
            "message0": "%{BKY_MBUILD_RGB_LED_OFF_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_RGB_LED_OFF_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_rgb_led_set",
            "message0": "%{BKY_MBUILD_RGB_LED_SET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_RGB_LED_SET_MODE_SET}",
                            "set"
                        ],
                        [
                            "%{BKY_MBUILD_RGB_LED_SET_MODE_ADD}",
                            "add"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "CHANNEL",
                    "options": [
                        [
                            "%{BKY_MBUILD_RGB_LED_SET_CHANNEL_RED}",
                            "red"
                        ],
                        [
                            "%{BKY_MBUILD_RGB_LED_SET_CHANNEL_GREEN}",
                            "green"
                        ],
                        [
                            "%{BKY_MBUILD_RGB_LED_SET_CHANNEL_BLUE}",
                            "blue"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "VALUE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_RGB_LED_SET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_rgb_led_get",
            "message0": "%{BKY_MBUILD_RGB_LED_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "CHANNEL",
                    "options": [
                        [
                            "%{BKY_MBUILD_RGB_LED_GET_CHANNEL_RED}",
                            "red"
                        ],
                        [
                            "%{BKY_MBUILD_RGB_LED_GET_CHANNEL_GREEN}",
                            "green"
                        ],
                        [
                            "%{BKY_MBUILD_RGB_LED_GET_CHANNEL_BLUE}",
                            "blue"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_RGB_LED_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_driver_on",
            "message0": "%{BKY_MBUILD_LED_DRIVER_ON_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "ID",
                    "check": "Number"
                },
                {
                    "type": "input_value",
                    "name": "COLOR",
                    "check": "Colour"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_DRIVER_ON_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_driver_show",
            "message0": "%{BKY_MBUILD_LED_DRIVER_SHOW_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "COLORS",
                    "check": "String"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_DRIVER_SHOW_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_driver_off",
            "message0": "%{BKY_MBUILD_LED_DRIVER_OFF_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_DRIVER_OFF_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_driver_set",
            "message0": "%{BKY_MBUILD_LED_DRIVER_SET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_MODE_SET}",
                            "set"
                        ],
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_MODE_ADD}",
                            "add"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "CHANNEL",
                    "options": [
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_CHANNEL_RED}",
                            "red"
                        ],
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_CHANNEL_GREEN}",
                            "green"
                        ],
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_CHANNEL_BLUE}",
                            "blue"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "VALUE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_DRIVER_SET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_led_driver_set_mode",
            "message0": "%{BKY_MBUILD_LED_DRIVER_SET_MODE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_MODE_MODE_STEADY}",
                            "steady"
                        ],
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_MODE_MODE_BREATH}",
                            "breath"
                        ],
                        [
                            "%{BKY_MBUILD_LED_DRIVER_SET_MODE_MODE_MARQUEE}",
                            "marquee"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_LED_DRIVER_SET_MODE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_speaker_play_tone",
            "message0": "%{BKY_MBUILD_SPEAKER_PLAY_TONE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "FREQUENCY",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SPEAKER_PLAY_TONE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_speaker_play_music",
            "message0": "%{BKY_MBUILD_SPEAKER_PLAY_MUSIC_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_SPEAKER_PLAY_MUSIC_MODE_PLAY_MUSIC}",
                            "play_music"
                        ],
                        [
                            "%{BKY_MBUILD_SPEAKER_PLAY_MUSIC_MODE_PLAY_MUSIC_UNTIL_DONE}",
                            "play_music_until_done"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "MUSIC",
                    "check": "String"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SPEAKER_PLAY_MUSIC_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_speaker_mute",
            "message0": "%{BKY_MBUILD_SPEAKER_MUTE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SPEAKER_MUTE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_speaker_volume",
            "message0": "%{BKY_MBUILD_SPEAKER_VOLUME_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_SPEAKER_VOLUME_MODE_SET}",
                            "set"
                        ],
                        [
                            "%{BKY_MBUILD_SPEAKER_VOLUME_MODE_ADD}",
                            "add"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "VALUE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SPEAKER_VOLUME_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_speaker_get_vol",
            "message0": "%{BKY_MBUILD_SPEAKER_GET_VOL_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_SPEAKER_GET_VOL_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_speaker_is_play",
            "message0": "%{BKY_MBUILD_SPEAKER_IS_PLAY_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_SPEAKER_IS_PLAY_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_motor_driver_power",
            "message0": "%{BKY_MBUILD_MOTOR_DRIVER_POWER_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_MOTOR_DRIVER_POWER_MODE_SET}",
                            "set"
                        ],
                        [
                            "%{BKY_MBUILD_MOTOR_DRIVER_POWER_MODE_ADD}",
                            "add"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "POWER",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_MOTOR_DRIVER_POWER_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_motor_driver_stop",
            "message0": "%{BKY_MBUILD_MOTOR_DRIVER_STOP_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_MOTOR_DRIVER_STOP_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_servo_driver_angle",
            "message0": "%{BKY_MBUILD_SERVO_DRIVER_ANGLE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_SERVO_DRIVER_ANGLE_MODE_SET}",
                            "set"
                        ],
                        [
                            "%{BKY_MBUILD_SERVO_DRIVER_ANGLE_MODE_ADD}",
                            "add"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "ANGLE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SERVO_DRIVER_ANGLE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_servo_driver_release",
            "message0": "%{BKY_MBUILD_SERVO_DRIVER_RELEASE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SERVO_DRIVER_RELEASE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_driver_get",
            "message0": "%{BKY_MBUILD_DRIVER_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DRIVER",
                    "options": [
                        [
                            "%{BKY_MBUILD_DRIVER_GET_DRIVER_MOTOR_DRIVER}",
                            "motor_driver"
                        ],
                        [
                            "%{BKY_MBUILD_DRIVER_GET_DRIVER_SERVO_DRIVER}",
                            "servo_driver"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_DRIVER_GET_DATA_GET}",
                            "get"
                        ],
                        [
                            "%{BKY_MBUILD_DRIVER_GET_DATA_GET_LOAD}",
                            "get_load"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_DRIVER_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_smart_servo_turn",
            "message0": "%{BKY_MBUILD_SMART_SERVO_TURN_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_MBUILD_SMART_SERVO_TURN_MODE_TURN}",
                            "turn"
                        ],
                        [
                            "%{BKY_MBUILD_SMART_SERVO_TURN_MODE_TURN_TO}",
                            "turn_to"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "ANGLE",
                    "check": "Number"
                },
                {
                    "type": "input_value",
                    "name": "SPEED",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SMART_SERVO_TURN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_smart_servo_run",
            "message0": "%{BKY_MBUILD_SMART_SERVO_RUN_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "POWER",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SMART_SERVO_RUN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_smart_servo_action",
            "message0": "%{BKY_MBUILD_SMART_SERVO_ACTION_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "ACTION",
                    "options": [
                        [
                            "%{BKY_MBUILD_SMART_SERVO_ACTION_ACTION_STOP}",
                            "stop"
                        ],
                        [
                            "%{BKY_MBUILD_SMART_SERVO_ACTION_ACTION_RELEASE_ANGLE}",
                            "release_angle"
                        ],
                        [
                            "%{BKY_MBUILD_SMART_SERVO_ACTION_ACTION_LOCK_ANGLE}",
                            "lock_angle"
                        ],
                        [
                            "%{BKY_MBUILD_SMART_SERVO_ACTION_ACTION_RESET}",
                            "reset"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_SMART_SERVO_ACTION_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_smart_servo_get",
            "message0": "%{BKY_MBUILD_SMART_SERVO_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_MBUILD_SMART_SERVO_GET_DATA_GET_ANGLE}",
                            "get_angle"
                        ],
                        [
                            "%{BKY_MBUILD_SMART_SERVO_GET_DATA_GET_SPEED}",
                            "get_speed"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_MBUILD_SMART_SERVO_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_ir_send",
            "message0": "%{BKY_MBUILD_IR_SEND_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "MESSAGE",
                    "check": "String"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_IR_SEND_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_ir_receive",
            "message0": "%{BKY_MBUILD_IR_RECEIVE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_MBUILD_IR_RECEIVE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_ir_is_receive",
            "message0": "%{BKY_MBUILD_IR_IS_RECEIVE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "MESSAGE",
                    "check": "String"
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_MBUILD_IR_IS_RECEIVE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "mbuild_ir_send_record",
            "message0": "%{BKY_MBUILD_IR_SEND_RECORD_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "INDEX",
                    "options": [
                        [
                            "1",
                            "1"
                        ],
                        [
                            "2",
                            "2"
                        ],
                        [
                            "3",
                            "3"
                        ],
                        [
                            "4",
                            "4"
                        ],
                        [
                            "5",
                            "5"
                        ],
                        [
                            "6",
                            "6"
                        ],
                        [
                            "7",
                            "7"
                        ],
                        [
                            "8",
                            "8"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "RECORD",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_MBUILD_IR_SEND_RECORD_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        }
    ]);
