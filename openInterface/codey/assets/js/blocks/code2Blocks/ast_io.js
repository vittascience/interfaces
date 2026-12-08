import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';
import '/openInterface/interfaces/assets/js/code2blocks/python/utils/chronometer.js';


utils.prototypeBlocks['sleep'] = function (type, identifier, values, mutations, statementsNode, statement) {
	const checkImport = utils.checkImport(identifier);
	const python2Blocks = window.Python2Blocks;

	// the "on start" block generates utime.sleep(1) at the top level after the imports: only this sleep is skipped
	// (generated again by the block), not the first pause of the program
	if (python2Blocks.interface_specific.time_sleep_count === 0 && identifier === 'utime' && statementsNode?.[0]?.text === '1') {
		const firstSleep = (python2Blocks.code || '').split('\n').find((line) => /\bsleep(_ms|_us)?\(/.test(line));
		if (firstSleep === 'utime.sleep(1)') {
			python2Blocks.interface_specific.time_sleep_count++;
			return 'first sleep';
		}
	}
	
	if (checkImport && identifier === 'utime') {
		return {
			type: 'io_pause',
			fields: { UNIT: 'SEC' },
			values: {
				TIME: null,
			},
			mutations: null,
			statementsNode: { TIME: statementsNode[0] },
			statements: null,
		};
	} else {
		return null;
	}
};

utils.prototypeBlocks['sleep_ms'] = function (type, identifier, values, mutations, statementsNode, statement) {
	const checkImport = utils.checkImport(identifier);
	if (checkImport && identifier === 'utime') {
		return {
			type: 'io_pause',
			fields: { UNIT: 'MILLI' },
			values: {
				TIME: null,
			},
			mutations: null,
			statementsNode: { TIME: statementsNode[0] },
			statements: null,
		};
	} else {
		return null;
	}
};

utils.prototypeBlocks['sleep_us'] = function (type, identifier, values, mutations, statementsNode, statement) {
	const checkImport = utils.checkImport(identifier);
	if (checkImport && identifier === 'utime') {
		return {
			type: 'io_pause',
			fields: { UNIT: 'MICRO' },
			values: {
				TIME: null,
			},
			mutations: null,
			statementsNode: { TIME: statementsNode[0] },
			statements: null,
		};
	} else {
		return null;
	}
};


utils.prototypeBlocks['ticks_ms'] = function (type, identifier, values, mutations, statementsNode, statement) {
    Blockly.Python.addConstant('chronometer', "t0 = utime.ticks_ms()");
	return {
        type: 'io_initChronometer_simple',
        fields: {},
        values: {},
        mutations: null,
        statementsNode: null,
        statement: null
    };
    
};

utils.prototypeBlocks['utime.ticks_diff'] = function (type, identifier, values, mutations, statementsNode, statement) {
    Blockly.Python.addConstant('chronometer', "t0 = utime.ticks_ms()");
    return {
        type: 'io_getChronometer',
        fields: { UNIT: 'MILLI' },
        values: {},
        mutations: null,
        statementsNode: null,
        statement: null
    };
};