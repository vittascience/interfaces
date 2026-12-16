/**
 * Database of defaut blocks in CyberPi toolbox.
 * There is only the blocks which require default inputs.
 */

const TOOLBOXES_BLOCKS_CONTENT = {
    /**
     * Get the xml block database.
     * @returns {Object}
     */
    get: function () {
        return {
            /** esp32 default blocks */

            // display - LEDs
            "cyberpi_led_on_all_RGB": this.Set.number("R") + this.Set.number("G", 255) + this.Set.number("B"),
            "cyberpi_led_on_all_palette": this.Set.colour_picker('#ff0000'),
            "cyberpi_led_on_RGB": this.Set.number("ID", 1) + this.Set.number("R") + this.Set.number("G", 255) + this.Set.number("B"),
            "cyberpi_led_on_palette": this.Set.number("ID", 1) + this.Set.colour_picker('#22b573'),
            // sprites and drawing of the screen
            "variables_set-sprite": '<field name="VAR">sprite</field><value name="VALUE"><block type="cyberpi_sprite_new"></block></value>',
            "cyberpi_sprite_draw": this.Set.text("TEXT", "Hello"),
            "cyberpi_sprite_move": this.Set.number("STEP", 10),
            "cyberpi_sprite_move_to": this.Set.number("X", 64) + this.Set.number("Y", 64),
            "cyberpi_sprite_rotate": this.Set.angle(),
            "cyberpi_sprite_set_size": this.Set.number("SIZE", 100),
            "cyberpi_sprite_set_color": this.Set.colour_picker('#ff0000'),
            "cyberpi_screen_background": this.Set.colour_picker('#000000'),
            "cyberpi_screen_get_color": this.Set.number("X", 64) + this.Set.number("Y", 64),
            "cyberpi_sketch_move": this.Set.number("STEP", 20),
            "cyberpi_sketch_move_to": this.Set.number("X", 64) + this.Set.number("Y", 64),
            "cyberpi_sketch_turn": this.Set.angle(),
            "cyberpi_sketch_circle": this.Set.number("RADIUS", 20) + this.Set.number("ANGLE", 360),
            "cyberpi_sketch_set_color": this.Set.colour_picker('#ffffff'),
            "cyberpi_sketch_set": this.Set.number("VALUE", 2),
            // AI Camera 2.0
            "aicamera_face_learn": this.Set.text("NAME", "Face 1"),
            "aicamera_face_rename": this.Set.text("NAME_1", "Face 1") + this.Set.text("NAME_2", "Face 2"),
            "aicamera_face_delete": this.Set.text("NAME", "Face 1"),
            "aicamera_face_get_by_name": this.Set.text("NAME", "Face 1"),
            "aicamera_face_get_emotion_by_name": this.Set.text("NAME", "Face 1"),
            "aicamera_object_rename": this.Set.text("NAME_1", "ID1") + this.Set.text("NAME_2", "Item2"),
            "aicamera_object_delete": this.Set.text("NAME", "ID1"),
            "aicamera_tag_set_size": this.Set.number("SIZE", 10),
            "aicamera_tag_get_by_result": this.Set.text("RESULT", "1"),
            "aicamera_tag_angle_by_result": this.Set.text("RESULT", "1"),
            "aicamera_tag_distance_by_result": this.Set.text("RESULT", "1"),
            "aicamera_text_get_by_result": this.Set.text("RESULT", "1"),
            "aicamera_speech_record_keyword": this.Set.text("KEYWORD", "Open"),
            "aicamera_model_deploy": this.Set.number("ID", 1),
            "aicamera_detection_get_by_type": this.Set.text("TYPE", "Person"),
            // mBuild modules
            "mbuild_science_mq2_on": this.Set.number("THRESHOLD", 0.5),
            // mBuild sensor modules: one block per module
            "mbuild_sensor_get-light": this.Set.field("SENSOR", "light_sensor"),
            "mbuild_sensor_get-sound": this.Set.field("SENSOR", "sound_sensor"),
            "mbuild_sensor_get-slider": this.Set.field("SENSOR", "slider"),
            "mbuild_sensor_get-ultrasonic": this.Set.field("SENSOR", "ultrasonic"),
            "mbuild_sensor_get-ranging": this.Set.field("SENSOR", "ranging_sensor"),
            "mbuild_sensor_get-soil": this.Set.field("SENSOR", "soil_sensor"),
            "mbuild_sensor_get-temp": this.Set.field("SENSOR", "temp_sensor"),
            "mbuild_sensor_get-flame": this.Set.field("SENSOR", "flame_sensor"),
            "mbuild_sensor_get-mq2": this.Set.field("SENSOR", "mq2"),
            "mbuild_detect_is-pir": this.Set.field("SENSOR", "pir"),
            "mbuild_detect_is-flame": this.Set.field("SENSOR", "flame_sensor"),
            "mbuild_detect_is-magnetic": this.Set.field("SENSOR", "magnetic_sensor"),
            "mbuild_humiture_get-temp": this.Set.field("DATA", "get_temp"),
            "mbuild_humiture_get-humidity": this.Set.field("DATA", "get_humidity"),
            // science sensor: one block per measure of its sensors
            "mbuild_science_get-temp": this.Set.field("DATA", "humiture_get_temp"),
            "mbuild_science_get-humidity": this.Set.field("DATA", "humiture_get_humidity"),
            "mbuild_science_get-soil": this.Set.field("DATA", "soil_get"),
            "mbuild_science_get-soil_resistance": this.Set.field("DATA", "soil_get_resistance"),
            "mbuild_science_get-mq2": this.Set.field("DATA", "mq2_get"),
            "mbuild_science_get-flame": this.Set.field("DATA", "flame_get"),
            "mbuild_science_get-atmos": this.Set.field("DATA", "atmos_get"),
            "mbuild_science_get-altitude": this.Set.field("DATA", "atmos_get_altitude"),
            "mbuild_science_get-compass": this.Set.field("DATA", "compass_get_angle"),
            "mbuild_science_get-touch": this.Set.field("DATA", "touch_get_resistance"),
            "mbuild_science_is-pir": this.Set.field("DATA", "pir_is_active"),
            "mbuild_science_is-flame": this.Set.field("DATA", "flame_is_active"),
            "mbuild_science_is-mq2": this.Set.field("DATA", "mq2_is_active"),
            "mbuild_science_is-compass": this.Set.field("DATA", "compass_is_active"),
            "mbuild_science_is-soil": this.Set.field("DATA", "soil_get_adc_value"),
            "mbuild_science_is-touch": this.Set.field("DATA", "touch_get_adc_value"),
            "mbuild_camera_detect_label": this.Set.number("LABEL", 1),
            "mbuild_camera_get_label": this.Set.number("LABEL", 1),
            "mbuild_camera_get_cross_angle": this.Set.number("SN", 1),
            "mbuild_camera_set_vector_angle": this.Set.number("ANGLE", 0),
            "mbuild_camera_set_kp": this.Set.number("KP", 0.5),
            "mbuild_camera_get_diff_speed": this.Set.number("ID", 1) + this.Set.number("VALUE", 160),
            "mbuild_camera_is_lock": this.Set.number("ID", 1) + this.Set.number("VALUE", 160),
            "mbuild_led_matrix_show": this.Set.text("IMAGE", "00003c7e7e3c000000003c7e7e3c0000"),
            "mbuild_led_matrix_print": this.Set.text("TEXT", "Hello"),
            "mbuild_led_matrix_print_at": this.Set.text("TEXT", "Hi") + this.Set.number("X", 0) + this.Set.number("Y", 0),
            "mbuild_led_matrix_set_pixel": this.Set.number("X", 0) + this.Set.number("Y", 0),
            "mbuild_rgb_led_on": this.Set.colour_picker('#ff0000'),
            "mbuild_rgb_led_set": this.Set.number("VALUE", 255),
            "mbuild_led_driver_on": this.Set.number("ID", 1) + this.Set.colour_picker('#ff0000'),
            "mbuild_led_driver_show": this.Set.text("COLORS", "r o y g c b p w"),
            "mbuild_led_driver_set": this.Set.number("VALUE", 255),
            "mbuild_speaker_play_tone": this.Set.number("FREQUENCY", 440),
            "mbuild_speaker_play_music": this.Set.text("MUSIC", "hi"),
            "mbuild_speaker_volume": this.Set.number("VALUE", 50),
            "mbuild_motor_driver_power": this.Set.number("POWER", 50),
            "mbuild_servo_driver_angle": this.Set.servoAngle(),
            "mbuild_smart_servo_turn": this.Set.angle() + this.Set.number("SPEED", 50),
            "mbuild_smart_servo_run": this.Set.number("POWER", 50),
            // drivers and smart servo: one block per module and per function
            "mbuild_driver_get-motor": this.Set.field("DRIVER", "motor_driver") + this.Set.field("DATA", "get"),
            "mbuild_driver_get-motor_load": this.Set.field("DRIVER", "motor_driver") + this.Set.field("DATA", "get_load"),
            "mbuild_driver_get-servo": this.Set.field("DRIVER", "servo_driver") + this.Set.field("DATA", "get"),
            "mbuild_driver_get-servo_load": this.Set.field("DRIVER", "servo_driver") + this.Set.field("DATA", "get_load"),
            "mbuild_smart_servo_get-angle": this.Set.field("DATA", "get_angle"),
            "mbuild_smart_servo_get-speed": this.Set.field("DATA", "get_speed"),
            "mbuild_smart_servo_action-stop": this.Set.field("ACTION", "stop"),
            "mbuild_smart_servo_action-release": this.Set.field("ACTION", "release_angle"),
            "mbuild_smart_servo_action-lock": this.Set.field("ACTION", "lock_angle"),
            "mbuild_smart_servo_action-reset": this.Set.field("ACTION", "reset"),
            "mbuild_ir_send": this.Set.text("MESSAGE", "hello"),
            "mbuild_ir_is_receive": this.Set.text("MESSAGE", "hello"),
            "mbuild_ir_send_record": this.Set.number("RECORD", 1),
            // mBot2 shield / Pocket Shield
            "robots_mbot2_drive": this.Set.number("EM1", 50) + this.Set.number("EM2", -50),
            "mbot2_ledstrip_on": this.Set.number("ID", 1) + this.Set.colour_picker('#ff0000'),
            "mbot2_ledstrip_show": this.Set.text("COLORS", "r o y g c b p w"),
            "mbot2_ledstrip_move": this.Set.number("STEP", 1) + this.Set.number("CYCLE", 12),
            "mbot2_ledstrip_set_brightness": this.Set.number("BRIGHTNESS", 100),
            "mbot2_ledstrip_add_brightness": this.Set.number("BRIGHTNESS", 10),
            "mbot2_pin_write_digital": this.Set.state(),
            "mbot2_pin_set_pwm": this.Set.number("DUTY", 50) + this.Set.number("FREQUENCY", 1000),
            "cyberpi_led_on_duration": this.Set.colour_picker('#ff0000') + this.Set.number("DURATION", 1),
            "cyberpi_led_move": this.Set.number("STEP", 1),
            "cyberpi_led_set_brightness": this.Set.number("BRIGHTNESS", 100),
            "cyberpi_led_show": this.Set.valueInput("COLORS", '<shadow type="cyberpi_led_colors"><field name="COLORS">r o y g b</field></shadow>'),
            "cyberpi_led_add_brightness": this.Set.number("BRIGHTNESS", 10),
            // display - console
            "cyberpi_console_print": this.Set.text("TEXT", "{hello_cyberpi}"),
            // display - text
            "cyberpi_display_show_label": this.Set.text("TEXT", "{label}"),
            "cyberpi_display_show_label_xy": this.Set.text("TEXT", "{label}") + this.Set.number("X") + this.Set.number("Y"),
            // display - graphics
            'cyberpi_linechart_add': this.Set.number("DATA", 20),
            'cyberpi_linechart_set_step': this.Set.number("STEP", 2),
            'cyberpi_barchart_add': this.Set.number("DATA", 20),
            'cyberpi_table_add': this.Set.number("DATA", 20) + this.Set.number("X", 1) + this.Set.number("Y", 1),
            'cyberpi_chart_map': this.Set.number("VALUE", 10) + this.Set.number("MIN", -50) + this.Set.number("MAX", 50),
            'cyberpi_chart_set_brush': this.Set.number("R") + this.Set.number("G", 255) + this.Set.number("B"),
            "cyberpi_chart_set_brush_palette": this.Set.colour_picker('#22b573'),
            // io - time
            "io_pause": this.Set.number("TIME", 1),
            "io_waitUntil": "<value name='UNTIL'><block type='logic_compare'>" + this.Set.field("OP", "EQ") + this.Set.number("B", 1) + "</block></value>",            // io - events
            "io_cyberpi_broadcast": '<field name="MESSAGE">{cyberpiEventName}</field>',
            "io_event_receive": '<field name="MESSAGE">{cyberpiEventName}</field>',
            "scratch_io_event_receive": '<field name="MESSAGE">{cyberpiEventName}</field>',
            // io - pins
            "io_writeDigitalPin": this.Set.state(),
            // "io_writeAnalogPin": this.Set.number("VALUE", 255),
            "io_writePwm": this.Set.number("VALUE", PWM_MAX_DUTY),
            "io_setPwm": this.Set.number("FREQUENCY", 10),
            "io_getVoltage": this.Set.number("VALUE", 255),
            // communication - console
            "communication_serialWrite": this.Set.text('TEXT', "{hello}")
                + '<mutation newlines="false"></mutation>',
            "communication_graphSerialWrite": "<value name='ADD0'><block type='communication_graphSerialWrite_datasFormat'><field name='NAME'>{data1}</field></block></value>"
                + "<mutation items='1'></mutation>",
            "communication_playComputerFrequency": this.Set.number("FREQUENCY", 440),
            // actuators - audio
            "actuators_audio_play_tone": this.Set.number("FREQUENCY", 440)
                + '<mutation duration="false"></mutation>',
            "actuators_audio_play_note": this.Set.valueInput("NOTE", '<shadow type="actuators_audio_note"></shadow>') + this.Set.number("DURATION", 0.25),
            "actuators_audio_play_drum": this.Set.number("DURATION", 0.25),
            "actuators_audio_add_tempo": this.Set.number("TEMPO", 20),
            "actuators_audio_set_tempo": this.Set.number("TEMPO", 100),
            "actuators_audio_add_volume": this.Set.number("VOLUME", 20),
            "actuators_audio_set_volume": this.Set.number("VOLUME", 50),
            "mbot2_motors_set_power": this.Set.number("POWER", 50),
            "mbot2_motors_add_power": this.Set.number("POWER", 15),
            "mbot2_servos_set_angle": this.Set.servoAngle(),
            "mbot2_servos_add_angle": this.Set.angle("ANGLE", 45),
            // robots - motors
            "robots_mbot2_move": this.Set.number("SPEED", 50)
                + '<mutation duration="false"></mutation>',
            "robots_mbot2_move_by": this.Set.number("DISTANCE", 100) + this.Set.number("SPEED", 50),
            "robots_mbot2_turn": this.Set.angle() + this.Set.number("SPEED", 50),
            "robots_mbot2_control_motor": this.Set.number("VALUE", 50),
            "robots_mbot2_turn_motor": this.Set.angle("ANGLE", 180) + this.Set.number("SPEED", 50),
            "robots_mbot2_follow_line": this.Set.number("SPEED", 10) + this.Set.number("SENSITIVITY", 0.6),
            // robots - ultrasonic sensor
            "robots_mbot2_ultrasonic_setBrightness": this.Set.number("ID", 1) + this.Set.number("BRIGHTNESS", 50),
            "robots_mbot2_ultrasonic_getBrightness": this.Set.number("ID", 1),
            "robots_mbot2_ultrasonic_stopLED": this.Set.number("ID", 1),
            // robots - quad RGB sensor
            "sensors_mbuild_quad_RGB_set_custom_color": this.Set.number("R", 0) + this.Set.number("G", 0) + this.Set.number("B", 0) + this.Set.number("TOLERANCE", 50),
            // network - wifi
            "cyberpi_wifi_connect": this.Set.text("SSID") + this.Set.text("PASSWORD"),
            // network - LAN
            "cyberpi_wifi_broadcast_set": this.Set.text("MESSAGE_NAME", "{cyberpiMessageName}") + this.Set.text("VALUE", "{cyberpiMessageValue}"),
            "cyberpi_wifi_broadcast_get": this.Set.text("MESSAGE_NAME", "{cyberpiMessageName}"),

            /** Python default blocks */

            // logic
            "controls_if": "<value name='IF0'><block type='logic_compare'>" + this.Set.number("B", 1) + "</block></value>",
            "controls_if-else": "<value name='IF0'><block type='logic_compare'>" + this.Set.number("B", 1) + "</block></value>"
                + "<mutation else='1'></mutation>",
            "logic_compare-eq": this.Set.field("OP", 'EQ') + this.Set.number("B", 1),
            "logic_compare-gte": this.Set.field("OP", 'GTE') + this.Set.number("B", 1),
            "logic_compare-lte": this.Set.field("OP", 'LTE') + this.Set.number("B", 1),
            "logic_operation-and": this.Set.field("OP", 'AND'),
            "logic_operation-or": this.Set.field("OP", 'OR'),
            // loop
            "controls_repeat": this.Set.number("TIMES", 10),
            "controls_for": this.Set.number("FROM", 1) + this.Set.number("TO", 10) + this.Set.number("BY", 1),
            // math
            "math_number": this.Set.field("NUM", 42),
            "math_arithmetic-add": this.Set.field("OP", 'ADD') + this.Set.number("B", 1),
            "math_arithmetic-minus": this.Set.field("OP", 'MINUS') + this.Set.number("B", 1),
            "math_arithmetic-multiply": this.Set.field("OP", 'MULTIPLY') + this.Set.number("B", 1),
            "math_arithmetic-divide": this.Set.field("OP", 'DIVIDE') + this.Set.number("B", 1),
            "math_single": this.Set.number("NUM", 9),
            "math_trig": this.Set.number("NUM", 45),
            "math_number_property": this.Set.number("NUMBER_TO_CHECK", 9),
            "math_map": this.Set.number("VALUE", 512) + this.Set.number("MIN1") + this.Set.number("MAX1", 1023) + this.Set.number("MIN2") + this.Set.number("MAX2", 100),
            "math_round": this.Set.number("NUM", 3.1),
            "math_round_ndigits": this.Set.number("NUM", 3.14159) + this.Set.number("DIGITS", 2),
            "math_modulo": this.Set.number("DIVIDEND", 64) + this.Set.number("DIVISOR", 10),
            "math_constrain": this.Set.number("LOW", 1) + this.Set.number("HIGH", 100),
            "math_random_int": this.Set.number("FROM", 1) + this.Set.number("TO", 100),
            "math_atan2": this.Set.number("X", 1) + this.Set.number("Y", 1),
            // text
            "text_comment": this.Set.field("TEXT", '{comment}'),
            "text_newline": this.Set.number('N', 1),
            "text_append": this.Set.text('TEXT'),
            "text_split": this.Set.text('VALUE') + this.Set.text('SEP', ';'),
            "text_length": this.Set.text('VALUE', 'abc'),
            "text_includesSubstr": this.Set.variable("VALUE", '{textVariable}') + this.Set.text('FIND', 'abc'),
            "text_indexOf": this.Set.variable("VALUE", '{textVariable}') + this.Set.text('FIND', 'abc'),
            "text_charAt": this.Set.variable("VALUE", '{textVariable}'),
            "text_getSubstring": this.Set.variable("STRING", '{textVariable}'),
            "text_count_characters": this.Set.text('TEXT', 'P@ssw0rd'),
            "text_changeCase": this.Set.text('TEXT', 'abc'),
            "text_trim": this.Set.text('TEXT', 'abc'),
            "text_count": this.Set.text('SUB', 'bon') + this.Set.text('TEXT', 'bonbon'),
            "text_replace": this.Set.text('FROM', 'a') + this.Set.text('TO', 'b') + this.Set.text('TEXT', 'abc'),
            "text_reverse": this.Set.text('TEXT', 'abc'),
            "text_random_string": this.Set.number('LENGTH', 6),
            "text_caesar_cipher": this.Set.text('TEXT', '{hello}') + this.Set.number('SHIFT', 3),
            "text_caesar_cipher_brute_force": this.Set.text('TEXT', 'Erqmrxu hw elhqyhqxh vxu Ylwwdvflhqfh'),
            // list
            "lists_create_with-0": '<mutation items="0"></mutation>',
            "lists_repeat": this.Set.number("NUM", 5),
            "lists_indexOf": this.Set.variable("LIST", '{listVariable}'),
            "lists_getIndex": this.Set.variable("VALUE", '{listVariable}'),
            "lists_append": this.Set.variable("LIST", '{listVariable}'),
            "lists_setIndex": this.Set.variable("LIST", '{listVariable}'),
            "lists_getSublist": this.Set.variable("LIST", '{listVariable}'),
            "lists_split": this.Set.text('DELIM', ',')
        }
    }
};