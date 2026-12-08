Simulator.CodeFriendly.getAdaptedCode = function (code) {
	code = Simulator.CodeFriendly.requests(code);
	code = Simulator.CodeFriendly.pocketShield(code);
	return code;
};

Simulator.CodeFriendly.requests = function (code) {
	code = code.replace(/((u|)requests\.|)request\((method=|)\'(POST|GET)\',( |)(url=|)(.*)(,( |)data=|)\).text/gi, "$1request($3'$4', $6$7$8).text");
	return code;
};

// The Pocket Shield (cyberpi.pocket) has the functions of the mBot2 shield: the simulator runs them with the mbot2 module
Simulator.CodeFriendly.pocketShield = function (code) {
	if (!/cyberpi\.pocket\./.test(code)) return code;
	code = code.replace(/cyberpi\.pocket\./g, 'mbot2.');
	return /^import mbot2$/m.test(code) ? code : 'import mbot2\n' + code;
};
