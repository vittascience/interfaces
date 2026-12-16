/**
 * @fileoverview Input/Output blocks for STeaMi.
 */

Blockly.defineBlocksWithJsonArray([ // BEGIN JSON EXTRACT

    // BLOCK ON BUTTON PRESSED
    {
        "type": "io_steami_onSwitchButtonState",
        "message0": "%{BKY_IO_STEAMI_ONSWITCHBUTTONPRESSED_TITLE}",
        "args0": [{
            "type": "field_grid_dropdown",
            "name": "SWITCH",
            "options": [
                ["A", "A_BUTTON"],
                ["B", "B_BUTTON"],
                ["Menu", "MENU_BUTTON"],
                ["%{BKY_IO_STEAMI_BUTTON_UP}", "UP_BUTTON"],
                ["%{BKY_IO_STEAMI_BUTTON_DOWN}", "DOWN_BUTTON"],
                ["%{BKY_IO_STEAMI_BUTTON_LEFT}", "LEFT_BUTTON"],
                ["%{BKY_IO_STEAMI_BUTTON_RIGHT}", "RIGHT_BUTTON"]
            ]
        }, {
            "type": "field_grid_dropdown",
            "name": "STATE",
            "options": [
                ["%{BKY_IO_STM32_PRESSED}", "PRESSED"],
                ["%{BKY_IO_STM32_RELEASED}", "RELEASED"],
            ]
        }],
        "message1": "%1",
        "args1": [{
            "type": "input_statement",
            "name": "DO"
        }],
        "previousStatement": null,
        "nextStatement": null,
        "extensions": [
            "block_init_helpurl",
            "block_init_color"
        ],
        "tooltip": "%{BKY_IO_STEAMI_ONSWITCHBUTTONPRESSED_TOOLTIP}",
    },

    {
        "type": "io_steami_buttonPressed",
        "message0": "%{BKY_IO_STEAMI_BUTTONPRESSED_TITLE}",
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_BUTTONPRESSED_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "BUTTON",
                "options": [
                    [
                        "%{BKY_STEAMI_BUTTON_A}",
                        "A"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_B}",
                        "B"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_MENU}",
                        "MENU"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_UP}",
                        "UP"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_DOWN}",
                        "DOWN"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_LEFT}",
                        "LEFT"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_RIGHT}",
                        "RIGHT"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },
    {
        "type": "io_steami_buttonWasPressed",
        "message0": "%{BKY_IO_STEAMI_BUTTONWASPRESSED_TITLE}",
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_BUTTONWASPRESSED_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "BUTTON",
                "options": [
                    [
                        "%{BKY_STEAMI_BUTTON_A}",
                        "A"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_B}",
                        "B"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_MENU}",
                        "MENU"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_UP}",
                        "UP"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_DOWN}",
                        "DOWN"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_LEFT}",
                        "LEFT"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_RIGHT}",
                        "RIGHT"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },
    {
        "type": "io_steami_waitForButton",
        "message0": "%{BKY_IO_STEAMI_WAITFORBUTTON_TITLE}",
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_WAITFORBUTTON_TOOLTIP}",
        "args0": [
            {
                "type": "input_value",
                "name": "TIMEOUT",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "String"
    },
    {
        "type": "io_steami_tone",
        "message0": "%{BKY_IO_STEAMI_TONE_TITLE}",
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_TONE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "input_value",
                "name": "FREQ",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "DURATION",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_noTone",
        "message0": "%{BKY_IO_STEAMI_NOTONE_TITLE}",
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_NOTONE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_ticksDiff",
        "message0": "%{BKY_IO_STEAMI_TICKS_DIFF_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_TICKS_DIFF_TOOLTIP}",
        "args0": [
            {
                "type": "input_value",
                "name": "END",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "START",
                "check": "Number"
            }
        ],
        "style": "io_blocks",
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "io_steami_release",
        "message0": "%{BKY_IO_STEAMI_RELEASE_TITLE}",
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_RELEASE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "String"
    },

    {
        "type": "io_steami_padInput",
        "message0": "%{BKY_IO_STEAMI_PADINPUT_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_PADINPUT_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "PAD",
                "options": [
                    [
                        "P24",
                        "PAD_P24"
                    ],
                    [
                        "P25",
                        "PAD_P25"
                    ],
                    [
                        "P28",
                        "PAD_P28"
                    ],
                    [
                        "P29",
                        "PAD_P29"
                    ]
                ]
            },
            {
                "type": "field_dropdown",
                "name": "PULLUP",
                "options": [
                    [
                        "%{BKY_STEAMI_PAD_PULLUP}",
                        "True"
                    ],
                    [
                        "%{BKY_STEAMI_PAD_FLOATING}",
                        "False"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_padOutput",
        "message0": "%{BKY_IO_STEAMI_PADOUTPUT_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_PADOUTPUT_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "PAD",
                "options": [
                    [
                        "P24",
                        "PAD_P24"
                    ],
                    [
                        "P25",
                        "PAD_P25"
                    ],
                    [
                        "P28",
                        "PAD_P28"
                    ],
                    [
                        "P29",
                        "PAD_P29"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_padRead",
        "message0": "%{BKY_IO_STEAMI_PADREAD_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_PADREAD_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "PAD",
                "options": [
                    [
                        "P24",
                        "PAD_P24"
                    ],
                    [
                        "P25",
                        "PAD_P25"
                    ],
                    [
                        "P28",
                        "PAD_P28"
                    ],
                    [
                        "P29",
                        "PAD_P29"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "io_steami_padWrite",
        "message0": "%{BKY_IO_STEAMI_PADWRITE_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_PADWRITE_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "PAD",
                "options": [
                    [
                        "P24",
                        "PAD_P24"
                    ],
                    [
                        "P25",
                        "PAD_P25"
                    ],
                    [
                        "P28",
                        "PAD_P28"
                    ],
                    [
                        "P29",
                        "PAD_P29"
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
        "nextStatement": null
    },

    {
        "type": "io_steami_buttonWasReleased",
        "message0": "%{BKY_IO_STEAMI_BUTTONWASRELEASED_TITLE}",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "BUTTON",
                "options": [
                    [
                        "%{BKY_STEAMI_BUTTON_A}",
                        "A"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_B}",
                        "B"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_MENU}",
                        "MENU"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_UP}",
                        "UP"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_DOWN}",
                        "DOWN"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_LEFT}",
                        "LEFT"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_RIGHT}",
                        "RIGHT"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_BUTTONWASRELEASED_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Boolean"
    },
    {
        "type": "io_steami_buttonPressCount",
        "message0": "%{BKY_IO_STEAMI_BUTTONPRESSCOUNT_TITLE}",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "BUTTON",
                "options": [
                    [
                        "%{BKY_STEAMI_BUTTON_A}",
                        "A"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_B}",
                        "B"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_MENU}",
                        "MENU"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_UP}",
                        "UP"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_DOWN}",
                        "DOWN"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_LEFT}",
                        "LEFT"
                    ],
                    [
                        "%{BKY_STEAMI_BUTTON_RIGHT}",
                        "RIGHT"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_BUTTONPRESSCOUNT_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "io_steami_buttonStateDynamic",
        "message0": "%{BKY_IO_STEAMI_BUTTONSTATEDYNAMIC_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BUTTONSTATEDYNAMIC_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "BUTTON",
                "check": "String"
            },
            {
                "type": "field_dropdown",
                "name": "METHOD",
                "options": [
                    ["%{BKY_IO_STEAMI_BUTTONSTATEDYNAMIC_IS_PRESSED}", "is_pressed"],
                    ["%{BKY_IO_STEAMI_BUTTONSTATEDYNAMIC_WAS_PRESSED}", "was_pressed"],
                    ["%{BKY_IO_STEAMI_BUTTONSTATEDYNAMIC_WAS_RELEASED}", "was_released"]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },
    {
        "type": "io_steami_buttonPressCountDynamic",
        "message0": "%{BKY_IO_STEAMI_BUTTONPRESSCOUNTDYNAMIC_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BUTTONPRESSCOUNT_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "BUTTON",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "io_steami_hasFunction",
        "message0": "%{BKY_IO_STEAMI_HASFUNCTION_TITLE}",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "FUNCTION",
                "options": [
                    [
                        "%{BKY_STEAMI_FUNCTION_TEMPERATURE}",
                        "TEMPERATURE"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_HUMIDITY}",
                        "HUMIDITY"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_PRESSURE}",
                        "PRESSURE"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_DISTANCE}",
                        "DISTANCE"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_PROXIMITY}",
                        "PROXIMITY"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_ACCELEROMETER}",
                        "ACCELEROMETER"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_GYROSCOPE}",
                        "GYROSCOPE"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_MAGNETOMETER}",
                        "MAGNETOMETER"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_COMPASS}",
                        "COMPASS"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_LIGHT}",
                        "LIGHT"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_COLOR}",
                        "COLOR"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_GESTURE}",
                        "GESTURE"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_BATTERY}",
                        "BATTERY"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_BUTTONS}",
                        "BUTTONS"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_PADS}",
                        "PADS"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_USB_FILE}",
                        "USB_FILE"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_SCREEN}",
                        "SCREEN"
                    ],
                    [
                        "%{BKY_STEAMI_FUNCTION_MICROPHONE}",
                        "MICROPHONE"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "style": "io_blocks",
        "tooltip": "%{BKY_IO_STEAMI_HASFUNCTION_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Boolean"
    },
    {
        "type": "io_steami_handleInfo",
        "message0": "%{BKY_IO_STEAMI_HANDLEINFO_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_HANDLEINFO_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "INFO",
                "options": [
                    ["%{BKY_IO_STEAMI_HANDLEINFO_CHIP}", "chip"],
                    ["%{BKY_IO_STEAMI_HANDLEINFO_ERROR}", "error"]
                ]
            },
            {
                "type": "field_dropdown",
                "name": "HANDLE",
                "options": [
                    ["%{BKY_STEAMI_FUNCTION_TEMPERATURE}", "Temperature"],
                    ["%{BKY_STEAMI_FUNCTION_HUMIDITY}", "Humidity"],
                    ["%{BKY_STEAMI_FUNCTION_PRESSURE}", "Pressure"],
                    ["%{BKY_STEAMI_FUNCTION_DISTANCE}", "Distance"],
                    ["%{BKY_STEAMI_FUNCTION_PROXIMITY}", "Proximity"],
                    ["%{BKY_STEAMI_FUNCTION_BATTERY}", "Battery"],
                    ["%{BKY_STEAMI_FUNCTION_ACCELEROMETER}", "Accelerometer"],
                    ["%{BKY_STEAMI_FUNCTION_GYROSCOPE}", "Gyroscope"],
                    ["%{BKY_STEAMI_FUNCTION_MAGNETOMETER}", "Magnetometer"],
                    ["%{BKY_STEAMI_FUNCTION_COMPASS}", "Compass"],
                    ["%{BKY_STEAMI_FUNCTION_LIGHT}", "Light"],
                    ["%{BKY_STEAMI_FUNCTION_COLOR}", "Color"],
                    ["%{BKY_STEAMI_FUNCTION_GESTURE}", "Gesture"],
                    ["%{BKY_STEAMI_FUNCTION_BUTTONS}", "Buttons"],
                    ["%{BKY_STEAMI_FUNCTION_MICROPHONE}", "Microphone"],
                    ["%{BKY_STEAMI_FUNCTION_SCREEN}", "Screen"],
                    ["%{BKY_STEAMI_FUNCTION_USB_FILE}", "UsbFile"]
                ]
            }
        ],
        "inputsInline": true,
        "output": null
    },
    {
        "type": "io_steami_handleBegin",
        "message0": "%{BKY_IO_STEAMI_HANDLEBEGIN_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_HANDLEBEGIN_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "HANDLE",
                "options": [
                    ["%{BKY_STEAMI_FUNCTION_TEMPERATURE}", "Temperature"],
                    ["%{BKY_STEAMI_FUNCTION_HUMIDITY}", "Humidity"],
                    ["%{BKY_STEAMI_FUNCTION_PRESSURE}", "Pressure"],
                    ["%{BKY_STEAMI_FUNCTION_DISTANCE}", "Distance"],
                    ["%{BKY_STEAMI_FUNCTION_PROXIMITY}", "Proximity"],
                    ["%{BKY_STEAMI_FUNCTION_BATTERY}", "Battery"],
                    ["%{BKY_STEAMI_FUNCTION_ACCELEROMETER}", "Accelerometer"],
                    ["%{BKY_STEAMI_FUNCTION_GYROSCOPE}", "Gyroscope"],
                    ["%{BKY_STEAMI_FUNCTION_MAGNETOMETER}", "Magnetometer"],
                    ["%{BKY_STEAMI_FUNCTION_COMPASS}", "Compass"],
                    ["%{BKY_STEAMI_FUNCTION_LIGHT}", "Light"],
                    ["%{BKY_STEAMI_FUNCTION_COLOR}", "Color"],
                    ["%{BKY_STEAMI_FUNCTION_GESTURE}", "Gesture"],
                    ["%{BKY_STEAMI_FUNCTION_BUTTONS}", "Buttons"],
                    ["%{BKY_STEAMI_FUNCTION_MICROPHONE}", "Microphone"],
                    ["%{BKY_STEAMI_FUNCTION_USB_FILE}", "UsbFile"]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_handleBeginStatus",
        "message0": "%{BKY_IO_STEAMI_HANDLEBEGINSTATUS_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_HANDLEBEGINSTATUS_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "HANDLE",
                "options": [
                    ["%{BKY_STEAMI_FUNCTION_TEMPERATURE}", "Temperature"],
                    ["%{BKY_STEAMI_FUNCTION_HUMIDITY}", "Humidity"],
                    ["%{BKY_STEAMI_FUNCTION_PRESSURE}", "Pressure"],
                    ["%{BKY_STEAMI_FUNCTION_DISTANCE}", "Distance"],
                    ["%{BKY_STEAMI_FUNCTION_PROXIMITY}", "Proximity"],
                    ["%{BKY_STEAMI_FUNCTION_BATTERY}", "Battery"],
                    ["%{BKY_STEAMI_FUNCTION_ACCELEROMETER}", "Accelerometer"],
                    ["%{BKY_STEAMI_FUNCTION_GYROSCOPE}", "Gyroscope"],
                    ["%{BKY_STEAMI_FUNCTION_MAGNETOMETER}", "Magnetometer"],
                    ["%{BKY_STEAMI_FUNCTION_COMPASS}", "Compass"],
                    ["%{BKY_STEAMI_FUNCTION_LIGHT}", "Light"],
                    ["%{BKY_STEAMI_FUNCTION_COLOR}", "Color"],
                    ["%{BKY_STEAMI_FUNCTION_GESTURE}", "Gesture"],
                    ["%{BKY_STEAMI_FUNCTION_BUTTONS}", "Buttons"],
                    ["%{BKY_STEAMI_FUNCTION_MICROPHONE}", "Microphone"],
                    ["%{BKY_STEAMI_FUNCTION_SCREEN}", "Screen"],
                    ["%{BKY_STEAMI_FUNCTION_USB_FILE}", "UsbFile"]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },
    {
        "type": "io_steami_readDigitalPinPullUp",
        "message0": "%{BKY_IO_STEAMI_READDIGITALPINPULLUP_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_READDIGITALPINPULLUP_TOOLTIP}",
        "args0": [{
            "type": "field_grid_dropdown",
            "name": "PIN",
            "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
        }],
        "extensions": [
            "block_init_helpurl",
            "block_init_color",
            "pins_management_global"
        ],
        "output": "Boolean"
    },
    {
        "type": "io_steami_boardBegin",
        "message0": "%{BKY_IO_STEAMI_BOARDBEGIN_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BOARDBEGIN_TOOLTIP}",
        "style": "io_blocks",
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_boardIsV1c",
        "message0": "%{BKY_IO_STEAMI_BOARDISV1C_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BOARDISV1C_TOOLTIP}",
        "style": "io_blocks",
        "output": "Boolean"
    },
    {
        "type": "io_steami_chip",
        "message0": "%{BKY_IO_STEAMI_CHIP_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_CHIP_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "CHIP",
                "options": [
                    ["BME280", "BME280"],
                    ["WSEN_HIDS", "WSEN_HIDS"],
                    ["WSEN_PADS", "WSEN_PADS"],
                    ["APDS9960", "APDS9960"],
                    ["VL53L1X", "VL53L1X"],
                    ["ISM330DL", "ISM330DL"],
                    ["LIS2MDL", "LIS2MDL"],
                    ["BQ27441", "BQ27441"],
                    ["MCP23009E", "MCP23009E"],
                    ["SSD1327", "SSD1327"],
                    ["GC9A01", "GC9A01"],
                    ["IMP34DT05", "IMP34DT05"],
                    ["DAPLINK", "DAPLINK"]
                ]
            }
        ],
        "inputsInline": true,
        "output": null
    },
    {
        "type": "io_steami_status",
        "message0": "%{BKY_IO_STEAMI_STATUS_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_STATUS_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "STATUS",
                "options": [
                    ["OK", "OK"],
                    ["NOT_STARTED", "NOT_STARTED"],
                    ["NOT_RESPONDING", "NOT_RESPONDING"],
                    ["NOT_ON_THIS_BOARD", "NOT_ON_THIS_BOARD"],
                    ["UNKNOWN_BOARD", "UNKNOWN_BOARD"],
                    ["NO_MEMORY", "NO_MEMORY"]
                ]
            }
        ],
        "inputsInline": true,
        "output": null
    },
    {
        "type": "io_steami_boardClaim",
        "message0": "%{BKY_IO_STEAMI_BOARDCLAIM_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BOARDCLAIM_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "CHIP"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_boardClaimStatus",
        "message0": "%{BKY_IO_STEAMI_BOARDCLAIMSTATUS_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BOARDCLAIM_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "CHIP"
            }
        ],
        "inputsInline": true,
        "output": null
    },
    {
        "type": "io_steami_printInfo",
        "message0": "%{BKY_IO_STEAMI_PRINTINFO_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_PRINTINFO_TOOLTIP}",
        "style": "io_blocks",
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_boardRevision",
        "message0": "%{BKY_IO_STEAMI_BOARDREVISION_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BOARDREVISION_TOOLTIP}",
        "style": "io_blocks",
        "output": "Number"
    },
    {
        "type": "io_steami_boardOrigin",
        "message0": "%{BKY_IO_STEAMI_BOARDORIGIN_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BOARDORIGIN_TOOLTIP}",
        "style": "io_blocks",
        "output": "String"
    },
    // Configuration zone of the DAPLink chip: steami_config through Steami.config().
    {
        "type": "io_steami_boardName",
        "message0": "%{BKY_IO_STEAMI_BOARDNAME_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_BOARDNAME_TOOLTIP}",
        "style": "io_blocks",
        "output": "String"
    },
    {
        "type": "io_steami_setBoardName",
        "message0": "%{BKY_IO_STEAMI_SETBOARDNAME_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_SETBOARDNAME_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "io_steami_calibrationStored",
        "message0": "%{BKY_IO_STEAMI_CALIBRATIONSTORED_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_CALIBRATIONSTORED_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "SENSOR",
                "options": [
                    ["%{BKY_IO_STEAMI_CALIBRATION_MAGNETOMETER}", "magnetometer"],
                    ["%{BKY_IO_STEAMI_CALIBRATION_ACCELEROMETER}", "accelerometer"],
                    ["%{BKY_IO_STEAMI_CALIBRATION_MICROPHONE}", "microphone"],
                    ["%{BKY_IO_STEAMI_CALIBRATION_BME280}", "bme280"],
                    ["%{BKY_IO_STEAMI_CALIBRATION_WSEN_HIDS}", "wsen_hids"],
                    ["%{BKY_IO_STEAMI_CALIBRATION_WSEN_PADS}", "wsen_pads"]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },
    {
        "type": "io_steami_i2cScan",
        "message0": "%{BKY_IO_STEAMI_I2CSCAN_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_I2CSCAN_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "BUS",
                "options": [
                    ["%{BKY_IO_STEAMI_I2CSCAN_INTERNAL}", "INT"],
                    ["%{BKY_IO_STEAMI_I2CSCAN_EXTERNAL}", "EXT"]
                ]
            }
        ],
        "output": "Array"
    },
    // Runs a text as Python code (the kit's chapter 11 shows why a received text must not go there).
    {
        "type": "io_steami_exec",
        "message0": "%{BKY_IO_STEAMI_EXEC_TITLE}",
        "tooltip": "%{BKY_IO_STEAMI_EXEC_TOOLTIP}",
        "style": "io_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "CODE",
                "check": "String"
            }
        ],
        "previousStatement": null,
        "nextStatement": null
    }
]); // END JSON EXTRACT (Do not delete this comment.)
