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
        "toolboxitemid": "camera",
        "name": "%{BKY_CATEGORY_CAMERA}",
        "style": "camera_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-camera"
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
            "icon": "icon_blockly svgIcon"
        },
        "contents": []
    },
    {
        "kind": "category",
        "toolboxitemid": "network",
        "name": "%{BKY_CATEGORY_NETWORK}",
        "style": "network_category",
        "cssConfig": {
            "icon": "icon_blockly fas fa-wifi"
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
    "camera": [
        {
            "kind": "category",
            "toolboxitemid": "camera_smart",
            "name": "Smart Camera",
            "style": "camera_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "camera_aicamera",
            "name": "%{BKY_SUBCATEGORY_AICAMERA}",
            "style": "camera_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        }
    ],
    "display": [
        {
            "kind": "category",
            "toolboxitemid": "display_led",
            "name": "%{BKY_SUBCATEGORY_LED}",
            "style": "display_category",
            "cssConfig": {
                "icon": "icon_blockly svgIcon"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "display_console",
            "name": "%{BKY_SUBCATEGORY_CONSOLE}",
            "style": "display_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-terminal"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "display_screen",
            "name": "%{BKY_CATEGORY_SCREEN}",
            "style": "display_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-display"
            },
            "contents": []
        }
    ],
    "io": [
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
            "toolboxitemid": "io_buttons",
            "name": "%{BKY_SUBCATEGORY_BUTTONS}",
            "style": "io_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-circle-dot"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "io_events",
            "name": "%{BKY_SUBCATEGORY_EVENTS}",
            "style": "io_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-bolt"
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
        }
    ],
    "actuators": [
        {
            "kind": "category",
            "toolboxitemid": "actuators_audio",
            "name": "%{BKY_SUBCATEGORY_AUDIO}",
            "style": "actuators_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-volume-high"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "actuators_motors",
            "name": "%{BKY_SUBCATEGORY_SHORT_MOTORS}",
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
            "toolboxitemid": "robots_motors",
            "name": "%{BKY_SUBCATEGORY_MOTORS}",
            "style": "robots_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-gears"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "robots_sensors",
            "name": "%{BKY_SUBCATEGORY_SENSORS}",
            "style": "robots_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-plug"
            },
            "contents": []
        },
        {
            "kind": "category",
            "toolboxitemid": "robots_gamepad",
            "name": "%{BKY_SUBCATEGORY_GAMEPAD}",
            "style": "robots_category",
            "cssConfig": {
                "icon": "icon_blockly fas fa-gamepad"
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
            "subCategoryId": "display_led",
            "contents": [
                {
                    "blocks": [
                        'cyberpi_led_on_all_RGB',
                        'cyberpi_led_on_all_palette',
                        'cyberpi_led_on_RGB',
                        'cyberpi_led_on_palette',
                        'cyberpi_led_on_duration',
                        'cyberpi_led_off',
                        'cyberpi_led_play',
                        'cyberpi_led_move',
                        'cyberpi_led_show',
                        'cyberpi_led_set_brightness',
                        'cyberpi_led_add_brightness',
                        'cyberpi_led_get_brightness'
                    ]
                },
                {
                    "label": "%{BKY_CYBERPI_LABEL_LED_STRIPS}",
                    "blocks": [
                        'mbot2_ledstrip_on',
                        'mbot2_ledstrip_show',
                        'mbot2_ledstrip_move',
                        'mbot2_ledstrip_off',
                        'mbot2_ledstrip_set_brightness',
                        'mbot2_ledstrip_add_brightness',
                        'mbot2_ledstrip_get_brightness',
                        'mbuild_rgb_led_on',
                        'mbuild_rgb_led_off',
                        'mbuild_rgb_led_set',
                        'mbuild_rgb_led_get',
                        'mbuild_led_driver_on',
                        'mbuild_led_driver_show',
                        'mbuild_led_driver_off',
                        'mbuild_led_driver_set',
                        'mbuild_led_driver_set_mode'
                    ]
                },
                {
                    "label": "%{BKY_MBUILD_MODULE_LED_MATRIX}",
                    "blocks": [
                        'mbuild_led_matrix_show',
                        'mbuild_led_matrix_print',
                        'mbuild_led_matrix_print_at',
                        'mbuild_led_matrix_set_pixel',
                        'mbuild_led_matrix_clear'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "display_console",
            "contents": [
                {
                    "blocks": [
                        'cyberpi_console_print',
                        'cyberpi_console_set_font'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "display_screen",
            "contents": [
                {
                    "label": "%{BKY_SUBCATEGORY_TEXT}",
                    "blocks": [
                            'cyberpi_display_show_label',
                            'cyberpi_display_show_label_xy',
                            'cyberpi_display_clear',
                            'cyberpi_display_rotate_to',
                            'cyberpi_display_off'
                        ]
                    },
                {
                    "label": "%{BKY_SUBCATEGORY_CHART}",
                    "blocks": [
                            'cyberpi_chart_set_brush_palette',
                            'cyberpi_chart_set_brush',
                            'cyberpi_linechart_set_step',
                            'cyberpi_linechart_add',
                            'cyberpi_barchart_add',
                            'cyberpi_table_add',
                            'cyberpi_chart_map',
                        ]
                    },
                {
                    "label": "Sprites",
                    "blocks": [
                        'variables_set-sprite',
                        'cyberpi_sprite_new',
                        'cyberpi_sprite_draw',
                        'cyberpi_sprite_draw_sketch',
                        'cyberpi_sprite_draw_pixel',
                        'cyberpi_sprite_move',
                        'cyberpi_sprite_move_to',
                        'cyberpi_sprite_move_random',
                        'cyberpi_sprite_rotate',
                        'cyberpi_sprite_set_size',
                        'cyberpi_sprite_set_align',
                        'cyberpi_sprite_set_color',
                        'cyberpi_sprite_close_color',
                        'cyberpi_sprite_mirror',
                        'cyberpi_sprite_visibility',
                        'cyberpi_sprite_layer',
                        'cyberpi_sprite_get',
                        'cyberpi_sprite_is_touch',
                        'cyberpi_sprite_is_touch_edge',
                        'cyberpi_screen_background',
                        'cyberpi_screen_render',
                        'cyberpi_screen_autorender',
                        'cyberpi_screen_get_color'
                    ]
                },
                {
                    "label": "%{BKY_SUBCATEGORY_CYBERPI_SKETCH}",
                    "blocks": [
                        'cyberpi_sketch_pen',
                        'cyberpi_sketch_move',
                        'cyberpi_sketch_move_to',
                        'cyberpi_sketch_turn',
                        'cyberpi_sketch_circle',
                        'cyberpi_sketch_set_color',
                        'cyberpi_sketch_set',
                        'cyberpi_sketch_get',
                        'cyberpi_sketch_is_start'
                    ]
                }
            ]
        }
    ],
    "io": [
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
            "subCategoryId": "io_buttons",
            "contents": [
                {
                    "blocks": [
                        'io_controller_onButtonPressed',
                        'io_controller_isButtonPressed',
                        'io_controller_get_count',
                        'io_controller_reset_count'
                    ]
                },
                {
                    "label": "%{BKY_CYBERPI_LABEL_CONTROLS}",
                    "blocks": [
                        'mbuild_button_is_press',
                        'mbuild_get_count',
                        'mbuild_reset_count',
                        'mbuild_joystick_get',
                        'mbuild_joystick_is',
                        'mbuild_multi_touch_is_touch',
                        'mbuild_multi_touch_reset',
                        'mbuild_angle_sensor_get',
                        'mbuild_angle_sensor_is',
                        'mbuild_angle_sensor_reset',
                        'mbuild_sensor_get-slider'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "io_events",
            "contents": [
                {
                    "blocks": [
                        'io_event_start',
                        'io_event_is_press',
                        'io_cyberpi_broadcast',
                        'io_event_receive',
                        'io_event_motion',
                        'io_event_threshold',
                        'io_event_wifi_broadcast',
                        'io_cyberpi_stop'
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
                        'io_writeDigitalPin',
                        // 'io_readAnalogPin',
                        'io_writePwm',
                        // 'io_writeAnalogPin',
                        'io_setPwm',
                        'io_stopPwm',
                        'io_getVoltage'
                    ]
                },
                {
                    "label": "%{BKY_SUBCATEGORY_PINS} S1 / S2",
                    "blocks": [
                        'mbot2_pin_write_digital',
                        'mbot2_pin_read_digital',
                        'mbot2_pin_set_pwm',
                        'mbot2_pin_read_analog'
                    ]
                }
            ]
        }
    ],
    "communication": [
        {
            "label": "%{BKY_SUBCATEGORY_SERIAL_CONNECTION}",
            "blocks": [
                'communication_serialWrite',
                'communication_graphSerialWrite',
                'communication_playComputerMusic',
                'communication_playComputerFrequency',
                'communication_stopComputerMusic'
            ]
        },
        {
            "label": "%{BKY_MBUILD_MODULE_IR}",
            "blocks": [
                'mbuild_ir_send',
                'mbuild_ir_receive',
                'mbuild_ir_is_receive',
                'mbuild_ir_send_record'
            ]
        }
    ],
    "sensors": [
        {
            "label": "%{BKY_SUBCATEGORY_CYBERPI}",
            "blocks": [
                'sensors_esp32_raw_temperature',
                'sensors_esp32_hall_sensor',
                'sensors_cyberpi_get_bri',
                'sensors_cyberpi_get_loudness',
                'sensors_cyberpi_get_system_info'
            ]
        },
        {
            "label": "%{BKY_CYBERPI_LABEL_MOTION}",
            "blocks": [
                'sensors_cyberpi_is_motion',
                'sensors_cyberpi_get_motion',
                'sensors_cyberpi_get_axis',
                'sensors_cyberpi_reset_rotation',
                'sensors_cyberpi_reset_yaw',
                'mbuild_motion_sensor_is',
                'mbuild_motion_sensor_get',
                'mbuild_motion_sensor_get_axis',
                'mbuild_motion_sensor_reset_rotation',
                'mbuild_science_get-compass',
                'mbuild_science_compass_get',
                'mbuild_science_is-compass',
                'mbuild_science_compass_calibrate'
            ]
        },
        {
            "label": "%{BKY_CYBERPI_LABEL_DISTANCE}",
            "blocks": [
                'mbuild_sensor_get-ultrasonic',
                'mbuild_sensor_get-ranging',
                'mbuild_detect_is-pir',
                'mbuild_science_is-pir',
                'mbuild_detect_is-magnetic'
            ]
        },
        {
            "label": "%{BKY_CYBERPI_LABEL_LIGHT_SOUND}",
            "blocks": [
                'mbuild_sensor_get-light',
                'mbuild_dual_rgb_is_color',
                'mbuild_dual_rgb_get',
                'mbuild_dual_rgb_set_led',
                'mbuild_dual_rgb_off_led',
                'mbuild_sensor_get-sound'
            ]
        },
        {
            "label": "%{BKY_CYBERPI_LABEL_WEATHER}",
            "blocks": [
                'mbuild_sensor_get-temp',
                'mbuild_humiture_get-temp',
                'mbuild_humiture_get-humidity',
                'mbuild_science_get-temp',
                'mbuild_science_get-humidity',
                'mbuild_science_get-atmos',
                'mbuild_science_get-altitude'
            ]
        },
        {
            "label": "%{BKY_CYBERPI_LABEL_SOIL}",
            "blocks": [
                'mbuild_sensor_get-soil',
                'mbuild_science_get-soil',
                'mbuild_science_get-soil_resistance',
                'mbuild_science_is-soil'
            ]
        },
        {
            "label": "%{BKY_CYBERPI_LABEL_GAS_FLAME}",
            "blocks": [
                'mbuild_sensor_get-mq2',
                'mbuild_mq2_is_detect',
                'mbuild_science_get-mq2',
                'mbuild_science_is-mq2',
                'mbuild_science_mq2_on',
                'mbuild_science_mq2_off',
                'mbuild_sensor_get-flame',
                'mbuild_detect_is-flame',
                'mbuild_science_get-flame',
                'mbuild_science_is-flame'
            ]
        },
        {
            "label": "%{BKY_CYBERPI_LABEL_TOUCH}",
            "blocks": [
                'mbuild_science_get-touch',
                'mbuild_science_is-touch'
            ]
        }
    ],
    "camera": [
        {
            "subCategoryId": 'camera_smart',
            "contents": [
                {
                    "label": "%{BKY_SMARTCAMERA_LABEL_GENERAL}",
                    "blocks": [
                        'mbuild_camera_set_mode',
                        'mbuild_camera_light',
                        'mbuild_camera_reset'
                    ]
                },
                {
                    "label": "%{BKY_SMARTCAMERA_LABEL_COLOR_BLOCKS}",
                    "blocks": [
                        'mbuild_camera_learn',
                        'mbuild_camera_detect_sign',
                        'mbuild_camera_detect_sign_location',
                        'mbuild_camera_get_sign'
                    ]
                },
                {
                    "label": "%{BKY_SMARTCAMERA_LABEL_BARCODES}",
                    "blocks": [
                        'mbuild_camera_detect_label',
                        'mbuild_camera_get_label'
                    ]
                },
                {
                    "label": "%{BKY_SMARTCAMERA_LABEL_LINE}",
                    "blocks": [
                        'mbuild_camera_set_line',
                        'mbuild_camera_detect_cross',
                        'mbuild_camera_get_line',
                        'mbuild_camera_get_cross_angle',
                        'mbuild_camera_set_vector_angle'
                    ]
                },
                {
                    "label": "%{BKY_SMARTCAMERA_LABEL_FOLLOW}",
                    "blocks": [
                        'mbuild_camera_set_kp',
                        'mbuild_camera_get_diff_speed',
                        'mbuild_camera_is_lock'
                    ]
                }
            ]
        },
        {
            "subCategoryId": 'camera_aicamera',
            "contents": [
                {
                    "label": "%{BKY_AICAMERA_LABEL_GENERAL}",
                    "blocks": [
                        'aicamera_start_recognition',
                        'aicamera_current_mode',
                        'aicamera_light'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_FACES}",
                    "blocks": [
                        'aicamera_face_learn',
                        'aicamera_face_rename',
                        'aicamera_face_delete_all',
                        'aicamera_face_delete',
                        'aicamera_face_get',
                        'aicamera_face_get_text',
                        'aicamera_face_get_by_name',
                        'aicamera_face_get_emotion_by_name'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_OBJECTS}",
                    "blocks": [
                        'aicamera_object_count',
                        'aicamera_object_rename',
                        'aicamera_object_delete',
                        'aicamera_object_get',
                        'aicamera_object_get_kind',
                        'aicamera_object_get_by_type'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_COLORS}",
                    "blocks": [
                        'aicamera_color_count',
                        'aicamera_color_get',
                        'aicamera_color_get_color'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_TAGS}",
                    "blocks": [
                        'aicamera_tag_mode',
                        'aicamera_tag_set_size',
                        'aicamera_tag_get',
                        'aicamera_tag_get_result',
                        'aicamera_tag_get_by_result',
                        'aicamera_tag_angle',
                        'aicamera_tag_angle_by_result',
                        'aicamera_tag_distance',
                        'aicamera_tag_distance_by_result'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_GESTURES}",
                    "blocks": [
                        'aicamera_gesture_get',
                        'aicamera_gesture_get_type',
                        'aicamera_gesture_get_by_type',
                        'aicamera_gesture_get_point',
                        'aicamera_gesture_get_point_by_type'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_PATH}",
                    "blocks": [
                        'aicamera_path_detected',
                        'aicamera_path_get',
                        'aicamera_path_offset'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_POSTURES}",
                    "blocks": [
                        'aicamera_posture_get',
                        'aicamera_posture_get_type',
                        'aicamera_posture_get_by_type',
                        'aicamera_posture_get_point',
                        'aicamera_posture_get_point_by_type'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_TEXT}",
                    "blocks": [
                        'aicamera_text_get',
                        'aicamera_text_get_result',
                        'aicamera_text_get_by_result'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_SPEECH}",
                    "blocks": [
                        'aicamera_speech_result',
                        'aicamera_speech_is_keyword',
                        'aicamera_speech_record_keyword',
                        'aicamera_speech_keyword_count'
                    ]
                },
                {
                    "label": "%{BKY_AICAMERA_LABEL_MODELS}",
                    "blocks": [
                        'aicamera_model_deploy',
                        'aicamera_detection_get',
                        'aicamera_detection_get_type',
                        'aicamera_detection_get_by_type',
                        'aicamera_classification_result',
                        'aicamera_classification_confidence'
                    ]
                }
            ]
        }
    ],
    "actuators": [
        {
            "subCategoryId": "actuators_audio",
            "contents": [
                {
                    "blocks": [
                        'actuators_audio_play',
                        'actuators_audio_play_until',
                        'actuators_audio_play_tone',
                        'actuators_audio_play_note',
                        'actuators_audio_play_drum',
                        'actuators_audio_start_recording',
                        'actuators_audio_stop_recording',
                        'actuators_audio_play_recording',
                        'actuators_audio_play_recording_until',
                        'actuators_audio_add_tempo',
                        'actuators_audio_set_tempo',
                        'actuators_audio_get_tempo',
                        'actuators_audio_add_volume',
                        'actuators_audio_set_volume',
                        'actuators_audio_get_volume',
                        'actuators_audio_stop'
                    ]
                },
                {
                    "label": "%{BKY_MBUILD_MODULE_SPEAKER}",
                    "blocks": [
                        'mbuild_speaker_play_tone',
                        'mbuild_speaker_play_music',
                        'mbuild_speaker_mute',
                        'mbuild_speaker_volume',
                        'mbuild_speaker_get_vol',
                        'mbuild_speaker_is_play'
                    ]
                }
            ]
        },
        {
            "subCategoryId": "actuators_motors",
            "contents": [
                {
                    "label": "%{BKY_CYBERPI_LABEL_MOTORS}",
                    "blocks": [
                        'mbot2_motors_set_power',
                        'mbot2_motors_add_power',
                        'mbot2_motors_get_power',
                        'mbot2_motors_stop',
                        'mbuild_motor_driver_power',
                        'mbuild_motor_driver_stop',
                        'mbuild_driver_get-motor',
                        'mbuild_driver_get-motor_load'
                    ]
                },
                {
                    "label": "%{BKY_SUBCATEGORY_SERVOMOTORS}",
                    "blocks": [
                        'mbot2_servos_set_angle',
                        'mbot2_servos_add_angle',
                        'mbot2_servos_get_angle',
                        'mbot2_servos_reset',
                        'mbot2_servos_release',
                        'mbuild_servo_driver_angle',
                        'mbuild_servo_driver_release',
                        'mbuild_driver_get-servo',
                        'mbuild_driver_get-servo_load',
                        'mbuild_smart_servo_turn',
                        'mbuild_smart_servo_run',
                        'mbuild_smart_servo_action-stop',
                        'mbuild_smart_servo_action-release',
                        'mbuild_smart_servo_action-lock',
                        'mbuild_smart_servo_action-reset',
                        'mbuild_smart_servo_get-angle',
                        'mbuild_smart_servo_get-speed'
                    ]
                }
            ]
        }
    ],
    "robots": [
        {
            "subCategoryId": 'robots_motors',
            "contents": [
                {
                    "label": "%{BKY_SUBCATEGORY_ENCODER_MOTORS}",
                    "blocks": [
                        'robots_mbot2_move',
                        'robots_mbot2_move_by',
                        'robots_mbot2_turn',
                        'robots_mbot2_drive',
                        'robots_mbot2_control_motor',
                        'robots_mbot2_turn_motor',
                        'robots_mbot2_stop_motor',
                        'robots_mbot2_get_motor_encoding',
                        'robots_mbot2_reset_motor_angular_position',
                        'robots_mbot2_control_motor_locking',
                        'robots_mbot2_follow_line'
                    ]
                }
            ]
        },
        {
            "subCategoryId": 'robots_sensors',
            "contents": [
                {
                    "label": "%{BKY_SUBCATEGORY_ULTRASONIC_SENSORS}",
                    "blocks": [
                        'robots_mbot2_ultrasonic_getDistance',
                        'robots_mbot2_ultrasonic_setBrightness',
                        'robots_mbot2_ultrasonic_getBrightness',
                        'robots_mbot2_ultrasonic_stopLED',
                        'robots_mbot2_ultrasonic_playLED'
                    ]
                },
                {
                    "label": "%{BKY_SUBCATEGORY_QUAD_RGB_SENSORS}",
                    "blocks": [
                        'sensors_mbuild_quad_RGB_detection_L1_R1_is',
                        'sensors_mbuild_quad_RGB_get_detection_L1_R1',
                        'sensors_mbuild_quad_RGB_detection_is',
                        'sensors_mbuild_quad_RGB_get_detection',
                        'sensors_mbuild_quad_RGB_is_color_detected',
                        'sensors_mbuild_quad_RGB_get_probe_data',
                        'sensors_mbuild_quad_RGB_get_offset_track',
                        'sensors_mbuild_quad_RGB_define_color',
                        'sensors_mbuild_quad_RGB_set_color_list',
                        'sensors_mbuild_quad_RGB_close_led',
                        'sensors_mbuild_quad_RGB_get_light',
                        'sensors_mbuild_quad_RGB_set_custom_color',
                        'sensors_mbuild_quad_RGB_calibrate',
                        'sensors_mbuild_quad_RGB_color_mode'
                    ]
                }
            ]
        },
        {
            "subCategoryId": 'robots_gamepad',
            "contents": [
                {
                    "label": "%{BKY_SUBCATEGORY_GAMEPAD}",
                    "blocks": [
                        'robots_gamepad_is_key_pressed',
                        'robots_gamepad_get_joystick'
                    ]
                }
            ]
        }
    ],
    "network": [
        {
            "label": "%{BKY_SUBCATEGORY_WIFI}",
            "blocks": [
                'cyberpi_wifi_connect',
                'cyberpi_wifi_disconnect',
                'cyberpi_wifi_is_connect'
            ]
        },
        {
            "label": "LAN",
            "blocks": [
                'cyberpi_wifi_broadcast_set',
                'cyberpi_wifi_broadcast_get'
            ]
        }
    ],
    "logic": [{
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
    "loops": [{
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