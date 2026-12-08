import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';

utils.prototypeBlocks['define_bluebot'] = function (node, parent) {
	return 'define_bluebot';
};

utils.prototypeBlocks['moveForward'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	return {
		type: 'actuators_move_forward',
		fields: null,
		values: null,
		mutations: null,
		statementsNode: null,
		statement: null,
	};
};

utils.prototypeBlocks['moveBackward'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	return {
		type: 'actuators_move_backward',
		fields: null,
		values: null,
		mutations: null,
		statementsNode: null,
		statement: null,
	};
};

/**
 * Angle of turnLeft / turnRight: '45', 90 or "135" (the simulator and the robot accept strings and integers), null otherwise.
 */
const turnAngle = function (statementsNode) {
	const node = statementsNode[0];
	if (!node) return null;
	const angle = node.type === 'string' ? utils.extractString(node).text : node.type === 'integer' ? node.text : null;
	return ['45', '90', '135'].includes(angle) ? angle : null;
};

utils.prototypeBlocks['turnLeft'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	const angle = turnAngle(statementsNode);
	// other angle (variable, 60...): no block, the code is kept as it is
	if (angle === null) return null;
	return {
		type: 'actuators_turnLeft',
		fields: {ANGLE: angle},
		values: null,
		mutations: null,
		statementsNode: null,
		statement: null,
	};
};

utils.prototypeBlocks['turnRight'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	const angle = turnAngle(statementsNode);
	// other angle (variable, 60...): no block, the code is kept as it is
	if (angle === null) return null;
	return {
		type: 'actuators_turnRight',
		fields: {ANGLE: angle},
		values: null,
		mutations: null,
		statementsNode: null,
		statement: null,
	};
};