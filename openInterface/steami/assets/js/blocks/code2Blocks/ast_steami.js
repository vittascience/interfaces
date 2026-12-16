import utils from '/openInterface/interfaces/assets/js/code2blocks/python/utils/utils.js';

const STEAMI_SENSOR_ZERO_ARG = {
	Temperature: {
		read: { type: 'sensors_steami_temperature', fields: {} },
	},
	Humidity: {
		read: { type: 'sensors_steami_humidity', fields: {} },
		dew_point: { type: 'sensors_steami_dewPoint', fields: {} },
	},
	Pressure: {
		read: { type: 'sensors_steami_pressure', fields: { DATA_TYPE: 'read' } },
		altitude: { type: 'sensors_steami_pressure', fields: { DATA_TYPE: 'altitude' } },
	},
	Distance: {
		read: { type: 'sensors_steami_distance', fields: { UNIT: 'Millimeter' } },
		cm: { type: 'sensors_steami_distance', fields: { UNIT: 'Centimeter' } },
	},
	Proximity: {
		read: { type: 'sensors_steami_proximity', fields: {} },
	},
	Battery: {
		percent: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'percent' } },
		voltage: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'voltage' } },
		current: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'current' } },
		capacity: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'capacity' } },
		full_capacity: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'full_capacity' } },
		health: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'health' } },
		temperature: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'temperature' } },
		minutes_left: { type: 'sensors_steami_battery', fields: { DATA_TYPE: 'minutes_left' } },
		is_charging: { type: 'sensors_steami_batteryCharging', fields: {} },
	},
	Accelerometer: {
		x: { type: 'sensors_steami_acceleration', fields: { DATA_TYPE: 'x' } },
		y: { type: 'sensors_steami_acceleration', fields: { DATA_TYPE: 'y' } },
		z: { type: 'sensors_steami_acceleration', fields: { DATA_TYPE: 'z' } },
		strength: { type: 'sensors_steami_acceleration', fields: { DATA_TYPE: 'strength' } },
		is_shaken: { type: 'sensors_steami_shaken', fields: {} },
		orientation: { type: 'sensors_steami_orientation', fields: {} },
		is_falling: { type: 'sensors_steami_falling', fields: {} },
	},
	Gyroscope: {
		x: { type: 'sensors_steami_rotation', fields: { DATA_TYPE: 'x' } },
		y: { type: 'sensors_steami_rotation', fields: { DATA_TYPE: 'y' } },
		z: { type: 'sensors_steami_rotation', fields: { DATA_TYPE: 'z' } },
	},
	Magnetometer: {
		x: { type: 'sensors_steami_magneticField', fields: { DATA_TYPE: 'x' } },
		y: { type: 'sensors_steami_magneticField', fields: { DATA_TYPE: 'y' } },
		z: { type: 'sensors_steami_magneticField', fields: { DATA_TYPE: 'z' } },
		strength: { type: 'sensors_steami_magneticField', fields: { DATA_TYPE: 'strength' } },
	},
	Compass: {
		heading: { type: 'sensors_steami_compassHeading', fields: {} },
		heading_tilt_compensated: { type: 'sensors_steami_compassHeadingTilt', fields: {} },
		direction: { type: 'sensors_steami_compassDirection', fields: {} },
	},
	Light: {
		read: { type: 'sensors_steami_light', fields: {} },
	},
	Color: {
		red: { type: 'sensors_steami_color', fields: { DATA_TYPE: 'red' } },
		green: { type: 'sensors_steami_color', fields: { DATA_TYPE: 'green' } },
		blue: { type: 'sensors_steami_color', fields: { DATA_TYPE: 'blue' } },
	},
	Gesture: {
		read: { type: 'sensors_steami_gesture', fields: {} },
	},
	Microphone: {
		read: { type: 'sensors_steami_microphoneLevel', fields: {} },
		is_loud: { type: 'sensors_steami_microphoneLoud', fields: {} },
		frequency: { type: 'sensors_steami_microphoneFrequency', fields: {} },
		level_ready: { type: 'sensors_steami_microphoneReady', fields: {} },
		peak: { type: 'sensors_steami_microphonePeak', fields: {} },
	},
};

const STEAMI_BUTTONS = new Set(['A', 'B', 'MENU', 'UP', 'DOWN', 'LEFT', 'RIGHT']);
const STEAMI_LED_COLORS = new Set(['RED', 'GREEN', 'BLUE']);
const STEAMI_PADS = new Set(['PAD_P24', 'PAD_P25', 'PAD_P28', 'PAD_P29']);
const STEAMI_FACES = new Set(['happy', 'sad', 'surprised', 'sleeping', 'angry', 'love', 'skull']);
const STEAMI_FUNCTIONS = new Set([
	'TEMPERATURE', 'HUMIDITY', 'PRESSURE', 'DISTANCE', 'PROXIMITY',
	'ACCELEROMETER', 'GYROSCOPE', 'MAGNETOMETER', 'COMPASS',
	'LIGHT', 'COLOR', 'GESTURE', 'BATTERY', 'BUTTONS',
	'PADS', 'USB_FILE', 'SCREEN', 'MICROPHONE',
]);
const STEAMI_HANDLE_CLASSES = new Set([
	'Temperature', 'Humidity', 'Pressure', 'Distance', 'Proximity', 'Battery',
	'Accelerometer', 'Gyroscope', 'Magnetometer', 'Compass', 'Light', 'Color',
	'Gesture', 'Buttons', 'Microphone', 'Screen', 'UsbFile',
]);
const STEAMI_HANDLE_EXTRA_METHODS = {
	Proximity: new Set(['is_near']),
	Compass: new Set(['calibrate']),
	Magnetometer: new Set(['calibrate']),
	Buttons: new Set(['is_pressed', 'was_pressed', 'was_released', 'get_presses', 'wait_for_press']),
	Microphone: new Set(['set_window', 'readinto']),
	Screen: new Set([
		'clear', 'show', 'title', 'subtitle', 'value', 'gauge', 'bar', 'graph',
		'menu', 'compass', 'watch', 'face', 'text_height', 'text', 'pixel',
		'line', 'circle', 'rect', 'triangle', 'arc', 'u', 'text_width', 'scroll',
	]),
	UsbFile: new Set(['set_name', 'write_line', 'is_empty', 'clear']),
};
const STEAMI_CHIPS = new Set([
	'BME280', 'WSEN_HIDS', 'WSEN_PADS', 'APDS9960', 'VL53L1X', 'ISM330DL',
	'LIS2MDL', 'BQ27441', 'MCP23009E', 'SSD1327', 'GC9A01', 'IMP34DT05', 'DAPLINK',
]);
const STEAMI_STATUSES = new Set([
	'OK', 'NOT_STARTED', 'NOT_RESPONDING', 'NOT_ON_THIS_BOARD', 'UNKNOWN_BOARD', 'NO_MEMORY',
]);
const TRIPLE_READ_CLASSES = new Set(['Accelerometer', 'Gyroscope', 'Magnetometer', 'Color']);
const STEAMI_ALL_CLASSES = new Set([
	'Temperature', 'Humidity', 'Pressure', 'Distance', 'Proximity', 'Battery',
	'Accelerometer', 'Gyroscope', 'Magnetometer', 'Compass', 'Light', 'Color',
	'Gesture', 'Buttons', 'Microphone', 'Screen', 'Led', 'UsbFile', 'Pad', 'Radio',
]);
const STEAMI_IMPORTABLE_NAMES = new Set([...STEAMI_ALL_CLASSES, 'Steami', 'tone', 'no_tone', 'key_from_text']);
// Statements of the module whose bodies are still the module scope, with
// their clauses and blocks (the normalizer's scan_non_steami_bindings).
const MODULE_SCOPE_COMPOUNDS = new Set([
	'if_statement', 'elif_clause', 'else_clause', 'try_statement', 'except_clause',
	'finally_clause', 'with_statement', 'for_statement',
	'while_statement', 'block',
]);
let currentCallNode = null;

function callArgs(callNode) {
	const argList = callNode?.children?.find((c) => c.type === 'argument_list');
	if (!argList) return [];
	return argList.children.filter((c) => !['(', ')', ',', 'comment'].includes(c.type));
}

function getTargetIdentifiers(node, out) {
	if (!node) return;
	if (node.type === 'identifier') {
		out.push(node.text);
		return;
	}
	if (['pattern_list', 'tuple_pattern', 'list_pattern', 'list_splat_pattern', 'dictionary_splat_pattern', 'as_pattern_target'].includes(node.type)) {
		for (const child of node.children || []) {
			getTargetIdentifiers(child, out);
		}
	}
}

function getParamIdentifiers(paramsNode, out) {
	if (!paramsNode) return;
	for (const child of paramsNode.children || []) {
		if (child.type === 'identifier') {
			out.push(child.text);
		} else if (['default_parameter', 'typed_parameter', 'typed_default_parameter'].includes(child.type)) {
			const name = child.children?.find((c) => c.type === 'identifier');
			if (name) out.push(name.text);
		} else if (['list_splat_pattern', 'dictionary_splat_pattern'].includes(child.type)) {
			getTargetIdentifiers(child, out);
		}
	}
}

function reservedPythonWords() {
	return new Set((Blockly?.Python?.RESERVED_WORDS_ || '').split(',').filter(Boolean));
}

function parseThreeAxisUnpackTargets(assignNode, declaredNames, count = 3) {
	if (!assignNode || assignNode.type !== 'assignment' || assignNode.children?.length !== 3) return null;
	const [pattern, equals] = assignNode.children;
	if (equals?.type !== '=') return null;
	if (!['pattern_list', 'tuple_pattern', 'list_pattern'].includes(pattern?.type)) return null;
	const targets = pattern.children.filter((c) => ![',', '(', ')', '[', ']', 'comment'].includes(c.type));
	if (targets.length !== count) return null;
	const reserved = reservedPythonWords();
	const ok = targets.every((target) => target.type === 'identifier'
		&& target.text !== 'on_start'
		&& !reserved.has(target.text)
		&& !declaredNames.has(target.text));
	return ok ? targets : null;
}

function isSupportedThreeAxisMethodCall(clsName, callNode, parentNode, declaredNames) {
	const attr = callNode.children?.[0];
	if (attr?.type !== 'attribute' || attr.children?.length < 3) return false;
	const method = attr.children[2].text;
	const args = callArgs(callNode);
	if (method === 'begin') {
		return args.length === 0 && parentNode?.type === 'expression_statement';
	}
	if (method === 'read') {
		if (args.length !== 0) return false;
		if (parentNode?.type === 'assignment' && parentNode.children?.[2] === callNode) {
			const lhs = parentNode.children[0];
			if (['pattern_list', 'tuple_pattern', 'list_pattern'].includes(lhs?.type)) {
				return parseThreeAxisUnpackTargets(parentNode, declaredNames) !== null;
			}
		}
		return true;
	}
	if (STEAMI_SENSOR_ZERO_ARG[clsName]?.[method]) {
		return args.length === 0;
	}
	if (method === 'chip' || method === 'error') {
		return args.length === 0;
	}
	if (clsName === 'Magnetometer' && method === 'calibrate') {
		if (args.some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return false;
		const { positional, kwargs } = splitArgs(args);
		const kwKeys = Object.keys(kwargs);
		if (positional.length > 2 || kwKeys.some((k) => k !== 'seconds' && k !== 'save')) return false;
		if (positional.length >= 1 && kwargs.seconds) return false;
		if (positional.length >= 2 && kwargs.save) return false;
		const saveArg = kwargs.save || positional[1];
		return !saveArg || boolLiteralValue(saveArg) !== null;
	}
	return false;
}

function analyzeThreeAxisSensors(p2b) {
	const result = {
		importedClasses: new Set(),
		steamiModuleImported: false,
		safeVars: new Map(),
		declaredNames: new Set(),
	};
	const topLevel = p2b?._moduleChildren;
	if (!Array.isArray(topLevel)) return result;

	const shadowedNames = new Set();
	const bindingCounts = new Map();
	const countBinding = (name) => {
		if (!name) return;
		bindingCounts.set(name, (bindingCounts.get(name) || 0) + 1);
	};

	const walkImportsAndBindings = (node, isTopLevel = false) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'import_statement') {
			for (const child of node.children || []) {
				if (child.type === 'dotted_name') {
					const root = child.text.split('.')[0];
					countBinding(root);
					if (isTopLevel && child.text === 'steami') {
						result.steamiModuleImported = true;
					} else if (root === 'steami' || TRIPLE_READ_CLASSES.has(root)) {
						shadowedNames.add(root);
					}
				} else if (child.type === 'aliased_import') {
					const alias = child.children?.[child.children.length - 1]?.text;
					countBinding(alias);
					if (alias === 'steami' || TRIPLE_READ_CLASSES.has(alias)) shadowedNames.add(alias);
				}
			}
			return;
		}
		if (node.type === 'import_from_statement') {
			const hasRelative = node.children?.some((c) => c.type === 'relative_import');
			const dotted = (node.children || []).filter((c) => c.type === 'dotted_name');
			const moduleName = hasRelative ? null : dotted[0]?.text;
			const importedNodes = hasRelative ? dotted : dotted.slice(1);
			const isSteamiMod = isTopLevel && moduleName === 'steami';
			for (const child of node.children || []) {
				if (child.type === 'wildcard_import') {
					if (isSteamiMod) {
						for (const cls of TRIPLE_READ_CLASSES) result.importedClasses.add(cls);
					}
				} else if (child.type === 'aliased_import') {
					const alias = child.children?.[child.children.length - 1]?.text;
					countBinding(alias);
					if (alias === 'steami' || TRIPLE_READ_CLASSES.has(alias)) shadowedNames.add(alias);
				}
			}
			for (const imp of importedNodes) {
				const name = imp.text;
				countBinding(name);
				if (isSteamiMod && TRIPLE_READ_CLASSES.has(name)) {
					result.importedClasses.add(name);
				} else if (name === 'steami' || TRIPLE_READ_CLASSES.has(name)) {
					shadowedNames.add(name);
				}
			}
			return;
		}
		if (node.type === 'class_definition') {
			const name = node.children?.find((c) => c.type === 'identifier')?.text;
			if (name) {
				countBinding(name);
				result.declaredNames.add(name);
				if (name === 'steami' || TRIPLE_READ_CLASSES.has(name)) shadowedNames.add(name);
			}
		} else if (node.type === 'function_definition') {
			const name = node.children?.find((c) => c.type === 'identifier')?.text;
			if (name) {
				countBinding(name);
				result.declaredNames.add(name);
				if (name === 'steami' || TRIPLE_READ_CLASSES.has(name)) shadowedNames.add(name);
			}
			const params = node.children?.find((c) => c.type === 'parameters');
			const paramNames = [];
			getParamIdentifiers(params, paramNames);
			for (const p of paramNames) {
				countBinding(p);
				if (p === 'steami' || TRIPLE_READ_CLASSES.has(p)) shadowedNames.add(p);
			}
		} else if (node.type === 'lambda') {
			const params = node.children?.find((c) => c.type === 'lambda_parameters');
			const paramNames = [];
			getParamIdentifiers(params, paramNames);
			for (const p of paramNames) {
				countBinding(p);
				if (p === 'steami' || TRIPLE_READ_CLASSES.has(p)) shadowedNames.add(p);
			}
		} else if (node.type === 'assignment') {
			const targets = [];
			getTargetIdentifiers(node.children?.[0], targets);
			for (const t of targets) {
				countBinding(t);
				if (t === 'steami' || TRIPLE_READ_CLASSES.has(t)) shadowedNames.add(t);
			}
		} else if (node.type === 'augmented_assignment' || node.type === 'named_expression') {
			const targets = [];
			getTargetIdentifiers(node.children?.[0], targets);
			for (const t of targets) {
				countBinding(t);
				if (t === 'steami' || TRIPLE_READ_CLASSES.has(t)) shadowedNames.add(t);
			}
		} else if (node.type === 'for_statement' || node.type === 'for_in_clause') {
			const forIdx = node.children?.findIndex((c) => c.type === 'for');
			if (forIdx >= 0) {
				const targets = [];
				getTargetIdentifiers(node.children[forIdx + 1], targets);
				for (const t of targets) {
					countBinding(t);
					if (t === 'steami' || TRIPLE_READ_CLASSES.has(t)) shadowedNames.add(t);
				}
			}
		} else if (node.type === 'as_pattern') {
			const target = node.children?.find((c) => c.type === 'as_pattern_target');
			const targets = [];
			getTargetIdentifiers(target, targets);
			for (const t of targets) {
				countBinding(t);
				if (t === 'steami' || TRIPLE_READ_CLASSES.has(t)) shadowedNames.add(t);
			}
		} else if (node.type === 'except_clause') {
			const asIdx = node.children?.findIndex((c) => c.type === 'as');
			if (asIdx >= 0) {
				const targets = [];
				getTargetIdentifiers(node.children[asIdx + 1], targets);
				for (const t of targets) {
					countBinding(t);
					if (t === 'steami' || TRIPLE_READ_CLASSES.has(t)) shadowedNames.add(t);
				}
			}
		} else if (node.type === 'delete_statement') {
			for (const child of (node.children || []).slice(1)) {
				const targets = [];
				getTargetIdentifiers(child, targets);
				for (const t of targets) countBinding(t);
			}
		}
		for (const child of node.children || []) {
			walkImportsAndBindings(child, false);
		}
	};

	for (const stmt of topLevel) {
		walkImportsAndBindings(stmt, true);
	}
	for (const name of shadowedNames) {
		result.importedClasses.delete(name);
	}
	if (shadowedNames.has('steami')) {
		result.steamiModuleImported = false;
	}

	const matchThreeAxisCtor = (callNode) => {
		if (!callNode || callNode.type !== 'call') return null;
		const callee = callNode.children?.[0];
		if (callee?.type === 'identifier' && result.importedClasses.has(callee.text)) {
			return callee.text;
		}
		if (callee?.type === 'attribute' && result.steamiModuleImported
			&& callee.children?.[0]?.type === 'identifier' && callee.children[0].text === 'steami'
			&& TRIPLE_READ_CLASSES.has(callee.children?.[2]?.text)) {
			return callee.children[2].text;
		}
		return null;
	};

	const ctorCounts = new Map();
	const countCtors = (node) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'call') {
			const cls = matchThreeAxisCtor(node);
			if (cls) ctorCounts.set(cls, (ctorCounts.get(cls) || 0) + 1);
		}
		for (const child of node.children || []) countCtors(child);
	};
	for (const stmt of topLevel) countCtors(stmt);

	// Find candidate top-level unconditional zero-arg initializations.
	const candidates = new Map();
	topLevel.forEach((stmt, stmtIndex) => {
		if (stmt.type !== 'expression_statement' || stmt.children?.length !== 1) return;
		const assign = stmt.children[0];
		if (assign.type !== 'assignment' || assign.children?.length !== 3) return;
		const [lhs, eq, rhs] = assign.children;
		if (lhs.type !== 'identifier' || eq.type !== '=' || rhs.type !== 'call') return;
		const cls = matchThreeAxisCtor(rhs);
		if (!cls) return;
		if (callArgs(rhs).length !== 0) return;
		if (bindingCounts.get(lhs.text) !== 1) return;
		if (ctorCounts.get(cls) !== 1) return;
		candidates.set(lhs.text, { cls, assign, stmtIndex });
		result.declaredNames.add(lhs.text);
	});

	if (candidates.size === 0) return result;

	// Verify every reference to each candidate across the full module is a supported call.
	const invalid = new Set();
	const checkRefs = (node, ancestors, topIndex) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'identifier' && candidates.has(node.text)) {
			const info = candidates.get(node.text);
			const parent = ancestors[ancestors.length - 1];
			const grandParent = ancestors[ancestors.length - 2];
			const greatGrandParent = ancestors[ancestors.length - 3];
			// Ignore the init LHS itself, attribute property names, and keyword argument names.
			if (parent === info.assign && parent.children[0] === node) return;
			if (parent?.type === 'attribute' && parent.children[2] === node) return;
			if (parent?.type === 'keyword_argument' && parent.children[0] === node) return;
			if (topIndex < info.stmtIndex) {
				invalid.add(node.text);
				return;
			}
			const isMethodCall = parent?.type === 'attribute' && parent.children[0] === node
				&& grandParent?.type === 'call' && grandParent.children[0] === parent;
			if (!isMethodCall || !isSupportedThreeAxisMethodCall(info.cls, grandParent, greatGrandParent, result.declaredNames)) {
				invalid.add(node.text);
			}
			return;
		}
		ancestors.push(node);
		for (const child of node.children || []) {
			checkRefs(child, ancestors, topIndex);
		}
		ancestors.pop();
	};

	topLevel.forEach((stmt, idx) => checkRefs(stmt, [], idx));

	for (const [varName, info] of candidates.entries()) {
		if (!invalid.has(varName)) {
			result.safeVars.set(varName, info.cls);
		}
	}
	return result;
}

function collectFunctionScopeBindings(fnNode) {
	const locals = new Set();
	const globalNames = new Set();
	const bodyBound = new Set();
	if (fnNode.type === 'function_definition') {
		const params = fnNode.children?.find((c) => c.type === 'parameters');
		const paramNames = [];
		getParamIdentifiers(params, paramNames);
		for (const p of paramNames) locals.add(p);
	} else if (fnNode.type === 'lambda') {
		const params = fnNode.children?.find((c) => c.type === 'lambda_parameters');
		const paramNames = [];
		getParamIdentifiers(params, paramNames);
		for (const p of paramNames) locals.add(p);
		return { locals, globalBoundNames: new Set() };
	}

	const walkBody = (node) => {
		if (!node || typeof node !== 'object') return;
		if (node !== fnNode && (node.type === 'function_definition' || node.type === 'class_definition')) {
			const name = node.children?.find((c) => c.type === 'identifier')?.text;
			if (name) bodyBound.add(name);
			return;
		}
		if (node !== fnNode && node.type === 'lambda') return;
		if (node.type === 'global_statement') {
			for (const child of node.children || []) {
				if (child.type === 'identifier') globalNames.add(child.text);
			}
			return;
		}
		if (node.type === 'import_statement') {
			for (const child of node.children || []) {
				if (child.type === 'dotted_name') {
					bodyBound.add(child.text.split('.')[0]);
				} else if (child.type === 'aliased_import') {
					const alias = child.children?.[child.children.length - 1]?.text;
					if (alias) bodyBound.add(alias);
				}
			}
			return;
		}
		if (node.type === 'import_from_statement') {
			const hasRelative = node.children?.some((c) => c.type === 'relative_import');
			const dotted = (node.children || []).filter((c) => c.type === 'dotted_name');
			const importedNodes = hasRelative ? dotted : dotted.slice(1);
			for (const child of node.children || []) {
				if (child.type === 'aliased_import') {
					const alias = child.children?.[child.children.length - 1]?.text;
					if (alias) bodyBound.add(alias);
				}
			}
			for (const imp of importedNodes) bodyBound.add(imp.text);
			return;
		}
		if (node.type === 'assignment' || node.type === 'augmented_assignment' || node.type === 'named_expression') {
			const targets = [];
			getTargetIdentifiers(node.children?.[0], targets);
			for (const t of targets) bodyBound.add(t);
		} else if (node.type === 'for_statement' || node.type === 'for_in_clause') {
			const forIdx = node.children?.findIndex((c) => c.type === 'for');
			if (forIdx >= 0) {
				const targets = [];
				getTargetIdentifiers(node.children[forIdx + 1], targets);
				for (const t of targets) bodyBound.add(t);
			}
		} else if (node.type === 'as_pattern') {
			const target = node.children?.find((c) => c.type === 'as_pattern_target');
			const targets = [];
			getTargetIdentifiers(target, targets);
			for (const t of targets) bodyBound.add(t);
		} else if (node.type === 'except_clause') {
			const asIdx = node.children?.findIndex((c) => c.type === 'as');
			if (asIdx >= 0) {
				const targets = [];
				getTargetIdentifiers(node.children[asIdx + 1], targets);
				for (const t of targets) bodyBound.add(t);
			}
		} else if (node.type === 'delete_statement') {
			for (const child of (node.children || []).slice(1)) {
				const targets = [];
				getTargetIdentifiers(child, targets);
				for (const t of targets) bodyBound.add(t);
			}
		}
		for (const child of node.children || []) walkBody(child);
	};

	const body = fnNode.children?.find((c) => c.type === 'block');
	if (body) walkBody(body);

	const globalBoundNames = new Set();
	for (const name of bodyBound) {
		if (globalNames.has(name)) {
			globalBoundNames.add(name);
		} else {
			locals.add(name);
		}
	}
	return { locals, globalBoundNames };
}

function steamiInstanceKey(cls, callNode) {
	if (cls === 'Pad') {
		const args = callArgs(callNode);
		const pad = args.length === 1 ? extractPadName(args[0]) : null;
		return pad ? `Pad:${pad}` : 'Pad';
	}
	return cls;
}

// Track genuine STeaMi imports, module-level rebindings, per-class instance
// counts, and function-local shadowing across the whole module (#175).
function analyzeSteamiClasses(p2b) {
	const importedClasses = new Set();
	const shadowedNames = new Set();
	const moduleBindingCounts = new Map();
	const funcScopes = [];
	const validVars = new Map();
	const validInitAssigns = new Set();
	let steamiModuleImported = false;
	let steamiScreenModuleImported = false;

	const countModuleBinding = (name) => {
		if (!name) return;
		moduleBindingCounts.set(name, (moduleBindingCounts.get(name) || 0) + 1);
	};
	const maybeShadow = (name) => {
		if (name === 'steami' || name === 'steami_screen' || STEAMI_IMPORTABLE_NAMES.has(name)) {
			shadowedNames.add(name);
		}
	};

	const posGte = (a, b) => a.row > b.row || (a.row === b.row && a.column >= b.column);
	const posLte = (a, b) => a.row < b.row || (a.row === b.row && a.column <= b.column);
	const topLevel = p2b?._moduleChildren;
	const isShadowed = (name, node) => {
		if (!node?.start || !node?.end) return false;
		for (const scope of funcScopes) {
			if (posGte(node.start, scope.start) && posLte(node.end, scope.end) && scope.locals.has(name)) {
				return true;
			}
		}
		return false;
	};
	const result = {
		importedClasses,
		steamiModuleImported: false,
		steamiScreenModuleImported: false,
		validVars,
		validInitAssigns,
		isShadowed,
		// True when the module binds the name itself (a function, a variable, an import, a loop variable...).
		isModuleBound: (name) => moduleBindingCounts.has(name),
		isValidVar: (varName, node) => validVars.has(varName) && !isShadowed(varName, node),
	};
	if (!Array.isArray(topLevel)) return result;

	const collectNestedScopes = (node) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'function_definition' || node.type === 'lambda') {
			const { locals, globalBoundNames } = collectFunctionScopeBindings(node);
			if (node.start && node.end) {
				funcScopes.push({ start: node.start, end: node.end, locals });
			}
			for (const g of globalBoundNames) {
				countModuleBinding(g);
				maybeShadow(g);
			}
		}
		for (const child of node.children || []) collectNestedScopes(child);
	};

	const walkModule = (node, isTopLevel = false) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'import_statement') {
			for (const child of node.children || []) {
				if (child.type === 'dotted_name') {
					const root = child.text.split('.')[0];
					countModuleBinding(root);
					if (isTopLevel && child.text === 'steami') {
						steamiModuleImported = true;
					} else if (isTopLevel && child.text === 'steami_screen') {
						steamiScreenModuleImported = true;
					} else {
						maybeShadow(root);
					}
				} else if (child.type === 'aliased_import') {
					const alias = child.children?.[child.children.length - 1]?.text;
					countModuleBinding(alias);
					maybeShadow(alias);
				}
			}
			return;
		}
		if (node.type === 'import_from_statement') {
			const hasRelative = node.children?.some((c) => c.type === 'relative_import');
			const dotted = (node.children || []).filter((c) => c.type === 'dotted_name');
			const moduleName = hasRelative ? null : dotted[0]?.text;
			const importedNodes = hasRelative ? dotted : dotted.slice(1);
			const isSteamiMod = isTopLevel && moduleName === 'steami';
			const isSteamiScreenMod = isTopLevel && moduleName === 'steami_screen';
			for (const child of node.children || []) {
				if (child.type === 'wildcard_import') {
					if (isSteamiMod) {
						for (const cls of STEAMI_IMPORTABLE_NAMES) importedClasses.add(cls);
					} else if (isSteamiScreenMod) {
						importedClasses.add('Screen');
					}
				} else if (child.type === 'aliased_import') {
					const alias = child.children?.[child.children.length - 1]?.text;
					countModuleBinding(alias);
					maybeShadow(alias);
				}
			}
			for (const imp of importedNodes) {
				const name = imp.text;
				countModuleBinding(name);
				if (isSteamiMod && STEAMI_IMPORTABLE_NAMES.has(name)) {
					importedClasses.add(name);
				} else if (isSteamiScreenMod && name === 'Screen') {
					importedClasses.add('Screen');
				} else {
					maybeShadow(name);
				}
			}
			return;
		}
		if (node.type === 'function_definition') {
			const name = node.children?.find((c) => c.type === 'identifier')?.text;
			if (name) {
				countModuleBinding(name);
				maybeShadow(name);
			}
			collectNestedScopes(node);
			return;
		}
		if (node.type === 'lambda') {
			collectNestedScopes(node);
			return;
		}
		if (node.type === 'class_definition') {
			const name = node.children?.find((c) => c.type === 'identifier')?.text;
			if (name) {
				countModuleBinding(name);
				maybeShadow(name);
			}
			for (const child of node.children || []) collectNestedScopes(child);
			return;
		}
		if (node.type === 'assignment' || node.type === 'augmented_assignment' || node.type === 'named_expression') {
			const targets = [];
			getTargetIdentifiers(node.children?.[0], targets);
			for (const t of targets) {
				countModuleBinding(t);
				maybeShadow(t);
			}
		} else if (node.type === 'for_statement' || node.type === 'for_in_clause') {
			const forIdx = node.children?.findIndex((c) => c.type === 'for');
			if (forIdx >= 0) {
				const targets = [];
				getTargetIdentifiers(node.children[forIdx + 1], targets);
				for (const t of targets) {
					countModuleBinding(t);
					maybeShadow(t);
				}
			}
		} else if (node.type === 'as_pattern') {
			const target = node.children?.find((c) => c.type === 'as_pattern_target');
			const targets = [];
			getTargetIdentifiers(target, targets);
			for (const t of targets) {
				countModuleBinding(t);
				maybeShadow(t);
			}
		} else if (node.type === 'except_clause') {
			const asIdx = node.children?.findIndex((c) => c.type === 'as');
			if (asIdx >= 0) {
				const targets = [];
				getTargetIdentifiers(node.children[asIdx + 1], targets);
				for (const t of targets) {
					countModuleBinding(t);
					maybeShadow(t);
				}
			}
		} else if (node.type === 'delete_statement') {
			for (const child of (node.children || []).slice(1)) {
				const targets = [];
				getTargetIdentifiers(child, targets);
				for (const t of targets) {
					countModuleBinding(t);
					maybeShadow(t);
				}
			}
		}
		// The body of an `if`, `try`, `with`, `for` or `while` of the module is
		// still the module: an import there is a module import, as in the
		// normalizer (`try: from steami import Radio`, #188).
		const childTopLevel = isTopLevel && MODULE_SCOPE_COMPOUNDS.has(node.type);
		for (const child of node.children || []) walkModule(child, childTopLevel);
	};

	// A name bound in any class body (even in a function) is a class attribute,
	// and the module's object before it; a name written in a `match` pattern may
	// capture it. Both count as a rebinding, as in the normalizer (#188). They
	// do not hide a STeaMi class or function.
	const countTargets = (targetNode) => {
		const targets = [];
		getTargetIdentifiers(targetNode, targets);
		for (const t of targets) countModuleBinding(t);
	};
	const countClassBody = (node) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'function_definition' || node.type === 'class_definition') {
			countModuleBinding(node.children?.find((c) => c.type === 'identifier')?.text);
			return;
		}
		if (node.type === 'lambda') return;
		if (node.type === 'import_statement' || node.type === 'import_from_statement') {
			const hasRelative = node.children?.some((c) => c.type === 'relative_import');
			const dotted = (node.children || []).filter((c) => c.type === 'dotted_name');
			const importedNodes = node.type === 'import_statement' || hasRelative ? dotted : dotted.slice(1);
			for (const imp of importedNodes) countModuleBinding(imp.text.split('.')[0]);
			for (const child of node.children || []) {
				if (child.type === 'aliased_import') countModuleBinding(child.children?.[child.children.length - 1]?.text);
			}
			return;
		}
		if (node.type === 'assignment' || node.type === 'augmented_assignment' || node.type === 'named_expression') {
			countTargets(node.children?.[0]);
		} else if (node.type === 'for_statement' || node.type === 'for_in_clause') {
			const forIdx = node.children?.findIndex((c) => c.type === 'for');
			if (forIdx >= 0) countTargets(node.children[forIdx + 1]);
		} else if (node.type === 'as_pattern') {
			countTargets(node.children?.find((c) => c.type === 'as_pattern_target'));
		} else if (node.type === 'except_clause') {
			const asIdx = node.children?.findIndex((c) => c.type === 'as');
			if (asIdx >= 0) countTargets(node.children[asIdx + 1]);
		} else if (node.type === 'delete_statement') {
			for (const child of (node.children || []).slice(1)) countTargets(child);
		}
		for (const child of node.children || []) countClassBody(child);
	};
	const countIdentifiers = (node) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'identifier') countModuleBinding(node.text);
		for (const child of node.children || []) countIdentifiers(child);
	};
	const countClassAndMatchBindings = (node) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'class_definition') {
			for (const child of node.children || []) {
				if (child.type !== 'identifier') countClassBody(child);
			}
		} else if (node.type === 'case_clause') {
			for (const child of node.children || []) {
				if (child.type === 'case_pattern') countIdentifiers(child);
			}
		}
		for (const child of node.children || []) countClassAndMatchBindings(child);
	};

	for (const stmt of topLevel) walkModule(stmt, true);
	for (const stmt of topLevel) countClassAndMatchBindings(stmt);

	for (const name of shadowedNames) importedClasses.delete(name);
	if (shadowedNames.has('steami')) steamiModuleImported = false;
	if (shadowedNames.has('steami_screen')) steamiScreenModuleImported = false;
	result.steamiModuleImported = steamiModuleImported;
	result.steamiScreenModuleImported = steamiScreenModuleImported;

	// A constructor call under a name that a function hides still counts as
	// one more object, as in the normalizer (#188): only top-level assignments
	// create the block object, and there no function hides the class.
	const matchSteamiCtor = (callNode) => {
		if (!callNode || callNode.type !== 'call') return null;
		const callee = callNode.children?.[0];
		if (callee?.type === 'identifier' && STEAMI_ALL_CLASSES.has(callee.text) && importedClasses.has(callee.text)) {
			return callee.text;
		}
		if (callee?.type === 'attribute' && callee.children?.length >= 3 && callee.children[0]?.type === 'identifier') {
			const mod = callee.children[0].text;
			const attr = callee.children[2].text;
			if (mod === 'steami' && steamiModuleImported && STEAMI_ALL_CLASSES.has(attr)) return attr;
			if (mod === 'steami_screen' && steamiScreenModuleImported && attr === 'Screen') return 'Screen';
		}
		return null;
	};

	const ctorCounts = new Map();
	const countCtors = (node) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'call') {
			const cls = matchSteamiCtor(node);
			if (cls) {
				const key = steamiInstanceKey(cls, node);
				ctorCounts.set(key, (ctorCounts.get(key) || 0) + 1);
			}
		}
		for (const child of node.children || []) countCtors(child);
	};
	for (const stmt of topLevel) countCtors(stmt);

	for (const stmt of topLevel) {
		if (stmt.type !== 'expression_statement' || stmt.children?.length !== 1) continue;
		const assign = stmt.children[0];
		if (assign.type !== 'assignment' || assign.children?.length !== 3) continue;
		const [lhs, eq, rhs] = assign.children;
		if (lhs.type !== 'identifier' || eq.type !== '=' || rhs.type !== 'call') continue;
		const cls = matchSteamiCtor(rhs);
		if (!cls) continue;
		const key = steamiInstanceKey(cls, rhs);
		if (ctorCounts.get(key) !== 1 || (cls === 'Pad' && ctorCounts.has('Pad'))) continue;
		if (moduleBindingCounts.get(lhs.text) !== 1) continue;
		if (TRIPLE_READ_CLASSES.has(cls) && callArgs(rhs).length > 0) continue;
		if (cls === 'Screen' && utils.rmSpaces(rhs.children?.[0]?.text || '') === 'steami_screen.Screen' && screenModuleUsedElsewhere()) {
			continue;
		}
		validInitAssigns.add(assign);
		validVars.set(lhs.text, cls);
	}

	return result;
}

function getSteamiClassAnalysis(p2b) {
	const state = getSteamiState();
	if (!state) return null;
	if (!state.steamiClassAnalysis) {
		state.steamiClassAnalysis = analyzeSteamiClasses(p2b);
	}
	return state.steamiClassAnalysis;
}

function getThreeAxisAnalysis(p2b) {
	const state = getSteamiState();
	if (!state) return null;
	if (!state.threeAxisAnalysis) {
		state.threeAxisAnalysis = analyzeThreeAxisSensors(p2b);
	}
	return state.threeAxisAnalysis;
}

function normalizeClassName(className) {
	if (!className) return null;
	if (className.startsWith('steami.')) return className.slice('steami.'.length);
	if (className.startsWith('steami_screen.')) return className.slice('steami_screen.'.length);
	return className;
}

// `contextNode` is the AST node where `identifier` is read: a function or a
// lambda may hide the STeaMi object there (#175). Without a node the scope is
// unknown and the object stays code (#188).
function steamiClassInfo(identifier, contextNode) {
	if (!identifier || typeof identifier !== 'string' || !contextNode) return null;
	const info = utils.python2Blocks?._classes?.[identifier];
	if (!info) return null;
	const analysis = getSteamiClassAnalysis(utils.python2Blocks);
	if (analysis && !analysis.isValidVar(identifier, contextNode)) return null;
	if (info.className === 'steami_screen.Screen' && screenModuleUsedElsewhere()) return null;
	return { ...info, shortName: normalizeClassName(info.className) };
}

// The blocks name their screen instance `steami_screen`, like the module: a
// program that uses the module for more than `steami_screen.Screen(...)` keeps
// that screen raw, or the instance would shadow the module (or the reverse).
function screenModuleUsedElsewhere() {
	const state = getSteamiState();
	if (!state) return false;
	if (state.screenModuleUsedElsewhere === undefined) {
		let used = false;
		const walk = (node, parent) => {
			if (used || !node || typeof node !== 'object') return;
			if (node.type === 'import_statement' || node.type === 'import_from_statement') return;
			if (node.type === 'identifier' && node.text === 'steami_screen') {
				used = !(parent?.type === 'attribute' && parent.children?.[0] === node && parent.children?.[2]?.text === 'Screen');
				return;
			}
			for (const child of node.children || []) walk(child, node);
		};
		for (const stmt of utils.python2Blocks?._moduleChildren || []) walk(stmt, null);
		state.screenModuleUsedElsewhere = used;
	}
	return state.screenModuleUsedElsewhere;
}

function getSteamiState() {
	const p2b = utils.python2Blocks;
	if (!p2b) return null;
	if (!p2b._steamiState || p2b._steamiState.passRef !== p2b.droppedStatements) {
		p2b._steamiState = {
			passRef: p2b.droppedStatements,
			consumedInstances: new Set(),
			consumedTimeImport: false,
			consumedSteamiModule: false,
		};
		p2b.interface_specific_end.steamiCleanup = () => cleanupSteamiBoilerplate(p2b);
		p2b.interface_specific_end.steamiTrailingStatements = () => absorbTrailingStatements(p2b);
	}
	return p2b._steamiState;
}

// Blocks that write a statement of their own after their call: the graph block
// its `utime.sleep_ms(50)`, the line, text and pixel blocks a `show()`. In the
// program, that statement right after the call is theirs: as a block of its
// own it would be written twice (steamicc/interfaces#124).
const showBlock = (next) => next.type === 'display_steami_show';
const STEAMI_TRAILING_STATEMENTS = {
	communication_graphSerialWrite: (next) => next.type === 'io_pause' && next.getFieldValue('UNIT') === 'MILLI'
		&& next.getInputTargetBlock('TIME')?.type === 'math_number'
		&& Number(next.getInputTargetBlock('TIME').getFieldValue('NUM')) === 50,
	display_steami_drawOledLine: showBlock,
	display_steami_addOledText: showBlock,
	display_steami_setOledPixel: showBlock,
};

function absorbTrailingStatements(p2b) {
	const ws = p2b.workspace;
	if (!ws) return;
	const absorbed = [];
	for (const block of ws.getAllBlocks(false)) {
		const isTrailing = STEAMI_TRAILING_STATEMENTS[block.type];
		const next = block.getNextBlock();
		if (isTrailing && next && block.isEnabled() && next.isEnabled() && isTrailing(next)) absorbed.push(next);
	}
	for (const block of absorbed) block.dispose(true);
	if (absorbed.length && p2b.codeManager) p2b.codeManager.setXml();
}

// The graph block comes from the generic print conversion: start the STeaMi
// pass there too, so that its pause is absorbed in a program without sensor.
wrapPrototype('serial_graph', function () {
	getSteamiState();
	return null;
});

function markInstanceUsed(identifier) {
	const state = getSteamiState();
	if (state && identifier) {
		state.consumedInstances.add(identifier);
		state.consumedSteamiModule = true;
	}
}

function markSteamiUsed() {
	const state = getSteamiState();
	if (state) state.consumedSteamiModule = true;
}

function markTimeUsed() {
	const state = getSteamiState();
	if (state) state.consumedTimeImport = true;
}

const STEAMI_EXPORT_NAMES = new Set([
	'Temperature', 'Humidity', 'Pressure', 'Distance', 'Proximity', 'Battery',
	'Accelerometer', 'Gyroscope', 'Magnetometer', 'Compass', 'Light', 'Color',
	'Gesture', 'Buttons', 'Microphone', 'Screen', 'Led', 'UsbFile', 'Pad', 'Radio',
	'PAD_P24', 'PAD_P25', 'PAD_P28', 'PAD_P29', 'Steami', 'Function', 'Chip', 'Status', 'tone', 'no_tone', 'key_from_text',
	'BLACK', 'WHITE', 'RED', 'GREEN', 'BLUE', 'YELLOW', 'CYAN', 'MAGENTA', 'ORANGE',
	'GRAY', 'LIGHT', 'DARK', 'GRID_DARK', '*',
]);

const TIME_EXPORT_NAMES = new Set(['sleep', 'sleep_ms', 'sleep_us']);

// Classes whose blocks create the instance `steami_<class>` (steamiInstance in
// constants/generators/functions.js) with no argument.
const STEAMI_BLOCK_INSTANCE_CLASSES = new Set([
	'Accelerometer', 'Battery', 'Buttons', 'Color', 'Compass', 'Distance', 'Gesture', 'Gyroscope', 'Humidity',
	'Led', 'Light', 'Magnetometer', 'Microphone', 'Pressure', 'Proximity', 'Radio', 'Screen', 'Temperature',
	'UsbFile',
]);

function escapeRegExp(text) {
	return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// `from <module> import A, B as C`, also in parentheses over several lines with a
// trailing comma: {module, names: [{name, bound, text}]} (`bound` is the name the
// program uses), or null for another statement or one of another module.
function parseFromImport(code, modules) {
	const match = code.replace(/#[^\n]*/g, '').match(/^from\s+([A-Za-z_][\w.]*)\s+import\s+([\s\S]+)$/);
	if (!match || !modules.includes(match[1])) return null;
	let list = match[2].trim();
	if (list.startsWith('(')) {
		if (!list.endsWith(')')) return null;
		list = list.slice(1, -1);
	}
	const names = [];
	for (const part of list.split(',')) {
		const text = part.trim().replace(/\s+/g, ' ');
		if (!text) continue;
		const name = text.match(/^([A-Za-z_]\w*|\*)(?: as ([A-Za-z_]\w*))?$/);
		if (!name) return null;
		names.push({ name: name[1], bound: name[2] || name[1], text });
	}
	return names.length ? { module: match[1], names } : null;
}

function cleanupSteamiBoilerplate(p2b) {
	const state = p2b._steamiState;
	const ws = p2b.workspace;
	if (!state || !ws) return;

	const initAssignRe = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(?:steami\.|steami_screen\.)?([A-Za-z_][A-Za-z0-9_]*)\s*\(/;
	const zeroArgInitRe = /^[A-Za-z_][A-Za-z0-9_]*\s*=\s*(?:steami\.)?[A-Za-z_][A-Za-z0-9_]*\s*\(\s*\)$/;
	const beginCallRe = /^([A-Za-z_][A-Za-z0-9_]*)\.begin\s*\(\s*\)$/;
	const steamiImport = (code) => parseFromImport(code, ['steami', 'steami_screen']);
	const timeImport = (code) => parseFromImport(code, ['time', 'utime']);
	const isSteamiBoilerplate = (code) => {
		const m = code.match(initAssignRe);
		if (m && STEAMI_EXPORT_NAMES.has(m[2]) && state.consumedInstances.has(m[1])) return true;
		const bm = code.match(beginCallRe);
		if (bm && state.consumedInstances.has(bm[1])) return true;
		if (code === 'import steami' || code === 'import steami_screen' || steamiImport(code)) return true;
		if (code === 'import time' || code === 'import utime' || timeImport(code)) return true;
		return false;
	};

	// Keep boilerplate still used by a variable reference or untranslated code.
	const rawCodeFragments = [];
	const variableReferences = new Set();
	for (const block of ws.getAllBlocks(false)) {
		if (block.type === 'variables_get') {
			const variable = block.getField('VAR')?.getVariable();
			if (variable) variableReferences.add(variable.getName());
		} else if (block.type === 'untranslatable_block' || block.type === 'untranslatable_expression') {
			const code = (block.getFieldValue('CODE') || '').trim();
			if (!isSteamiBoilerplate(code)) rawCodeFragments.push(code);
		} else if (/^call_expression/.test(block.type)) {
			rawCodeFragments.push(block.getFieldValue('NAME') || '');
		}
	}
	const otherReferences = (varName) => {
		const re = new RegExp(`\\b${escapeRegExp(varName)}\\b`);
		return variableReferences.has(varName) || rawCodeFragments.some((frag) => re.test(frag));
	};
	// `from steami import *` binds names that raw code may use with no trace of
	// the import: keep it while any untranslated code or reference remains.
	const starImportUnused = () => rawCodeFragments.length === 0 && remainingClasses.size === 0
		&& ![...STEAMI_EXPORT_NAMES].some((n) => variableReferences.has(n));
	const importedNameUnused = ({ name, bound }) => (name === '*' ? starImportUnused()
		: STEAMI_EXPORT_NAMES.has(name) && !remainingClasses.has(name) && !otherReferences(bound));
	const timeNameUnused = ({ name, bound }) => TIME_EXPORT_NAMES.has(name) && !otherReferences(bound);

	// The instances the blocks create (`steami_screen = Screen()`...): an alias to
	// one the blocks do not create would raise NameError (steamicc/interfaces#99).
	let generatedCode = null;
	const blocksCreate = (instance) => {
		if (generatedCode === null) {
			try {
				generatedCode = Blockly.Python.workspaceToCode(ws);
			} catch (e) {
				generatedCode = '';
			}
		}
		return new RegExp(`^${escapeRegExp(instance)} = `, 'm').test(generatedCode);
	};

	const toRemove = [];
	const toRewrite = new Map();
	const remainingClasses = new Set();
	const aliasedScreens = new Set();
	const rawBlocks = ws.getAllBlocks(false).filter((block) => block.type === 'untranslatable_block')
		.map((block) => ({ block, code: (block.getFieldValue('CODE') || '').trim() }));
	for (const { block, code } of rawBlocks) {
		const initMatch = code.match(initAssignRe);
		if (!initMatch || !STEAMI_EXPORT_NAMES.has(initMatch[2])) continue;
		const [, varName, clsName] = initMatch;
		if (!state.consumedInstances.has(varName)) {
			remainingClasses.add(clsName);
		} else if (!otherReferences(varName)) {
			toRemove.push(block);
		} else if (STEAMI_BLOCK_INSTANCE_CLASSES.has(clsName) && zeroArgInitRe.test(code)
			&& (block.getSurroundParent()?.type ?? 'on_start') === 'on_start'
			&& blocksCreate(`steami_${clsName.toLowerCase()}`)) {
			// Blocks use the instance (`steami_screen`, `steami_temperature`...) and
			// raw code the program's variable: the variable names the instance of the
			// blocks, so there is one screen or sensor, begun once (steamicc/interfaces#73).
			toRewrite.set(block, `${varName} = steami_${clsName.toLowerCase()}`);
			if (clsName === 'Screen') aliasedScreens.add(varName);
		} else {
			remainingClasses.add(clsName);
		}
	}
	for (const { block, code } of rawBlocks) {
		const beginMatch = code.match(beginCallRe);
		if (!beginMatch) continue;
		const [, varName] = beginMatch;
		// the blocks begin their screen in its init
		if (state.consumedInstances.has(varName) && (!otherReferences(varName) || aliasedScreens.has(varName))) {
			toRemove.push(block);
		}
	}

	// Keep a name while raw code still uses it (e.g. a static Steami.last_error()
	// call or a colour in a raw drawing call), not only when an init remains; the
	// blocks import the names they use themselves.
	const pruneImport = (block, parsed, unused) => {
		if (parsed.names.some((n) => n.name === '*')) {
			if (parsed.names.every(unused)) toRemove.push(block);
			return;
		}
		const kept = parsed.names.filter((n) => !unused(n));
		if (kept.length === 0) {
			toRemove.push(block);
		} else if (kept.length < parsed.names.length || (block.getFieldValue('CODE') || '').includes('\n')) {
			toRewrite.set(block, `from ${parsed.module} import ${kept.map((n) => n.text).join(', ')}`);
		}
	};
	for (const { block, code } of rawBlocks) {
		if (toRemove.includes(block)) continue;
		const moduleImport = code.match(/^import\s+(steami|steami_screen)$/)?.[1];
		if (moduleImport && state.consumedSteamiModule && remainingClasses.size === 0
			&& !otherReferences(moduleImport)) {
			toRemove.push(block);
			continue;
		}
		const fromSteami = steamiImport(code);
		if (fromSteami && state.consumedSteamiModule) {
			pruneImport(block, fromSteami, importedNameUnused);
			continue;
		}
		// Untranslated code (a lambda, a call kept raw) may still use the module or
		// a name imported from it: removing the import would raise NameError.
		if ((code === 'import time' || code === 'import utime') && state.consumedTimeImport) {
			if (!otherReferences(code.slice('import '.length))) {
				toRemove.push(block);
				continue;
			}
		}
		const fromTime = timeImport(code);
		if (fromTime && state.consumedTimeImport) {
			pruneImport(block, fromTime, timeNameUnused);
		}
	}

	for (const block of toRemove) {
		toRewrite.delete(block);
		block.dispose(true);
	}
	for (const [block, code] of toRewrite) {
		block.setFieldValue(code, 'CODE');
	}
	if ((toRemove.length || toRewrite.size) && p2b.codeManager) {
		p2b.codeManager.setXml();
	}
}

// An override of a Python2Blocks method that cannot be installed is reported:
// the shared translation would otherwise stay in place without a word.
function warnMissingOverride(method) {
	console.warn(`STeaMi code-to-blocks: window.Python2Blocks.${method} is missing, the STeaMi override is not installed`);
}

// Track the active call AST node so STeaMi handlers can check lexical
// shadowing inside enclosing functions (#175).
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineCallExpressionBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineCallExpressionBlockType');
	if (typeof generic === 'function' && !generic.steamiCallScope) {
		const scopedCall = function (node, parent = null) {
			const prev = currentCallNode;
			currentCallNode = node;
			try {
				return generic.call(this, node, parent);
			} finally {
				currentCallNode = prev;
			}
		};
		scopedCall.steamiCallScope = true;
		p2b.determineCallExpressionBlockType = scopedCall;
	}
}

function wrapPrototype(name, handler) {
	const previous = utils.prototypeBlocks[name];
	utils.prototypeBlocks[name] = function (...args) {
		const result = handler(...args);
		if (result !== null) return result;
		return typeof previous === 'function' ? previous.apply(this, args) : null;
	};
}

function makeBlock(type, fields = {}, statementsNode = null) {
	const values = {};
	if (statementsNode) {
		for (const key of Object.keys(statementsNode)) {
			values[key] = null;
		}
	}
	return {
		type,
		fields,
		values,
		mutations: null,
		statementsNode: statementsNode && Object.keys(statementsNode).length ? statementsNode : null,
		statements: null,
	};
}

function numNode(n) {
	return { type: 'integer', text: String(n), children: [] };
}

function strNode(s) {
	const escaped = String(s)
		.replace(/\\/g, '\\\\')
		.replace(/'/g, "\\'")
		.replace(/\r/g, '\\r')
		.replace(/\n/g, '\\n');
	return { type: 'string', text: `'${escaped}'`, children: [] };
}

function boolNode(value) {
	return value ? { type: 'true', text: 'True', children: [] } : { type: 'false', text: 'False', children: [] };
}

function unwrapParens(node) {
	let current = node;
	while (current && current.type === 'parenthesized_expression') {
		const inner = current.children?.find((c) => c.type !== '(' && c.type !== ')');
		if (!inner) break;
		current = inner;
	}
	return current;
}

function unwrapSingleArgCall(node, funcName) {
	const n = unwrapParens(node);
	if (!n || n.type !== 'call') return node;
	const fn = n.children?.find((c) => c.type === 'identifier' || c.type === 'attribute');
	const argList = n.children?.find((c) => c.type === 'argument_list');
	if (!fn || !argList) return node;
	const matches = typeof funcName === 'function' ? funcName(fn) : fn.text === funcName;
	if (!matches) return node;
	const args = utils.getArgumentList(argList.children, true);
	return args.length === 1 ? unwrapParens(args[0]) : node;
}

function unwrapStr(node) {
	return unwrapSingleArgCall(node, 'str');
}

function unwrapInt(node) {
	return unwrapSingleArgCall(node, 'int');
}

function unwrapScreenU(node, receiver) {
	return unwrapSingleArgCall(node, (fn) => fn.type === 'attribute' && fn.text === `${receiver}.u`);
}

function splitArgs(nodes) {
	const positional = [];
	const kwargs = {};
	for (const arg of nodes || []) {
		if (arg.type === 'keyword_argument') {
			const name = arg.children?.find((c) => c.type === 'identifier')?.text;
			const value = arg.children?.[arg.children.length - 1];
			if (name && value) kwargs[name] = value;
		} else {
			positional.push(arg);
		}
	}
	return { positional, kwargs };
}

// Binds the arguments of a call to the parameters its block can express: `params`
// in the order of the library signature, `required` of them mandatory, plus
// keyword-only `keywords`. Any other argument (a colour, a scale, a splat...)
// returns null so the call stays raw instead of being silently dropped.
function bindArgs(statementsNode, params, { required = params.length, keywords = [] } = {}) {
	const args = statementsNode || [];
	if (args.some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(args);
	if (positional.length > params.length) return null;
	const bound = {};
	positional.forEach((node, index) => {
		bound[params[index]] = node;
	});
	for (const [name, node] of Object.entries(kwargs)) {
		if (bound[name] || (!params.includes(name) && !keywords.includes(name))) return null;
		bound[name] = node;
	}
	return params.slice(0, required).every((name) => bound[name]) ? bound : null;
}

// utils.getArgumentList only keeps some argument kinds: a splat, a lambda or
// `a or b` never reaches the handlers. The kept list carries its source nodes
// (non-enumerable), so that a handler can see every argument of its call.
const keepArgumentKinds = utils.getArgumentList;
utils.getArgumentList = function (nodes, ...rest) {
	const kept = keepArgumentKinds.call(this, nodes, ...rest);
	if (Array.isArray(kept) && Array.isArray(nodes)) Object.defineProperty(kept, 'sourceNodes', { value: nodes });
	return kept;
};

// Every argument of the call whose kept arguments are `statementsNode`.
function allCallArgs(statementsNode) {
	const source = statementsNode?.sourceNodes;
	return source ? source.filter((c) => !['(', ')', ',', 'comment'].includes(c.type)) : statementsNode || [];
}

function lostArguments(statementsNode) {
	return allCallArgs(statementsNode).length !== (statementsNode || []).length;
}

// A call that lost arguments, kept as code: the generic call blocks would drop
// them too. At statement level the core keeps the statement's own text.
function rawCall(callee, statementsNode) {
	const code = `${callee}(${allCallArgs(statementsNode).map((a) => a.text).join(', ')})`;
	return utils.python2Blocks.untranslatableExpression({ type: 'call', text: code });
}

// Screen colours the blocks can express: black and white, written as the
// generators do (RGB tuples) or as the library constants.
function screenBlackOrWhite(node) {
	const n = unwrapParens(node);
	if (!n) return null;
	if (n.type === 'identifier' || n.type === 'attribute') {
		const suffix = (n.text || '').split('.').pop();
		return suffix === 'WHITE' || suffix === 'BLACK' ? suffix : null;
	}
	if (n.type === 'integer') return n.text === '0' ? 'BLACK' : null;
	const elems = tupleElements(n);
	if (elems?.length === 3) {
		if (elems.every((e) => e.text === '0')) return 'BLACK';
		if (elems.every((e) => e.text === '255')) return 'WHITE';
	}
	return null;
}

function stringLiteralValue(node) {
	const n = unwrapParens(node);
	if (!n || n.type !== 'string') return null;
	const content = n.children?.find((c) => c.type === 'string_content');
	if (content) return content.text;
	const raw = n.text || '';
	if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
		return raw.slice(1, -1);
	}
	return null;
}

function boolLiteralValue(node, fallback = null) {
	const n = unwrapParens(node);
	if (!n) return fallback;
	if (n.type === 'true' || n.text === 'True') return 'True';
	if (n.type === 'false' || n.text === 'False') return 'False';
	return fallback;
}

function tupleElements(node) {
	const n = unwrapParens(node);
	if (!n || (n.type !== 'tuple' && n.type !== 'list')) return null;
	return utils.getArgumentList(n.children, true);
}

function isStatementContext(parent) {
	if (!parent) return true;
	if (parent.type === 'statement' || parent.type === 'block' || parent.type === 'module') return true;
	if (parent.type === 'expression_statement') {
		return parent.children?.[0]?.type === 'call';
	}
	return false;
}

function extractColorName(node) {
	const n = unwrapParens(node);
	if (!n) return null;
	const text = n.text || '';
	const suffix = text.includes('.') ? text.split('.').pop() : text;
	return STEAMI_LED_COLORS.has(suffix) ? suffix : null;
}

function extractPadName(node) {
	const n = unwrapParens(node);
	if (!n) return null;
	const text = n.text || '';
	const suffix = text.includes('.') ? text.split('.').pop() : text;
	return STEAMI_PADS.has(suffix) ? suffix : null;
}

function extractFunctionName(node) {
	const n = unwrapParens(node);
	if (!n) return null;
	const text = n.text || '';
	const suffix = text.includes('.') ? text.split('.').pop() : text;
	return STEAMI_FUNCTIONS.has(suffix) ? suffix : null;
}

function unwrapMenuSelected(node) {
	const n = unwrapParens(node);
	if (n && n.type === 'binary_operator' && n.children?.length === 3 && n.children[1].text === '-' && n.children[2].text === '1') {
		return unwrapInt(n.children[0]);
	}
	if (n && n.type === 'integer' && /^-?\d+$/.test(n.text)) {
		return numNode(Number(n.text) + 1);
	}
	return {
		type: 'binary_operator',
		text: `${n.text} + 1`,
		children: [n, { type: '+', text: '+', children: [] }, numNode(1)],
	};
}

// Pixel colour as the STATE of the black-and-white pixel block, or null when the
// colour has no block (the call then stays raw).
function unwrapPixelState(node) {
	if (!node) return boolNode(true); // library default: WHITE
	const n = unwrapParens(node);
	// ((255, 255, 255) if (state) else (0, 0, 0)), as the block generates it
	if (n && n.type === 'conditional_expression') {
		const parts = n.children.filter((c) => c.type !== 'if' && c.type !== 'else');
		if (parts.length === 3 && screenBlackOrWhite(parts[0]) === 'WHITE' && screenBlackOrWhite(parts[2]) === 'BLACK') {
			return unwrapParens(parts[1]);
		}
		return null;
	}
	const color = screenBlackOrWhite(n);
	return color ? boolNode(color === 'WHITE') : null;
}

// Text of a plain string literal (no prefix, no escape sequence), else null.
function plainStringValue(node) {
	const n = unwrapParens(node);
	if (!n || n.type !== 'string') return null;
	const parts = n.children || [];
	if (!parts.every((c) => ['string_start', 'string_content', 'string_end'].includes(c.type))) return null;
	if (!/^("|'|"""|''')$/.test(parts[0]?.text || '')) return null;
	const text = parts.filter((c) => c.type === 'string_content').map((c) => c.text).join('');
	return text.includes('\\') ? null : text;
}

// The text of the subtitle block, without its str(). The str() of a call is
// kept (« convertir en texte »): the call may give a number, which the text
// input of the block refuses (steamicc/interfaces#158).
function subtitleLines(node) {
	const text = unwrapStr(node);
	return text !== node && unwrapParens(text)?.type === 'call' ? keepTextOfCall(node) : text;
}

// TEXT input of the subtitle block, or null when the lines cannot be
// represented (a colour, dynamic lines, a splat other than the block's own).
function unwrapSubtitleText(args) {
	if (!args || args.length === 0) return strNode('');
	if (args.some((a) => a.type === 'keyword_argument' || a.type === 'dictionary_splat')) return null;
	const first = args[0];
	if (first.type === 'list_splat') {
		// *str(text).split("\n"), as the block generates it
		const call = unwrapParens(first.children?.find((c) => c.type !== '*'));
		const attr = call?.type === 'call' ? call.children?.[0] : null;
		const splitCall = callArgs(call);
		if (args.length !== 1 || attr?.type !== 'attribute' || attr.children?.[2]?.text !== 'split'
			|| splitCall.length !== 1 || !['"\\n"', "'\\n'"].includes(splitCall[0].text)) return null;
		// the block's own str(), then the text it converts
		const own = unwrapStr(attr.children[0]);
		return own === attr.children[0] ? own : subtitleLines(own);
	}
	if (args.some((a) => a.type === 'list_splat')) return null;
	if (args.length === 1) {
		return subtitleLines(first);
	}
	const literals = args.map(plainStringValue);
	if (literals.some((v) => v === null)) return null;
	// The TEXT field must hold the lines joined with REAL newlines, apostrophes
	// included: the generator escapes them. A raw-text node (is_exec) is used as
	// is, whereas a string node would lose its quotes and apostrophes.
	return { type: 'string', text: literals.join('\n'), is_exec: true, children: [] };
}

// Class constructor handler: drops boilerplate `x = Temperature()` / `screen = Screen()` lines
// and records Pad pin for `pad = Pad(PAD_P24)`.
utils.prototypeBlocks['steami_class_init'] = function (rightNode, varName) {
	const info = utils.python2Blocks?._classes?.[varName];
	const cls = normalizeClassName(info?.className);
	if (info && cls === 'Pad') {
		const args = callArgs(rightNode);
		const pad = extractPadName(args[0]);
		if (pad) info.pad = pad;
	}
	return '';
};

// Direct constructor calls as `steami.Temperature()` (or `steami_screen.Screen(display)`)
// hit utils.prototypeBlocks['steami.Temperature'].
for (const qualifiedName of [
	'Temperature', 'Humidity', 'Pressure', 'Distance', 'Proximity', 'Battery',
	'Accelerometer', 'Gyroscope', 'Magnetometer', 'Compass', 'Light', 'Color',
	'Gesture', 'Buttons', 'Microphone', 'Screen', 'Led', 'UsbFile', 'Pad', 'Radio',
].map((cls) => `steami.${cls}`).concat('steami_screen.Screen')) {
	const clsName = normalizeClassName(qualifiedName);
	utils.prototypeBlocks[qualifiedName] = function (type, id, values, mut, statementsNode, stmt, parent) {
		const varName = parent?.children?.[0]?.text;
		if (varName && steamiClassInfo(varName, parent || currentCallNode)) {
			if (clsName === 'Pad') {
				const pad = extractPadName(statementsNode?.[0]);
				if (pad) utils.python2Blocks._classes[varName].pad = pad;
			}
			return '';
		}
		return null;
	};
}

// Guard three-axis constructor calls with arguments or shadowed classes, and
// convert `x, y, z = sensor.read()` via `variables_set_tuple` only when the
// single-instance, zero-arg, single-read fidelity checks succeed.
function steamiAssignment(node, p2b) {
	if (!node || node.children?.length !== 3 || node.children[1]?.type !== '=') return null;
	const [left, , right] = node.children;

	// Keep STeaMi-named constructor calls raw unless the class is genuinely
	// imported from steami/steami_screen, single-instance, top-level, and never
	// rebound (#175). Must run before utils.js CLASS_METHODS registration.
	const classAnalysis = getSteamiClassAnalysis(p2b);
	if (left?.type === 'identifier' && right?.type === 'call') {
		const callee = right.children?.[0];
		let looksLikeSteamiCtor = false;
		if (callee?.type === 'identifier' && STEAMI_ALL_CLASSES.has(callee.text)) {
			looksLikeSteamiCtor = true;
		} else if (callee?.type === 'attribute' && callee.children?.length >= 3 && callee.children[0]?.type === 'identifier') {
			const mod = callee.children[0].text;
			const attr = callee.children[2].text;
			if ((mod === 'steami' && STEAMI_ALL_CLASSES.has(attr)) || (mod === 'steami_screen' && attr === 'Screen')) {
				looksLikeSteamiCtor = true;
			}
		}
		if (looksLikeSteamiCtor && (!classAnalysis || !classAnalysis.validInitAssigns.has(node))) {
			return p2b.untranslatableBlock(node);
		}
	}

	// `cx, cy = screen.center` unpacks the screen centre with a tuple block.
	if (right?.type === 'attribute' && right.children?.length === 3
		&& right.children[0]?.type === 'identifier' && right.children[2]?.text === 'center'
		&& steamiClassInfo(right.children[0].text, right)?.shortName === 'Screen') {
		const centerTargets = parseThreeAxisUnpackTargets(node, new Set(), 2);
		if (!centerTargets || !Blockly.Blocks.variables_set_tuple
			|| centerTargets.some((t) => Object.hasOwn(p2b._classes, t.text))) return null;
		return {
			type: 'variables_set_tuple',
			fields: {},
			values: { VALUE: null, ITEM0: null, ITEM1: null },
			mutations: { items: 2 },
			statementsNode: { VALUE: right, ITEM0: centerTargets[0], ITEM1: centerTargets[1] },
			statement: null,
		};
	}

	const analysis = getThreeAxisAnalysis(p2b);
	if (!analysis) return null;

	// Unpack `x, y, z = sensor.read()` with a single `.read()` call.
	if (!Blockly.Blocks.variables_set_tuple || right?.type !== 'call') return null;
	const callee = right.children?.[0];
	if (callee?.type !== 'attribute' || callee.children?.length < 3) return null;
	if (callee.children[0]?.type !== 'identifier' || callee.children[2]?.text !== 'read') return null;
	if (callArgs(right).length !== 0) return null;
	const varName = callee.children[0].text;
	if (!analysis.safeVars.has(varName)) return null;

	const targets = parseThreeAxisUnpackTargets(node, analysis.declaredNames);
	if (!targets || targets.some((t) => Object.hasOwn(p2b._classes, t.text))) return null;

	const values = { VALUE: null };
	const statementsNode = { VALUE: right };
	targets.forEach((target, index) => {
		values['ITEM' + index] = null;
		statementsNode['ITEM' + index] = target;
	});
	return {
		type: 'variables_set_tuple',
		fields: {},
		values,
		mutations: { items: targets.length },
		statementsNode,
		statement: null,
	};
}

utils.assignmentInterceptors.push(steamiAssignment);

// Steami board methods, called on `Steami` (from steami import Steami) or on
// `steami.Steami` (import steami).
const STEAMI_BOARD_METHODS = {};

function isSteamiBoard(identifier, contextNode = currentCallNode) {
	const analysis = getSteamiClassAnalysis(utils.python2Blocks);
	const node = contextNode;
	if (!node) return false;
	if (identifier === 'Steami') {
		return Boolean(analysis && analysis.importedClasses.has('Steami') && !analysis.isShadowed('Steami', node));
	}
	if (identifier === 'steami.Steami') {
		return Boolean(analysis && analysis.steamiModuleImported && !analysis.isShadowed('steami', node));
	}
	return false;
}

STEAMI_BOARD_METHODS.begin = function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (!isStatementContext(parent)) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	if (positional.length > 0 || Object.keys(kwargs).length > 0) return null;
	markSteamiUsed();
	return makeBlock('io_steami_boardBegin');
};

// `x = Cls()` at the top of the program: an instance that the blocks' own one
// (`steami_<cls> = Cls()`) can stand for, raw code using it through an alias.
function hasZeroArgTopLevelInit(identifier) {
	return (utils.python2Blocks?._moduleChildren || []).some((stmt) => {
		const assign = stmt.type === 'expression_statement' ? stmt.children?.[0] : null;
		if (assign?.type !== 'assignment' || assign.children?.[0]?.text !== identifier) return false;
		const right = assign.children[2];
		return right?.type === 'call' && callArgs(right).length === 0;
	});
}

// Standalone `sensor.begin()`: the block « démarrer », in its place. error(),
// chip() and is_available() depend on it (steamicc/interfaces#134). The block
// marks the instance used: raw code still using the program's variable gets it
// as an alias of the blocks' instance, one object begun once (steamicc/interfaces#99).
// The screen begins in its init: its begin() makes no block. Returning
// `{ type: '' }` is truthy (so addNestedFieldExpression accepts it) and dropped
// by getBlockType, then removed by cleanupSteamiBoilerplate when blocks use the
// instance; an instance created with arguments keeps its begin() that way too.
wrapPrototype('begin', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (isSteamiBoard(identifier)) {
		if (lostArguments(statementsNode)) return rawCall(`${identifier}.begin`, statementsNode);
		return STEAMI_BOARD_METHODS.begin(type, identifier, values, mutations, statementsNode, statement, parent);
	}
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info && isStatementContext(parent)) {
		if (info.shortName !== 'Screen' && STEAMI_HANDLE_CLASSES.has(info.shortName)
			&& allCallArgs(statementsNode).length === 0 && hasZeroArgTopLevelInit(identifier)) {
			markInstanceUsed(identifier);
			return makeBlock('io_steami_handleBegin', { HANDLE: info.shortName });
		}
		return { type: '' };
	}
	// begin() as a value: the block « démarrer … et vérifier le résultat ».
	if (info && STEAMI_HANDLE_CLASSES.has(info.shortName) && allCallArgs(statementsNode).length === 0
		&& isHandleSafeForError(utils.python2Blocks, identifier, info.shortName)) {
		markInstanceUsed(identifier);
		return makeBlock('io_steami_handleBeginStatus', { HANDLE: info.shortName });
	}
	return null;
});

function isHandleSafeForError(p2b, identifier, clsName) {
	const topLevel = p2b?._moduleChildren;
	if (!Array.isArray(topLevel)) return true;
	const isKnownMethod = (method) => method === 'begin' || method === 'chip' || method === 'error'
		|| Boolean(STEAMI_SENSOR_ZERO_ARG[clsName]?.[method])
		|| (method === 'read' && TRIPLE_READ_CLASSES.has(clsName))
		|| Boolean(STEAMI_HANDLE_EXTRA_METHODS[clsName]?.has(method));
	let safe = true;
	const walk = (node, ancestors) => {
		if (!safe || !node || typeof node !== 'object') return;
		if (node.type === 'identifier' && node.text === identifier) {
			const parent = ancestors[ancestors.length - 1];
			const grandParent = ancestors[ancestors.length - 2];
			if (parent?.type === 'attribute' && parent.children[2] === node) return;
			if (parent?.type === 'keyword_argument' && parent.children[0] === node) return;
			if (parent?.type === 'assignment' && parent.children[0] === node) {
				const rhs = parent.children[2];
				if (rhs?.type !== 'call' || callArgs(rhs).length !== 0) {
					safe = false;
				}
				return;
			}
			const isMethodCall = parent?.type === 'attribute' && parent.children[0] === node
				&& grandParent?.type === 'call' && grandParent.children[0] === parent;
			if (!isMethodCall || !isKnownMethod(parent.children[2]?.text)) {
				safe = false;
			}
			return;
		}
		ancestors.push(node);
		for (const child of node.children || []) walk(child, ancestors);
		ancestors.pop();
	};
	for (const stmt of topLevel) walk(stmt, []);
	return safe;
}

for (const method of ['chip', 'error']) {
	wrapPrototype(method, function (type, identifier, values, mutations, statementsNode) {
		const info = steamiClassInfo(identifier, currentCallNode);
		if (!info || !STEAMI_HANDLE_CLASSES.has(info.shortName)) return null;
		const { positional, kwargs } = splitArgs(statementsNode);
		if (positional.length > 0 || Object.keys(kwargs).length > 0) return null;
		if (method === 'error' && !isHandleSafeForError(utils.python2Blocks, identifier, info.shortName)) {
			return null;
		}
		markInstanceUsed(identifier);
		return makeBlock('io_steami_handleInfo', { HANDLE: info.shortName, INFO: method });
	});
}

// Zero-argument sensor readings and multi-class methods (`read`, `x`, `y`, `z`, `strength`, ...).
const ZERO_ARG_METHODS = new Set();
for (const methods of Object.values(STEAMI_SENSOR_ZERO_ARG)) {
	for (const method of Object.keys(methods)) {
		ZERO_ARG_METHODS.add(method);
	}
}

for (const method of ZERO_ARG_METHODS) {
	wrapPrototype(method, function (type, identifier, values, mutations, statementsNode, statement, parent) {
		const info = steamiClassInfo(identifier, currentCallNode);
		if (!info) return null;
		const cls = info.shortName;
		const { positional, kwargs } = splitArgs(statementsNode);
		const kwKeys = Object.keys(kwargs);
		if (cls === 'Gesture' && method === 'read' && (positional.length > 0 || kwKeys.length > 0)) {
			if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
			const singlePos = positional.length === 1 && kwKeys.length === 0;
			const singleKw = positional.length === 0 && kwKeys.length === 1 && Boolean(kwargs.timeout_ms);
			if (singlePos || singleKw) {
				markInstanceUsed(identifier);
				return makeBlock('sensors_steami_gestureTimeout', {}, { TIMEOUT: positional[0] || kwargs.timeout_ms });
			}
			return null;
		}
		if (cls === 'Microphone' && method === 'is_loud' && (positional.length > 0 || kwKeys.length > 0)) {
			if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
			const singlePos = positional.length === 1 && kwKeys.length === 0;
			const singleKw = positional.length === 0 && kwKeys.length === 1 && Boolean(kwargs.threshold_db);
			if (singlePos || singleKw) {
				markInstanceUsed(identifier);
				return makeBlock('sensors_steami_microphoneLoudThreshold', {}, { THRESHOLD: positional[0] || kwargs.threshold_db });
			}
			return null;
		}
		// The threshold of frequency(): its optional input (steamicc/interfaces#157).
		if (cls === 'Microphone' && method === 'frequency' && (positional.length > 0 || kwKeys.length > 0)) {
			if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
			const singlePos = positional.length === 1 && kwKeys.length === 0;
			const singleKw = positional.length === 0 && kwKeys.length === 1 && Boolean(kwargs.min_db);
			if (singlePos || singleKw) {
				markInstanceUsed(identifier);
				return makeBlock('sensors_steami_microphoneFrequency', {}, { MIN_DB: positional[0] || kwargs.min_db });
			}
			return null;
		}
		// These blocks have no input for method arguments: an explicit argument
		// (altitude(sea_level), is_shaken(threshold), read(timeout)...) must stay
		// raw rather than be silently dropped.
		if (positional.length > 0 || kwKeys.length > 0) return null;
		if (cls === 'Pad' && method === 'read' && info.pad) {
			markInstanceUsed(identifier);
			return makeBlock('io_steami_padRead', { PAD: info.pad });
		}
		if (method === 'read' && TRIPLE_READ_CLASSES.has(cls)) {
			const analysis = getThreeAxisAnalysis(utils.python2Blocks);
			if (analysis?.safeVars.get(identifier) === cls) {
				markInstanceUsed(identifier);
				if (cls === 'Color') return makeBlock('sensors_steami_colorRgb');
				return makeBlock('sensors_steami_axes', { SENSOR: cls });
			}
			return null;
		}
		const spec = STEAMI_SENSOR_ZERO_ARG[cls]?.[method];
		if (spec) {
			markInstanceUsed(identifier);
			return makeBlock(spec.type, { ...spec.fields });
		}
		return null;
	});
}

// Intercept `title` before Python's builtin `str.title()` handler in `list_built_in`.
wrapPrototype('list_built_in', function (method, identifier, statementsNode) {
	return method === 'title' ? screenTitle(identifier, statementsNode) : null;
});

// Distance in meters: `d.cm() / 100`. code2blocks looks up `_DIVIDE` (the
// operator name of the arithmetic block), not `_/`. `100.0` stays an arithmetic
// block: the meters block writes `/ 100`.
const prevDivInterceptor = utils.binaryInterceptors._DIVIDE;
utils.binaryInterceptors._DIVIDE = function (left, operator, right) {
	// `d.cm(5) / 100`: the meters block has no argument, the call stays code.
	if (left?.type === 'call' && callArgs(left).length === 0 && right?.type === 'integer' && right.text === '100') {
		const attr = left.children?.find((c) => c.type === 'attribute');
		if (attr && attr.children?.length >= 3 && attr.children[2].text === 'cm') {
			const info = steamiClassInfo(attr.children[0].text, left);
			if (info?.shortName === 'Distance') {
				markInstanceUsed(attr.children[0].text);
				return makeBlock('sensors_steami_distance', { UNIT: 'Meter' });
			}
		}
	}
	return typeof prevDivInterceptor === 'function' ? prevDivInterceptor(left, operator, right) : null;
};

// Microphone: `mic.set_window(ms)`
wrapPrototype('set_window', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Microphone' || !isStatementContext(parent)) return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	const singlePos = positional.length === 1 && kwKeys.length === 0;
	const singleKw = positional.length === 0 && kwKeys.length === 1 && Boolean(kwargs.ms);
	if (!singlePos && !singleKw) return null;
	markInstanceUsed(identifier);
	return makeBlock('sensors_steami_microphoneWindow', {}, { MS: positional[0] || kwargs.ms });
});

// Microphone: `n = mic.readinto(buf)`, the samples into a buffer (steamicc/interfaces#157).
wrapPrototype('readinto', function (type, identifier, values, mutations, statementsNode) {
	if (steamiClassInfo(identifier, currentCallNode)?.shortName !== 'Microphone') return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	const singlePos = positional.length === 1 && kwKeys.length === 0;
	const singleKw = positional.length === 0 && kwKeys.length === 1 && Boolean(kwargs.buf);
	if (!singlePos && !singleKw) return null;
	markInstanceUsed(identifier);
	return makeBlock('sensors_steami_microphoneReadInto', {}, { BUFFER: positional[0] || kwargs.buf });
});

// Proximity: `proximity.is_near(threshold_mm=100)`
wrapPrototype('is_near', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Proximity') return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	if (positional.length > 1 || kwKeys.some((k) => k !== 'threshold_mm')) return null;
	if (positional.length >= 1 && kwargs.threshold_mm) return null;
	markInstanceUsed(identifier);
	const threshold = positional[0] || kwargs.threshold_mm || numNode(100);
	return makeBlock('sensors_steami_isNear', {}, { THRESHOLD: threshold });
});

// Compass & Magnetometer calibration (statement vs expression)
wrapPrototype('calibrate', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (!info || (info.shortName !== 'Compass' && info.shortName !== 'Magnetometer')) return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	if (positional.length > 2 || kwKeys.some((k) => k !== 'seconds' && k !== 'save')) return null;
	if (positional.length >= 1 && kwargs.seconds) return null;
	if (positional.length >= 2 && kwargs.save) return null;
	const saveArg = kwargs.save || positional[1];
	const save = saveArg ? boolLiteralValue(saveArg) : 'False';
	if (save === null) return null;
	const isCompass = info.shortName === 'Compass';
	const explicitSeconds = positional[0] || kwargs.seconds;
	markInstanceUsed(identifier);
	if (isStatementContext(parent)) {
		if (explicitSeconds) {
			return makeBlock(
				'sensors_steami_calibrateDuration',
				{ SENSOR: info.shortName, SAVE: save },
				{ SECONDS: explicitSeconds },
			);
		}
		return makeBlock(isCompass ? 'sensors_steami_compassCalibrate' : 'sensors_steami_magnetometerCalibrate', { SAVE: save });
	}
	return makeBlock(
		isCompass ? 'sensors_steami_compassCalibrationOk' : 'sensors_steami_magnetometerCalibrationOk',
		{ SAVE: save },
		{ SECONDS: explicitSeconds || numNode(12) },
	);
});

// Buttons
for (const [method, blockType] of [
	['is_pressed', 'io_steami_buttonPressed'],
	['was_pressed', 'io_steami_buttonWasPressed'],
	['was_released', 'io_steami_buttonWasReleased'],
	['get_presses', 'io_steami_buttonPressCount'],
]) {
	wrapPrototype(method, function (type, identifier, values, mutations, statementsNode) {
		const info = steamiClassInfo(identifier, currentCallNode);
		if (info?.shortName !== 'Buttons') return null;
		if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
		const { positional, kwargs } = splitArgs(statementsNode);
		if (positional.length !== 1 || Object.keys(kwargs).length > 0) return null;
		const btn = stringLiteralValue(positional[0]);
		markInstanceUsed(identifier);
		if (btn && STEAMI_BUTTONS.has(btn)) {
			return makeBlock(blockType, { BUTTON: btn });
		}
		if (method === 'get_presses') {
			return makeBlock('io_steami_buttonPressCountDynamic', {}, { BUTTON: positional[0] });
		}
		return makeBlock('io_steami_buttonStateDynamic', { METHOD: method }, { BUTTON: positional[0] });
	});
}

wrapPrototype('wait_for_press', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Buttons') return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	// The timeout is the optional input of the block (steamicc/interfaces#164).
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	if (positional.length + kwKeys.length > 1 || kwKeys.some((k) => k !== 'timeout_ms')) return null;
	const timeout = positional[0] || kwargs.timeout_ms;
	// None (wait without end) is no number for the TIMEOUT input: keep it as code.
	if (timeout && unwrapParens(timeout)?.type === 'none') return null;
	markInstanceUsed(identifier);
	return timeout ? makeBlock('io_steami_waitForButton', {}, { TIMEOUT: timeout }) : makeBlock('io_steami_waitForButton');
});

// Buzzer: tone(frequency, duration_ms=0) & no_tone()
function isSteamiToneFunction(fnName, identifier) {
	const analysis = getSteamiClassAnalysis(utils.python2Blocks);
	if (!analysis) return false;
	if (!identifier) return analysis.importedClasses.has(fnName) && !analysis.isShadowed(fnName, currentCallNode);
	if (identifier === 'steami') return analysis.steamiModuleImported && !analysis.isShadowed('steami', currentCallNode);
	return false;
}

wrapPrototype('tone', function (type, identifier, values, mutations, statementsNode) {
	if (!isSteamiToneFunction('tone', identifier)) return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	if (positional.length > 2 || kwKeys.some((k) => k !== 'frequency' && k !== 'duration_ms')) return null;
	if (positional.length >= 1 && kwargs.frequency) return null;
	if (positional.length >= 2 && kwargs.duration_ms) return null;
	const rawFreq = positional[0] || kwargs.frequency;
	if (!rawFreq) return null;
	markSteamiUsed();
	const freq = unwrapInt(rawFreq);
	// lib default duration_ms=0: continuous until no_tone().
	const duration = unwrapInt(positional[1] || kwargs.duration_ms || numNode(0));
	return makeBlock('io_steami_tone', {}, { FREQ: freq, DURATION: duration });
});

// « convertir le texte en clé »: key_from_text(text) of the library. The block sits among the RSA blocks of the
// maths category, whose blocks are not learned: its translation is written by hand, like the one of the tone blocks.
wrapPrototype('key_from_text', function (type, identifier, values, mutations, statementsNode) {
	if (!isSteamiToneFunction('key_from_text', identifier)) return null;
	if (lostArguments(statementsNode)) return null;
	const a = bindArgs(statementsNode, ['text']);
	if (!a) return null;
	markSteamiUsed();
	return makeBlock('communication_steami_keyFromText', {}, { TEXT: a.text });
});

// The Caesar cipher blocks of the text category (steamicc/interfaces#230): caesar_cipher(text, shift, 'ENCODE' or
// 'DECODE') and caesar_cipher_brute_force(text). Their translation is written by hand, like the one of the RSA key:
// it applies only when the program holds the helper the blocks write (the function is then a function of the blocks),
// not a function of the same name that does something else.
function isCaesarHelperCall(name) {
	return Boolean(utils.python2Blocks?.vittaFunctions?.has(name));
}

wrapPrototype('caesar_cipher', function (type, identifier, values, mutations, statementsNode) {
	if (identifier || !isCaesarHelperCall('caesar_cipher') || lostArguments(statementsNode)) return null;
	const a = bindArgs(statementsNode, ['text', 'shift', 'mode']);
	if (!a) return null;
	const mode = stringLiteralValue(a.mode);
	if (mode !== 'ENCODE' && mode !== 'DECODE') return null;
	return makeBlock('text_caesar_cipher', { MODE: mode }, { TEXT: a.text, SHIFT: a.shift });
});

wrapPrototype('caesar_cipher_brute_force', function (type, identifier, values, mutations, statementsNode) {
	if (identifier || !isCaesarHelperCall('caesar_cipher_brute_force') || lostArguments(statementsNode)) return null;
	// The block has a language field the generated code ignores: the helper keeps its default, French.
	const a = bindArgs(statementsNode, ['text']);
	if (!a) return null;
	return makeBlock('text_caesar_cipher_brute_force', { LANG: 'fr' }, { TEXT: a.text });
});

// The block « code of the character »: ord(c) (steamicc/interfaces#231). The call is the block unless the program gives
// `ord` another meaning (a function or a variable of that name).
wrapPrototype('ord', function (type, identifier, values, mutations, statementsNode) {
	if (identifier || lostArguments(statementsNode)) return null;
	const analysis = getSteamiClassAnalysis(utils.python2Blocks);
	if (!analysis || analysis.isShadowed('ord', currentCallNode) || analysis.isModuleBound('ord')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	if (positional.length !== 1 || Object.keys(kwargs).length) return null;
	return makeBlock('text_steami_ord', {}, { CHAR: positional[0] });
});

wrapPrototype('no_tone', function (type, identifier) {
	if (!isSteamiToneFunction('no_tone', identifier)) return null;
	markSteamiUsed();
	return makeBlock('io_steami_noTone');
});

// Board info: Steami.release_name() and Steami.has(Function.X)
STEAMI_BOARD_METHODS.release_name = function (type, identifier, values, mutations, statementsNode) {
	const { positional, kwargs } = splitArgs(statementsNode);
	if (positional.length > 0 || Object.keys(kwargs).length > 0) return null;
	markSteamiUsed();
	return makeBlock('io_steami_release');
};

STEAMI_BOARD_METHODS.has = function (type, identifier, values, mutations, statementsNode) {
	const { positional, kwargs } = splitArgs(statementsNode);
	if (positional.length !== 1 || Object.keys(kwargs).length > 0) return null;
	const fn = extractFunctionName(positional[0]);
	if (!fn) return null;
	markSteamiUsed();
	return makeBlock('io_steami_hasFunction', { FUNCTION: fn });
};

STEAMI_BOARD_METHODS.is_v1c = function (type, identifier, values, mutations, statementsNode) {
	const { positional, kwargs } = splitArgs(statementsNode);
	if (positional.length > 0 || Object.keys(kwargs).length > 0) return null;
	markSteamiUsed();
	return makeBlock('io_steami_boardIsV1c');
};

STEAMI_BOARD_METHODS.claim = function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const { positional, kwargs } = splitArgs(statementsNode);
	if (positional.length !== 1 || Object.keys(kwargs).length > 0) return null;
	markSteamiUsed();
	return makeBlock(
		isStatementContext(parent) ? 'io_steami_boardClaim' : 'io_steami_boardClaimStatus',
		{},
		{ CHIP: positional[0] },
	);
};

for (const [method, handler] of Object.entries(STEAMI_BOARD_METHODS)) {
	if (method !== 'begin') {
		wrapPrototype(method, function (type, identifier, values, mutations, statementsNode, statement, parent) {
			if (!isSteamiBoard(identifier)) return null;
			if (lostArguments(statementsNode)) return rawCall(`${identifier}.${method}`, statementsNode);
			return handler(type, identifier, values, mutations, statementsNode, statement, parent);
		});
	}
	// The core keeps one attribute level for method calls: `steami.Steami.has(...)`
	// reaches utils.prototypeBlocks under its full name, without identifier.
	utils.prototypeBlocks[`steami.Steami.${method}`] = function (type, identifier, values, mutations, statementsNode, statement, parent) {
		if (lostArguments(statementsNode)) return rawCall(`steami.Steami.${method}`, statementsNode);
		return handler(method, 'steami.Steami', values, mutations, statementsNode, statement, parent);
	};
}

for (const chip of STEAMI_CHIPS) {
	const handler = function () {
		markSteamiUsed();
		return makeBlock('io_steami_chip', { CHIP: chip });
	};
	utils.prototypeBlocks[`Chip.${chip}`] = handler;
	utils.prototypeBlocks[`steami.Chip.${chip}`] = handler;
}

for (const status of STEAMI_STATUSES) {
	const handler = function () {
		markSteamiUsed();
		return makeBlock('io_steami_status', { STATUS: status });
	};
	utils.prototypeBlocks[`Status.${status}`] = handler;
	utils.prototypeBlocks[`steami.Status.${status}`] = handler;
}

// Pads: set_input, set_output, write (read is handled above)
wrapPrototype('set_input', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Pad' || !info.pad) return null;
	markInstanceUsed(identifier);
	const { positional, kwargs } = splitArgs(statementsNode);
	const pullup = boolLiteralValue(positional[0] || kwargs.pullup, 'True');
	return makeBlock('io_steami_padInput', { PAD: info.pad, PULLUP: pullup });
});

wrapPrototype('set_output', function (type, identifier) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Pad' || !info.pad) return null;
	markInstanceUsed(identifier);
	return makeBlock('io_steami_padOutput', { PAD: info.pad });
});

wrapPrototype('write', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName === 'Pad' && info.pad) {
		markInstanceUsed(identifier);
		const { positional } = splitArgs(statementsNode);
		return makeBlock('io_steami_padWrite', { PAD: info.pad }, { VALUE: positional[0] || numNode(0) });
	}
	if (!info && identifier && isStatementContext(parent)) {
		const p2b = utils.python2Blocks;
		const positions = getOpenFileWritePositions(p2b);
		const { positional, kwargs } = splitArgs(statementsNode);
		const hasSplat = (statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat');
		const key = positional[0]?.start ? `${positional[0].start.row}:${positional[0].start.column}:${identifier}` : null;
		if (key && positions.has(key) && !hasSplat && positional.length === 1 && Object.keys(kwargs).length === 0) {
			const id = p2b.getVariableID(identifier) || p2b.declareBlocklyVariable(identifier, null);
			return makeBlock('communication_steami_fileWrite', { VAR: { name: 'VAR', id, value: identifier } }, { TEXT: positional[0] });
		}
	}
	return null;
});

// RGB LED: on / off / toggle
// A colour that is not a constant (a variable, a parameter): the LED blocks
// with a value input (steamicc/interfaces#134). One argument, by position.
function ledDynamic(type, identifier, statementsNode) {
	const args = allCallArgs(statementsNode);
	if (args.length !== 1 || ['keyword_argument', 'list_splat', 'dictionary_splat'].includes(args[0].type)) return null;
	markInstanceUsed(identifier);
	return makeBlock(type, {}, { COLOR: args[0] });
}

wrapPrototype('on', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Led') return null;
	const { positional } = splitArgs(statementsNode);
	const color = extractColorName(positional[0]);
	if (!color) return ledDynamic('display_steami_ledOnDynamic', identifier, statementsNode);
	markInstanceUsed(identifier);
	return makeBlock('display_steami_ledOn', { COLOR: color });
});

wrapPrototype('off', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Led') return null;
	const { positional } = splitArgs(statementsNode);
	if (positional.length === 0) {
		markInstanceUsed(identifier);
		return makeBlock('display_steami_ledOff', { COLOR: 'ALL' });
	}
	const color = extractColorName(positional[0]);
	if (!color) return ledDynamic('display_steami_ledOffDynamic', identifier, statementsNode);
	markInstanceUsed(identifier);
	return makeBlock('display_steami_ledOff', { COLOR: color });
});

wrapPrototype('toggle', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Led') return null;
	const { positional } = splitArgs(statementsNode);
	const color = extractColorName(positional[0]);
	if (!color) return ledDynamic('display_steami_ledToggleDynamic', identifier, statementsNode);
	markInstanceUsed(identifier);
	return makeBlock('display_steami_ledToggle', { COLOR: color });
});

// `Led.RED` as a value (a variable, an argument): the LED colour block.
for (const color of STEAMI_LED_COLORS) {
	const handler = function () {
		markSteamiUsed();
		return makeBlock('display_steami_ledColor', { COLOR: color });
	};
	utils.prototypeBlocks[`Led.${color}`] = handler;
	utils.prototypeBlocks[`steami.Led.${color}`] = handler;
}

// Screen & UsbFile: clear()
wrapPrototype('clear', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (!info) return null;
	if (info.shortName === 'UsbFile') {
		markInstanceUsed(identifier);
		return makeBlock(isStatementContext(parent) ? 'communication_steami_usb_clear' : 'communication_steami_usb_clearOk');
	}
	if (info.shortName !== 'Screen') return null;
	if (lostArguments(statementsNode)) return rawCall(`${identifier}.clear`, statementsNode);
	const args = bindArgs(statementsNode, ['color'], { required: 0 });
	if (!args) return rawCall(`${identifier}.clear`, statementsNode);
	if (!args.color) {
		markInstanceUsed(identifier);
		return makeBlock('display_steami_clearOledScreen');
	}
	// The background block only knows black and white.
	const color = screenBlackOrWhite(args.color);
	if (!color) return rawCall(`${identifier}.clear`, statementsNode);
	markInstanceUsed(identifier);
	return makeBlock('display_steami_setOledBackground', { BACKGROUND: color === 'WHITE' ? '1' : '0' });
});

// Screen methods whose block maps each input to one library parameter. The
// block has no colour, scale or offset input: such arguments keep the call as
// code (the generic call blocks do not keep every argument either).
function screenCall(method, identifier, statementsNode, params, options, build) {
	if (steamiClassInfo(identifier, currentCallNode)?.shortName !== 'Screen') return null;
	const args = lostArguments(statementsNode) ? null : bindArgs(statementsNode, params, options);
	const block = args && build(args);
	if (!block) return rawCall(`${identifier}.${method}`, statementsNode);
	markInstanceUsed(identifier);
	return block;
}

// The colours of the screen (steamicc/interfaces#151): the constants of
// steami_screen have the colour block, an RGB tuple the RGB block.
const STEAMI_SCREEN_COLORS = new Set(['WHITE', 'LIGHT', 'GRAY', 'DARK', 'BLACK', 'RED', 'GREEN', 'BLUE', 'YELLOW']);

// Tuple items an RGB input can hold: numbers and what computes one. A text
// would fail the Number check of the input.
const STEAMI_RGB_ITEM_TYPES = new Set(['integer', 'float', 'identifier', 'binary_operator', 'unary_operator',
	'call', 'attribute', 'subscript', 'parenthesized_expression']);

// The colour argument of a drawing, for its COLOR input: an RGB tuple is marked
// so that the tuple conversion makes the RGB block of it.
function screenColorArg(node) {
	const n = unwrapParens(node);
	if (n?.type === 'tuple') n.steamiScreenColor = true;
	return node;
}

// `fill=` of the « plein » box: a literal only. Unticked writes nothing.
function screenFillFields(fill) {
	if (!fill) return {};
	const value = boolLiteralValue(fill);
	if (!value) return null;
	return value === 'True' ? { FILL: 'TRUE' } : {};
}

// Shape coordinates in the 128 grid, all written `screen.u(...)`. Real pixels
// stay code: the shape blocks would scale them again (a text in pixels has its
// own block).
function inScreenUnits(identifier, ...coordinates) {
	return coordinates.every((n) => unwrapScreenU(n, identifier) !== n);
}

function withColor(inputs, color) {
	return color ? { ...inputs, COLOR: screenColorArg(color) } : inputs;
}

wrapPrototype('show', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('show', identifier, statementsNode, [], {}, () => makeBlock('display_steami_show'));
});

function screenTitle(identifier, statementsNode) {
	return screenCall('title', identifier, statementsNode, ['text'], {},
		({ text }) => makeBlock('display_steami_title', {}, { TEXT: unwrapStr(text) }));
}

wrapPrototype('title', function (type, identifier, values, mutations, statementsNode) {
	return screenTitle(identifier, statementsNode);
});

// scroll(text) only: a delay or a colour has no input on the block, such a call stays code.
wrapPrototype('scroll', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('scroll', identifier, statementsNode, ['text'], {},
		({ text }) => makeBlock('display_steami_scroll', {}, { TEXT: unwrapStr(text) }));
});

wrapPrototype('subtitle', function (type, identifier, values, mutations, statementsNode) {
	if (steamiClassInfo(identifier, currentCallNode)?.shortName !== 'Screen') return null;
	// The block's own form, `*str(text).split("\n")`, is a splat: read every argument.
	const text = unwrapSubtitleText(allCallArgs(statementsNode));
	if (!text) return rawCall(`${identifier}.subtitle`, statementsNode);
	markInstanceUsed(identifier);
	return makeBlock('display_steami_subtitle', {}, { TEXT: text });
});

// value() draws str(x) and x alike, except a float out of range: x shows '--',
// str(x) shows 'nan' (steamicc/interfaces#153). The shared translation drops
// the str() of a call (`print(str(f()))`), so the value marks it to keep it.
function keepTextOfCall(node) {
	const n = unwrapParens(node);
	if (unwrapStr(n) !== n && unwrapParens(unwrapStr(n))?.type === 'call') n.steamiKeepStr = true;
	return node;
}

function strBlock(node) {
	return {
		type: 'variables_force_type',
		fields: { TYPE: 'TEXT' },
		values: { VALUE: null },
		mutations: {},
		statementsNode: { VALUE: unwrapStr(node) },
		statement: null,
	};
}

utils.callInterceptors.push((node) => (node.steamiKeepStr ? strBlock(node) : null));

// The shared translation drops the str() of a call for print(str(f())), whose
// block writes the str() back, but it drops it everywhere: `t = str(round(x, 1))`
// stored a number (steamicc/interfaces#187). Out of a print or a concatenation
// (the same test as the shared translation), the str() stays.
utils.callInterceptors.push((node, parent) => {
	const inner = unwrapStr(node);
	if (inner === node || unwrapParens(inner)?.type !== 'call') return null;
	if (parent && (parent.text?.match(/print/g) || parent.type === 'binary_operator')) return null;
	return strBlock(node);
});

wrapPrototype('value', function (type, identifier, values, mutations, statementsNode) {
	// The label drawn above the value is an optional input (steamicc/interfaces#164).
	return screenCall('value', identifier, statementsNode, ['val', 'unit'], { required: 1, keywords: ['label', 'color'] },
		({ val, unit, label, color }) => makeBlock('display_steami_value', {},
			withColor({ VALUE: keepTextOfCall(val), UNIT: unit || strNode(''), ...(label ? { LABEL: label } : {}) }, color)));
});

wrapPrototype('gauge', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('gauge', identifier, statementsNode, ['val', 'min_val', 'max_val', 'color'], { required: 1 },
		(a) => makeBlock('display_steami_gauge', {}, withColor({
			VALUE: a.val,
			MIN: a.min_val || numNode(0),
			MAX: a.max_val || numNode(100),
		}, a.color)));
});

wrapPrototype('bar', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('bar', identifier, statementsNode, ['val', 'max_val'], { required: 1 },
		(a) => makeBlock('display_steami_bar', {}, { VALUE: a.val, MAX: a.max_val || numNode(100) }));
});

wrapPrototype('graph', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('graph', identifier, statementsNode, ['data', 'min_val', 'max_val'], { required: 1 },
		(a) => makeBlock('display_steami_graph', {}, {
			DATA: a.data,
			MIN: a.min_val || numNode(0),
			MAX: a.max_val || numNode(100),
		}));
});

wrapPrototype('menu', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('menu', identifier, statementsNode, ['items', 'selected'], { required: 1 },
		(a) => makeBlock('display_steami_menu', {}, {
			ITEMS: a.items,
			SELECTED: unwrapMenuSelected(a.selected || numNode(0)),
		}));
});

wrapPrototype('compass', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('compass', identifier, statementsNode, ['heading'], {},
		({ heading }) => makeBlock('display_steami_compass', {}, { HEADING: heading }));
});

wrapPrototype('watch', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('watch', identifier, statementsNode, ['hours', 'minutes', 'seconds'], { required: 2 },
		(a) => makeBlock('display_steami_watch', {}, {
			HOURS: a.hours,
			MINUTES: a.minutes,
			SECONDS: a.seconds || numNode(0),
		}));
});

wrapPrototype('face', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Screen') return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	if (positional.length < 1 || positional.length > 2 || kwKeys.some((k) => k !== 'compact')) return null;
	if (positional.length === 2 && kwargs.compact) return null;
	const compactArg = kwargs.compact || positional[1];
	const compactLit = compactArg ? boolLiteralValue(compactArg) : 'False';
	const expr = stringLiteralValue(positional[0]);
	markInstanceUsed(identifier);
	if (expr && STEAMI_FACES.has(expr) && compactLit !== null) {
		return makeBlock('display_steami_face', { EXPRESSION: expr, SIZE: compactLit });
	}
	return makeBlock('display_steami_faceCustom', {}, {
		EXPRESSION: positional[0],
		COMPACT: compactArg || boolNode(false),
	});
});

wrapPrototype('text_height', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Screen') return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	if (positional.length === 0 && kwKeys.length === 0) {
		markInstanceUsed(identifier);
		return makeBlock('display_steami_textHeight');
	}
	const singlePos = positional.length === 1 && kwKeys.length === 0;
	const singleKw = positional.length === 0 && kwKeys.length === 1 && Boolean(kwargs.scale);
	if (singlePos || singleKw) {
		markInstanceUsed(identifier);
		return makeBlock('display_steami_textHeight', {}, { SCALE: positional[0] || kwargs.scale });
	}
	return null;
});

// Screen properties read as attributes: `screen.width`, `screen.center`...
const STEAMI_SCREEN_DIMENSIONS = new Set(['width', 'height', 'radius', 'max_chars']);

function steamiAttribute(node) {
	if (node?.children?.length !== 3 || node.children[0]?.type !== 'identifier') return null;
	const identifier = node.children[0].text;
	const property = node.children[2]?.text;
	if (steamiClassInfo(identifier, node)?.shortName !== 'Screen') return null;
	if (STEAMI_SCREEN_DIMENSIONS.has(property)) {
		markInstanceUsed(identifier);
		return makeBlock('display_steami_dimension', { PROP: property });
	}
	if (property === 'center') {
		markInstanceUsed(identifier);
		return makeBlock('display_steami_center');
	}
	return null;
}

utils.attributeInterceptors.push(steamiAttribute);

wrapPrototype('text_width', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Screen') return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	if (Object.keys(kwargs).some((k) => k !== 'scale' && k !== 'text')) return null;
	if (positional.length > 2 || (positional.length >= 1 && kwargs.text) || (positional.length === 2 && kwargs.scale)) return null;
	const text = positional[0] || kwargs.text;
	const scale = positional[1] || kwargs.scale;
	if (!text) return null;
	markInstanceUsed(identifier);
	return makeBlock('display_steami_textWidth', {}, scale ? { TEXT: text, SCALE: scale } : { TEXT: text });
});

wrapPrototype('u', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'Screen') return null;
	if ((statementsNode || []).some((a) => a.type === 'list_splat' || a.type === 'dictionary_splat')) return null;
	const { positional, kwargs } = splitArgs(statementsNode);
	const kwKeys = Object.keys(kwargs);
	const value = positional.length === 1 && kwKeys.length === 0 ? positional[0]
		: positional.length === 0 && kwKeys.length === 1 ? kwargs.v : null;
	if (!value) return null;
	markInstanceUsed(identifier);
	return makeBlock('display_steami_toPixels', {}, { VALUE: value });
});

const STEAMI_CARDINAL_AT = {
	N: [48, 12],
	NE: [80, 24],
	E: [88, 60],
	SE: [80, 96],
	S: [48, 108],
	SW: [24, 96],
	W: [16, 60],
	NW: [24, 24],
	CENTER: [40, 60],
};

wrapPrototype('text', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('text', identifier, statementsNode, ['text', 'at', 'color'], { required: 1 }, (args) => {
		const text = unwrapStr(args.text);
		const atCoords = args.at ? tupleElements(args.at) : null;
		if (atCoords) {
			if (atCoords.length !== 2) return null;
			// Coordinates that are not `screen.u(...)` are real pixels: the 128 grid
			// block would scale them again, so they get the pixel block.
			const isScaled = (n) => unwrapScreenU(n, identifier) !== n;
			if (!(isScaled(atCoords[0]) && isScaled(atCoords[1]))) {
				return makeBlock('display_steami_textPixels', {}, withColor({ TEXT: text, X: atCoords[0], Y: atCoords[1] }, args.color));
			}
			return makeBlock('display_steami_addOledText', {}, withColor({
				TEXT: text,
				X: unwrapScreenU(atCoords[0], identifier),
				Y: unwrapScreenU(atCoords[1], identifier),
			}, args.color));
		}
		// A named position (library default "CENTER"): the library centres the
		// text or puts it against an edge (steamicc/interfaces#151). A dynamic
		// one stays raw.
		const anchor = args.at ? stringLiteralValue(args.at) : 'CENTER';
		if (!Object.hasOwn(STEAMI_CARDINAL_AT, anchor ?? '')) return null;
		return makeBlock('display_steami_textAt', { AT: anchor }, withColor({ TEXT: text }, args.color));
	});
});

wrapPrototype('pixel', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('pixel', identifier, statementsNode, ['x', 'y', 'color'], { required: 2 }, (a) => {
		const state = unwrapPixelState(a.color);
		if (!state || !inScreenUnits(identifier, a.x, a.y)) return null;
		return makeBlock('display_steami_setOledPixel', {}, {
			X: unwrapScreenU(a.x, identifier),
			Y: unwrapScreenU(a.y, identifier),
			STATE: state,
		});
	});
});

wrapPrototype('line', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('line', identifier, statementsNode, ['x1', 'y1', 'x2', 'y2', 'color'], { required: 4 },
		(a) => inScreenUnits(identifier, a.x1, a.y1, a.x2, a.y2) && makeBlock('display_steami_drawOledLine', {}, withColor({
			XA: unwrapScreenU(a.x1, identifier),
			YA: unwrapScreenU(a.y1, identifier),
			XB: unwrapScreenU(a.x2, identifier),
			YB: unwrapScreenU(a.y2, identifier),
		}, a.color)));
});

// circle(x, y, r, color=WHITE, fill=False) and rect(x, y, w, h, color=WHITE,
// fill=False): the colour input and the « plein » box; fill must be a literal.
wrapPrototype('circle', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('circle', identifier, statementsNode, ['x', 'y', 'r', 'color', 'fill'], { required: 3 }, (a) => {
		const fill = screenFillFields(a.fill);
		if (!fill || !inScreenUnits(identifier, a.x, a.y, a.r)) return null;
		return makeBlock('display_steami_circle', fill, withColor({
			X: unwrapScreenU(a.x, identifier),
			Y: unwrapScreenU(a.y, identifier),
			RADIUS: unwrapScreenU(a.r, identifier),
		}, a.color));
	});
});

wrapPrototype('rect', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('rect', identifier, statementsNode, ['x', 'y', 'w', 'h', 'color', 'fill'], { required: 4 }, (a) => {
		const fill = screenFillFields(a.fill);
		if (!fill || !inScreenUnits(identifier, a.x, a.y, a.w, a.h)) return null;
		return makeBlock('display_steami_rectangle', fill, withColor({
			X: unwrapScreenU(a.x, identifier),
			Y: unwrapScreenU(a.y, identifier),
			WIDTH: unwrapScreenU(a.w, identifier),
			HEIGHT: unwrapScreenU(a.h, identifier),
		}, a.color));
	});
});

// triangle(x0, y0, x1, y1, x2, y2, color=WHITE, fill=False): the colour input
// (steamicc/interfaces#151); fill must be a literal.
wrapPrototype('triangle', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('triangle', identifier, statementsNode, ['x0', 'y0', 'x1', 'y1', 'x2', 'y2', 'color', 'fill'], { required: 6 }, (a) => {
		const fill = a.fill ? boolLiteralValue(a.fill) : 'False';
		if (!fill || !inScreenUnits(identifier, a.x0, a.y0, a.x1, a.y1, a.x2, a.y2)) return null;
		return makeBlock('display_steami_triangle', { FILL: fill }, withColor({
			X0: unwrapScreenU(a.x0, identifier),
			Y0: unwrapScreenU(a.y0, identifier),
			X1: unwrapScreenU(a.x1, identifier),
			Y1: unwrapScreenU(a.y1, identifier),
			X2: unwrapScreenU(a.x2, identifier),
			Y2: unwrapScreenU(a.y2, identifier),
		}, a.color));
	});
});

// arc(cx, cy, r, start, sweep, color=WHITE, width=1): the block has no color
// input, so a colour (and the width after it) keeps the call raw.
wrapPrototype('arc', function (type, identifier, values, mutations, statementsNode) {
	return screenCall('arc', identifier, statementsNode, ['cx', 'cy', 'r', 'start_deg', 'sweep_deg'], { keywords: ['width'] },
		(a) => inScreenUnits(identifier, a.cx, a.cy, a.r) && (!a.width || inScreenUnits(identifier, a.width)) && makeBlock('display_steami_arc', {}, {
			X: unwrapScreenU(a.cx, identifier),
			Y: unwrapScreenU(a.cy, identifier),
			RADIUS: unwrapScreenU(a.r, identifier),
			START: a.start_deg,
			SWEEP: a.sweep_deg,
			WIDTH: unwrapScreenU(a.width || numNode(1), identifier),
		}));
});
// UsbFile: set_name, write_line & is_empty (clear is handled above)
wrapPrototype('set_name', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'UsbFile') return null;
	markInstanceUsed(identifier);
	const { positional, kwargs } = splitArgs(statementsNode);
	return makeBlock(
		isStatementContext(parent) ? 'communication_steami_usb_name' : 'communication_steami_usb_nameOk',
		{},
		{
			NAME: positional[0] || strNode('DATA'),
			EXT: positional[1] || kwargs.ext || strNode('CSV'),
		},
	);
});

wrapPrototype('write_line', function (type, identifier, values, mutations, statementsNode) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'UsbFile') return null;
	markInstanceUsed(identifier);
	const { positional } = splitArgs(statementsNode);
	return makeBlock('communication_steami_usb_write', {}, {
		TEXT: unwrapStr(positional[0] || strNode('')),
	});
});

// A value only: alone on its line, the call stays code.
wrapPrototype('is_empty', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const info = steamiClassInfo(identifier, currentCallNode);
	if (info?.shortName !== 'UsbFile') return null;
	if (isStatementContext(parent) || allCallArgs(statementsNode).length) return rawCall(`${identifier}.is_empty`, statementsNode);
	markInstanceUsed(identifier);
	return makeBlock('communication_steami_usb_isEmpty');
});

// Radio: the Bluetooth blocks. A call whose arguments a block cannot hold
// stays code; so does scan() as a value (the block drops the count).
function radioCall(method, identifier, statementsNode, params, build, required = params.length) {
	if (steamiClassInfo(identifier, currentCallNode)?.shortName !== 'Radio') return null;
	const args = lostArguments(statementsNode) ? null : bindArgs(statementsNode, params, { required });
	const block = args && build(args);
	if (!block) return rawCall(`${identifier}.${method}`, statementsNode);
	markInstanceUsed(identifier);
	return block;
}

function isNoneNode(node) {
	const n = unwrapParens(node);
	return n?.type === 'none' || n?.text === 'None';
}

// An argument whose evaluation has no effect: evaluated before or after
// another, it gives the same program.
function isPureArgument(node) {
	const n = unwrapParens(node);
	if (!n) return false;
	if (['integer', 'float', 'true', 'false', 'none', 'identifier'].includes(n.type)) return true;
	if (n.type === 'attribute') return /^[A-Za-z_][\w.]*$/.test(n.text || '');
	if (n.type === 'string') return !(n.children || []).some((c) => c.type === 'interpolation');
	if (n.type === 'unary_operator') {
		const operand = n.children?.[n.children.length - 1];
		return ['integer', 'float'].includes(unwrapParens(operand)?.type);
	}
	return false;
}

function sourceOrder(node) {
	return node?.start ? node.start.row * 1e6 + node.start.column : 0;
}

wrapPrototype('advertise', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (!isStatementContext(parent)) return null;
	return radioCall('advertise', identifier, statementsNode, ['name', 'value', 'size'], (a) => {
		// The block writes name then value: value=f(), name=g() would call g() first.
		if (a.name && a.value && sourceOrder(a.value) < sourceOrder(a.name)
			&& !isPureArgument(a.name) && !isPureArgument(a.value)) return null;
		const inputs = {};
		if (a.name && !isNoneNode(a.name)) inputs.NAME = a.name;
		if (a.value && !isNoneNode(a.value)) inputs.VALUE = a.value;
		let size = '2';
		if (a.size) {
			// The block writes size=1 only with a value: a size alone would be lost.
			size = unwrapParens(a.size)?.text;
			if (!inputs.VALUE || (size !== '1' && size !== '2')) return null;
		}
		return makeBlock('communication_steami_radio_advertise', { SIZE: size }, inputs);
	}, 0);
});

wrapPrototype('set_interval', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (!isStatementContext(parent)) return null;
	return radioCall('set_interval', identifier, statementsNode, ['ms'],
		(a) => makeBlock('communication_steami_radio_interval', {}, { MS: a.ms }));
});

wrapPrototype('stop_advertising', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (!isStatementContext(parent)) return null;
	return radioCall('stop_advertising', identifier, statementsNode, [],
		() => makeBlock('communication_steami_radio_stopAdvertising'));
});

wrapPrototype('listen', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (!isStatementContext(parent)) return null;
	return radioCall('listen', identifier, statementsNode, ['on'], (a) => {
		const on = a.on ? boolLiteralValue(a.on) : 'True';
		return on && makeBlock('communication_steami_radio_listen', { STATE: on === 'True' ? 'START' : 'STOP' });
	}, 0);
});

wrapPrototype('scan', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (!isStatementContext(parent)) return null;
	return radioCall('scan', identifier, statementsNode, ['duration_ms'],
		(a) => makeBlock('communication_steami_radio_scan', {}, { MS: a.duration_ms }));
});

for (const [method, type] of [
	['received', 'communication_steami_radio_received'],
	['value', 'communication_steami_radio_value'],
	['rssi', 'communication_steami_radio_rssi'],
]) {
	wrapPrototype(method, function (t, identifier, values, mutations, statementsNode) {
		return radioCall(method, identifier, statementsNode, ['name'],
			(a) => makeBlock(type, {}, { NAME: a.name }));
	});
}

wrapPrototype('devices', function (type, identifier, values, mutations, statementsNode) {
	return radioCall('devices', identifier, statementsNode, ['prefix'],
		(a) => makeBlock('communication_steami_radio_devices', {}, a.prefix ? { PREFIX: a.prefix } : {}), 0);
});

wrapPrototype('name', function (type, identifier, values, mutations, statementsNode) {
	return radioCall('name', identifier, statementsNode, [],
		() => makeBlock('communication_steami_radio_name'));
});

// The radio activity block: `steami_radio.show_activity(screen)`, written as the block writes it. Its generator also
// writes the screen init, so it has its own translation (and is an authorized block): the learned translation of a
// block ignores the inits of the block in the next pass, and the screen blocks of the program would stay code
// (steamicc/interfaces#224). The radio is checked by its name only, not as an instance: the learned blocks of the
// radio (config, send...) make the next pass ignore the radio's own init, so `steami_radio` is not an instance in
// that pass (requiring it brings back the learned translation of radio-message-blocks). The block writes its own
// radio init; the tests pin the odd cases (no init, two constructors, raw code using the radio).
wrapPrototype('show_activity', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	if (!isStatementContext(parent) || identifier !== 'steami_radio') return null;
	const args = allCallArgs(statementsNode);
	if (args.length !== 1 || args[0].type !== 'identifier' || lostArguments(statementsNode)) return null;
	const screen = args[0].text;
	if (steamiClassInfo(screen, currentCallNode)?.shortName !== 'Screen') return null;
	markInstanceUsed(identifier);
	markInstanceUsed(screen);
	return makeBlock('communication_steami_radio_showActivity');
});

// The radio message blocks (send, send_value). Their generators take any expression in each socket (a cipher of a
// text, the text of a key...), which a learned translation cannot read back: it would leave the call generic, and drag
// the radio's import and init into generic code (steamicc/interfaces#226). Like show_activity, the radio is checked by
// the name the block writes as well as by its class: after the learned blocks of the radio (config...) the next pass
// ignores the radio's own init.
function isRadioMessageReceiver(identifier) {
	return identifier === 'steami_radio' || steamiClassInfo(identifier, currentCallNode)?.shortName === 'Radio';
}

// A value that is certainly a text (a text, a join, a cipher or a str() call): the block of a number does not hold it.
function looksTextual(node) {
	const n = unwrapParens(node);
	if (!n) return false;
	if (n.type === 'string' || n.type === 'concatenated_string') return true;
	if (n.type === 'binary_operator') return (n.children || []).some((c) => looksTextual(c));
	if (n.type === 'call') {
		const fn = n.children?.find((c) => c.type === 'identifier' || c.type === 'attribute')?.text || '';
		return fn === 'str' || /^math_RSA_(cipher|decipher)_message$/.test(fn);
	}
	return false;
}

function isEmptyText(node) {
	const n = unwrapParens(node);
	return n?.type === 'string' && /^(''|"")$/.test(n.text || '');
}

function radioMessageArgs(identifier, statementsNode, parent, params) {
	if (!isStatementContext(parent) || !isRadioMessageReceiver(identifier) || lostArguments(statementsNode)) return null;
	return bindArgs(statementsNode, params);
}

wrapPrototype('send', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const a = radioMessageArgs(identifier, statementsNode, parent, ['message']);
	if (!a) return null;
	markInstanceUsed(identifier);
	// The block wraps what it holds in str() unless it is a text: str(x) comes back as x.
	return makeBlock('communication_steami_radio_sendString', {}, { STR: unwrapStr(a.message) });
});

wrapPrototype('send_value', function (type, identifier, values, mutations, statementsNode, statement, parent) {
	const a = radioMessageArgs(identifier, statementsNode, parent, ['name', 'value']);
	if (!a) return null;
	// The block writes the name then the value: value=f(), name=g() would call g() first.
	if (sourceOrder(a.value) < sourceOrder(a.name) && !isPureArgument(a.name) && !isPureArgument(a.value)) return null;
	markInstanceUsed(identifier);
	// A number has no name: the block of a number writes send_value('', n).
	if (isEmptyText(a.name) && !looksTextual(a.value)) {
		return makeBlock('communication_steami_radio_sendNumber', {}, { N: a.value });
	}
	return makeBlock('communication_steami_radio_sendValue', {}, { NAME: a.name, VALUE: a.value });
});

function parseConvertibleWithOpen(node) {
	const [keyword, clause, colon, body] = node?.children || [];
	if (keyword?.type !== 'with' || clause?.type !== 'with_clause'
		|| colon?.type !== ':' || body?.type !== 'block') return null;
	const items = clause.children.filter((child) => child.type === 'with_item');
	if (items.length !== 1) return null;
	const pattern = items[0].children[0];
	if (pattern?.type !== 'as_pattern') return null;
	const [call, , target] = pattern.children;
	const alias = target?.children[0];
	if (call?.type !== 'call' || call.children[0]?.type !== 'identifier'
		|| call.children[0].text !== 'open' || alias?.type !== 'identifier') return null;
	const argumentsNode = call.children[1];
	const args = argumentsNode.children.filter((child) => !['(', ')', ','].includes(child.type));
	if (args.length < 1 || args.length > 2
		|| !args.every((arg) => ['string', 'identifier'].includes(arg.type))) return null;
	return { alias: alias.text, args, body };
}

function getOpenFileWritePositions(p2b) {
	const state = getSteamiState();
	if (!state) return new Set();
	if (state.openFileWritePositions) return state.openFileWritePositions;
	const positions = new Set();
	const topLevel = p2b?._moduleChildren;
	if (!Array.isArray(topLevel)) {
		state.openFileWritePositions = positions;
		return positions;
	}
	const isReboundIn = (node, name) => {
		if (!node || typeof node !== 'object') return false;
		if (['assignment', 'augmented_assignment', 'named_expression'].includes(node.type)) {
			const targets = [];
			getTargetIdentifiers(node.children?.[0], targets);
			if (targets.includes(name)) return true;
		} else if (node.type === 'for_statement' || node.type === 'for_in_clause') {
			const forIdx = node.children?.findIndex((c) => c.type === 'for');
			if (forIdx >= 0) {
				const targets = [];
				getTargetIdentifiers(node.children[forIdx + 1], targets);
				if (targets.includes(name)) return true;
			}
		} else if (node.type === 'as_pattern') {
			const target = node.children?.find((c) => c.type === 'as_pattern_target');
			const targets = [];
			getTargetIdentifiers(target, targets);
			if (targets.includes(name)) return true;
		} else if (node.type === 'function_definition' || node.type === 'class_definition') {
			const defName = node.children?.find((c) => c.type === 'identifier')?.text;
			if (defName === name) return true;
			const params = node.children?.find((c) => c.type === 'parameters');
			const paramNames = [];
			getParamIdentifiers(params, paramNames);
			if (paramNames.includes(name)) return true;
		} else if (node.type === 'delete_statement') {
			for (const child of (node.children || []).slice(1)) {
				const targets = [];
				getTargetIdentifiers(child, targets);
				if (targets.includes(name)) return true;
			}
		}
		return (node.children || []).some((child) => isReboundIn(child, name));
	};
	const walk = (node, activeFiles) => {
		if (!node || typeof node !== 'object') return;
		if (node.type === 'with_statement') {
			const parsed = parseConvertibleWithOpen(node);
			if (parsed && !isReboundIn(parsed.body, parsed.alias)) {
				const nextFiles = new Set(activeFiles);
				nextFiles.add(parsed.alias);
				walk(parsed.body, nextFiles);
				return;
			}
		}
		if (node.type === 'expression_statement' && node.children?.length === 1 && node.children[0]?.type === 'call') {
			const call = node.children[0];
			const callee = call.children?.[0];
			const args = callArgs(call);
			if (callee?.type === 'attribute' && callee.children?.length >= 3
				&& callee.children[0]?.type === 'identifier' && callee.children[2]?.text === 'write'
				&& activeFiles.has(callee.children[0].text) && args.length === 1 && args[0]?.start) {
				positions.add(`${args[0].start.row}:${args[0].start.column}:${callee.children[0].text}`);
			}
		}
		if (node.type === 'function_definition' || node.type === 'class_definition') {
			// Do not leak outer `with` aliases across nested function/class definitions.
			for (const child of node.children || []) walk(child, new Set());
			return;
		}
		for (const child of node.children || []) walk(child, activeFiles);
	};
	for (const stmt of topLevel) walk(stmt, new Set());
	state.openFileWritePositions = positions;
	return positions;
}

// A single synchronous file context with a plain variable alias.
utils.prototypeBlocks.with_statement = function (node, p2b) {
	const parsed = parseConvertibleWithOpen(node);
	if (!parsed) return null;
	const { alias: name, args, body } = parsed;
	const id = p2b.getVariableID(name) || p2b.declareBlocklyVariable(name, null);
	const inputs = { PATH: args[0] };
	if (args.length === 2) inputs.MODE = args[1];
	const block = makeBlock('communication_steami_withOpen', { VAR: { name: 'VAR', id, value: name } }, inputs);
	block.statements = { DO: body };
	return block;
};

// Sleep: accept utime.sleep*, time.sleep*, and bare sleep / sleep_ms / sleep_us
for (const [fn, unit] of [
	['sleep', 'SECOND'],
	['sleep_ms', 'MILLI'],
	['sleep_us', 'MICRO'],
]) {
	wrapPrototype(fn, function (type, identifier, values, mutations, statementsNode) {
		if (identifier === null || identifier === 'utime' || identifier === 'time') {
			const { positional } = splitArgs(statementsNode);
			if (positional.length === 1 && statementsNode.length === 1) {
				markTimeUsed();
				return makeBlock('io_pause', { UNIT: unit }, { TIME: positional[0] });
			}
		}
		return null;
	});
}

// The existing chronometer only represents elapsed time from t0.
for (const module of ['utime', 'time']) {
	const name = `${module}.ticks_diff`;
	const chronometer = utils.prototypeBlocks[name];
	utils.prototypeBlocks[name] = function (type, identifier, values, mutations, args) {
		if (args?.length !== 2 || args.some(arg => arg.type === 'keyword_argument')) return null;
		markTimeUsed();
		if (utils.rmSpaces(args[0].text) === `${module}.ticks_ms()` && args[1].text === 't0') {
			return chronometer(type, identifier, values, mutations, args);
		}
		return makeBlock('io_steami_ticksDiff', {}, { END: args[0], START: args[1] });
	};
}

utils.prototypeBlocks.ticks_ms = function (type, identifier, values, mutations, args) {
	if ((identifier !== 'utime' && identifier !== 'time') || args?.length !== 0) return null;
	markTimeUsed();
	return makeBlock('io_initChronometer_simple');
};

// Python constructs that the generic translation gets wrong in STeaMi programs.

// The argument filtering of the generic call translation cannot represent
// unpacking in timing calls: they stay as code.
utils.callInterceptors.push((node, parent, p2b) => {
	if (/^(?:u?time\.)?(?:ticks_ms|ticks_diff|sleep(?:_ms|_us)?)$/.test(node.children[0]?.text)
		&& node.children.find((child) => child.type === 'argument_list')?.children
			.some((child) => child.type === 'list_splat' || child.type === 'dictionary_splat')) {
		return p2b.untranslatableExpression(node);
	}
	return null;
});

// The shared translation of a builtin method names its receiver by its code:
// on a list item, `NOMS[choix].lower()` read a variable called `NOMS[choix]`,
// written `NOMS_5Bchoix_5D`. The text methods take the item itself as their
// text; the other builtin methods (append, pop...) stay as code.
const TEXT_METHODS_ON_ANY_VALUE = new Set(['find', 'rfind', 'count', 'replace', 'split', 'upper', 'lower', 'title', 'strip', 'lstrip', 'rstrip']);
const LIST_ITEM_RAW_METHODS = new Set(['append', 'copy', 'extend', 'index', 'insert', 'pop', 'remove', 'reverse', 'sort', 'join']);

utils.callInterceptors.push((node, parent, p2b) => {
	const callee = node.children[0];
	const receiver = callee?.type === 'attribute' ? callee.children?.[0] : null;
	if (receiver?.type !== 'subscript') return null;
	const method = callee.children[2]?.text;
	if (TEXT_METHODS_ON_ANY_VALUE.has(method)) {
		const args = utils.getArgumentList(node.children.find((child) => child.type === 'argument_list')?.children || [], true);
		return utils.prototypeBlocks['list_built_in'](method, receiver, args, parent) || p2b.untranslatableExpression(node);
	}
	return LIST_ITEM_RAW_METHODS.has(method) ? p2b.untranslatableExpression(node) : null;
});

// steamicc/interfaces#159: the list blocks write an index in one of these ways
// (getAdjustedInt of the shared generators): « premier » l[0], « dernier » l[-1],
// « n° » k l[k] or l[int(expression)], « n° depuis la fin » k l[-(k + 1)]. The
// shared translation read any other index as one of them and changed the
// program without a warning: `l[i] = v` became `l[0] = v`, `l[i]` became
// `l[int(i)]`, `l[-i]` became `l[-int(i + 1)]`, `f()[0]` became `f(0)` and
// `x = l.pop()` became `x = l[0]`. An index that the blocks write back the same
// is a block; any other index stays code.

/** The list and the index of `list[index]`, or null (slice, tuple of indexes...). */
function subscriptParts(node) {
	if (node?.type !== 'subscript') return null;
	const parts = (node.children || []).filter((child) => !['[', ']', 'comment'].includes(child.type));
	return parts.length === 2 ? { list: parts[0], index: parts[1] } : null;
}

/** Position of a literal index: `0`, `k`, `-1` or `-k` (decimal integers), or null. */
function literalIndex(node) {
	if (node?.type === 'integer' && /^(0|[1-9]\d*)$/.test(node.text)) {
		return node.text === '0' ? { where: 'FIRST' } : { where: 'FROM_START', at: node };
	}
	const [sign, value] = node?.type === 'unary_operator' ? node.children || [] : [];
	if (sign?.text === '-' && node.children.length === 2 && value?.type === 'integer' && /^[1-9]\d*$/.test(value.text)) {
		return value.text === '1' ? { where: 'LAST' } : { where: 'FROM_END', at: numNode(Number(value.text) - 1) };
	}
	return null;
}

/** Position of `int(expression)`, which the « n° » input writes for a computed index, or null. */
function intIndex(node) {
	if (node?.type !== 'call' || node.children?.[0]?.type !== 'identifier' || node.children[0].text !== 'int') return null;
	const args = callArgs(node);
	if (args.length !== 1 || ['keyword_argument', 'list_splat', 'dictionary_splat'].includes(args[0].type)) return null;
	// int(3) or int(2.5): the block would write the number itself, l[3] or l[2]
	if (['integer', 'float'].includes(unwrapParens(args[0])?.type)) return null;
	const sign = args[0].type === 'unary_operator' ? unwrapParens(args[0].children?.[1]) : null;
	if (['integer', 'float'].includes(sign?.type)) return null;
	return { where: 'FROM_START', at: args[0] };
}

/** The block of an item of `list` at `position`: read (lists_getIndex, text_charAt) or written (lists_setIndex). */
function itemBlock(type, list, position, extra = {}) {
	const listInput = type === 'lists_setIndex' ? 'LIST' : 'VALUE';
	const statementsNode = { [listInput]: list, ...(extra.statementsNode || {}) };
	if (position.at) statementsNode.AT = position.at;
	const values = {};
	for (const key of Object.keys(statementsNode)) values[key] = null;
	return {
		type,
		fields: { ...(extra.fields || {}), WHERE: position.where },
		values,
		mutations: { ...(extra.mutations || {}), at: position.at ? 'true' : 'false' },
		statementsNode,
		statement: null,
	};
}

// Reading an item: `l[int(i)]` is « obtenir l'élément n° i » (on a text,
// « obtenir la lettre n° i »), also on an item of a list of lists. Literal
// indexes of a variable keep the shared translation, which writes them back.
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineSubscriptExpressionBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineSubscriptExpressionBlockType');
	if (typeof generic === 'function' && !generic.steamiListIndex) {
		const listIndex = function (node, ...rest) {
			const parts = subscriptParts(node);
			if (!parts || parts.index.type === 'slice') return generic.call(this, node, ...rest);
			if (this.toolboxBlocks?.has('dictionaries_get_item') && this.dictionarySubscript(node)) return generic.call(this, node, ...rest);
			const { list, index } = parts;
			// a key of a dictionary (string): code, also of a call (the shared
			// translation passed the key to the call)
			if (index.type === 'string') return list.type === 'call' ? this.untranslatableExpression(node) : generic.call(this, node, ...rest);
			const literal = literalIndex(index);
			if (literal && (list.type === 'identifier' || list.type === 'string')) return generic.call(this, node, ...rest);
			const position = literal || intIndex(index);
			if (!position || !['identifier', 'subscript'].includes(list.type)) return this.untranslatableExpression(node);
			if (list.type === 'identifier' && this._variables[list.text]?.type === 'string') {
				return itemBlock('text_charAt', list, position);
			}
			return itemBlock('lists_getIndex', list, position, { fields: { MODE: 'GET' } });
		};
		listIndex.steamiListIndex = true;
		p2b.determineSubscriptExpressionBlockType = listIndex;
	}
}

// Writing an item: `l[int(i)] = v` is « mettre l'élément n° i à v ».
utils.assignmentInterceptors.push((node, p2b) => {
	const [target, operator, value] = node.children || [];
	if (node.children?.length !== 3 || operator?.type !== '=' || target?.type !== 'subscript') return null;
	const parts = subscriptParts(target);
	if (!parts || ['slice', 'expression_list'].includes(parts.index.type)) return p2b.untranslatableBlock(node);
	if (p2b.toolboxBlocks?.has('dictionaries_update_item') && p2b.dictionarySubscript(target)) return null;
	const { list, index } = parts;
	// a key of a dictionary (string): kept as code by the shared translation
	if (index.type === 'string') return null;
	const literal = literalIndex(index);
	if (literal && list.type === 'identifier') return null;
	const position = literal || intIndex(index);
	if (!position || !['identifier', 'subscript'].includes(list.type)) return p2b.untranslatableBlock(node);
	return itemBlock('lists_setIndex', list, position, { fields: { MODE: 'SET' }, statementsNode: { TO: value } });
});

// pop(): as a value, « obtenir et supprimer l'élément » at the index it names;
// as a statement at int(i), « supprimer l'élément n° i ». The shared statement
// translation writes back pop(), pop(0), pop(k) and pop(-k).
utils.callInterceptors.push((node, parent, p2b) => {
	const callee = node.children[0];
	const list = callee?.type === 'attribute' ? callee.children?.[0] : null;
	if (list?.type !== 'identifier' || callee.children[2]?.text !== 'pop') return null;
	if (p2b._dictionary?.[list.text]) return null;
	const args = callArgs(node);
	if (args.length > 1) return null;
	let position;
	if (args.length === 0) {
		position = { where: 'LAST' };
	} else {
		position = intIndex(args[0]);
		const literal = literalIndex(args[0]);
		// pop(-1) is written « depuis la fin » n° 0, which the block writes as pop(-1)
		if (literal?.where === 'LAST') position = { where: 'FROM_END', at: numNode(0) };
		else if (literal) position = literal;
	}
	// a statement of its own: the shared translation (list_built_in) also took
	// the call in `print(l.pop())` for one, and plugged a statement into print
	const standAlone = parent?.type === 'block' || parent?.type === 'statement'
		|| (parent?.type === 'expression_statement' && parent.children?.[0]?.text === node.text);
	if (standAlone) {
		if (!intIndex(args[0])) return null;
		return itemBlock('lists_getIndex', list, position, { fields: { MODE: 'REMOVE' }, mutations: { statement: 'true', mode: 'true' } });
	}
	if (!position) return p2b.untranslatableExpression(node);
	return itemBlock('lists_getIndex', list, position, { fields: { MODE: 'GET_REMOVE' }, mutations: { statement: 'false', mode: 'true' } });
});

// The shared translation of `.format()` (ast_list.js) only round-trips the text
// join block, `('{}' * N).format(a, b, ...)` with string and name arguments: any
// other call loses its format string (`"{:.1f}".format(v)` became `str(v)`) or its
// other arguments. Those calls stay as code (steamicc/interfaces#73).
function isTextJoinFormat(node) {
	const receiver = unwrapParens(node.children[0].children[0]);
	if (receiver?.type !== 'binary_operator' || receiver.children?.[1]?.type !== '*') return false;
	const [template, , count] = receiver.children;
	const args = callArgs(node);
	return stringLiteralValue(template) === '{}' && count?.type === 'integer' && Number(count.text) === args.length
		&& args.length >= 3 && args.every((arg) => arg.type === 'string' || arg.type === 'identifier');
}

utils.callInterceptors.push((node, parent, p2b) => {
	const callee = node.children[0];
	if (callee?.type !== 'attribute' || callee.children?.[2]?.text !== 'format' || isTextJoinFormat(node)) return null;
	return p2b.untranslatableExpression(node);
});

// The shared `print(x)` translation (ast_communication.js) removes every quote
// from the text of its argument. A string is translated from its content, but
// an argument kept as code is written from that text: `print("{:.1f}".format(v))`
// would give `print(str({:.1f}.format(v)))`. Give such an argument its text back.
function hasEscapedText(node) {
	return (node.children || []).some((child) => child.type === 'string'
		&& child.children?.[1]?.children?.some((part) => part.type === 'escape_sequence'));
}
function isValueThenNewlines(node) {
	const [value, operator, text] = node.children || [];
	const parts = text?.type === 'string' ? text.children?.[1]?.children : null;
	return node.children.length === 3 && operator?.type === '+' && value?.type !== 'binary_operator'
		&& parts?.length > 0 && parts.every((part) => part.type === 'escape_sequence' && part.text === '\\n');
}
const sharedPrint = utils.prototypeBlocks.print;
if (typeof sharedPrint === 'function') {
	utils.prototypeBlocks.print = function (type, fields, values, mutations, statementsNode, statement) {
		// The shared translation reads a text with an escape sequence in a join as
		// lines to add after the value (`print(x + '\n')`) and drops the rest of
		// the join: `print('a\tb' + str(n))` became `print(str(n) + '\n')`. Any
		// other join is printed as it is.
		const joined = statementsNode?.length === 1 && statementsNode[0]?.type === 'binary_operator' ? statementsNode[0] : null;
		if (joined && hasEscapedText(joined) && !isValueThenNewlines(joined)) {
			return {
				type: 'communication_serialWrite',
				fields: {},
				values: { TEXT: null },
				mutations: { newlines: false },
				statementsNode: { TEXT: joined },
				statement: null,
			};
		}
		const argument = statementsNode?.length === 1 && statementsNode[0]?.type !== 'string' ? statementsNode[0] : null;
		const text = argument?.text;
		const block = sharedPrint.call(this, type, fields, values, mutations, statementsNode, statement);
		if (argument && typeof text === 'string') argument.text = text;
		return block;
	};
}

utils.binaryExpressionInterceptors.push((node, p2b) => {
	// A comparison block is binary. Keep chained comparisons as Python so
	// each middle operand is evaluated once and later operands short-circuit.
	// Always in parentheses, once: a parenthesized source already set the flag of the core.
	if (node.type === 'comparison_operator' && node.children.length > 3) {
		return p2b.untranslatableExpression({ ...node, text: `(${node.text})`, parenthesized: false });
	}
	// Integer quotient: a dedicated block.
	if (node.children?.[1]?.text === '//') {
		const [left, right] = p2b.binaryOperands(node);
		return {
			type: 'math_steami_intDivide',
			fields: {},
			values: { A: null, B: null },
			mutations: null,
			statementsNode: { A: left, B: right },
			statement: null,
		};
	}
	return null;
});

// Parenthesized comparisons, boolean operations and negations are operands of
// the arithmetic and logic blocks (ast.unparse writes `a and (not b)`).
utils.binaryOperandTypes.push('comparison_operator', 'boolean_operator', 'not_operator');

// `try: ... finally:` (e.g. turning the LED off) uses the finally option of the try block.
utils.translateFinallyClause = true;

// The global block holds one name: `global temp, hum` kept only the last one
// (`global hum`). A statement with several names stays code.
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineGlobalBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineGlobalBlockType');
	if (typeof generic === 'function' && !generic.steamiKeepsAllNames) {
		const keepsAllNames = function (node, ...rest) {
			const names = (node.children || []).filter((child) => child.type === 'identifier');
			return names.length > 1 ? this.untranslatableBlock(node) : generic.call(this, node, ...rest);
		};
		keepsAllNames.steamiKeepsAllNames = true;
		p2b.determineGlobalBlockType = keepsAllNames;
	}
}

// The shared translation moves every import to the head of the program and
// leaves `pass` in its place: an import inside a try, an if or a with lost its
// protection (`except ImportError` no longer caught it). An import below the
// top level stays code, where it is (steamicc/interfaces#192).
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineImportBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineImportBlockType');
	if (typeof generic === 'function' && !generic.steamiKeepsNestedImports) {
		const keepsNestedImports = function (node, ...rest) {
			return node.start?.column > 0 ? this.untranslatableBlock(node) : generic.call(this, node, ...rest);
		};
		keepsNestedImports.steamiKeepsNestedImports = true;
		p2b.determineImportBlockType = keepsNestedImports;
	}
}

// The procedure blocks hold plain parameter names: `def f(r, s=3):` came back
// as `def f(r):` and a call `f(1)` that worked raised a TypeError. A function
// with another kind of parameter (default value, annotation, *args, **kwargs,
// a lone * or /) stays code, with its calls (steamicc/interfaces#193).
const PLAIN_PARAMETER_TOKENS = new Set(['identifier', '(', ')', ',', 'comment']);
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineFunctionBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineFunctionBlockType');
	if (typeof generic === 'function' && !generic.steamiKeepsParameterForms) {
		const keepsParameterForms = function (node, ...rest) {
			const parameters = node.children?.find((child) => child.type === 'parameters');
			const plain = (parameters?.children || []).every((child) => PLAIN_PARAMETER_TOKENS.has(child.type));
			return plain ? generic.call(this, node, ...rest) : this.untranslatableBlock(node);
		};
		keepsParameterForms.steamiKeepsParameterForms = true;
		p2b.determineFunctionBlockType = keepsParameterForms;
	}
}

// The text of a Python string literal: each escape sequence is the character it
// stands for, so that the text generator writes it back once (`'\n'`, not `'\\n'`).
const PYTHON_SIMPLE_ESCAPES = { '\n': '', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t', v: '\v' };
function decodePythonEscapes(text) {
	return text.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|[0-7]{1,3}|[\s\S])/g, (escape, code) => {
		if (/^[xuU]/.test(code) && code.length > 1) return String.fromCodePoint(parseInt(code.slice(1), 16));
		if (/^[0-7]+$/.test(code)) return String.fromCodePoint(parseInt(code, 8));
		return code in PYTHON_SIMPLE_ESCAPES ? PYTHON_SIMPLE_ESCAPES[code] : escape;
	});
}

// A plain string literal keeps the quote characters of its text: the generic
// conversion removes every quote, so "l'ecran" would become "lecran" and the
// code regenerated by the blocks would differ from the program.
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineStringLiteralBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineStringLiteralBlockType');
	if (typeof generic === 'function' && !generic.steamiKeepsQuotes) {
		const keepsQuotes = function (node, ...rest) {
			const result = generic.call(this, node, ...rest);
			// Line breaks alone between texts joined with + (steamicc/interfaces#164): the
			// « saut de ligne » block is written "\n" and the join adds str() around it;
			// the text block is written '\n', as the program wrote it.
			const joined = result?.type === 'text_newline' && rest[0]?.type === 'binary_operator'
				&& rest[0].children?.[1]?.type === '+';
			const escapedPlain = result?.type === 'untranslatable_expression';
			if ((result?.type !== 'text' && !joined && !escapedPlain) || node.is_exec) return result;
			const parts = node.children || [];
			const start = parts.find((c) => c.type === 'string_start')?.text || '';
			const end = parts.find((c) => c.type === 'string_end')?.text || '';
			if (!/^("|')$/.test(start) || end !== start) return result;
			if (!parts.every((c) => ['string_start', 'string_content', 'string_end', 'escape_sequence'].includes(c.type))) return result;
			// The text between the quotes, read from the parts: the generic print
			// conversion removes the quotes from node.text itself, so slicing it
			// would lose the first and last characters ('no result' -> 'o resul').
			const inner = parts.filter((c) => c.type === 'string_content' || c.type === 'escape_sequence')
				.map((c) => c.text).join('');
			if (joined || escapedPlain) {
				return { type: 'text', fields: { TEXT: decodePythonEscapes(inner) }, values: {}, mutations: null,
					statementsNode: null, statement: null };
			}
			result.fields = { ...result.fields, TEXT: decodePythonEscapes(inner) };
			return result;
		};
		keepsQuotes.steamiKeepsQuotes = true;
		p2b.determineStringLiteralBlockType = keepsQuotes;
	}
}

// The colour constants of steami_screen that the program imports by their name
// (`from steami_screen import RED, WHITE`) and does not bind otherwise.
function importedScreenColors(code) {
	const names = new Set();
	// Names an import of steami_screen binds to something else (`GREEN as RED`).
	const aliased = new Set();
	const text = String(code || '');
	const importRe = /^from\s+steami_screen\s+import\s+(\([^)]*\)|[^\n]+)/gm;
	for (const match of text.matchAll(importRe)) {
		const parsed = parseFromImport(match[0].replace(/\s*\n\s*/g, ' '), ['steami_screen']);
		for (const { name, bound } of parsed?.names || []) {
			if (name !== bound) aliased.add(bound);
			else if (STEAMI_SCREEN_COLORS.has(name)) names.add(name);
		}
	}
	for (const name of aliased) names.delete(name);
	for (const name of [...names]) {
		const word = escapeRegExp(name);
		const rebound = [
			// an assignment, also of several names: `RED = ...`, `a, RED = ...`
			new RegExp(`^\\s*([\\w.]+\\s*,\\s*)*${word}\\s*(,\\s*[\\w.]+\\s*)*(=(?!=)|[-+*/%]=)`, 'm'),
			new RegExp(`\\bdef\\s+\\w+\\s*\\([^)]*\\b${word}\\b`),
			new RegExp(`\\bfor\\s+[^\\n]*\\b${word}\\b[^\\n]*\\bin\\b`),
			new RegExp(`\\b(global|import|as)\\s+[^\\n]*\\b${word}\\b`),
		];
		const withoutImports = text.replace(importRe, '');
		if (rebound.some((re) => re.test(withoutImports))) names.delete(name);
	}
	return names;
}

// A colour constant imported from steami_screen is the colour block: it writes
// the same name and imports it again (steamicc/interfaces#151).
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineIdentifierBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineIdentifierBlockType');
	if (typeof generic === 'function' && !generic.steamiScreenColors) {
		const screenColors = function (node, ...rest) {
			if (STEAMI_SCREEN_COLORS.has(node?.text) && importedScreenColors(this.code).has(node.text)) {
				markSteamiUsed();
				return makeBlock('display_steami_screenColor', { COLOR: node.text });
			}
			return generic.call(this, node, ...rest);
		};
		screenColors.steamiScreenColors = true;
		p2b.determineIdentifierBlockType = screenColors;
	}
}

// Methods whose colour argument has a block input, with the position of the
// colour among their positional arguments.
const STEAMI_SCREEN_COLOR_POSITION = { rect: 4, circle: 3, triangle: 6, line: 4, text: 2, value: 4, gauge: 3 };

function namedChildren(node) {
	return (node?.children || []).filter((c) => c.isNamed !== false && !['(', ')', '[', ']', ',', 'comment'].includes(c.type));
}

// The tuples of the program that are colours, by position (`row:column`): the
// colour arguments of the drawings, and the tuples a colour name holds. A name
// holds colours when the program draws with it (directly, through a for loop
// over it, or one of its items), and a list holds colours when one of its items
// is a colour. The value of such a name counts as a whole: a tuple, a branch
// of a conditional value, the items of a list.
function screenColorTuples(p2b) {
	const code = String(p2b?.code || '');
	if (p2b._steamiColorTuples?.code === code) return p2b._steamiColorTuples.tuples;
	const tuples = new Set();
	p2b._steamiColorTuples = { code, tuples };
	let tree = null;
	try {
		tree = p2b.parserTS?.parse(code);
	} catch (e) {
		tree = null;
	}
	if (!tree) return tuples;
	const constants = importedScreenColors(code);
	const screens = new Set(['steami_screen']);
	for (const m of code.matchAll(/^\s*([A-Za-z_]\w*)\s*=\s*(?:steami\.|steami_screen\.)?Screen\(/gm)) screens.add(m[1]);
	const all = [];
	const walk = (node) => {
		all.push(node);
		for (const child of node.children || []) walk(child);
	};
	walk(tree.rootNode);
	const key = (n) => `${n.startPosition.row}:${n.startPosition.column}`;
	const unwrap = (n) => {
		while (n?.type === 'parenthesized_expression') n = namedChildren(n)[0];
		return n;
	};
	// The colour arguments of the drawings.
	const colorArgs = [];
	for (const node of all) {
		if (node.type !== 'call') continue;
		const fn = node.children?.[0];
		const args = node.children?.find((c) => c.type === 'argument_list');
		if (fn?.type !== 'attribute' || !args) continue;
		const [receiver, , method] = fn.children || [];
		if (!screens.has(receiver?.text) || !Object.hasOwn(STEAMI_SCREEN_COLOR_POSITION, method?.text)) continue;
		const items = namedChildren(args);
		const keyword = items.find((a) => a.type === 'keyword_argument' && a.children?.[0]?.text === 'color');
		const positional = items.filter((a) => a.type !== 'keyword_argument');
		const color = keyword ? keyword.children[keyword.children.length - 1] : positional[STEAMI_SCREEN_COLOR_POSITION[method.text]];
		if (color) colorArgs.push(color);
	}
	// Assignments `name = value` and loops `for name in sequence`.
	const assigned = new Map();
	const loops = [];
	for (const node of all) {
		if (node.type === 'assignment' && node.children?.[0]?.type === 'identifier') {
			const value = node.children[node.children.length - 1];
			if (!assigned.has(node.children[0].text)) assigned.set(node.children[0].text, []);
			assigned.get(node.children[0].text).push(value);
		} else if (node.type === 'for_statement' && node.children?.[1]?.type === 'identifier') {
			loops.push({ target: node.children[1].text, sequence: unwrap(node.children[3]) });
		}
	}
	const colorNames = new Set(constants);
	const colorLists = new Set();
	// The leaves of a colour value: itself, the branches of a conditional value.
	const leaves = (n) => {
		n = unwrap(n);
		if (n?.type === 'conditional_expression') {
			const parts = namedChildren(n);
			return [...leaves(parts[0]), ...leaves(parts[2])];
		}
		return n ? [n] : [];
	};
	const colorValues = [];
	const addColor = (n) => {
		for (const leaf of leaves(n)) {
			if (leaf.type === 'tuple') tuples.add(key(leaf));
			else if (leaf.type === 'identifier') colorNames.add(leaf.text);
			else if (leaf.type === 'subscript' && leaf.children?.[0]?.type === 'identifier') colorLists.add(leaf.children[0].text);
		}
	};
	colorArgs.forEach(addColor);
	for (let changed = true; changed;) {
		const before = tuples.size + colorNames.size + colorLists.size;
		for (const { target, sequence } of loops) {
			if (colorNames.has(target) && sequence?.type === 'identifier') colorLists.add(sequence.text);
		}
		for (const [name, values] of assigned) {
			for (const value of values) {
				if (colorNames.has(name)) addColor(value);
				const list = unwrap(value);
				if (list?.type !== 'list') continue;
				const items = namedChildren(list);
				const holdsColor = items.some((i) => (i.type === 'identifier' && colorNames.has(i.text)) || tuples.has(key(i)));
				if (holdsColor) colorLists.add(name);
				if (colorLists.has(name)) items.forEach(addColor);
			}
		}
		changed = tuples.size + colorNames.size + colorLists.size !== before;
	}
	tree.delete?.();
	return tuples;
}

// An RGB tuple is the RGB colour block where the program uses it as a colour:
// three numbers from 0 to 255, or, given to the colour input of a drawing, any
// three numeric items. Other tuples stay code.
{
	const p2b = window.Python2Blocks;
	const generic = p2b?.determineTupleBlockType;
	if (typeof generic !== 'function') warnMissingOverride('determineTupleBlockType');
	if (typeof generic === 'function' && !generic.steamiScreenColors) {
		const rgb = function (node, ...rest) {
			const items = (node?.children || []).filter((c) => !['(', ')', ',', 'comment'].includes(c.type));
			const byte = (c) => c.type === 'integer' && /^\d+$/.test(c.text) && Number(c.text) <= 255;
			const isRgb = items.length === 3 && (node.steamiScreenColor
				? items.every((c) => STEAMI_RGB_ITEM_TYPES.has(c.type))
				: items.every(byte) && node.start && screenColorTuples(this).has(`${node.start.row}:${node.start.column}`));
			if (isRgb) {
				return makeBlock('display_steami_screenColorRgb', {}, { R: items[0], G: items[1], B: items[2] });
			}
			return generic.call(this, node, ...rest);
		};
		rgb.steamiScreenColors = true;
		p2b.determineTupleBlockType = rgb;
	}
}
