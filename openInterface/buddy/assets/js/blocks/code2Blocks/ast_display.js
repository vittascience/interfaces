import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';



utils.prototypeBlocks['updateAllLed'] = function (type, identifier, values, mutations, statementsNode, statement) {
    const checkClass = utils.python2Blocks._classes[identifier];
    if (!checkClass) return null;

    const hexColor = statementsNode[0] ? utils.extractString(statementsNode[0]) : { type: 'string', value: '#ff0000' };

    let waiting = 'True';
    if (statementsNode && statementsNode[2]) {
        if (statementsNode[2].type === 'true' || statementsNode[2].type === 'false') {
            waiting = statementsNode[2].type === 'true' ? 'True' : 'False';
        }
    }

    return {
        type: 'display_updateAllLed',
        fields: { LOCK: waiting },
        values: {
            COLOR: null,
        },
        mutations: null,
        statementsNode: { COLOR: { type: 'bypass', block: 'color_picker', text: hexColor.text } },
        statements: null,
    };
}

utils.prototypeBlocks['color_picker'] = function (hexColor) {
    return {
        type: 'colour_picker',
        fields: { COLOUR: hexColor },
        values: {},
        mutations: null,
        statementsNode: null,
        statement: null,
    };
};
/**
 * Positivity / energy: 0-1 in the code, 0-100 % on the block (see Blockly.Python.buddyPercent). A number is multiplied by
 * 100, "(x)/100" gives back x.
 */
const buddyPercentNode = (node) => {
	if (!node) return null;
	const value = Number(String(node.text).replace(/\s/g, ''));
	if (Number.isFinite(value)) return { type: 'integer', text: String(Math.round(value * 100 * 1000) / 1000), children: [] };
	const divided = String(node.text).replace(/\s/g, '').match(/^\((.+)\)\/100$/);
	if (divided && node.type === 'binary_operator' && node.children?.[0]?.type === 'parenthesized_expression') {
		return node.children[0].children.find((child) => !['(', ')'].includes(child.type)) || null;
	}
	return null;
};
for (const [method, type, input] of [['setFacePositivity', 'display_setFacePositivity', 'POSITIVITY'], ['setFaceEnergy', 'display_setFaceEnergy', 'ENERGY']]) {
	utils.prototypeBlocks[method] = function (name, identifier, values, mutations, statementsNode) {
		if (!utils.python2Blocks._classes[identifier] || !statementsNode || statementsNode.length !== 1) return null;
		const value = buddyPercentNode(statementsNode[0]);
		if (!value) return null;
		return { type, fields: {}, values: { [input]: null }, mutations: null, statementsNode: { [input]: value }, statements: null };
	};
}
