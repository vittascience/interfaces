Simulator.CodeFriendly.getAdaptedCode = function (code) {
	Simulator.CodeFriendly.addNotSimulated();
	code = Simulator.CodeFriendly.replace_pinModules(code);
	code = Simulator.CodeFriendly.LoRa(code);
	// bluetooth
	code = code.replace(/.decode\(\).strip\(\)/gi, '');
	return code;
};

Simulator.CodeFriendly.replace_pinModules = function (code) {
	//ultrasonic
	code = code.replace(/def grove_getUltrasonicData( |)\(/, 'def grove_getUltrasonicData_UNUSED(');
	code = code.replace(/def hcsr04_getUltrasonicData( |)\(/, 'def hcsr04_getUltrasonicData_UNUSED(');
	//pitch
	code = code.replace(/def pitch( |)\(/g, 'def pitch_UNUSED(');
	//pin modules
	// The STeaMi simulator has its own UART: only the WB55 neutralizes it.
	if (INTERFACE_NAME !== "steami") code = Simulator.CodeFriendly.neutralizeUart(code);
	code = code.replace(/.*tim_[0-9].channel.*/, '');
	return code;
};

Simulator.CodeFriendly.LoRa = function (code) {
	/* LoRa */
	code = code.replace(', DataReceiveCallback = DataReceived', '');
	code = code.replace('DevAddr = devAddr,AppEui  = appEui,AppKey  = appKey', 'devAddr,appEui,appKey');
	code = code.replace('PrintLoRaParameters()\nJoinNetwork()', '');
	code = code.replace(', Port=1, NeedAck= False', '');
	code = code.replace('singleData >> 8', 'int(singleData) >> 8');
	code = code.replace('singleData & 0xFF', 'int(singleData) & 0xFF');
	return code;
};
// UART is not simulated. Its lines are neutralized but keep the structure of the code (a commented "if uart_1.any():"
// would leave its body without a statement); a variable created on a UART (ex: keypad = machine.UART(1)) becomes an
// object telling that it is not simulated when the program uses it.
Simulator.CodeFriendly.neutralizeUart = function (code) {
	return code.replace(/^(\s*)(.*(UART\(|UART_BLE|uart_).*)$/gm, (line, indent, statement) => {
		const assignment = statement.match(/^(\w+)\s*=\s*[^=]/);
		if (assignment && !/^uart_/.test(assignment[1]) && /UART(_BLE)?\(/.test(statement)) return indent + assignment[1] + " = not_simulated('UART')  # " + statement;
		return indent + (/:\s*(#.*)?$/.test(statement) ? 'if False:' : 'pass') + '  # ' + statement;
	});
};

// object whose attributes raise a clear error (used for the modules the simulator does not have)
Simulator.CodeFriendly.addNotSimulated = function () {
	if (typeof Sk === 'undefined' || Sk.builtins.not_simulated) return;
	Sk.builtins.not_simulated = new Sk.builtin.func(function (name) {
		const label = Sk.ffi.remapToJs(name);
		const NotSimulated = Sk.misceval.buildClass({ __name__: new Sk.builtin.str('not_simulated') }, function ($gbl, $loc) {
			$loc.__getattr__ = new Sk.builtin.func(function () {
				throw new Sk.builtin.NotImplementedError(i18next.t('code.simulator.messages.notSimulated', { name: label, defaultValue: label + ' is not available in the simulator' }));
			});
		}, 'not_simulated', []);
		return Sk.misceval.callsimArray(NotSimulated, []);
	});
};
