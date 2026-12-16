import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';

/**
 * Methods of the sprites (sprite.move_x(10)...): the receiver is a variable, so they are translated here
 * (the learned translations need a fixed receiver like cyberpi.sketch).
 */

// The receiver must be a variable, not a module (ex: cyberpi.led.show())
const spriteVariable = function (identifier) {
	if (typeof identifier !== 'string' || !/^[A-Za-z_]\w*$/.test(identifier)) return null;
	const variable = utils.python2Blocks._variables?.[identifier];
	if (variable?.value && !/^cyberpi\.sprite\(\)$/.test(utils.rmSpaces(variable.value))) return null;
	const id = utils.python2Blocks.getVariableID(identifier) || utils.python2Blocks.declareBlocklyVariable(identifier, null);
	return { id, value: identifier };
};

const stringArgument = (node) => node && node.type === 'string' ? utils.extractString(node).text : null;

/**
 * Registers the translation of a method.
 * @param {string} method name of the method of the sprite
 * @param {Function} build (args) => {type, fields, inputs} or null when the call has no block, inputs: {INPUT: argument node}
 */
const spriteMethod = function (method, build) {
	utils.prototypeBlocks[method] = function (type, identifier, values, mutations, statementsNode) {
		const sprite = spriteVariable(identifier);
		const block = sprite ? build(statementsNode || []) : null;
		if (!block) return null;
		const inputs = block.inputs || {};
		return {
			type: block.type,
			// VAR_<name>: variable field <name> (createBlocklyBlockXml)
			fields: { VAR_SPRITE: sprite, ...(block.fields || {}) },
			values: Object.fromEntries(Object.keys(inputs).map((name) => [name, null])),
			mutations: null,
			statementsNode: inputs,
			statement: null,
		};
	};
};

for (const mode of ['draw_text', 'draw_QR']) {
	spriteMethod(mode, (args) => args.length == 1 ? { type: 'cyberpi_sprite_draw', fields: { MODE: mode }, inputs: { TEXT: args[0] } } : null);
}
spriteMethod('draw_sketch', (args) => args.length == 0 ? { type: 'cyberpi_sprite_draw_sketch' } : null);
// draw_pixel([0xFF0000, 0, ...], 16, 16): list of at most 256 colours (0 = transparent), size of the block: 16 x 16
spriteMethod('draw_pixel', (args) => {
	const items = args[0]?.type === 'list' ? args[0].children.filter((child) => !['[', ']', ','].includes(child.type)) : null;
	const sizes = args.slice(1).map((arg) => arg.text);
	if (!items || items.length > 256 || items.some((item) => item.type !== 'integer') || sizes.some((size) => size !== '16')) return null;
	const colours = items.map((item) => Number(item.text.replace(/_/g, '')));
	if (colours.some((colour) => !(colour >= 0 && colour <= 0xffffff))) return null;
	const pixels = colours.map((colour) => colour ? colour.toString(16).padStart(6, '0') : '');
	return { type: 'cyberpi_sprite_draw_pixel', fields: { PIXELS: pixels.join(',') } };
});
for (const axis of ['move_x', 'move_y']) {
	spriteMethod(axis, (args) => args.length == 1 ? { type: 'cyberpi_sprite_move', fields: { AXIS: axis }, inputs: { STEP: args[0] } } : null);
}
spriteMethod('move_to', (args) => args.length == 2 ? { type: 'cyberpi_sprite_move_to', inputs: { X: args[0], Y: args[1] } } : null);
spriteMethod('move_random', (args) => args.length == 0 ? { type: 'cyberpi_sprite_move_random' } : null);
for (const mode of ['rotate', 'rotate_to']) {
	spriteMethod(mode, (args) => args.length == 1 ? { type: 'cyberpi_sprite_rotate', fields: { MODE: mode }, inputs: { ANGLE: args[0] } } : null);
}
spriteMethod('set_size', (args) => args.length == 1 ? { type: 'cyberpi_sprite_set_size', inputs: { SIZE: args[0] } } : null);
spriteMethod('set_align', (args) => {
	const align = stringArgument(args[0]);
	return args.length == 1 && ['center', 'top_left', 'top_mid', 'top_right', 'mid_left', 'mid_right', 'bottom_left', 'bottom_mid', 'bottom_right'].includes(align)
		? { type: 'cyberpi_sprite_set_align', fields: { ALIGN: align } } : null;
});
// set_color(r, g, b) with numbers: the colour of a colour picker
spriteMethod('set_color', (args) => {
	if (args.length != 3 || !args.every((arg) => arg.type === 'integer' && Number(arg.text) <= 255)) return null;
	const hex = '#' + args.map((arg) => Number(arg.text).toString(16).padStart(2, '0')).join('');
	return {
		type: 'cyberpi_sprite_set_color',
		inputs: { COLOR: { type: 'learned_block', block: { type: 'colour_picker', fields: { COLOUR: hex }, values: {}, mutations: null, statementsNode: null, statement: null } } }
	};
});
spriteMethod('close_color', (args) => args.length == 0 ? { type: 'cyberpi_sprite_close_color' } : null);
spriteMethod('mirror', (args) => ['x', 'y'].includes(stringArgument(args[0])) ? { type: 'cyberpi_sprite_mirror', fields: { AXIS: stringArgument(args[0]) } } : null);
for (const action of ['show', 'hide', 'delete']) {
	spriteMethod(action, (args) => args.length == 0 ? { type: 'cyberpi_sprite_visibility', fields: { ACTION: action } } : null);
}
for (const layer of ['z_max', 'z_min']) {
	spriteMethod(layer, (args) => args.length == 0 ? { type: 'cyberpi_sprite_layer', fields: { LAYER: layer + '()' } } : null);
}
for (const layer of ['z_up', 'z_down']) {
	spriteMethod(layer, (args) => args.length == 1 && args[0].text == '1' ? { type: 'cyberpi_sprite_layer', fields: { LAYER: layer + '(1)' } } : null);
}
for (const data of ['get_x', 'get_y', 'get_rotation', 'get_xsize', 'get_ysize']) {
	spriteMethod(data, (args) => args.length == 0 ? { type: 'cyberpi_sprite_get', fields: { DATA: data } } : null);
}
spriteMethod('is_touch', (args) => {
	if (args.length != 1) return null;
	if (stringArgument(args[0]) === 'edge') return { type: 'cyberpi_sprite_is_touch_edge' };
	const other = args[0].type === 'identifier' ? spriteVariable(args[0].text) : null;
	return other ? { type: 'cyberpi_sprite_is_touch', fields: { VAR_OTHER: other } } : null;
});
