Simulator.CodeFriendly.getAdaptedCode = function (code) {
	// Skulpt rejects async/await: calls become blocking (the sleeps are suspensions) and the runloop is the program itself.
	// runloop.run(a(), b()) becomes runloop.run(lambda: a(), lambda: b()) so that runloop.js starts the tasks together.
	// ponytail: regex, touches "await" inside a string too. Move to an AST if it gets in the way.
	return code.replace(/\basync def\b/g, 'def').replace(/\bawait\s+/g, '')
		.replace(/^runloop\.run\((.*)\)[ \t]*$/gm, (line, args) => 'runloop.run(' + Simulator.CodeFriendly.splitArgs(args).map(task => 'lambda: ' + task).join(', ') + ')');
};

// arguments of a call, split on the commas outside brackets and strings
Simulator.CodeFriendly.splitArgs = function (args) {
	const parts = [];
	let depth = 0, quote = null, start = 0;
	for (let i = 0; i < args.length; i++) {
		const c = args[i];
		if (quote) {
			if (c === '\\') i++;
			else if (c === quote) quote = null;
		} else if (c === '"' || c === "'") quote = c;
		else if ('([{'.includes(c)) depth++;
		else if (')]}'.includes(c)) depth--;
		else if (c === ',' && depth === 0) {
			parts.push(args.slice(start, i).trim());
			start = i + 1;
		}
	}
	parts.push(args.slice(start).trim());
	return parts.filter(Boolean);
};
