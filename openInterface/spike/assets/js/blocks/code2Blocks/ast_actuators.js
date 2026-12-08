import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';

const authorizedPorts = ['A', 'B'];

const number = text => ({ type: 'integer', text: String(text), children: [] });

// speed of the code: a negative value is the backward direction of the block
const signedSpeed = (node) => {
	if (node.type === 'unary_operator' && node.children[0].text === '-') return { speed: node.children[1], direction: 'backward' };
	if (node.type === 'integer' && Number(node.text) < 0) return { speed: number(-Number(node.text)), direction: 'backward' };
	// any other expression (variable, calculation...) is the speed of the forward direction
	return { speed: node, direction: 'forward' };
};

const getAttributeIdentifier = (node) => {
	let method = null;
	let subMethod = null;
	for (const child of node.children) {
		if (child.type === 'identifier' && method === null) {
			method = child.text;
		} else if (child.type === 'identifier' && method !== null) {
			subMethod = child.text;
		}
	}

	return { method, subMethod };
};

utils.prototypeBlocks['motor.run'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	let port = 'A';

	let speed = { type: 'integer', text: '50' };
	let direction = 'forward';

	if (statementsNode && statementsNode.length === 2) {
		if (statementsNode[0].type === 'attribute') {
			const { method, subMethod } = getAttributeIdentifier(statementsNode[0]);
			if (method === 'port' && authorizedPorts.includes(subMethod)) {
				port = subMethod;
			}
		}
		({ speed, direction } = signedSpeed(statementsNode[1]) || { speed, direction });
	}

	return {
		type: 'actuators_startMotorContinuous',
		fields: { PORT: port, DIR: direction },
		values: {
			SPEED: null,
		},
		mutations: null,
		statementsNode: { SPEED: speed },
		statements: null,
	};
};

utils.prototypeBlocks['motor.run_for_time'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	let port = 'A';

	let speed = { type: 'integer', text: '50' };
	let direction = 'forward';
	let time = { type: 'integer', text: '1' };

	if (statementsNode && statementsNode.length === 3) {
		if (statementsNode[0].type === 'attribute') {
			const { method, subMethod } = getAttributeIdentifier(statementsNode[0]);
			if (method === 'port' && authorizedPorts.includes(subMethod)) {
				port = subMethod;
			}
		}
		({ speed, direction } = signedSpeed(statementsNode[1]) || { speed, direction });
		// milliseconds in the code, seconds in the block; int(x * 1000) is the code of an expression
		const ms = statementsNode[2];
		const arg = ms.type === 'call' && ms.children[0]?.text === 'int' ? ms.children[1]?.children?.[1] : null;
		if (ms.type === 'integer') {
			time = number(Number(ms.text) / 1000);
		} else if (arg?.type === 'binary_operator' && arg.children[1]?.text === '*' && arg.children[2]?.text === '1000') {
			time = arg.children[0];
		} else {
			time = ms;
		}
	}

	return {
		type: 'actuators_startMotorForTime',
		fields: { PORT: port, DIR: direction },
		values: {
			SPEED: null,
			TIME: null,
		},
		mutations: null,
		statementsNode: { SPEED: speed, TIME: time },
		statements: null,
	};
};

utils.prototypeBlocks['motor.run_to_absolute_position'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	let port = 'A';

	let speed = { type: 'integer', text: '50' };
	let position = { type: 'integer', text: '0' };

	if (statementsNode && statementsNode.length === 3) {
		if (statementsNode[0].type === 'attribute') {
			const { method, subMethod } = getAttributeIdentifier(statementsNode[0]);
			if (method === 'port' && authorizedPorts.includes(subMethod)) {
				port = subMethod;
			}
		}

		if (statementsNode[1].type === 'integer') {
			position = statementsNode[1];
			if (Number(position.text) < 0) {
				position = number(0);
			}
		} else {
			position = statementsNode[1];
		}

		if (statementsNode[2].type === 'integer') {
			speed = Number(statementsNode[2].text) < 0 ? number(0) : statementsNode[2];
		} else {
			speed = statementsNode[2];
		} 
	}

	return {
		type: 'actuators_moveMotorToPosition',
		fields: { PORT: port },
		values: {
			SPEED: null,
			ANGLE: null,
		},
		mutations: null,
		statementsNode: { SPEED: speed, ANGLE: position },
		statements: null,
	};
};

utils.prototypeBlocks['motor.run_to_relative_position'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
	let port = 'A';

	let speed = { type: 'integer', text: '50' };
	let position = { type: 'integer', text: '0' };
	let direction = 'forward';

	if (statementsNode && statementsNode.length === 3) {
		if (statementsNode[0].type === 'attribute') {
			const { method, subMethod } = getAttributeIdentifier(statementsNode[0]);
			if (method === 'port' && authorizedPorts.includes(subMethod)) {
				port = subMethod;
			}
		}

		if (statementsNode[1].type === 'integer') {
			position = statementsNode[1];
			if (Number(position.text) < 0) {
				position = number(0);
			}
		} else {
			position = statementsNode[1];
		}

		({ speed, direction } = signedSpeed(statementsNode[2]) || { speed, direction });
	}


	return {
		type: 'actuators_moveMotorByDegrees',
		fields: { PORT: port, DIR: direction },
		values: {
			SPEED: null,
			ANGLE: null,
		},
		mutations: null,
		statementsNode: { SPEED: speed, ANGLE: position },
		statements: null,
	};
};

utils.prototypeBlocks['motor.stop'] = function (type, fields, values, mutations, statementsNode, statement, parent) {
    let port = 'A';

    if (statementsNode && statementsNode.length === 1) {
        if (statementsNode[0].type === 'attribute') {
            const { method, subMethod } = getAttributeIdentifier(statementsNode[0]);
            if (method === 'port' && authorizedPorts.includes(subMethod)) {
                port = subMethod;
            }
        }
    }

    return {
        type: 'actuators_stopMotor',
        fields: { PORT: port },
        values: null,
        mutations: null,
        statementsNode: null,
        statements: null,
    };
};