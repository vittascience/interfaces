/**
 * @fileoverview Makeblock AI Camera 2.0 blocks for CyberPi (mbuild.ai_camera).
 * Same functions and codes as the official mBlock extension mbuild_ai_camera_cyberpi (v0.1.139).
 */

Blockly.defineBlocksWithJsonArray([
        {
            "type": "aicamera_start_recognition",
            "message0": "%{BKY_AICAMERA_START_RECOGNITION_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_START_RECOGNITION_MODE_11}",
                            "11"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_START_RECOGNITION_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_current_mode",
            "message0": "%{BKY_AICAMERA_CURRENT_MODE_TITLE}",
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_CURRENT_MODE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_light",
            "message0": "%{BKY_AICAMERA_LIGHT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "STATE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_LIGHT_STATE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_LIGHT_STATE_0}",
                            "0"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_LIGHT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_learn",
            "message0": "%{BKY_AICAMERA_FACE_LEARN_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "NAME"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_FACE_LEARN_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_rename",
            "message0": "%{BKY_AICAMERA_FACE_RENAME_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "NAME_1"
                },
                {
                    "type": "input_value",
                    "name": "NAME_2"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_FACE_RENAME_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_delete_all",
            "message0": "%{BKY_AICAMERA_FACE_DELETE_ALL_TITLE}",
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_FACE_DELETE_ALL_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_delete",
            "message0": "%{BKY_AICAMERA_FACE_DELETE_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "NAME"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_FACE_DELETE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_get",
            "message0": "%{BKY_AICAMERA_FACE_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_FACE_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_12}",
                            "12"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_13}",
                            "13"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_14}",
                            "14"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_15}",
                            "15"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_FEATURE_16}",
                            "16"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_FACE_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_get_text",
            "message0": "%{BKY_AICAMERA_FACE_GET_TEXT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_ATTRIBUTE_2}",
                            "2"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_12}",
                            "12"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_13}",
                            "13"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_14}",
                            "14"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_15}",
                            "15"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_TEXT_FEATURE_16}",
                            "16"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_FACE_GET_TEXT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_get_by_name",
            "message0": "%{BKY_AICAMERA_FACE_GET_BY_NAME_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_FACE_GET_BY_NAME_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_BY_NAME_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_BY_NAME_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_BY_NAME_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_FACE_GET_BY_NAME_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "NAME"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_FACE_GET_BY_NAME_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_face_get_emotion_by_name",
            "message0": "%{BKY_AICAMERA_FACE_GET_EMOTION_BY_NAME_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "NAME"
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_FACE_GET_EMOTION_BY_NAME_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_object_count",
            "message0": "%{BKY_AICAMERA_OBJECT_COUNT_TITLE}",
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_OBJECT_COUNT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_object_rename",
            "message0": "%{BKY_AICAMERA_OBJECT_RENAME_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "NAME_1"
                },
                {
                    "type": "input_value",
                    "name": "NAME_2"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_OBJECT_RENAME_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_object_delete",
            "message0": "%{BKY_AICAMERA_OBJECT_DELETE_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "NAME"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_OBJECT_DELETE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_object_get",
            "message0": "%{BKY_AICAMERA_OBJECT_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_FEATURE_9}",
                            "9"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_OBJECT_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_object_get_kind",
            "message0": "%{BKY_AICAMERA_OBJECT_GET_KIND_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_KIND_FEATURE_9}",
                            "9"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_OBJECT_GET_KIND_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_object_get_by_type",
            "message0": "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "OBJECT",
                    "options": [
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_PERSON}",
                            "Person"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BICYCLE}",
                            "Bicycle"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CAR}",
                            "Car"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_MOTORCYCLE}",
                            "Motorcycle"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_AIRPLANE}",
                            "Airplane"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BUS}",
                            "Bus"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TRAIN}",
                            "Train"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TRUCK}",
                            "Truck"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BOAT}",
                            "Boat"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TRAFFIC_LIGHT}",
                            "Traffic light"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_FIRE_HYDRANT}",
                            "Fire hydrant"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_STOP_SIGN}",
                            "Stop sign"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_PARKING_METER}",
                            "Parking meter"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BENCH}",
                            "Bench"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BIRD}",
                            "Bird"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CAT}",
                            "Cat"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_DOG}",
                            "Dog"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_HORSE}",
                            "Horse"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SHEEP}",
                            "Sheep"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_COW}",
                            "Cow"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_ELEPHANT}",
                            "Elephant"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BEAR}",
                            "Bear"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_ZEBRA}",
                            "Zebra"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_GIRAFFE}",
                            "Giraffe"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BACKPACK}",
                            "Backpack"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_UMBRELLA}",
                            "Umbrella"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_HANDBAG}",
                            "Handbag"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TIE}",
                            "Tie"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SUITCASE}",
                            "Suitcase"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_FRISBEE}",
                            "Frisbee"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SKIS}",
                            "Skis"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SNOWBOARD}",
                            "Snowboard"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SPORTS_BALL}",
                            "Sports ball"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_KITE}",
                            "Kite"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BASEBALL_BAT}",
                            "Baseball bat"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BASEBALL_GLOVE}",
                            "Baseball glove"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SKATEBOARD}",
                            "Skateboard"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SURFBOARD}",
                            "Surfboard"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TENNIS_RACKET}",
                            "Tennis racket"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BOTTLE}",
                            "Bottle"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_WINE_GLASS}",
                            "Wine glass"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CUP}",
                            "Cup"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_FORK}",
                            "Fork"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_KNIFE}",
                            "Knife"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SPOON}",
                            "Spoon"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BOWL}",
                            "Bowl"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BANANA}",
                            "Banana"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_APPLE}",
                            "Apple"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SANDWICH}",
                            "Sandwich"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_ORANGE}",
                            "Orange"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BROCCOLI}",
                            "Broccoli"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CARROT}",
                            "Carrot"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_HOT_DOG}",
                            "Hot dog"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_PIZZA}",
                            "Pizza"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_DONUT}",
                            "Donut"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CAKE}",
                            "Cake"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CHAIR}",
                            "Chair"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_COUCH}",
                            "Couch"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_POTTED_PLANT}",
                            "Potted plant"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BED}",
                            "Bed"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_DINING_TABLE}",
                            "Dining table"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TOILET}",
                            "Toilet"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TV}",
                            "Tv"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_LAPTOP}",
                            "Laptop"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_MOUSE}",
                            "Mouse"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_REMOTE}",
                            "Remote"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_KEYBOARD}",
                            "Keyboard"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CELL_PHONE}",
                            "Cell phone"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_MICROWAVE}",
                            "Microwave"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_OVEN}",
                            "Oven"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TOASTER}",
                            "Toaster"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SINK}",
                            "Sink"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_REFRIGERATOR}",
                            "Refrigerator"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_BOOK}",
                            "Book"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_CLOCK}",
                            "Clock"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_VASE}",
                            "Vase"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_SCISSORS}",
                            "Scissors"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TEDDY_BEAR}",
                            "Teddy bear"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_HAIR_DRIER}",
                            "Hair drier"
                        ],
                        [
                            "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_OBJECT_TOOTHBRUSH}",
                            "Toothbrush"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_OBJECT_GET_BY_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_color_count",
            "message0": "%{BKY_AICAMERA_COLOR_COUNT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "COLOR",
                    "options": [
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_0}",
                            "0"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_COUNT_COLOR_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_COLOR_COUNT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_color_get",
            "message0": "%{BKY_AICAMERA_COLOR_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_COLOR_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_ATTRIBUTE_4}",
                            "4"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_12}",
                            "12"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_13}",
                            "13"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_FEATURE_14}",
                            "14"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_COLOR_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_color_get_color",
            "message0": "%{BKY_AICAMERA_COLOR_GET_COLOR_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_COLOR_GET_COLOR_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_COLOR_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_COLOR_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_COLOR_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_COLOR_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_COLOR_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_COLOR_GET_COLOR_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_COLOR_GET_COLOR_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_mode",
            "message0": "%{BKY_AICAMERA_TAG_MODE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "MODE",
                    "options": [
                        [
                            "QR code",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_MODE_MODE_2}",
                            "2"
                        ],
                        [
                            "AprilTag",
                            "3"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_TAG_MODE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_set_size",
            "message0": "%{BKY_AICAMERA_TAG_SET_SIZE_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "SIZE",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_TAG_SET_SIZE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_get",
            "message0": "%{BKY_AICAMERA_TAG_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TAG_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_ATTRIBUTE_4}",
                            "4"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TAG_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TAG_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_get_result",
            "message0": "%{BKY_AICAMERA_TAG_GET_RESULT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TAG_GET_RESULT_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_RESULT_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_RESULT_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_RESULT_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_RESULT_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_RESULT_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_RESULT_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_TAG_GET_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_get_by_result",
            "message0": "%{BKY_AICAMERA_TAG_GET_BY_RESULT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TAG_GET_BY_RESULT_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_BY_RESULT_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_BY_RESULT_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_GET_BY_RESULT_ATTRIBUTE_4}",
                            "4"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "RESULT"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TAG_GET_BY_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_angle",
            "message0": "%{BKY_AICAMERA_TAG_ANGLE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "x",
                            "2"
                        ],
                        [
                            "y",
                            "1"
                        ],
                        [
                            "z",
                            "3"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TAG_ANGLE_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_ANGLE_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_ANGLE_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_ANGLE_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_ANGLE_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_ANGLE_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_ANGLE_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TAG_ANGLE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_angle_by_result",
            "message0": "%{BKY_AICAMERA_TAG_ANGLE_BY_RESULT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "AXIS",
                    "options": [
                        [
                            "x",
                            "2"
                        ],
                        [
                            "y",
                            "1"
                        ],
                        [
                            "z",
                            "3"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "RESULT"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TAG_ANGLE_BY_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_distance",
            "message0": "%{BKY_AICAMERA_TAG_DISTANCE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TAG_DISTANCE_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_DISTANCE_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_DISTANCE_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_DISTANCE_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_DISTANCE_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_DISTANCE_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_TAG_DISTANCE_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TAG_DISTANCE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_tag_distance_by_result",
            "message0": "%{BKY_AICAMERA_TAG_DISTANCE_BY_RESULT_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "RESULT"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TAG_DISTANCE_BY_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_gesture_get",
            "message0": "%{BKY_AICAMERA_GESTURE_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_GESTURE_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_gesture_get_type",
            "message0": "%{BKY_AICAMERA_GESTURE_GET_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_TYPE_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_TYPE_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_TYPE_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_TYPE_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_TYPE_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_TYPE_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_TYPE_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_GESTURE_GET_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_gesture_get_by_type",
            "message0": "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "GESTURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_3}",
                            "3"
                        ],
                        [
                            "OK",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_8}",
                            "8"
                        ],
                        [
                            "six",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_GESTURE_12}",
                            "12"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_GESTURE_GET_BY_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_gesture_get_point",
            "message0": "%{BKY_AICAMERA_GESTURE_GET_POINT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_ATTRIBUTE_2}",
                            "2"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "POINT",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_0}",
                            "0"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_4}",
                            "4"
                        ],
                        [
                            "5 - index 1",
                            "5"
                        ],
                        [
                            "6 - index 2",
                            "6"
                        ],
                        [
                            "7 - index 3",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_12}",
                            "12"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_13}",
                            "13"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_14}",
                            "14"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_15}",
                            "15"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_16}",
                            "16"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_17}",
                            "17"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_18}",
                            "18"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_19}",
                            "19"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_POINT_20}",
                            "20"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_GESTURE_GET_POINT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_gesture_get_point_by_type",
            "message0": "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_ATTRIBUTE_2}",
                            "2"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "POINT",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_0}",
                            "0"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_4}",
                            "4"
                        ],
                        [
                            "5 - index 1",
                            "5"
                        ],
                        [
                            "6 - index 2",
                            "6"
                        ],
                        [
                            "7 - index 3",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_12}",
                            "12"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_13}",
                            "13"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_14}",
                            "14"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_15}",
                            "15"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_16}",
                            "16"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_17}",
                            "17"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_18}",
                            "18"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_19}",
                            "19"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_POINT_20}",
                            "20"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "GESTURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_3}",
                            "3"
                        ],
                        [
                            "OK",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_8}",
                            "8"
                        ],
                        [
                            "six",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_GESTURE_12}",
                            "12"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_GESTURE_GET_POINT_BY_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_path_detected",
            "message0": "%{BKY_AICAMERA_PATH_DETECTED_TITLE}",
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_AICAMERA_PATH_DETECTED_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_path_get",
            "message0": "%{BKY_AICAMERA_PATH_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "POINT",
                    "options": [
                        [
                            "%{BKY_AICAMERA_PATH_GET_POINT_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_PATH_GET_POINT_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_PATH_GET_POINT_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_PATH_GET_POINT_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_PATH_GET_POINT_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_PATH_GET_POINT_6}",
                            "6"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_PATH_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_path_offset",
            "message0": "%{BKY_AICAMERA_PATH_OFFSET_TITLE}",
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_PATH_OFFSET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_posture_get",
            "message0": "%{BKY_AICAMERA_POSTURE_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_POSTURE_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_posture_get_type",
            "message0": "%{BKY_AICAMERA_POSTURE_GET_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_TYPE_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_TYPE_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_TYPE_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_TYPE_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_TYPE_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_TYPE_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_TYPE_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_POSTURE_GET_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_posture_get_by_type",
            "message0": "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "POSTURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_POSTURE_12}",
                            "12"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_POSTURE_GET_BY_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_posture_get_point",
            "message0": "%{BKY_AICAMERA_POSTURE_GET_POINT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_ATTRIBUTE_2}",
                            "2"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "POINT",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_12}",
                            "12"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_13}",
                            "13"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_14}",
                            "14"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_15}",
                            "15"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_16}",
                            "16"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_POINT_17}",
                            "17"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_POSTURE_GET_POINT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_posture_get_point_by_type",
            "message0": "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_ATTRIBUTE_2}",
                            "2"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "POINT",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_12}",
                            "12"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_13}",
                            "13"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_14}",
                            "14"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_15}",
                            "15"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_16}",
                            "16"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POINT_17}",
                            "17"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "POSTURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_9}",
                            "9"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_10}",
                            "10"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_11}",
                            "11"
                        ],
                        [
                            "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_POSTURE_12}",
                            "12"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_POSTURE_GET_POINT_BY_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_text_get",
            "message0": "%{BKY_AICAMERA_TEXT_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TEXT_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_ATTRIBUTE_4}",
                            "4"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TEXT_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TEXT_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_text_get_result",
            "message0": "%{BKY_AICAMERA_TEXT_GET_RESULT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TEXT_GET_RESULT_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_RESULT_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_RESULT_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_RESULT_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_RESULT_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_RESULT_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_RESULT_FEATURE_7}",
                            "7"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_TEXT_GET_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_text_get_by_result",
            "message0": "%{BKY_AICAMERA_TEXT_GET_BY_RESULT_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_TEXT_GET_BY_RESULT_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_BY_RESULT_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_BY_RESULT_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_TEXT_GET_BY_RESULT_ATTRIBUTE_4}",
                            "4"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "RESULT"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_TEXT_GET_BY_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_speech_result",
            "message0": "%{BKY_AICAMERA_SPEECH_RESULT_TITLE}",
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_SPEECH_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_speech_is_keyword",
            "message0": "%{BKY_AICAMERA_SPEECH_IS_KEYWORD_TITLE}",
            "inputsInline": true,
            "output": "Boolean",
            "tooltip": "%{BKY_AICAMERA_SPEECH_IS_KEYWORD_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_speech_record_keyword",
            "message0": "%{BKY_AICAMERA_SPEECH_RECORD_KEYWORD_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "KEYWORD"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_SPEECH_RECORD_KEYWORD_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_speech_keyword_count",
            "message0": "%{BKY_AICAMERA_SPEECH_KEYWORD_COUNT_TITLE}",
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_SPEECH_KEYWORD_COUNT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_model_deploy",
            "message0": "%{BKY_AICAMERA_MODEL_DEPLOY_TITLE}",
            "args0": [
                {
                    "type": "input_value",
                    "name": "ID",
                    "check": "Number"
                }
            ],
            "inputsInline": true,
            "previousStatement": null,
            "nextStatement": null,
            "tooltip": "%{BKY_AICAMERA_MODEL_DEPLOY_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_detection_get",
            "message0": "%{BKY_AICAMERA_DETECTION_GET_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_FEATURE_9}",
                            "9"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_DETECTION_GET_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_detection_get_type",
            "message0": "%{BKY_AICAMERA_DETECTION_GET_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "FEATURE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_5}",
                            "5"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_6}",
                            "6"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_7}",
                            "7"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_8}",
                            "8"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_TYPE_FEATURE_9}",
                            "9"
                        ]
                    ]
                }
            ],
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_DETECTION_GET_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_detection_get_by_type",
            "message0": "%{BKY_AICAMERA_DETECTION_GET_BY_TYPE_TITLE}",
            "args0": [
                {
                    "type": "field_dropdown",
                    "name": "ATTRIBUTE",
                    "options": [
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_BY_TYPE_ATTRIBUTE_1}",
                            "1"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_BY_TYPE_ATTRIBUTE_2}",
                            "2"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_BY_TYPE_ATTRIBUTE_3}",
                            "3"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_BY_TYPE_ATTRIBUTE_4}",
                            "4"
                        ],
                        [
                            "%{BKY_AICAMERA_DETECTION_GET_BY_TYPE_ATTRIBUTE_5}",
                            "5"
                        ]
                    ]
                },
                {
                    "type": "input_value",
                    "name": "TYPE"
                }
            ],
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_DETECTION_GET_BY_TYPE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_classification_result",
            "message0": "%{BKY_AICAMERA_CLASSIFICATION_RESULT_TITLE}",
            "inputsInline": true,
            "output": "String",
            "tooltip": "%{BKY_AICAMERA_CLASSIFICATION_RESULT_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        },
        {
            "type": "aicamera_classification_confidence",
            "message0": "%{BKY_AICAMERA_CLASSIFICATION_CONFIDENCE_TITLE}",
            "inputsInline": true,
            "output": "Number",
            "tooltip": "%{BKY_AICAMERA_CLASSIFICATION_CONFIDENCE_TOOLTIP}",
            "extensions": [
                "block_init_helpurl",
                "block_init_color"
            ]
        }
    ]);
