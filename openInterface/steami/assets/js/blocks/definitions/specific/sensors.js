
/**
 * @fileoverview STeaMi sensors blocks
 */

Blockly.defineBlocksWithJsonArray([ // BEGIN JSON EXTRACT

    // Distance
    {
        "type": "sensors_steami_distance",
        "message0": "%{BKY_SENSORS_STEAMI_DISTANCE_TITLE}",
        "args0": [
            {
                "type": "field_grid_dropdown",
                "name": "UNIT",
                "options": [
                    ["mm", "Millimeter"],
                    ["cm", "Centimeter"],
                    ["m", "Meter"]
                ]
            }
        ],
        "output": "Number",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_DISTANCE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    {
        "type": "sensors_steami_temperature",
        "message0": "%{BKY_SENSORS_STEAMI_TEMPERATURE_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_TEMPERATURE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "sensors_steami_humidity",
        "message0": "%{BKY_SENSORS_STEAMI_HUMIDITY_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_HUMIDITY_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "sensors_steami_pressure",
        "message0": "%{BKY_SENSORS_STEAMI_PRESSURE_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_PRESSURE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "DATA_TYPE",
                "options": [
                    [
                        "%{BKY_SENSORS_STEAMI_PRESSURE_READ}",
                        "read"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_PRESSURE_ALTITUDE}",
                        "altitude"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "sensors_steami_battery",
        "message0": "%{BKY_SENSORS_STEAMI_BATTERY_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_BATTERY_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "DATA_TYPE",
                "options": [
                    ["%{BKY_SENSORS_STEAMI_BATTERY_PERCENT}", "percent"],
                    ["%{BKY_SENSORS_STEAMI_BATTERY_VOLTAGE}", "voltage"],
                    ["%{BKY_SENSORS_STEAMI_BATTERY_CURRENT}", "current"],
                    ["%{BKY_SENSORS_STEAMI_BATTERY_CAPACITY}", "capacity"],
                    ["%{BKY_SENSORS_STEAMI_BATTERY_FULL_CAPACITY}", "full_capacity"],
                    ["%{BKY_SENSORS_STEAMI_BATTERY_HEALTH}", "health"],
                    ["%{BKY_SENSORS_STEAMI_BATTERY_TEMPERATURE}", "temperature"],
                    ["%{BKY_SENSORS_STEAMI_BATTERY_MINUTES_LEFT}", "minutes_left"]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "sensors_steami_batteryCharging",
        "message0": "%{BKY_SENSORS_STEAMI_BATTERYCHARGING_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_BATTERYCHARGING_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Boolean"
    },
    {
        "type": "sensors_steami_acceleration",
        "message0": "%{BKY_SENSORS_STEAMI_ACCELERATION_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_ACCELERATION_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "DATA_TYPE",
                "options": [
                    [
                        "%{BKY_SENSORS_STEAMI_ACCELERATION_X}",
                        "x"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_ACCELERATION_Y}",
                        "y"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_ACCELERATION_Z}",
                        "z"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_ACCELERATION_STRENGTH}",
                        "strength"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "sensors_steami_rotation",
        "message0": "%{BKY_SENSORS_STEAMI_ROTATION_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_ROTATION_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "DATA_TYPE",
                "options": [
                    [
                        "%{BKY_SENSORS_STEAMI_ROTATION_X}",
                        "x"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_ROTATION_Y}",
                        "y"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_ROTATION_Z}",
                        "z"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "sensors_steami_magneticField",
        "message0": "%{BKY_SENSORS_STEAMI_MAGNETICFIELD_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_MAGNETICFIELD_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "DATA_TYPE",
                "options": [
                    [
                        "%{BKY_SENSORS_STEAMI_MAGNETICFIELD_X}",
                        "x"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_MAGNETICFIELD_Y}",
                        "y"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_MAGNETICFIELD_Z}",
                        "z"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_MAGNETICFIELD_STRENGTH}",
                        "strength"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "sensors_steami_axes",
        "message0": "%{BKY_SENSORS_STEAMI_AXES_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_AXES_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "SENSOR",
                "options": [
                    ["%{BKY_SENSORS_STEAMI_AXES_ACCELEROMETER}", "Accelerometer"],
                    ["%{BKY_SENSORS_STEAMI_AXES_GYROSCOPE}", "Gyroscope"],
                    ["%{BKY_SENSORS_STEAMI_AXES_MAGNETOMETER}", "Magnetometer"]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Array"
    },
    {
        "type": "sensors_steami_shaken",
        "message0": "%{BKY_SENSORS_STEAMI_SHAKEN_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_SHAKEN_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Boolean"
    },
    {
        "type": "sensors_steami_compassHeading",
        "message0": "%{BKY_SENSORS_STEAMI_COMPASSHEADING_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_COMPASSHEADING_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "sensors_steami_compassHeadingTilt",
        "message0": "%{BKY_SENSORS_STEAMI_COMPASSHEADINGTILT_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_COMPASSHEADINGTILT_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "sensors_steami_compassDirection",
        "message0": "%{BKY_SENSORS_STEAMI_COMPASSDIRECTION_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_COMPASSDIRECTION_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "String"
    },
    {
        "type": "sensors_steami_compassCalibrate",
        "message0": "%{BKY_SENSORS_STEAMI_COMPASSCALIBRATE_TITLE}",
        "args0": [{"type": "field_dropdown", "name": "SAVE", "options": [["%{BKY_STEAMI_CALIBRATION_TEMPORARY}", "False"], ["%{BKY_STEAMI_CALIBRATION_PERSIST}", "True"]]}],
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_COMPASSCALIBRATE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "sensors_steami_light",
        "message0": "%{BKY_SENSORS_STEAMI_LIGHT_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_LIGHT_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "sensors_steami_color",
        "message0": "%{BKY_SENSORS_STEAMI_COLOR_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_COLOR_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "field_dropdown",
                "name": "DATA_TYPE",
                "options": [
                    [
                        "%{BKY_SENSORS_STEAMI_COLOR_RED}",
                        "red"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_COLOR_GREEN}",
                        "green"
                    ],
                    [
                        "%{BKY_SENSORS_STEAMI_COLOR_BLUE}",
                        "blue"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "sensors_steami_colorRgb",
        "message0": "%{BKY_SENSORS_STEAMI_COLORRGB_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_COLORRGB_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Array"
    },
    {
        "type": "sensors_steami_gesture",
        "message0": "%{BKY_SENSORS_STEAMI_GESTURE_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_GESTURE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "String"
    },
    {
        "type": "sensors_steami_gestureTimeout",
        "message0": "%{BKY_SENSORS_STEAMI_GESTURETIMEOUT_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_GESTURETIMEOUT_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "TIMEOUT",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": "String"
    },
    {
        "type": "sensors_steami_microphoneLevel",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONELEVEL_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONELEVEL_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "sensors_steami_microphoneLoud",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONELOUD_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONELOUD_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Boolean"
    },
    {
        "type": "sensors_steami_microphoneFrequency",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONEFREQUENCY_TITLE}",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONEFREQUENCY_TOOLTIP}",
        "args0": [
            {
                "type": "input_value",
                "name": "MIN_DB",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "extensions": [
            "block_init_helpurl"
        ],
        "output": "Number"
    },
    {
        "type": "sensors_steami_microphoneBuffer",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONEBUFFER_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONEBUFFER_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "SIZE",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": "Array"
    },
    {
        "type": "sensors_steami_microphoneReadInto",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONEREADINTO_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONEREADINTO_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "BUFFER",
                "check": "Array"
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "sensors_steami_microphoneWindow",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONEWINDOW_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONEWINDOW_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "MS",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "sensors_steami_microphoneReady",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONEREADY_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONEREADY_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Boolean"
    },
    {
        "type": "sensors_steami_microphonePeak",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONEPEAK_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONEPEAK_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Number"
    },
    {
        "type": "sensors_steami_microphoneLoudThreshold",
        "message0": "%{BKY_SENSORS_STEAMI_MICROPHONELOUDTHRESHOLD_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MICROPHONELOUDTHRESHOLD_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "THRESHOLD",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },

    {
        "type": "sensors_steami_proximity",
        "message0": "%{BKY_SENSORS_STEAMI_PROXIMITY_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_PROXIMITY_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Number"
    },
    {
        "type": "sensors_steami_isNear",
        "message0": "%{BKY_SENSORS_STEAMI_ISNEAR_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_ISNEAR_TOOLTIP}",
        "args0": [{
            "type": "input_value",
            "name": "THRESHOLD",
            "check": "Number"
        }],
        "inputsInline": true,
        "style": "sensors_blocks",
        "output": "Boolean"
    },
    {
        "type": "sensors_steami_dewPoint",
        "message0": "%{BKY_SENSORS_STEAMI_DEWPOINT_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_DEWPOINT_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Number"
    },
    {
        "type": "sensors_steami_orientation",
        "message0": "%{BKY_SENSORS_STEAMI_ORIENTATION_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_ORIENTATION_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "String"
    },
    {
        "type": "sensors_steami_falling",
        "message0": "%{BKY_SENSORS_STEAMI_FALLING_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_FALLING_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Boolean"
    },
    {
        "type": "sensors_steami_magnetometerCalibrate",
        "message0": "%{BKY_SENSORS_STEAMI_MAGNETOMETERCALIBRATE_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MAGNETOMETERCALIBRATE_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "SAVE",
                "options": [
                    [
                        "%{BKY_STEAMI_CALIBRATION_TEMPORARY}",
                        "False"
                    ],
                    [
                        "%{BKY_STEAMI_CALIBRATION_PERSIST}",
                        "True"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "sensors_steami_calibrateDuration",
        "message0": "%{BKY_SENSORS_STEAMI_CALIBRATEDURATION_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_CALIBRATEDURATION_TOOLTIP}",
        "style": "sensors_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "SENSOR",
                "options": [
                    ["%{BKY_SENSORS_STEAMI_CALIBRATEDURATION_COMPASS}", "Compass"],
                    ["%{BKY_SENSORS_STEAMI_CALIBRATEDURATION_MAGNETOMETER}", "Magnetometer"]
                ]
            },
            {
                "type": "input_value",
                "name": "SECONDS",
                "check": "Number"
            },
            {
                "type": "field_dropdown",
                "name": "SAVE",
                "options": [
                    ["%{BKY_STEAMI_CALIBRATION_TEMPORARY}", "False"],
                    ["%{BKY_STEAMI_CALIBRATION_PERSIST}", "True"]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },

    {
        "type": "sensors_steami_compassCalibrationOk",
        "message0": "%{BKY_SENSORS_STEAMI_COMPASSCALIBRATIONOK_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_COMPASSCALIBRATIONOK_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Boolean",
        "args0": [
            {
                "type": "input_value",
                "name": "SECONDS",
                "check": "Number"
            },
            {
                "type": "field_dropdown",
                "name": "SAVE",
                "options": [
                    [
                        "%{BKY_STEAMI_CALIBRATION_TEMPORARY}",
                        "False"
                    ],
                    [
                        "%{BKY_STEAMI_CALIBRATION_PERSIST}",
                        "True"
                    ]
                ]
            }
        ],
        "inputsInline": true
    },
    {
        "type": "sensors_steami_magnetometerCalibrationOk",
        "message0": "%{BKY_SENSORS_STEAMI_MAGNETOMETERCALIBRATIONOK_TITLE}",
        "tooltip": "%{BKY_SENSORS_STEAMI_MAGNETOMETERCALIBRATIONOK_TOOLTIP}",
        "style": "sensors_blocks",
        "output": "Boolean",
        "args0": [
            {
                "type": "input_value",
                "name": "SECONDS",
                "check": "Number"
            },
            {
                "type": "field_dropdown",
                "name": "SAVE",
                "options": [
                    [
                        "%{BKY_STEAMI_CALIBRATION_TEMPORARY}",
                        "False"
                    ],
                    [
                        "%{BKY_STEAMI_CALIBRATION_PERSIST}",
                        "True"
                    ]
                ]
            }
        ],
        "inputsInline": true
    }
]); // END JSON EXTRACT (Do not delete this comment.)
