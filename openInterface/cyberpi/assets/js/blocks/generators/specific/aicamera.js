/**
 * @fileoverview Makeblock AI Camera 2.0 generators for CyberPi.
 * The code of each block is its template (see Blockly.Python.Generators.template), as the mBlock extension.
 */

const AICAMERA_TEMPLATES = {
    aicamera_start_recognition: "mbuild.ai_camera.ai_camera_set_func_switch({MODE}, 1)",
    aicamera_current_mode: "mbuild.ai_camera.ai_camera_func_mode_get(1)",
    aicamera_light: "mbuild.ai_camera.ai_camera_set_fill_light({STATE}, 1)",
    aicamera_face_learn: "mbuild.ai_camera.ai_camera_face_learn(str({NAME}), 1)",
    aicamera_face_rename: "mbuild.ai_camera.ai_camera_face_name_set(str({NAME_1}), str({NAME_2}), 1)",
    aicamera_face_delete_all: "mbuild.ai_camera.ai_camera_face_delete_all(1)",
    aicamera_face_delete: "mbuild.ai_camera.ai_camera_face_delete_by_id(str({NAME}), 1)",
    aicamera_face_get: "mbuild.ai_camera.ai_camera_face_get_feature({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_face_get_text: "mbuild.ai_camera.ai_camera_face_get_emotion({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_face_get_by_name: "mbuild.ai_camera.ai_camera_face_get_feature_by_name(str({NAME}), {ATTRIBUTE}, 1)",
    aicamera_face_get_emotion_by_name: "mbuild.ai_camera.ai_camera_face_get_emotion_by_name(str({NAME}), 1, 1)",
    aicamera_object_count: "mbuild.ai_camera.ai_camera_object_get_number(1)",
    aicamera_object_rename: "mbuild.ai_camera.ai_camera_object_name_set(str({NAME_1}), str({NAME_2}), 1)",
    aicamera_object_delete: "mbuild.ai_camera.ai_camera_object_name_delete(str({NAME}), 1)",
    aicamera_object_get: "mbuild.ai_camera.ai_camera_object_get_feature({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_object_get_kind: "mbuild.ai_camera.ai_camera_object_get_result({FEATURE}, 1)",
    aicamera_object_get_by_type: "mbuild.ai_camera.ai_camera_object_get_feature_by_name('{OBJECT}', {ATTRIBUTE}, 1)",
    aicamera_color_count: "mbuild.ai_camera.ai_camera_color_number_get({COLOR}, 1)",
    aicamera_color_get: "mbuild.ai_camera.ai_camera_color_spatial_attribute_get({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_color_get_color: "mbuild.ai_camera.ai_camera_color_color_get({FEATURE}, 1)",
    aicamera_tag_mode: "mbuild.ai_camera.ai_camera_tag_func_mode_set({MODE}, 1)",
    aicamera_tag_set_size: "mbuild.ai_camera.ai_camera_tag_actual_size_set({SIZE}, 1)",
    aicamera_tag_get: "mbuild.ai_camera.ai_camera_tag_spatial_attribute_get({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_tag_get_result: "mbuild.ai_camera.ai_camera_tag_analysis_result_get({FEATURE}, 1)",
    aicamera_tag_get_by_result: "mbuild.ai_camera.ai_camera_tag_analysis_result_spatial_attribute_get(str({RESULT}), {ATTRIBUTE}, 1)",
    aicamera_tag_angle: "mbuild.ai_camera.ai_camera_tag_angle_offset_get({FEATURE}, {AXIS}, 1)",
    aicamera_tag_angle_by_result: "mbuild.ai_camera.ai_camera_tag_analysis_result_angle_offset_get(str({RESULT}), {AXIS}, 1)",
    aicamera_tag_distance: "mbuild.ai_camera.ai_camera_tag_distance_get({FEATURE}, 1)",
    aicamera_tag_distance_by_result: "mbuild.ai_camera.ai_camera_tag_analysis_result_distance_get(str({RESULT}), 1)",
    aicamera_gesture_get: "mbuild.ai_camera.ai_camera_gesture_get_feature({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_gesture_get_type: "mbuild.ai_camera.ai_camera_gesture_get_gesture({FEATURE}, 1)",
    aicamera_gesture_get_by_type: "mbuild.ai_camera.ai_camera_gesture_get_center_object_feature({GESTURE}, {ATTRIBUTE}, 1)",
    aicamera_gesture_get_point: "mbuild.ai_camera.ai_camera_gesture_get_center_gesture_key_point({FEATURE}, {POINT}, {ATTRIBUTE}, 1)",
    aicamera_gesture_get_point_by_type: "mbuild.ai_camera.ai_camera_gesture_get_object_key_point_coordinate({GESTURE}, {POINT}, {ATTRIBUTE}, 1)",
    aicamera_path_detected: "mbuild.ai_camera.ai_camera_line_recognition_get_line(1)",
    aicamera_path_get: "mbuild.ai_camera.ai_camera_line_recognition_get_line_coordinate({POINT}, 1)",
    aicamera_path_offset: "mbuild.ai_camera.ai_camera_line_recognition_get_offset(1)",
    aicamera_posture_get: "mbuild.ai_camera.ai_camera_pose_get_feature({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_posture_get_type: "mbuild.ai_camera.ai_camera_pose_get_type({FEATURE}, 1)",
    aicamera_posture_get_by_type: "mbuild.ai_camera.ai_camera_pose_get_feature_by_name({POSTURE}, {ATTRIBUTE}, 1)",
    aicamera_posture_get_point: "mbuild.ai_camera.ai_camera_pose_get_key_point_coordinate({FEATURE}, {POINT}, {ATTRIBUTE}, 1)",
    aicamera_posture_get_point_by_type: "mbuild.ai_camera.ai_camera_pose_get_key_point_coordinate_by_name({POSTURE}, {POINT}, {ATTRIBUTE}, 1)",
    aicamera_text_get: "mbuild.ai_camera.ai_camera_text_get_text_coordinate({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_text_get_result: "mbuild.ai_camera.ai_camera_text_get_text({FEATURE}, 1)",
    aicamera_text_get_by_result: "mbuild.ai_camera.ai_camera_text_get_text_coordinate_by_result(str({RESULT}), {ATTRIBUTE}, 1)",
    aicamera_speech_result: "mbuild.ai_camera.ai_camera_speech_recognition_get_result(1)",
    aicamera_speech_is_keyword: "mbuild.ai_camera.ai_camera_speech_recognition_get_keyword(1)",
    aicamera_speech_record_keyword: "mbuild.ai_camera.ai_camera_speech_recognition_set_keyword(str({KEYWORD}), 1)",
    aicamera_speech_keyword_count: "mbuild.ai_camera.ai_camera_speech_recognition_get_keyword_number(1)",
    aicamera_model_deploy: "mbuild.ai_camera.ai_camera_image_load_model_by_id({ID}, 1)",
    aicamera_detection_get: "mbuild.ai_camera.ai_camera_image_detection_get_feature({FEATURE}, {ATTRIBUTE}, 1)",
    aicamera_detection_get_type: "mbuild.ai_camera.ai_camera_image_detection_get_type({FEATURE}, 1)",
    aicamera_detection_get_by_type: "mbuild.ai_camera.ai_camera_image_detection_get_feature_by_type(str({TYPE}), {ATTRIBUTE}, 1)",
    aicamera_classification_result: "mbuild.ai_camera.ai_camera_image_classification_get_result(1)",
    aicamera_classification_confidence: "mbuild.ai_camera.ai_camera_image_classification_get_confidence(1)"
};

for (const [type, template] of Object.entries(AICAMERA_TEMPLATES)) {
    Blockly.Python[type] = function (block) {
        Blockly.Python.addImport('mbuild', IMPORT_MBUILD);
        return Blockly.Python.Generators.template(block, template);
    };
}
