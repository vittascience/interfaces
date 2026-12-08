import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';

utils.prototypeBlocks['define_file'] = function (node, identifier, values, mutations, statementsNode, statement) {
    const Python2Blocks = window.Python2Blocks;
    const classVariable = utils.python2Blocks._classes[identifier];
    if (classVariable === undefined) return null;
    let nodeArgz = null;

    for (const child of node.children) {
        if (child.type === "argument_list") {
            nodeArgz = utils.getArgumentList(child.children);
        }
    }
    classVariable.fileName = nodeArgz[0] || "";
    classVariable.mode = nodeArgz[1].text || "a";
    return ""
};

utils.prototypeBlocks['write'] = function (method, identifier, values, mutations, statementsNode, statement) {
    const classVariable = utils.python2Blocks._classes[identifier];
    if (classVariable === undefined) return null;
    // write of another object than a file (ex: "np_2.write()" of a neopixel): generated again by its blocks
    if (classVariable.fileName === undefined) return "used";
    const filePath = classVariable.fileName || { type: 'string', text: '/sd/data.txt' };
    // "data + '\n'": the line end is added again by the block (it was doubled at each translation)
    let data = statementsNode[0];
    if (data?.type === 'binary_operator' && data.children?.length === 3 && data.children[1].text === '+'
        && /^(['"])\\n\1$/.test(String(data.children[2].text).trim())) {
        data = data.children[0];
    }
    return {
        type: 'communication_writeSd',
        fields: {},
        values: {
            PATH: null,
            DATA: null,
        },
        mutations: null,
        statementsNode: {PATH: filePath , DATA: data},
    }
}

utils.prototypeBlocks['close'] = function (method, identifier, values, mutations, statementsNode, statement) {
    const classVariable = utils.python2Blocks._classes[identifier];
    if (classVariable === undefined) return null;
    return "untracked";
}