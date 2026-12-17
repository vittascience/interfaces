/**
 * @fileoverview Sprites, background and drawing (cyberpi.sketch) blocks of the CyberPi screen.
 * A sprite is a Python variable created by the cyberpi_sprite_create_* blocks.
 */

Blockly.defineBlocksWithJsonArray([
        {
            "type": "cyberpi_sprite_new",
            "message0": "%{BKY_CYBERPI_SPRITE_NEW_TITLE}",
            "inputsInline": true,
            "output": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_NEW_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_draw",
            "message0": "%{BKY_CYBERPI_SPRITE_DRAW_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_DRAW_MODE_DRAW_TEXT}",
                            "draw_text"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_DRAW_MODE_DRAW_QR}",
                            "draw_QR"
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_DRAW_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_draw_sketch",
            "message0": "%{BKY_CYBERPI_SPRITE_DRAW_SKETCH_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_DRAW_SKETCH_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_draw_pixel",
            "message0": "%{BKY_CYBERPI_SPRITE_DRAW_PIXEL_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_pixel_art",
                    "name": "PIXELS"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_DRAW_PIXEL_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_move",
            "message0": "%{BKY_CYBERPI_SPRITE_MOVE_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_MOVE_AXIS_MOVE_X}",
                            "move_x"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_MOVE_AXIS_MOVE_Y}",
                            "move_y"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "STEP",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_MOVE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_move_to",
            "message0": "%{BKY_CYBERPI_SPRITE_MOVE_TO_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_MOVE_TO_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_move_random",
            "message0": "%{BKY_CYBERPI_SPRITE_MOVE_RANDOM_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_MOVE_RANDOM_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_rotate",
            "message0": "%{BKY_CYBERPI_SPRITE_ROTATE_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_ROTATE_MODE_ROTATE}",
                            "rotate"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_ROTATE_MODE_ROTATE_TO}",
                            "rotate_to"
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_ROTATE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_set_size",
            "message0": "%{BKY_CYBERPI_SPRITE_SET_SIZE_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "input_value",
                    "name": "SIZE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_SET_SIZE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_set_align",
            "message0": "%{BKY_CYBERPI_SPRITE_SET_ALIGN_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "ALIGN",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_CENTER}",
                            "center"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_TOP_LEFT}",
                            "top_left"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_TOP_MID}",
                            "top_mid"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_TOP_RIGHT}",
                            "top_right"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_MID_LEFT}",
                            "mid_left"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_MID_RIGHT}",
                            "mid_right"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_BOTTOM_LEFT}",
                            "bottom_left"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_BOTTOM_MID}",
                            "bottom_mid"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_SET_ALIGN_ALIGN_BOTTOM_RIGHT}",
                            "bottom_right"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_SET_ALIGN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_set_color",
            "message0": "%{BKY_CYBERPI_SPRITE_SET_COLOR_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_SET_COLOR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_close_color",
            "message0": "%{BKY_CYBERPI_SPRITE_CLOSE_COLOR_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_CLOSE_COLOR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_mirror",
            "message0": "%{BKY_CYBERPI_SPRITE_MIRROR_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_MIRROR_AXIS_Y}",
                            "y"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_MIRROR_AXIS_X}",
                            "x"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_MIRROR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_visibility",
            "message0": "%{BKY_CYBERPI_SPRITE_VISIBILITY_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "ACTION",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_VISIBILITY_ACTION_SHOW}",
                            "show"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_VISIBILITY_ACTION_HIDE}",
                            "hide"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_VISIBILITY_ACTION_DELETE}",
                            "delete"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_VISIBILITY_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_layer",
            "message0": "%{BKY_CYBERPI_SPRITE_LAYER_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "LAYER",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_LAYER_LAYER_Z_MAX}",
                            "z_max()"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_LAYER_LAYER_Z_MIN}",
                            "z_min()"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_LAYER_LAYER_Z_UP_1}",
                            "z_up(1)"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_LAYER_LAYER_Z_DOWN_1}",
                            "z_down(1)"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_LAYER_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_get",
            "message0": "%{BKY_CYBERPI_SPRITE_GET_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SPRITE_GET_DATA_GET_X}",
                            "get_x"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_GET_DATA_GET_Y}",
                            "get_y"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_GET_DATA_GET_ROTATION}",
                            "get_rotation"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_GET_DATA_GET_XSIZE}",
                            "get_xsize"
                        ],
                        [
                            "%{BKY_CYBERPI_SPRITE_GET_DATA_GET_YSIZE}",
                            "get_ysize"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_is_touch",
            "message0": "%{BKY_CYBERPI_SPRITE_IS_TOUCH_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                },
                {
                    "type": "field_variable",
                    "name": "OTHER",
                    "variable": "sprite2"
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_IS_TOUCH_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sprite_is_touch_edge",
            "message0": "%{BKY_CYBERPI_SPRITE_IS_TOUCH_EDGE_TITLE}",
            "args0": [
                {
                    "type": "field_variable",
                    "name": "SPRITE",
                    "variable": "sprite"
                }
            ],
            "inputsInline": true,
            "output": "Boolean",
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SPRITE_IS_TOUCH_EDGE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_screen_background",
            "message0": "%{BKY_CYBERPI_SCREEN_BACKGROUND_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "COLOR",
                    "check": "Colour"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SCREEN_BACKGROUND_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_screen_render",
            "message0": "%{BKY_CYBERPI_SCREEN_RENDER_TITLE}",
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SCREEN_RENDER_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_screen_autorender",
            "message0": "%{BKY_CYBERPI_SCREEN_AUTORENDER_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SCREEN_AUTORENDER_MODE_ENABLE_AUTORENDER}",
                            "enable_autorender"
                        ],
                        [
                            "%{BKY_CYBERPI_SCREEN_AUTORENDER_MODE_DISABLE_AUTORENDER}",
                            "disable_autorender"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SCREEN_AUTORENDER_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_screen_get_color",
            "message0": "%{BKY_CYBERPI_SCREEN_GET_COLOR_TITLE}",
            "args0": [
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
            "output": "Number",
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SCREEN_GET_COLOR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_pen",
            "message0": "%{BKY_CYBERPI_SKETCH_PEN_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ACTION",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SKETCH_PEN_ACTION_START}",
                            "start"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_PEN_ACTION_END}",
                            "end"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_PEN_ACTION_CLEAR}",
                            "clear"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_PEN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_move",
            "message0": "%{BKY_CYBERPI_SKETCH_MOVE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SKETCH_MOVE_MODE_MOVE}",
                            "move"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_MOVE_MODE_MOVE_X}",
                            "move_x"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_MOVE_MODE_MOVE_Y}",
                            "move_y"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "STEP",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_MOVE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_move_to",
            "message0": "%{BKY_CYBERPI_SKETCH_MOVE_TO_TITLE}",
            "args0": [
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_MOVE_TO_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_turn",
            "message0": "%{BKY_CYBERPI_SKETCH_TURN_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SKETCH_TURN_MODE_CW}",
                            "cw"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_TURN_MODE_CCW}",
                            "ccw"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_TURN_MODE_SET_ANGLE}",
                            "set_angle"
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_TURN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_circle",
            "message0": "%{BKY_CYBERPI_SKETCH_CIRCLE_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "RADIUS",
                    "check": "Number"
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_CIRCLE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_set_color",
            "message0": "%{BKY_CYBERPI_SKETCH_SET_COLOR_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "COLOR",
                    "check": "Colour"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_SET_COLOR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_set",
            "message0": "%{BKY_CYBERPI_SKETCH_SET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "SETTING",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SKETCH_SET_SETTING_SET_SIZE}",
                            "set_size"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_SET_SETTING_SET_SPEED}",
                            "set_speed"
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
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_SET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_get",
            "message0": "%{BKY_CYBERPI_SKETCH_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "DATA",
                    "options": [
                        [
                            "%{BKY_CYBERPI_SKETCH_GET_DATA_GET_X}",
                            "get_x"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_GET_DATA_GET_Y}",
                            "get_y"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_GET_DATA_GET_ANGLE}",
                            "get_angle"
                        ],
                        [
                            "%{BKY_CYBERPI_SKETCH_GET_DATA_GET_SIZE}",
                            "get_size"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        },
        {
            "type": "cyberpi_sketch_is_start",
            "message0": "%{BKY_CYBERPI_SKETCH_IS_START_TITLE}",
            "inputsInline": true,
            "output": "Boolean",
            "style": "display_blocks",
            "tooltip": "%{BKY_CYBERPI_SKETCH_IS_START_TOOLTIP}",
            "extensions": [
                "block_init_helpurl"
            ]
        }
    ]);
