import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';

const errorTable = [
	'AssertionError',
	'AttributeError',
	'EOFError',
	'FloatingPointError',
	'GeneratorExit',
	'ImportError',
	'IndexError',
	'KeyError',
	'KeyboardInterrupt',
	'MemoryError',
	'NameError',
	'NotImplementedError',
	'OSError',
	'OverflowError',
	'ReferenceError',
	'RuntimeError',
	'StopIteration',
	'SyntaxError',
	'IndentationError',
	'TabError',
	'SystemError',
	'SystemExit',
	'TypeError',
	'UnboundLocalError',
	'UnicodeError',
	'UnicodeEncodeError',
	'UnicodeDecodeError',
	'UnicodeTranslateError',
	'ValueError',
	'ZeroDivisionError',
];


utils.prototypeBlocks['try_statement'] = function (node, parent) {
    // Grove colored button of the STM32 boards: try: d2.on() / except: d2.value(1)
    const button = node.text.match(/^try:\s*\n\s*([dp]\d+)\.(on|off)\(\)\s*\n\s*except:\s*\n\s*\1\.value\(([01])\)\s*$/);
    if (button && Blockly.Blocks['io_setGroveColoredButton'] && (button[2] === 'on') === (button[3] === '1')) {
        return {
            type: 'io_setGroveColoredButton',
            fields: { PIN: `'${button[1].toUpperCase()}'` },
            values: { STATE: null },
            mutations: null,
            statementsNode: { STATE: { type: 'bypass', block: button[3] === '1' ? 'HIGH_STATE_BOOL' : 'LOW_STATE_BOOL', text: '' } },
            statement: null,
        };
    }
    // "except ErrorType:" clauses (EXCEPTn/DOn) and the bare "except:" clause (EXCEPTARG)
    const tryBlock = {
        type: 'exception_try',
        fields: {},
        values: {},
        mutations: { except: 0, exceptarg: 0 },
        statementsNode: {},
        statements: { EXC: { type: 'pass', text: 'pass', children: [] } },
    };

    for (const child of node.children) {
        if (child.type === 'block') {
            tryBlock.statements['EXC'] = child;
        } else if (child.type === 'except_clause') {
            const errorType = child.children.find((childExcept) => childExcept.type === 'identifier');
            const body = child.children.find((childExcept) => childExcept.type === 'block');
            // other clauses ("except Error as e", "except (A, B)"): not handled
            if (child.children.some((childExcept) => childExcept.type === 'as_pattern' || childExcept.type === 'tuple')) return null;
            if (errorType) {
                if (!errorTable.includes(errorType.text)) return null;
                tryBlock.mutations.except++;
                tryBlock.values[`EXCEPT${tryBlock.mutations.except}`] = null;
                tryBlock.statementsNode[`EXCEPT${tryBlock.mutations.except}`] = { type: 'bypass', block: 'exception_type', text: errorType.text };
                tryBlock.statements[`DO${tryBlock.mutations.except}`] = body;
            } else {
                tryBlock.mutations.exceptarg = 1;
                tryBlock.statements['EXCEPTARG'] = body;
            }
        } else if (child.type === 'finally_clause' && utils.translateFinallyClause) {
            tryBlock.mutations.finally = 1;
            tryBlock.statements.FINALLY = child.children.find(node => node.type === 'block');
        } else if (child.type === 'else_clause' || child.type === 'finally_clause') {
            return null;
        }
    }

    return tryBlock;
}

utils.prototypeBlocks['exception_type'] = function (node, parent) {
    return {
        type: 'exception_type',
        fields: {TYPE: node},
        values: {},
        mutations: null,
        statementsNode: {},
        statement: null,
    }
}

// exception name used as a value, null for any other name
utils.prototypeBlocks['exception_name'] = function (node) {
    return errorTable.includes(node.text) ? utils.prototypeBlocks['exception_type'](node.text) : null;
};

utils.prototypeBlocks['raise_statement'] = function (error, parent) {
    let checkIfException = null;

    if (error?.type === 'identifier') {
        if (errorTable.includes(error.text)) {
            checkIfException = {type: 'bypass', block: 'exception_type', text: error.text};
        }
    } else if (error?.type === 'call') {
        checkIfException = error;
    }


    return {
        type: 'exception_raise',
        fields: {},
        values: {EXC: null},
        mutations: null,
        statementsNode: {EXC: checkIfException || null},
        statement: null,
    };
}

utils.prototypeBlocks['Exception'] = function (type, fields, values, mutations, statementsNode, statement) {
    return {
        type: 'exception_exception',
        fields: {},
        values: {EXC: null},
        mutations: null,
        statementsNode: {EXC: statementsNode[0] || {type: 'string', text: ''}},
        statement: null,
    }
}
