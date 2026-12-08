import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';

utils.prototypeBlocks['print'] = function (type, fields, values, mutations, statementsNode, statement) {
	if (statementsNode.length > 1 && utils.prototypeBlocks['print_with_separator']) {
		return utils.prototypeBlocks['print_with_separator'](type, fields, values, mutations, statementsNode, statement);
	}
	//  no print block for these interfaces, "print()" without argument (ex: code being typed): generic call
	if (['bluebot', 'buddy', 'primastem'].includes(INTERFACE_NAME) || !statementsNode?.length) {
		return null;
	}

	const serialPrintBlock = {
		type: 'communication_serialWrite',
		fields: {},
		values: {
			TEXT: null,
		},
		mutations: {},
		statementsNode: {},
		statement: null,
	};
	let text = statementsNode[0];
	let linesNumber = 0;
	if (text.type === 'binary_operator') {
		// print(text + "\n"): the newlines of the block are at the end of the text
		const [left, operator, right] = text.children;
		const suffix = operator.type === '+' && right.type === 'string' ? utils.extractString(right)?.text : '';
		if (/^(\\n)+$/.test(suffix)) {
			text = left;
			linesNumber = suffix.length / 2;
		}
	}
	if (linesNumber) serialPrintBlock.fields = { NEWLINES: linesNumber };
	serialPrintBlock.mutations = { newlines: linesNumber > 0 };
	serialPrintBlock.statementsNode = { TEXT: text };
	return serialPrintBlock;
};

utils.prototypeBlocks['serial_graph'] = function (type, fields, values, mutations, statementsNode, statement) {
	let needGraphSerial = false;

	const serialGraphBlock = {
		type: 'communication_graphSerialWrite',
		fields: {},
		values: {},
		mutations: {},
		statementsNode: {},
		statement: null,
	};

	let graphValues = [];

	if (statementsNode && statementsNode.length > 0 && statementsNode[0].text.match('@Graph:')) {
		needGraphSerial = true;
		let keyPair = null;
		for (let i = 0; i < statementsNode.length; i++) {
			if (statementsNode[i].type === 'string' && (statementsNode[i].text.match('@Graph:') || statementsNode[i].text.match('|'))) {
				if (keyPair === null) {
					keyPair = {};
					let name = utils.extractString(statementsNode[i]).text.replaceAll(/(@Graph:|\|)/g, '');
					keyPair.name = name;
				}
			} else if (keyPair !== null && keyPair.name !== undefined && statementsNode[i].type === 'call' && statementsNode[i].children[0].text === 'str') {
				const valueString = utils.getArgumentList(statementsNode[i].children.filter((node) => node.type === "argument_list")[0].children);
				keyPair.value = valueString[0] || { type: 'integer', text: '0' };
				graphValues.push(keyPair);
				keyPair = null;
			}
		}
	}

	if (needGraphSerial) {
		serialGraphBlock.mutations = { items: graphValues.length };
		for (let i = 0; i < graphValues.length; i++) {
			serialGraphBlock.values[`ADD${i}`] = null;
			serialGraphBlock.statementsNode[`ADD${i}`] = { type: 'bypass', block: 'communication_graphSerialWrite_datasFormat', text: graphValues[i] };
		}
		return serialGraphBlock;
	} else {
		return null;
	}
};

utils.prototypeBlocks['communication_graphSerialWrite_datasFormat'] = function (data) {
	const dataEl = { type: "integer", text: '0' };
	return {
		type: 'communication_graphSerialWrite_datasFormat',
		fields: { NAME: data.name.replaceAll(':', '') },
		values: { DATA: null },
		mutations: null,
		statementsNode: { DATA: data.value || dataEl },
		statement: null,
	};
};


utils.prototypeBlocks['print_with_separator'] = function (type, fields, values, mutations, statementsNode, statement) {
	if (['bluebot', 'buddy', 'primastem'].includes(INTERFACE_NAME)) {
		return null;
	}

	const serialPrintSeparatorBlock = {
		type: 'print_with_separator',
		fields: {},
		values: {},
		mutations: {},
		statementsNode: {},
		statement: null,
	};

	serialPrintSeparatorBlock.mutations = { items: statementsNode.length };
	for (let i = 0; i < statementsNode.length; i++) {
		serialPrintSeparatorBlock.values[`items${i}`] = null;
		serialPrintSeparatorBlock.statementsNode[`items${i}`] = statementsNode[i];
	}

	return serialPrintSeparatorBlock;
};
// "play the frequency on the computer" block of the MicroPython STM32 boards: print('@music:' + str(440) + '|')
const musicFrequency = function (type, fields, values, mutations, statementsNode) {
	const concat = statementsNode?.[0];
	const call = concat?.type === 'binary_operator' ? concat.children[0]?.children?.[2] : null;
	if (!/^'@music:'\s*\+\s*str\(/.test(concat?.text || '') || call?.type !== 'call' || call.children[0]?.text !== 'str') return null;
	const frequency = utils.getArgumentList(call.children.find((child) => child.type === 'argument_list').children)[0];
	if (!frequency) return null;
	return {
		type: 'communication_playComputerFrequency',
		fields: {},
		values: { FREQUENCY: null },
		mutations: null,
		statementsNode: { FREQUENCY: frequency },
		statement: null,
	};
};
for (const board of ['wb55', 'l476', 'steami']) utils.prototypeBlocks[`music_note_${board}`] = musicFrequency;
