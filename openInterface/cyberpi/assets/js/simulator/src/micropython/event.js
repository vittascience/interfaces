// CyberPi - event module

const $builtinmodule = function (name) {

	const event = {};

	event.__name__ = new Sk.builtin.str('event');

	// Handlers are shared with the cyberpi module (buttons, broadcast)
	const sim = Simulator.Mosaic.specific.cyberpi = Simulator.Mosaic.specific.cyberpi || {};
	sim.events = { start: [], press: {}, receive: {}, motion: {}, threshold: [], wifi_broadcast: {} };

	// Run a decorated Python function in parallel of the main program, like a thread of the CyberPi
	sim.runHandler = function (handler) {
		if (Simulator.stop_flag || handler.running) return;
		handler.running = true;
		Sk.misceval.asyncToPromise(function () {
			return Sk.misceval.callsimOrSuspendArray(handler.func, []);
		}, { "Sk.debug": (susp) => Simulator.doStep(susp) }).then(function () {
			handler.running = false;
		}, function (error) {
			handler.running = false;
			Simulator.handleError(error);
		});
	};

	const register = function (list, func) {
		Sk.builtin.pyCheckType('func', 'callable', Sk.builtin.checkCallable(func));
		const handler = { func, running: false };
		list.push(handler);
		return handler;
	};

	event.start = new Sk.builtin.func(function (func) {
		const handler = register(sim.events.start, func);
		setTimeout(() => sim.runHandler(handler), 0);
		return func;
	});

	event.is_press = new Sk.builtin.func(function (button) {
		const name = Sk.ffi.remapToJs(button);
		return new Sk.builtin.func(function (func) {
			register(sim.events.press[name] = sim.events.press[name] || [], func);
			return func;
		});
	});

	event.receive = new Sk.builtin.func(function (message) {
		const name = Sk.ffi.remapToJs(message);
		return new Sk.builtin.func(function (func) {
			register(sim.events.receive[name] = sim.events.receive[name] || [], func);
			return func;
		});
	});

	// Decorators with a parameter: @event.receive('name')
	const withParameter = (list) => new Sk.builtin.func(function (message) {
		const name = Sk.ffi.remapToJs(message);
		return new Sk.builtin.func(function (func) {
			register(list[name] = list[name] || [], func);
			return func;
		});
	});
	event.wifi_broadcast = withParameter(sim.events.wifi_broadcast);
	// ponytail: no cloud or upload mode in the simulator, these handlers are never called
	event.upload_broadcast = withParameter({});
	event.cloud_broadcast = withParameter({});

	// Decorators of postures and motions: @event.is_shake
	const MOTIONS = ['tiltforward', 'tiltback', 'tiltleft', 'tiltright', 'faceup', 'facedown', 'shake', 'waveup', 'wavedown', 'waveleft', 'waveright', 'freefall', 'clockwise', 'anticlockwise'];
	for (const motion of MOTIONS) {
		event['is_' + motion] = new Sk.builtin.func(function (func) {
			register(sim.events.motion[motion] = sim.events.motion[motion] || [], func);
			return func;
		});
	}

	// @event.greater_than(50, 'microphone')
	for (const comparison of ['greater_than', 'smaller_than']) {
		event[comparison] = new Sk.builtin.func(function (threshold, type) {
			const condition = { comparison, threshold: Sk.ffi.remapToJs(threshold), type: Sk.ffi.remapToJs(type) };
			return new Sk.builtin.func(function (func) {
				const handler = register(sim.events.threshold, func);
				handler.condition = condition;
				return func;
			});
		});
	}

	// Like on the board, an event header runs when its condition becomes true
	const states = new Map();
	const risingEdge = (key, state) => {
		const previous = states.get(key);
		states.set(key, state);
		return state && previous === false;
	};
	clearInterval(Simulator.intervals['cyberpi-events']);
	Simulator.intervals['cyberpi-events'] = setInterval(function () {
		if (Simulator.stop_flag || !sim.motions) return;
		sim.updateRotation();
		for (const [motion, handlers] of Object.entries(sim.events.motion)) {
			if (risingEdge(motion, sim.motions[motion]())) handlers.forEach((handler) => sim.runHandler(handler));
		}
		for (const handler of sim.events.threshold) {
			const { comparison, threshold, type } = handler.condition;
			const value = sim.thresholdValues[type] ? sim.thresholdValues[type]() : 0;
			if (risingEdge(handler, comparison == 'greater_than' ? value > threshold : value < threshold)) sim.runHandler(handler);
		}
	}, 50);

	return event;
};
