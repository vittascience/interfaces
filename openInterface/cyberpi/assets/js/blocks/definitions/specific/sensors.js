/**
 * @fileoverview Sensors blocks for CyberPi.
 */

Blockly.defineBlocksWithJsonArray([ // BEGIN JSON EXTRACT

    /* Begin board sensors blocks*/

    // BLOCK READ HALL SENSOR
    {
        "type": "sensors_esp32_hall_sensor",
        "message0": "%{BKY_SENSORS_READ_HALL_SENSOR_TITLE}",
        "output": "Number",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_READ_HALL_SENSOR_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // BLOCK READ MICROPROCESSOR TEMP
    {
        "type": "sensors_esp32_raw_temperature",
        "message0": "%{BKY_SENSORS_READ_PROCESSOR_TEMP_TITLE}",
        "args0": [{
            "type": "field_grid_dropdown",
            "name": "UNIT",
            "options": [
                ["(°C)", "CELSIUS"],
                ["(°F)", "FAHRENHEIT"],
                ["(K)", "KELVIN"]
            ]
        }],
        "output": "Number",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_READ_PROCESSOR_TEMP_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // CYBERPI - GET BRIGHTNESS
    {
        "type": "sensors_cyberpi_get_bri",
        "message0": "%{BKY_SENSORS_CYBERPI_GET_BRIGHTNESS_TITLE}",
        "output": "Number",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_GET_BRIGHTNESS_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },


    // CYBERPI - GET LOUDNESS
    {
        "type": "sensors_cyberpi_get_loudness",
        "message0": "%{BKY_SENSORS_CYBERPI_GET_LOUDNESS_TITLE}",
        "output": "Number",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_GET_LOUDNESS_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // CYBERPI - SYSTEM INFORMATION (battery, MAC address...)
    {
        "type": "sensors_cyberpi_get_system_info",
        "message0": "%1",
        "args0": [{
            "type": "field_dropdown",
            "name": "INFO",
            "options": [
                ["%{BKY_SENSORS_CYBERPI_INFO_BATTERY}", "get_battery"],
                ["%{BKY_SENSORS_CYBERPI_INFO_MAC_ADDRESS}", "get_mac_address"],
                ["%{BKY_SENSORS_CYBERPI_INFO_BLE}", "get_ble"],
                ["%{BKY_SENSORS_CYBERPI_INFO_LANGUAGE}", "get_language"],
                ["%{BKY_SENSORS_CYBERPI_INFO_SHIELD}", "get_shield"],
                ["%{BKY_SENSORS_CYBERPI_INFO_EXTRA_BATTERY}", "get_extra_battery"],
                ["%{BKY_SENSORS_CYBERPI_INFO_NAME}", "get_name"],
                ["%{BKY_SENSORS_CYBERPI_INFO_FIRMWARE}", "get_firmware_version"]
            ]
        }],
        "output": null,
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_GET_SYSTEM_INFO_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    /* Begin motion sensing blocks */

    // CYBERPI - POSTURE OR MOTION DETECTED
    {
        "type": "sensors_cyberpi_is_motion",
        "message0": "%{BKY_SENSORS_CYBERPI_IS_MOTION_TITLE}",
        "args0": [{
            "type": "field_dropdown",
            "name": "MOTION",
            "options": [
                ["%{BKY_CYBERPI_MOTION_TILTFORWARD}", "tiltforward"],
                ["%{BKY_CYBERPI_MOTION_TILTBACK}", "tiltback"],
                ["%{BKY_CYBERPI_MOTION_TILTLEFT}", "tiltleft"],
                ["%{BKY_CYBERPI_MOTION_TILTRIGHT}", "tiltright"],
                ["%{BKY_CYBERPI_MOTION_FACEUP}", "faceup"],
                ["%{BKY_CYBERPI_MOTION_FACEDOWN}", "facedown"],
                ["%{BKY_CYBERPI_MOTION_STAND}", "stand"],
                ["%{BKY_CYBERPI_MOTION_HANDSTAND}", "handstand"],
                ["%{BKY_CYBERPI_MOTION_SHAKE}", "shake"],
                ["%{BKY_CYBERPI_MOTION_WAVEUP}", "waveup"],
                ["%{BKY_CYBERPI_MOTION_WAVEDOWN}", "wavedown"],
                ["%{BKY_CYBERPI_MOTION_WAVELEFT}", "waveleft"],
                ["%{BKY_CYBERPI_MOTION_WAVERIGHT}", "waveright"],
                ["%{BKY_CYBERPI_MOTION_FREEFALL}", "freefall"],
                ["%{BKY_CYBERPI_MOTION_CLOCKWISE}", "clockwise"],
                ["%{BKY_CYBERPI_MOTION_ANTICLOCKWISE}", "anticlockwise"]
            ]
        }],
        "output": "Boolean",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_IS_MOTION_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // CYBERPI - MOTION DATA (angles, shaking, waving)
    {
        "type": "sensors_cyberpi_get_motion",
        "message0": "%{BKY_SENSORS_CYBERPI_GET_MOTION_TITLE}",
        "args0": [{
            "type": "field_dropdown",
            "name": "DATA",
            "options": [
                ["%{BKY_CYBERPI_MOTION_PITCH}", "get_pitch"],
                ["%{BKY_CYBERPI_MOTION_ROLL}", "get_roll"],
                ["%{BKY_CYBERPI_MOTION_YAW}", "get_yaw"],
                ["%{BKY_CYBERPI_MOTION_SHAKEVAL}", "get_shakeval"],
                ["%{BKY_CYBERPI_MOTION_WAVE_ANGLE}", "get_wave_angle"],
                ["%{BKY_CYBERPI_MOTION_WAVE_SPEED}", "get_wave_speed"]
            ]
        }],
        "output": "Number",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_GET_MOTION_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // CYBERPI - ACCELERATION, ANGULAR SPEED OR ROTATION ON AN AXIS
    {
        "type": "sensors_cyberpi_get_axis",
        "message0": "%{BKY_SENSORS_CYBERPI_GET_AXIS_TITLE}",
        "args0": [{
            "type": "field_dropdown",
            "name": "DATA",
            "options": [
                ["%{BKY_CYBERPI_MOTION_ACC}", "get_acc"],
                ["%{BKY_CYBERPI_MOTION_GYRO}", "get_gyro"],
                ["%{BKY_CYBERPI_MOTION_ROTATION}", "get_rotation"]
            ]
        }, {
            "type": "field_dropdown",
            "name": "AXIS",
            "options": [
                ["x", "x"],
                ["y", "y"],
                ["z", "z"]
            ]
        }],
        "output": "Number",
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_GET_AXIS_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // CYBERPI - RESET ROTATION ANGLES
    {
        "type": "sensors_cyberpi_reset_rotation",
        "message0": "%{BKY_SENSORS_CYBERPI_RESET_ROTATION_TITLE}",
        "args0": [{
            "type": "field_dropdown",
            "name": "AXIS",
            "options": [
                ["%{BKY_CYBERPI_MOTION_ALL_AXES}", "all"],
                ["x", "x"],
                ["y", "y"],
                ["z", "z"]
            ]
        }],
        "previousStatement": null,
        "nextStatement": null,
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_RESET_ROTATION_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // CYBERPI - RESET YAW
    {
        "type": "sensors_cyberpi_reset_yaw",
        "message0": "%{BKY_SENSORS_CYBERPI_RESET_YAW_TITLE}",
        "previousStatement": null,
        "nextStatement": null,
        "style": "sensors_blocks",
        "tooltip": "%{BKY_SENSORS_CYBERPI_RESET_YAW_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

]); // END JSON EXTRACT (Do not delete this comment.)