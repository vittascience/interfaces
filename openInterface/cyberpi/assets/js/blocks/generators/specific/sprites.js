/**
 * @fileoverview Sprites, background and drawing generators for CyberPi.
 * The code of each block is its template (see Blockly.Python.Generators.template).
 */

const SPRITES_TEMPLATES = {
    cyberpi_sprite_new: "cyberpi.sprite()",
    cyberpi_sprite_draw: "{SPRITE}.{MODE}({TEXT})",
    cyberpi_sprite_draw_sketch: "{SPRITE}.draw_sketch()",
    cyberpi_sprite_move: "{SPRITE}.{AXIS}({STEP})",
    cyberpi_sprite_move_to: "{SPRITE}.move_to({X}, {Y})",
    cyberpi_sprite_move_random: "{SPRITE}.move_random()",
    cyberpi_sprite_rotate: "{SPRITE}.{MODE}({ANGLE})",
    cyberpi_sprite_set_size: "{SPRITE}.set_size({SIZE})",
    cyberpi_sprite_set_align: "{SPRITE}.set_align('{ALIGN}')",
    cyberpi_sprite_set_color: "{SPRITE}.set_color({COLOR})",
    cyberpi_sprite_close_color: "{SPRITE}.close_color()",
    cyberpi_sprite_mirror: "{SPRITE}.mirror('{AXIS}')",
    cyberpi_sprite_visibility: "{SPRITE}.{ACTION}()",
    cyberpi_sprite_layer: "{SPRITE}.{LAYER}",
    cyberpi_sprite_get: "{SPRITE}.{DATA}()",
    cyberpi_sprite_is_touch: "{SPRITE}.is_touch({OTHER})",
    cyberpi_sprite_is_touch_edge: "{SPRITE}.is_touch('edge')",
    cyberpi_screen_background: "cyberpi.background.fill({COLOR})",
    cyberpi_screen_render: "cyberpi.screen.render()",
    cyberpi_screen_autorender: "cyberpi.screen.{MODE}()",
    cyberpi_screen_get_color: "cyberpi.screen.get_color({X}, {Y})",
    cyberpi_sketch_pen: "cyberpi.sketch.{ACTION}()",
    cyberpi_sketch_move: "cyberpi.sketch.{MODE}({STEP})",
    cyberpi_sketch_move_to: "cyberpi.sketch.move_to({X}, {Y})",
    cyberpi_sketch_turn: "cyberpi.sketch.{MODE}({ANGLE})",
    cyberpi_sketch_circle: "cyberpi.sketch.circle({RADIUS}, {ANGLE})",
    cyberpi_sketch_set_color: "cyberpi.sketch.set_color({COLOR})",
    cyberpi_sketch_set: "cyberpi.sketch.{SETTING}({VALUE})",
    cyberpi_sketch_get: "cyberpi.sketch.{DATA}()",
    cyberpi_sketch_is_start: "cyberpi.sketch.is_start()"
};

for (const [type, template] of Object.entries(SPRITES_TEMPLATES)) {
    Blockly.Python[type] = (block) => Blockly.Python.Generators.template(block, template.replace(/\n/g, NEWLINE));
}

// pixel drawing of 16 x 16: colours from left to right and from top to bottom, 0 for a transparent pixel (the transparent
// pixels at the end are left out)
Blockly.Python.cyberpi_sprite_draw_pixel = function (block) {
    const pixels = block.getFieldValue("PIXELS").split(",").map((pixel) => pixel ? "0x" + pixel.toUpperCase() : "0");
    while (pixels.length && pixels[pixels.length - 1] == "0") pixels.pop();
    return Blockly.Python.Generators.template(block, "{SPRITE}.draw_pixel([" + pixels.join(", ") + "], 16, 16)");
};
