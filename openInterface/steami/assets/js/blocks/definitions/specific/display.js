
/**
 * @fileoverview STeaMi display blocks
 */

Blockly.defineBlocksWithJsonArray([ // BEGIN JSON EXTRACT

    /* Start external screens blocks */

    // BLOCK STEAMI - OLED ADD TEXT
    {
        "type": "display_steami_addOledText",
        "message0": "%{BKY_DISPLAY_STEAMI_OLED_ADDTEXT_TITLE}",
        "args0": [{
            "type": "input_value",
            "name": "TEXT"
        }, {
            "type": "input_value",
            "name": "X",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "Y",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "COLOR"
        }],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_OLED_ADDTEXT_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // BLOCK STEAMI OLED - SET PIXEL
    {
        "type": "display_steami_setOledPixel",
        "message0": "%{BKY_DISPLAY_STEAMI_OLED_SETPIXEL_TITLE}",
        "args0": [{
            "type": "input_value",
            "name": "X",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "Y",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "STATE",
            "check": "Boolean"
        }],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_OLED_SETPIXEL_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // BLOCK STEAMI OLED - DRAW LINE
    {
        "type": "display_steami_drawOledLine",
        "message0": "%{BKY_DISPLAY_STEAMI_OLED_DRAWLINE_TITLE}",
        "args0": [{
            "type": "input_value",
            "name": "XA",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "YA",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "XB",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "YB",
            "check": "Number"
        }, {
            "type": "input_value",
            "name": "COLOR"
        }],
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_OLED_DRAWLINE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // BLOCK OLED SET BACKGROUND
    {
        "type": "display_steami_setOledBackground",
        "message0": "%{BKY_DISPLAY_STEAMI_OLED_SETBACKGROUND_TITLE}",
        "args0": [{
            "type": "field_grid_dropdown",
            "name": "BACKGROUND",
            "options": [
                ["%{BKY_DISPLAY_STEAMI_OLED_WHITE}", "1"],
                ["%{BKY_DISPLAY_STEAMI_OLED_BLACK}", "0"]
            ]
        }],
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_OLED_SETBACKGROUND_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    // BLOCK STEAMI OLED - CLEAR DISPLAY
    {
        "type": "display_steami_clearOledScreen",
        "message0": "%{BKY_DISPLAY_STEAMI_OLED_CLEARSCREEN_TITLE}",
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_OLED_CLEARSCREEN_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    {
        "type": "display_steami_circle",
        "message0": "%{BKY_DISPLAY_STEAMI_CIRCLE_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_CIRCLE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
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
            },
            {
                "type": "input_value",
                "name": "RADIUS",
                "check": "Number"
            },
            {
                "type": "field_checkbox",
                "name": "FILL",
                "checked": false
            },
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_rectangle",
        "message0": "%{BKY_DISPLAY_STEAMI_RECTANGLE_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_RECTANGLE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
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
            },
            {
                "type": "input_value",
                "name": "WIDTH",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "HEIGHT",
                "check": "Number"
            },
            {
                "type": "field_checkbox",
                "name": "FILL",
                "checked": false
            },
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_show",
        "message0": "%{BKY_DISPLAY_STEAMI_SHOW_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_SHOW_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_title",
        "message0": "%{BKY_DISPLAY_STEAMI_TITLE_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_TITLE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "input_value",
                "name": "TEXT"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_scroll",
        "message0": "%{BKY_DISPLAY_STEAMI_SCROLL_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_SCROLL_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "input_value",
                "name": "TEXT"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_value",
        "message0": "%{BKY_DISPLAY_STEAMI_VALUE_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_VALUE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "input_value",
                "name": "VALUE",
                "check": ["Number", "String"]
            },
            {
                "type": "input_value",
                "name": "UNIT",
                "check": "String"
            },
            {
                "type": "input_value",
                "name": "LABEL",
                "check": "String"
            },
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_gauge",
        "message0": "%{BKY_DISPLAY_STEAMI_GAUGE_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_GAUGE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "input_value",
                "name": "VALUE",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "MIN",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "MAX",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_bar",
        "message0": "%{BKY_DISPLAY_STEAMI_BAR_TITLE}",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_BAR_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "args0": [
            {
                "type": "input_value",
                "name": "VALUE",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "MAX",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },

    {
        "type": "display_steami_ledOn",
        "message0": "%{BKY_DISPLAY_STEAMI_LEDON_TITLE}",
        "tooltip": "%{BKY_DISPLAY_STEAMI_LEDON_TOOLTIP}",
        "style": "display_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "COLOR",
                "options": [
                    [
                        "%{BKY_STEAMI_LED_RED}",
                        "RED"
                    ],
                    [
                        "%{BKY_STEAMI_LED_GREEN}",
                        "GREEN"
                    ],
                    [
                        "%{BKY_STEAMI_LED_BLUE}",
                        "BLUE"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_ledOff",
        "message0": "%{BKY_DISPLAY_STEAMI_LEDOFF_TITLE}",
        "tooltip": "%{BKY_DISPLAY_STEAMI_LEDOFF_TOOLTIP}",
        "style": "display_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "COLOR",
                "options": [
                    [
                        "%{BKY_STEAMI_LED_RED}",
                        "RED"
                    ],
                    [
                        "%{BKY_STEAMI_LED_GREEN}",
                        "GREEN"
                    ],
                    [
                        "%{BKY_STEAMI_LED_BLUE}",
                        "BLUE"
                    ],
                    [
                        "%{BKY_STEAMI_LED_ALL}",
                        "ALL"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_ledToggle",
        "message0": "%{BKY_DISPLAY_STEAMI_LEDTOGGLE_TITLE}",
        "tooltip": "%{BKY_DISPLAY_STEAMI_LEDTOGGLE_TOOLTIP}",
        "style": "display_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "COLOR",
                "options": [
                    [
                        "%{BKY_STEAMI_LED_RED}",
                        "RED"
                    ],
                    [
                        "%{BKY_STEAMI_LED_GREEN}",
                        "GREEN"
                    ],
                    [
                        "%{BKY_STEAMI_LED_BLUE}",
                        "BLUE"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },

    {
        "type": "display_steami_ledOnDynamic",
        "message0": "%{BKY_DISPLAY_STEAMI_LEDONDYNAMIC_TITLE}",
        "tooltip": "%{BKY_DISPLAY_STEAMI_LEDDYNAMIC_TOOLTIP}",
        "style": "display_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_ledOffDynamic",
        "message0": "%{BKY_DISPLAY_STEAMI_LEDOFFDYNAMIC_TITLE}",
        "tooltip": "%{BKY_DISPLAY_STEAMI_LEDDYNAMIC_TOOLTIP}",
        "style": "display_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_ledToggleDynamic",
        "message0": "%{BKY_DISPLAY_STEAMI_LEDTOGGLEDYNAMIC_TITLE}",
        "tooltip": "%{BKY_DISPLAY_STEAMI_LEDDYNAMIC_TOOLTIP}",
        "style": "display_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_ledColor",
        "message0": "%{BKY_DISPLAY_STEAMI_LEDCOLOR_TITLE}",
        "tooltip": "%{BKY_DISPLAY_STEAMI_LEDCOLOR_TOOLTIP}",
        "style": "display_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "COLOR",
                "options": [
                    [
                        "%{BKY_STEAMI_LED_RED}",
                        "RED"
                    ],
                    [
                        "%{BKY_STEAMI_LED_GREEN}",
                        "GREEN"
                    ],
                    [
                        "%{BKY_STEAMI_LED_BLUE}",
                        "BLUE"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "output": null
    },

    {
        "type": "display_steami_subtitle",
        "message0": "%{BKY_DISPLAY_STEAMI_SUBTITLE_TITLE}",
        "args0": [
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
        "tooltip": "%{BKY_DISPLAY_STEAMI_SUBTITLE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },
    {
        "type": "display_steami_graph",
        "message0": "%{BKY_DISPLAY_STEAMI_GRAPH_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "DATA",
                "check": "Array"
            },
            {
                "type": "input_value",
                "name": "MIN",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "MAX",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_GRAPH_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },
    {
        "type": "display_steami_menu",
        "message0": "%{BKY_DISPLAY_STEAMI_MENU_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "ITEMS",
                "check": "Array"
            },
            {
                "type": "input_value",
                "name": "SELECTED",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_MENU_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },
    {
        "type": "display_steami_compass",
        "message0": "%{BKY_DISPLAY_STEAMI_COMPASS_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "HEADING",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_COMPASS_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },
    {
        "type": "display_steami_watch",
        "message0": "%{BKY_DISPLAY_STEAMI_WATCH_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "HOURS",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "MINUTES",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "SECONDS",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_WATCH_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },
    {
        "type": "display_steami_face",
        "message0": "%{BKY_DISPLAY_STEAMI_FACE_TITLE}",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "EXPRESSION",
                "options": [
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_HAPPY}",
                        "happy"
                    ],
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_SAD}",
                        "sad"
                    ],
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_SURPRISED}",
                        "surprised"
                    ],
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_SLEEPING}",
                        "sleeping"
                    ],
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_ANGRY}",
                        "angry"
                    ],
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_LOVE}",
                        "love"
                    ],
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_SKULL}",
                        "skull"
                    ]
                ]
            },
            {
                "type": "field_dropdown",
                "name": "SIZE",
                "options": [
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_NORMAL}",
                        "False"
                    ],
                    [
                        "%{BKY_DISPLAY_STEAMI_FACE_COMPACT}",
                        "True"
                    ]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_FACE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },
    {
        "type": "display_steami_faceCustom",
        "message0": "%{BKY_DISPLAY_STEAMI_FACECUSTOM_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "EXPRESSION"
            },
            {
                "type": "input_value",
                "name": "COMPACT",
                "check": "Boolean"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_FACECUSTOM_TOOLTIP}"
    },
    {
        "type": "display_steami_textHeight",
        "message0": "%{BKY_DISPLAY_STEAMI_TEXTHEIGHT_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "SCALE",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": "Number",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_TEXTHEIGHT_TOOLTIP}"
    },
    {
        "type": "display_steami_textWidth",
        "message0": "%{BKY_DISPLAY_STEAMI_TEXTWIDTH_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "TEXT"
            },
            {
                "type": "input_value",
                "name": "SCALE",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": "Number",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_TEXTWIDTH_TOOLTIP}"
    },
    {
        "type": "display_steami_textPixels",
        "message0": "%{BKY_DISPLAY_STEAMI_TEXTPIXELS_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "TEXT"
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
            },
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_TEXTPIXELS_TOOLTIP}"
    },
    {
        "type": "display_steami_dimension",
        "message0": "%{BKY_DISPLAY_STEAMI_DIMENSION_TITLE}",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "PROP",
                "options": [
                    ["%{BKY_DISPLAY_STEAMI_DIMENSION_WIDTH}", "width"],
                    ["%{BKY_DISPLAY_STEAMI_DIMENSION_HEIGHT}", "height"],
                    ["%{BKY_DISPLAY_STEAMI_DIMENSION_RADIUS}", "radius"],
                    ["%{BKY_DISPLAY_STEAMI_DIMENSION_MAXCHARS}", "max_chars"]
                ]
            }
        ],
        "inputsInline": true,
        "output": "Number",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_DIMENSION_TOOLTIP}"
    },
    {
        "type": "display_steami_center",
        "message0": "%{BKY_DISPLAY_STEAMI_CENTER_TITLE}",
        "inputsInline": true,
        "output": "Array",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_CENTER_TOOLTIP}"
    },
    {
        "type": "display_steami_toPixels",
        "message0": "%{BKY_DISPLAY_STEAMI_TOPIXELS_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "VALUE",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": "Number",
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_TOPIXELS_TOOLTIP}"
    },
    // Integer quotient (Python `//`), used to centre text: Vittascience has no such operator.
    {
        "type": "math_steami_intDivide",
        "message0": "%{BKY_MATH_STEAMI_INTDIVIDE_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "A",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "B",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": "Number",
        "style": "math_blocks",
        "tooltip": "%{BKY_MATH_STEAMI_INTDIVIDE_TOOLTIP}"
    },

    // The code of a character (Python `ord`), for the hash of the kit's chapter 9 (steamicc/interfaces#231).
    {
        "type": "text_steami_ord",
        "message0": "%{BKY_TEXT_STEAMI_ORD_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "CHAR",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": "Number",
        "style": "text_blocks",
        "tooltip": "%{BKY_TEXT_STEAMI_ORD_TOOLTIP}"
    },

    {
        "type": "display_steami_triangle",
        "message0": "%{BKY_DISPLAY_STEAMI_TRIANGLE_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "X0",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "Y0",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "X1",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "Y1",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "X2",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "Y2",
                "check": "Number"
            },
            {
                "type": "field_dropdown",
                "name": "FILL",
                "options": [
                    [
                        "%{BKY_STEAMI_TRIANGLE_OUTLINE}",
                        "False"
                    ],
                    [
                        "%{BKY_STEAMI_TRIANGLE_FILLED}",
                        "True"
                    ]
                ]
            },
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_TRIANGLE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "display_steami_arc",
        "message0": "%{BKY_DISPLAY_STEAMI_ARC_TITLE}",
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
            },
            {
                "type": "input_value",
                "name": "RADIUS",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "START",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "SWEEP",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "WIDTH",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_ARC_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ],
        "previousStatement": null,
        "nextStatement": null
    },

    // Screen colours (steamicc/interfaces#151): the colour input of the drawings.
    {
        "type": "display_steami_textAt",
        "message0": "%{BKY_DISPLAY_STEAMI_TEXTAT_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "TEXT"
            },
            {
                "type": "field_dropdown",
                "name": "AT",
                "options": [
                    ["%{BKY_DISPLAY_STEAMI_AT_CENTER}", "CENTER"],
                    ["%{BKY_DISPLAY_STEAMI_AT_N}", "N"],
                    ["%{BKY_DISPLAY_STEAMI_AT_NE}", "NE"],
                    ["%{BKY_DISPLAY_STEAMI_AT_E}", "E"],
                    ["%{BKY_DISPLAY_STEAMI_AT_SE}", "SE"],
                    ["%{BKY_DISPLAY_STEAMI_AT_S}", "S"],
                    ["%{BKY_DISPLAY_STEAMI_AT_SW}", "SW"],
                    ["%{BKY_DISPLAY_STEAMI_AT_W}", "W"],
                    ["%{BKY_DISPLAY_STEAMI_AT_NW}", "NW"]
                ]
            },
            {
                "type": "input_value",
                "name": "COLOR"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_TEXTAT_TOOLTIP}"
    },
    {
        "type": "display_steami_screenColor",
        "message0": "%{BKY_DISPLAY_STEAMI_SCREENCOLOR_TITLE}",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "COLOR",
                "options": [
                    ["%{BKY_DISPLAY_STEAMI_COLOR_WHITE}", "WHITE"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_LIGHT}", "LIGHT"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_GRAY}", "GRAY"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_DARK}", "DARK"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_BLACK}", "BLACK"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_RED}", "RED"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_GREEN}", "GREEN"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_BLUE}", "BLUE"],
                    ["%{BKY_DISPLAY_STEAMI_COLOR_YELLOW}", "YELLOW"]
                ]
            }
        ],
        "inputsInline": true,
        "output": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_SCREENCOLOR_TOOLTIP}"
    },
    {
        "type": "display_steami_screenColorRgb",
        "message0": "%{BKY_DISPLAY_STEAMI_SCREENCOLORRGB_TITLE}",
        "args0": [
            {
                "type": "input_value",
                "name": "R",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "G",
                "check": "Number"
            },
            {
                "type": "input_value",
                "name": "B",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "output": null,
        "style": "display_blocks",
        "tooltip": "%{BKY_DISPLAY_STEAMI_SCREENCOLORRGB_TOOLTIP}"
    }
]); // END JSON EXTRACT (Do not delete this comment.)
