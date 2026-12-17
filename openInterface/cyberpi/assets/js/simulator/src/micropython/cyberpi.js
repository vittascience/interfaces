// CyberPi - cyberpi module

const $builtinmodule = function (name) {

	const cyberpi = {};

	cyberpi.__name__ = new Sk.builtin.str('cyberpi');

	const led = new Sk.misceval.buildClass(cyberpi, function ($gbl, $loc) {

		const LED_COUNT = 5;

		$loc.__init__ = new Sk.builtin.func(function (self) {
			self.name = 'led';
			self.LEDS = [];
			self.brightness = 1;
			let html = '<div class="row cyberpi-builtin-led_module_rub">';
			for (var i = 0; i < LED_COUNT; i++) {
				html += '<div class="cyberpi-builtin-led-block cyberpi-rgb-leds" style="background-color:#000000;"></div>';
				self.LEDS.push([50, 50, 50]);
			}
			html += "</div>";
			$('#cyberpi-builtin-led_value').html(html);
		});

		const showLED = function (self) {
			for (var i = 0; i < LED_COUNT; i++) {
				if (typeof self.LEDS[i] === 'object') {
					const color = self.LEDS[i];
					$(".cyberpi-rgb-leds").eq(i).css("background-color", "rgb(" + color[0] + "," + color[1] + "," + color[2] + ")");
					$(".cyberpi-rgb-leds").eq(i).css("opacity", self.brightness);
					// The board is an SVG document loaded in the #board-viewer object
					const viewer = document.getElementById('board-viewer');
					const boardLed = viewer && viewer.contentDocument ? viewer.contentDocument.getElementById('cyberpi-led' + i) : null;
					if (boardLed) {
						boardLed.style.fill = "rgb(" + color[0] + "," + color[1] + "," + color[2] + ")";
						boardLed.style.opacity = self.brightness;
					}
				}
			}
		};

		const on = function (self, r, g, b, id) {
			Sk.builtin.pyCheckArgsLen("on", arguments.length, 4, 5);
			Sk.builtin.pyCheckType("r", "int or float", Sk.builtin.checkNumber(r));
			Sk.builtin.pyCheckType("g", "int or float", Sk.builtin.checkNumber(g));
			Sk.builtin.pyCheckType("b", "int or float", Sk.builtin.checkNumber(b));
			if (id.v == "all") {
				for (var i = 0; i < LED_COUNT; i++) {
					self.LEDS[i] = [r.v, g.v, b.v];
				}
			} else {
				self.LEDS[id.v - 1] = [r.v, g.v, b.v];
			}
			showLED(self);
			return Sk.builtin.none();
		};
		on.co_varnames = ['self', 'r', 'g', 'b', 'id'];
		on.$defaults = [new Sk.builtin.str("all")];

		$loc.on = new Sk.builtin.func(on);

		const off = function (self, id) {
			if (id.v == "all") {
				for (var i = 0; i < LED_COUNT; i++) {
					self.LEDS[i] = [0, 0, 0];
				}
			} else {
				self.LEDS[id.v - 1] = [0, 0, 0];
			}
			showLED(self);
			return Sk.builtin.none();
		};
		off.co_varnames = ['self', 'id'];
		off.$defaults = [new Sk.builtin.str("all")];

		$loc.off = new Sk.builtin.func(off);

		const play = function (self, name) {
			Sk.builtin.pyCheckArgsLen("play", arguments.length, 1, 2);
			Sk.builtin.pyCheckType("name", "str", Sk.builtin.checkString(name));
			if (name.v == 'flash_red') {
				return new Sk.misceval.promiseToSuspension(new Promise(async function (resolve) {
					self.brightness = 1;
					on(self, new Sk.builtin.int_(255), new Sk.builtin.int_(0), new Sk.builtin.int_(0), new Sk.builtin.str("all"));
					await sleep_ms(150);
					self.brightness = 0.5;
					showLED(self);
					await sleep_ms(100);
					self.brightness = 0.1;
					showLED(self);
					await sleep_ms(150);
					self.brightness = 0.5;
					showLED(self);
					await sleep_ms(150);
					self.brightness = 1;
					showLED(self);
					await sleep_ms(100);
					self.brightness = 0.5;
					showLED(self);
					await sleep_ms(150);
					self.brightness = 1;
					showLED(self);
					resolve(Sk.builtin.none());
				}));
			}
			return Sk.builtin.none();
		};

		play.co_varnames = ['self', 'name'];
		play.$defaults = [Sk.builtin.none()];

		$loc.play = new Sk.builtin.func(play);

		const move = function (self, step) {
			Sk.builtin.pyCheckArgsLen("move", arguments.length, 1, 2);
			Sk.builtin.pyCheckType("step", "int", Sk.builtin.checkInt(step));
			for (var i = 0; i < Math.abs(step.v); i++) {
				if (step.v > 0) {
					self.LEDS = [self.LEDS.pop()].concat(self.LEDS);
				} else {
					self.LEDS.push(self.LEDS.shift());
				}
			}
			showLED(self);
			return Sk.builtin.none();
		};

		move.co_varnames = ['self', 'step'];
		move.$defaults = [new Sk.builtin.int_(1)];

		$loc.move = new Sk.builtin.func(move);

		const set_bri = function (self, brightness) {
			Sk.builtin.pyCheckArgsLen("set_bri", arguments.length, 2, 2);
			Sk.builtin.pyCheckType("brightness", "int or float", Sk.builtin.checkInt(brightness));
			self.brightness = brightness.v / 100;
			showLED(self);
			return Sk.builtin.none();
		};

		set_bri.co_varnames = ['self', 'brightness'];
		set_bri.$defaults = [];

		$loc.set_bri = new Sk.builtin.func(set_bri);

		const get_bri = function (self) {
			Sk.builtin.pyCheckArgsLen("get_bri", arguments.length, 1, 1);
			return new Sk.builtin.int_(self.brightness * 100);
		};

		get_bri.co_varnames = ['self'];
		get_bri.$defaults = [];

		$loc.get_bri = new Sk.builtin.func(get_bri);

		const COLORS = {
			r: [255, 0, 0], red: [255, 0, 0], o: [255, 128, 0], orange: [255, 128, 0], y: [255, 255, 0], yellow: [255, 255, 0],
			g: [0, 255, 0], green: [0, 255, 0], c: [0, 255, 255], cyan: [0, 255, 255], b: [0, 0, 255], blue: [0, 0, 255],
			p: [128, 0, 255], purple: [128, 0, 255], w: [255, 255, 255], white: [255, 255, 255], k: [0, 0, 0], black: [0, 0, 0]
		};

		$loc.show = new Sk.builtin.func(function (self, colors) {
			String(Sk.ffi.remapToJs(colors)).trim().split(/\s+/).slice(0, LED_COUNT).forEach((color, i) => {
				self.LEDS[i] = COLORS[color.toLowerCase()] || [0, 0, 0];
			});
			showLED(self);
			return Sk.builtin.none();
		});

		$loc.add_bri = new Sk.builtin.func(function (self, brightness) {
			self.brightness = Math.max(0, Math.min(1, self.brightness + Sk.ffi.remapToJs(brightness) / 100));
			showLED(self);
			return Sk.builtin.none();
		});

	}, "_led_o", []);

	cyberpi.led = new led();
	cyberpi.led.tp$init([]);

	// State shared with the event module and kept across the objects of this module
	const sim = Simulator.Mosaic.specific.cyberpi = Simulator.Mosaic.specific.cyberpi || {};
	sim.events = { start: [], press: {}, receive: {}, motion: {}, threshold: [], wifi_broadcast: {} };

	const toJs = (value) => (value === undefined || Sk.builtin.checkNone(value)) ? null : Sk.ffi.remapToJs(value);

	/**
	 * Build a Python object whose methods are JS functions receiving converted arguments.
	 * @param {string} className
	 * @param {Object} methods {name: [function, argNames, defaults]}
	 */
	const makeObject = function (className, methods) {
		const cls = Sk.misceval.buildClass(cyberpi, function ($gbl, $loc) {
			for (const [name, [fn, argNames, defaults]] of Object.entries(methods)) {
				const method = function (self) {
					const result = fn.apply(null, Array.prototype.slice.call(arguments, 1).map(toJs));
					if (result instanceof Sk.misceval.Suspension) return result;
					return result === undefined || result === null ? Sk.builtin.none.none$ : Sk.ffi.remapToPy(result);
				};
				method.co_varnames = ['self', ...(argNames || [])];
				// The index of the mBuild modules is optional (1 by default)
				const allDefaults = !defaults?.length && argNames?.[argNames.length - 1] == 'index' ? [1] : (defaults || []);
				method.$defaults = allDefaults.map((value) => value === null ? Sk.builtin.none.none$ : Sk.ffi.remapToPy(value));
				$loc[name] = new Sk.builtin.func(method);
			}
		}, className, []);
		const object = new cls();
		object.tp$init([]);
		return object;
	};

	const getBoard = function () {
		const viewer = document.getElementById('board-viewer');
		return viewer ? viewer.contentDocument : null;
	};

	// --- Screen (128 x 128 px) ---

	const SCREEN_SIZE = 128;
	const screen = {
		mode: null,
		brush: [255, 255, 255],
		fontSize: 16,
		consoleLines: [],
		labels: {},
		lineData: [],
		lineStep: 1,
		bars: [],
		table: {}
	};

	const getScreenContext = function () {
		const board = getBoard();
		if (!board) return null;
		let canvas = board.getElementById('cyberpi-screen-canvas');
		if (!canvas) {
			const area = board.getElementById('rectangle_white');
			if (!area) return null;
			const svgNS = 'http://www.w3.org/2000/svg';
			const foreignObject = board.createElementNS(svgNS, 'foreignObject');
			for (const attribute of ['x', 'y', 'width', 'height']) {
				foreignObject.setAttribute(attribute, area.getAttribute(attribute));
			}
			canvas = board.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
			canvas.id = 'cyberpi-screen-canvas';
			canvas.width = SCREEN_SIZE * 2;
			canvas.height = SCREEN_SIZE * 2;
			canvas.setAttribute('style', 'width:100%;height:100%;display:block;');
			foreignObject.appendChild(canvas);
			area.parentNode.appendChild(foreignObject);
		}
		const ctx = canvas.getContext('2d');
		ctx.setTransform(2, 0, 0, 2, 0, 0);
		return ctx;
	};

	const rgb = (color) => `rgb(${color[0]},${color[1]},${color[2]})`;

	const wrapText = function (ctx, text, width) {
		const lines = [];
		for (const paragraph of String(text).split('\n')) {
			let line = '';
			for (const char of paragraph) {
				if (line && ctx.measureText(line + char).width > width) {
					lines.push(line);
					line = '';
				}
				line += char;
			}
			lines.push(line);
		}
		return lines;
	};

	const renderScreen = function () {
		const ctx = getScreenContext();
		if (!ctx) return;
		ctx.fillStyle = '#000000';
		ctx.fillRect(0, 0, SCREEN_SIZE, SCREEN_SIZE);
		ctx.textBaseline = 'top';
		switch (screen.mode) {
			case 'console': {
				const rows = [];
				for (const line of screen.consoleLines) {
					ctx.font = line.size + 'px sans-serif';
					for (const text of wrapText(ctx, line.text, SCREEN_SIZE)) {
						rows.push({ text, size: line.size, color: line.color });
					}
				}
				// Keep the last rows which fit in the screen (scrolling)
				let height = 0;
				let first = rows.length;
				while (first > 0 && height + rows[first - 1].size <= SCREEN_SIZE) {
					height += rows[--first].size;
				}
				let y = 0;
				for (const row of rows.slice(first)) {
					ctx.font = row.size + 'px sans-serif';
					ctx.fillStyle = rgb(row.color);
					ctx.textAlign = 'left';
					ctx.fillText(row.text, 0, y);
					y += row.size;
				}
				break;
			}
			case 'label': {
				for (const label of Object.values(screen.labels)) {
					ctx.font = label.size + 'px sans-serif';
					ctx.fillStyle = rgb(label.color);
					ctx.textAlign = label.align;
					ctx.textBaseline = label.baseline;
					ctx.fillText(label.text, label.x, label.y);
				}
				break;
			}
			case 'linechart': {
				ctx.strokeStyle = rgb(screen.brush);
				ctx.lineWidth = 1.5;
				ctx.beginPath();
				const start = Math.max(0, screen.lineData.length - Math.floor(SCREEN_SIZE / screen.lineStep) - 1);
				screen.lineData.slice(start).forEach((point, i) => {
					const x = i * screen.lineStep;
					const y = SCREEN_SIZE - point.value / 100 * SCREEN_SIZE;
					if (i == 0) ctx.moveTo(x, y);
					else ctx.lineTo(x, y);
				});
				ctx.stroke();
				break;
			}
			case 'barchart': {
				const bars = screen.bars.slice(-8);
				const width = SCREEN_SIZE / Math.max(bars.length, 1);
				bars.forEach((bar, i) => {
					const height = bar.value / 100 * SCREEN_SIZE;
					ctx.fillStyle = rgb(bar.color);
					ctx.fillRect(i * width + 1, SCREEN_SIZE - height, width - 2, height);
				});
				break;
			}
			case 'table': {
				const cells = Object.values(screen.table);
				const rows = Math.max(1, ...cells.map((cell) => cell.row));
				const cols = Math.max(1, ...cells.map((cell) => cell.col));
				const cellWidth = SCREEN_SIZE / cols;
				const cellHeight = SCREEN_SIZE / rows;
				ctx.strokeStyle = '#888888';
				ctx.lineWidth = 0.5;
				for (let i = 0; i <= rows; i++) {
					ctx.beginPath(); ctx.moveTo(0, i * cellHeight); ctx.lineTo(SCREEN_SIZE, i * cellHeight); ctx.stroke();
				}
				for (let j = 0; j <= cols; j++) {
					ctx.beginPath(); ctx.moveTo(j * cellWidth, 0); ctx.lineTo(j * cellWidth, SCREEN_SIZE); ctx.stroke();
				}
				ctx.textAlign = 'center';
				ctx.textBaseline = 'middle';
				ctx.font = Math.min(12, cellHeight * 0.6) + 'px sans-serif';
				for (const cell of cells) {
					ctx.fillStyle = rgb(cell.color);
					ctx.fillText(cell.text, (cell.col - 0.5) * cellWidth, (cell.row - 0.5) * cellHeight, cellWidth - 2);
				}
				break;
			}
			case 'sprites':
				renderSprites(ctx);
				break;
		}
	};

	// Like on the CyberPi, the screen shows one page at a time: changing of page clears the screen
	const setScreenMode = function (mode) {
		if (screen.mode !== mode) {
			screen.mode = mode;
			screen.consoleLines = [];
			screen.labels = {};
			screen.lineData = [];
			screen.bars = [];
			screen.table = {};
		}
	};

	const addConsoleText = function (text, newline) {
		setScreenMode('console');
		const last = screen.consoleLines[screen.consoleLines.length - 1];
		if (last && !last.closed && last.size == screen.fontSize) {
			last.text += String(text);
		} else {
			screen.consoleLines.push({ text: String(text), size: screen.fontSize, color: screen.brush.slice() });
		}
		const current = screen.consoleLines[screen.consoleLines.length - 1];
		if (newline) current.closed = true;
		screen.consoleLines = screen.consoleLines.slice(-50);
		renderScreen();
	};

	cyberpi.console = makeObject('console', {
		print: [(text) => addConsoleText(text, false), ['message']],
		println: [(text) => addConsoleText(text, true), ['message']],
		set_font: [(size) => { screen.fontSize = size; }, ['size'], [16]],
		clear: [() => { screen.consoleLines = []; renderScreen(); }]
	});

	const LABEL_POSITIONS = {
		top_left: [0, 0, 'left', 'top'],
		top_mid: [64, 0, 'center', 'top'],
		top_right: [128, 0, 'right', 'top'],
		mid_left: [0, 64, 'left', 'middle'],
		center: [64, 64, 'center', 'middle'],
		mid_right: [128, 64, 'right', 'middle'],
		bottom_left: [0, 128, 'left', 'bottom'],
		bottom_mid: [64, 128, 'center', 'bottom'],
		bottom_right: [128, 128, 'right', 'bottom']
	};

	cyberpi.display = makeObject('display', {
		show_label: [(message, size, x, y, index) => {
			setScreenMode('label');
			const position = typeof x === 'string' ? (LABEL_POSITIONS[x] || LABEL_POSITIONS.center) : [x || 0, y || 0, 'left', 'top'];
			// Like the board: 8 labels, index 0 to 7.
			const labelIndex = Math.max(0, Math.min(7, parseInt(index) || 0));
			screen.labels[labelIndex] = {
				text: String(message), size: size || 16, color: screen.brush.slice(),
				x: position[0], y: position[1], align: position[2], baseline: position[3]
			};
			renderScreen();
		}, ['message', 'size', 'x', 'y', 'index'], [16, 'center', null, 0]],
		clear: [() => { setScreenMode(null); renderScreen(); }],
		rotate_to: [(angle) => {
			const ctx = getScreenContext();
			if (ctx) ctx.canvas.style.transform = 'rotate(' + (-angle) + 'deg)';
		}, ['angle']],
		off: [() => { setScreenMode(null); renderScreen(); }],
		set_brush: [(r, g, b) => { screen.brush = [r, g, b]; }, ['r', 'g', 'b']]
	});

	cyberpi.linechart = makeObject('linechart', {
		add: [(data) => {
			setScreenMode('linechart');
			screen.lineData.push({ value: Math.max(0, Math.min(100, data)) });
			screen.lineData = screen.lineData.slice(-SCREEN_SIZE - 1);
			renderScreen();
		}, ['data']],
		set_step: [(step) => { screen.lineStep = Math.max(1, step); renderScreen(); }, ['step']],
		clear: [() => { screen.lineData = []; renderScreen(); }]
	});

	cyberpi.barchart = makeObject('barchart', {
		add: [(data) => {
			setScreenMode('barchart');
			screen.bars.push({ value: Math.max(0, Math.min(100, data)), color: screen.brush.slice() });
			screen.bars = screen.bars.slice(-8);
			renderScreen();
		}, ['data']],
		clear: [() => { screen.bars = []; renderScreen(); }]
	});

	cyberpi.table = makeObject('table', {
		add: [(row, col, data) => {
			setScreenMode('table');
			screen.table[row + '_' + col] = { row, col, text: String(data), color: screen.brush.slice() };
			renderScreen();
		}, ['row', 'col', 'data']],
		clear: [() => { screen.table = {}; renderScreen(); }]
	});

	// --- Buttons and joystick ---

	const BUTTONS = ['a', 'b', 'up', 'down', 'left', 'right', 'middle'];
	const controller = { pressed: {}, count: {} };
	BUTTONS.forEach((button) => controller.count[button] = 0);

	const isPressed = function (button) {
		switch (button) {
			case 'any_direction':
				return ['up', 'down', 'left', 'right', 'middle'].some((b) => controller.pressed[b]);
			case 'any_button':
				return ['a', 'b'].some((b) => controller.pressed[b]);
			case 'any':
				return BUTTONS.some((b) => controller.pressed[b]);
			default:
				return !!controller.pressed[button];
		}
	};

	const pressButton = function (button, element) {
		controller.pressed[button] = true;
		controller.count[button]++;
		if (element) element.style.opacity = 0.6;
		for (const [name, handlers] of Object.entries(sim.events.press)) {
			if (isPressed(name)) handlers.forEach((handler) => sim.runHandler(handler));
		}
	};

	const releaseButtons = function () {
		controller.pressed = {};
		const board = getBoard();
		if (board) board.querySelectorAll('#buton_square, #buton_play, #buton_circle').forEach((element) => element.style.opacity = '');
	};

	// Listeners of the board are attached once and dispatch to the module of the current run
	sim.onBoardPress = function (event) {
		const board = getBoard();
		const target = event.target;
		if (target.closest('#buton_square')) return pressButton('a', board.getElementById('buton_square'));
		if (target.closest('#buton_play')) return pressButton('b', board.getElementById('buton_play'));
		const joystick = target.closest('#buton_circle');
		if (joystick) {
			const svg = joystick.ownerSVGElement;
			const point = svg.createSVGPoint();
			point.x = event.clientX;
			point.y = event.clientY;
			const p = point.matrixTransform(svg.getScreenCTM().inverse());
			const dx = p.x - 177.33;
			const dy = p.y - 227.25;
			let button = 'middle';
			if (Math.hypot(dx, dy) > 35) {
				button = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
			}
			pressButton(button, board.getElementById('buton_circle'));
		}
	};
	sim.onBoardRelease = releaseButtons;
	const board = getBoard();
	if (board && !board.cyberpiListeners) {
		board.cyberpiListeners = true;
		board.addEventListener('mousedown', (event) => sim.onBoardPress(event));
		board.addEventListener('mouseup', () => sim.onBoardRelease());
		board.addEventListener('mouseleave', () => sim.onBoardRelease());
		board.querySelectorAll('#buton_square, #buton_play, #buton_circle').forEach((element) => element.style.cursor = 'pointer');
	}

	cyberpi.controller = makeObject('controller', {
		is_press: [(button) => isPressed(button), ['name']],
		get_count: [(button) => controller.count[button] || 0, ['name']],
		reset_count: [(button) => {
			if (controller.count[button] !== undefined) controller.count[button] = 0;
			else BUTTONS.forEach((b) => controller.count[b] = 0);
		}, ['name']]
	});

	// --- Events (handlers are registered by the event module) ---

	cyberpi.broadcast = new Sk.builtin.func(function (message) {
		const handlers = sim.events.receive[Sk.ffi.remapToJs(message)] || [];
		handlers.forEach((handler) => sim.runHandler(handler));
		return Sk.builtin.none.none$;
	});

	// --- Sensors ---

	cyberpi.get_bri = new Sk.builtin.func(function () {
		return new Sk.builtin.int_(Simulator.getSliderValue('cyberpi-lightsensor'));
	});

	const get_loudness = function (mode) {
		return new Sk.builtin.int_(Simulator.getSliderValue('cyberpi-loudness'));
	};
	get_loudness.co_varnames = ['mode'];
	get_loudness.$defaults = [new Sk.builtin.str('maximum')];
	cyberpi.get_loudness = new Sk.builtin.func(get_loudness);

	// --- System ---

	cyberpi.get_battery = new Sk.builtin.func(() => new Sk.builtin.int_(100));
	cyberpi.get_mac_address = new Sk.builtin.func(() => new Sk.builtin.str('000000000000'));
	cyberpi.get_ble = new Sk.builtin.func(() => new Sk.builtin.str('Makeblock_LE_00000'));
	cyberpi.get_language = new Sk.builtin.func(() => new Sk.builtin.str('english'));
	// Name returned by a CyberPi on an mBot2 (checked on the board, firmware 44.01.011)
	cyberpi.get_shield = new Sk.builtin.func(() => new Sk.builtin.str('mbot2'));
	cyberpi.get_extra_battery = new Sk.builtin.func(() => new Sk.builtin.int_(100));
	cyberpi.get_name = new Sk.builtin.func(() => new Sk.builtin.str('cyberpi'));
	cyberpi.get_firmware_version = new Sk.builtin.func(() => new Sk.builtin.str('44.01.011'));

	cyberpi.stop_all = new Sk.builtin.func(function () {
		Simulator.stop();
		return Sk.builtin.none.none$;
	});
	// The current script waits forever: the event handlers keep running, like on the CyberPi
	cyberpi.stop_this = new Sk.builtin.func(() => Sk.misceval.promiseToSuspension(new Promise(() => { })));
	// ponytail: no-op in the simulator, handlers already running are not interrupted
	cyberpi.stop_other = new Sk.builtin.func(() => Sk.builtin.none.none$);

	// --- Motion sensing (sliders of the mosaic) ---

	const slider = (id, suffix = '') => Number(Simulator.getSliderValue('cyberpi-' + id, suffix)) || 0;
	const TILT = 15;
	const motion = { yawOffset: 0, rotation: { x: 0, y: 0, z: 0 }, lastTime: Date.now() };

	// The rotation angles are the angular speeds of the gyroscope summed over time
	sim.updateRotation = function () {
		const now = Date.now();
		for (const axis of ['x', 'y', 'z']) motion.rotation[axis] += slider('gyro', '_' + axis) * (now - motion.lastTime) / 1000;
		motion.lastTime = now;
	};

	// ponytail: the waving direction of the board is not documented, here 0° = right, 90° = up, 180° = left, -90° = down
	const isWave = (center) => {
		const delta = Math.abs(((slider('wave', '_angle') - center + 540) % 360) - 180);
		return slider('wave', '_speed') > 20 && delta <= 45;
	};
	sim.motions = {
		tiltforward: () => slider('motion', '_pitch') < -TILT,
		tiltback: () => slider('motion', '_pitch') > TILT,
		tiltleft: () => slider('motion', '_roll') < -TILT && slider('motion', '_roll') > TILT - 180,
		tiltright: () => slider('motion', '_roll') > TILT && slider('motion', '_roll') < 180 - TILT,
		faceup: () => Math.abs(slider('motion', '_roll')) < TILT && Math.abs(slider('motion', '_pitch')) < TILT,
		facedown: () => Math.abs(slider('motion', '_roll')) > 180 - TILT,
		stand: () => slider('motion', '_pitch') > 90 - TILT,
		handstand: () => slider('motion', '_pitch') < TILT - 90,
		shake: () => slider('shake') > 20,
		waveup: () => isWave(90),
		wavedown: () => isWave(-90),
		waveleft: () => isWave(180),
		waveright: () => isWave(0),
		freefall: () => slider('freefall', '_v') > 0,
		clockwise: () => slider('gyro', '_z') < -30,
		anticlockwise: () => slider('gyro', '_z') > 30
	};
	for (const [name, test] of Object.entries(sim.motions)) {
		cyberpi['is_' + name] = new Sk.builtin.func(() => new Sk.builtin.bool(test()));
	}

	const wrapAngle = (angle) => ((angle + 540) % 360) - 180;
	const value = (fn) => new Sk.builtin.func(() => Sk.ffi.remapToPy(fn()));
	cyberpi.get_pitch = value(() => Math.round(slider('motion', '_pitch')));
	cyberpi.get_roll = value(() => Math.round(slider('motion', '_roll')));
	cyberpi.get_yaw = value(() => Math.round(wrapAngle(slider('motion', '_yaw') - motion.yawOffset)));
	cyberpi.reset_yaw = value(() => { motion.yawOffset = slider('motion', '_yaw'); });
	cyberpi.get_shakeval = value(() => Math.round(slider('shake')));
	cyberpi.get_wave_angle = value(() => Math.round(slider('wave', '_angle')));
	cyberpi.get_wave_speed = value(() => Math.round(slider('wave', '_speed')));
	const axisFunction = (fn) => {
		const method = (axis) => Sk.ffi.remapToPy(fn(Sk.ffi.remapToJs(axis)));
		method.co_varnames = ['axis'];
		method.$defaults = [new Sk.builtin.str('all')];
		return new Sk.builtin.func(method);
	};
	cyberpi.get_acc = axisFunction((axis) => roundFloat(slider('acc', '_' + axis), 2));
	cyberpi.get_gyro = axisFunction((axis) => Math.round(slider('gyro', '_' + axis)));
	cyberpi.get_rotation = axisFunction((axis) => {
		sim.updateRotation();
		return Math.round(motion.rotation[axis] || 0);
	});
	cyberpi.reset_rotation = axisFunction((axis) => {
		sim.updateRotation();
		for (const a of axis == 'all' ? ['x', 'y', 'z'] : [axis]) motion.rotation[a] = 0;
		return null;
	});

	// --- Timer (seconds since the start or the last reset) ---

	sim.timerStart = Date.now();
	sim.getTimer = () => (Date.now() - sim.timerStart) / 1000;
	cyberpi.timer = makeObject('timer', {
		get: [() => roundFloat(sim.getTimer(), 2)],
		reset: [() => { sim.timerStart = Date.now(); }]
	});

	// Values compared by event.greater_than() and event.smaller_than()
	sim.thresholdValues = {
		microphone: () => slider('loudness'),
		light_sensor: () => slider('lightsensor'),
		shake_val: () => slider('shake'),
		timer: () => sim.getTimer()
	};

	// --- Audio ---

	const audio = { volume: 50, tempo: 60, oscillator: null };

	const getAudioContext = function () {
		if (!Simulator.audioContext || Simulator.audioContext.state == 'closed') {
			Simulator.audioContext = new (window.AudioContext || window.webkitAudioContext)();
		}
		if (Simulator.audioContext.state == 'suspended') Simulator.audioContext.resume();
		return Simulator.audioContext;
	};

	const stopTone = function () {
		if (audio.oscillator) {
			try { audio.oscillator.stop(); } catch (e) { }
			audio.oscillator = null;
		}
	};

	// Play a tone, for duration ms (or until audio.stop() without duration)
	const startTone = function (frequency, duration, type) {
		stopTone();
		if (!frequency || frequency <= 0) return;
		const ctx = getAudioContext();
		const gain = ctx.createGain();
		gain.gain.value = audio.volume / 100 * 0.2;
		gain.connect(ctx.destination);
		const oscillator = ctx.createOscillator();
		oscillator.type = type || 'square';
		oscillator.frequency.value = frequency;
		oscillator.connect(gain);
		oscillator.start();
		if (duration) oscillator.stop(ctx.currentTime + duration / 1000);
		audio.oscillator = oscillator;
	};

	const playAndWait = function (frequency, duration, type) {
		startTone(frequency, duration, type);
		return Simulator.sleep_ms(duration);
	};

	const beatToMs = (beat) => beat * 60000 / audio.tempo;

	// Short melodies standing for the preset sounds of the CyberPi
	const SOUNDS = {
		hi: [523, 784], bye: [784, 523], yeah: [659, 880], wow: [440, 880], laugh: [880, 784, 880, 784],
		hum: [330, 330], sad: [440, 392, 349], sigh: [392, 330], annoyed: [220, 196], angry: [196, 175],
		surprised: [523, 1047], yummy: [659, 784, 659], curious: [523, 659, 784], embarrassed: [392, 440, 392],
		ready: [523, 659, 784, 1047], sprint: [784, 880, 988, 1047]
	};

	cyberpi.audio = makeObject('audio', {
		play: [(sound) => {
			const notes = SOUNDS[sound] || [660];
			notes.forEach((frequency, i) => setTimeout(() => startTone(frequency, 120), i * 130));
		}, ['music_name']],
		play_until: [(sound) => {
			const notes = SOUNDS[sound] || [660];
			notes.forEach((frequency, i) => setTimeout(() => startTone(frequency, 120), i * 130));
			return Simulator.sleep_ms(notes.length * 130);
		}, ['music_name']],
		play_tone: [(frequency, t) => {
			if (t === null) {
				startTone(frequency);
				return;
			}
			return playAndWait(frequency, t * 1000);
		}, ['frequency', 't'], [null]],
		// piano sound of the note field (field_note.js), as the piano sample of the CyberPi, else a square wave
		play_music: [(note, beat) => {
			if (!window.FieldNote) return playAndWait(440 * Math.pow(2, (note - 69) / 12), beatToMs(beat));
			window.FieldNote.play(note, getAudioContext(), audio.volume / 100, beatToMs(beat) / 1000);
			return Simulator.sleep_ms(beatToMs(beat));
		}, ['note', 'beat']],
		play_drum: [(type, beat) => {
			// sound of the drum list of the block (field_drum_dropdown.js), else a short low or high hit, then wait for the whole beat
			if (window.FieldDrumDropdown?.DRUMS[type]) window.FieldDrumDropdown.play(type, getAudioContext(), audio.volume / 100);
			else startTone(type == 'bass-drum' ? 60 : 200, Math.min(80, beatToMs(beat)), 'triangle');
			return Simulator.sleep_ms(beatToMs(beat));
		}, ['type', 'beat']],
		record: [() => { }],
		stop_record: [() => { }],
		play_record: [() => { }],
		play_record_until: [() => { }],
		stop: [() => stopTone()],
		set_vol: [(volume) => { audio.volume = Math.max(0, Math.min(100, volume)); }, ['val']],
		add_vol: [(volume) => { audio.volume = Math.max(0, Math.min(100, audio.volume + volume)); }, ['val']],
		get_vol: [() => audio.volume],
		set_tempo: [(tempo) => { audio.tempo = Math.max(6, Math.min(600, tempo)); }, ['pct']],
		add_tempo: [(tempo) => { audio.tempo = Math.max(6, Math.min(600, audio.tempo + tempo)); }, ['pct']],
		get_tempo: [() => audio.tempo]
	});

	// --- WiFi ---

	const wifi = { connected: false, broadcast: Object.create(null) };

	cyberpi.wifi = makeObject('wifi', {
		connect: [() => { wifi.connected = true; }, ['ssid', 'password']],
		is_connect: [() => wifi.connected],
		disconnect: [() => { wifi.connected = false; }],
		reconnect: [() => { wifi.connected = true; }]
	});

	cyberpi.wifi_broadcast = makeObject('wifi_broadcast', {
		set: [(name, value) => {
			wifi.broadcast[name] = value;
			// ponytail: the simulator has one board, it receives its own LAN broadcasts
			(sim.events.wifi_broadcast[name] || []).forEach((handler) => sim.runHandler(handler));
		}, ['message', 'val'], [0]],
		get: [(name) => wifi.broadcast[name] !== undefined ? wifi.broadcast[name] : 0, ['message']]
	});
	cyberpi.mesh_broadcast = cyberpi.wifi_broadcast;
	cyberpi.mesh = makeObject('mesh', { start_with_mode: [() => { }] });

	// --- Sprites, background and drawing (screen page 'sprites') ---

	const SPRITE_FONT = 16;
	const stage = { background: [0, 0, 0], autorender: true, list: [] };
	const pen = { x: 64, y: 64, angle: 90, size: 1, color: [255, 255, 255], down: false, speed: 5, strokes: [] };
	const ANCHORS = {
		top_left: [0, 0], top_mid: [0.5, 0], top_right: [1, 0], mid_left: [0, 0.5], center: [0.5, 0.5],
		mid_right: [1, 0.5], bottom_left: [0, 1], bottom_mid: [0.5, 1], bottom_right: [1, 1]
	};
	const toColor = (r, g, b) => typeof r == 'string' ? (NAMED_COLORS[r.toLowerCase()] || [255, 255, 255]) : [r, g, b];

	// ponytail: the QR code of the simulator only looks like one (no QR library in the interface)
	const qrModules = function (text) {
		const size = 21;
		let hash = 0;
		for (const char of String(text)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
		const finder = (x, y) => [[0, 0], [size - 7, 0], [0, size - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
		const finderOn = (x, y) => { const dx = x % (size - 7), dy = y % (size - 7), m = Math.max(Math.abs(dx - 3), Math.abs(dy - 3)); return m != 2; };
		return Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => {
			if (finder(x, y)) return finderOn(x < 7 ? x : x - (size - 7), y < 7 ? y : y - (size - 7));
			hash = (hash * 1103515245 + 12345) >>> 0;
			return (hash >> 16) % 2 == 1;
		}));
	};

	// Size of the content of a sprite, before its scale (getScreenContext() resets the transform of the canvas:
	// the rendering gives its context)
	const spriteSize = function (sprite, ctx = getScreenContext()) {
		if (sprite.kind == 'text') {
			if (ctx) ctx.font = SPRITE_FONT + 'px sans-serif';
			return [ctx ? ctx.measureText(sprite.text).width : sprite.text.length * 8, SPRITE_FONT];
		}
		if (sprite.kind == 'qr') return [sprite.qr.length * 2, sprite.qr.length * 2];
		if (sprite.kind == 'pixel') return [sprite.width, sprite.height];
		return [SCREEN_SIZE, SCREEN_SIZE];
	};

	// Box of the sprite on the screen (rotation ignored)
	const spriteBox = function (sprite) {
		const [w, h] = spriteSize(sprite).map((v) => v * sprite.size / 100);
		if (sprite.kind == 'sketch') {
			const points = sprite.strokes.flatMap((st) => [[st.x1, st.y1], [st.x2, st.y2]]);
			if (!points.length) return null;
			const k = sprite.size / 100;
			const xs = points.map((p) => sprite.x + (p[0] - 64) * k), ys = points.map((p) => sprite.y + (p[1] - 64) * k);
			return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
		}
		const [ax, ay] = ANCHORS[sprite.align] || ANCHORS.center;
		return [sprite.x - w * ax, sprite.y - h * ay, sprite.x + w * (1 - ax), sprite.y + h * (1 - ay)];
	};

	const drawStrokes = function (ctx, strokes, color) {
		ctx.lineCap = 'round';
		for (const st of strokes) {
			ctx.strokeStyle = rgb(color || st.color);
			ctx.lineWidth = st.size;
			ctx.beginPath();
			ctx.moveTo(st.x1, st.y1);
			ctx.lineTo(st.x2, st.y2);
			ctx.stroke();
		}
	};

	const renderSprites = function (ctx) {
		ctx.fillStyle = rgb(stage.background);
		ctx.fillRect(0, 0, SCREEN_SIZE, SCREEN_SIZE);
		drawStrokes(ctx, pen.strokes);
		for (const sprite of stage.list) {
			if (!sprite.visible) continue;
			ctx.save();
			ctx.translate(sprite.x, sprite.y);
			ctx.rotate((sprite.direction - 90) * Math.PI / 180);
			ctx.scale(sprite.size / 100 * (sprite.mirrorY ? -1 : 1), sprite.size / 100 * (sprite.mirrorX ? -1 : 1));
			if (sprite.kind == 'sketch') {
				ctx.translate(-64, -64);
				drawStrokes(ctx, sprite.strokes, sprite.color);
			} else {
				const [w, h] = spriteSize(sprite, ctx);
				const [ax, ay] = ANCHORS[sprite.align] || ANCHORS.center;
				ctx.translate(-w * ax, -h * ay);
				if (sprite.kind == 'text') {
					ctx.font = SPRITE_FONT + 'px sans-serif';
					ctx.textAlign = 'left';
					ctx.textBaseline = 'top';
					ctx.fillStyle = rgb(sprite.color || [255, 255, 255]);
					ctx.fillText(sprite.text, 0, 0);
				} else if (sprite.kind == 'pixel') {
					// 0: transparent pixel, set_color() colours the other pixels
					sprite.pixels.forEach((pixel, i) => {
						if (!pixel || i >= sprite.width * sprite.height) return;
						ctx.fillStyle = sprite.color ? rgb(sprite.color) : '#' + pixel.toString(16).padStart(6, '0');
						ctx.fillRect(i % sprite.width, Math.floor(i / sprite.width), 1, 1);
					});
				} else {
					ctx.fillStyle = '#ffffff';
					ctx.fillRect(-2, -2, w + 4, h + 4);
					ctx.fillStyle = rgb(sprite.color || [0, 0, 0]);
					sprite.qr.forEach((row, y) => row.forEach((on, x) => { if (on) ctx.fillRect(x * 2, y * 2, 2, 2); }));
				}
			}
			ctx.restore();
		}
	};

	// The sprites change on the screen at once with the automatic rendering, else with screen.render()
	const updateStage = function () {
		setScreenMode('sprites');
		if (stage.autorender) renderScreen();
	};

	const spriteClass = Sk.misceval.buildClass(cyberpi, function ($gbl, $loc) {
		$loc.__init__ = new Sk.builtin.func(function (self) {
			self.sprite = { kind: 'text', text: '', x: 64, y: 64, direction: 90, size: 100, align: 'center', visible: true, color: null, mirrorX: false, mirrorY: false };
			stage.list.push(self.sprite);
			updateStage();
			return Sk.builtin.none.none$;
		});
		const method = function (name, fn, argNames = [], defaults = []) {
			const m = function (self, ...args) {
				const result = fn(self.sprite, ...args.map(toJs));
				updateStage();
				return result === undefined || result === null ? Sk.builtin.none.none$ : Sk.ffi.remapToPy(result);
			};
			m.co_varnames = ['self', ...argNames];
			m.$defaults = defaults.map((value) => Sk.ffi.remapToPy(value));
			$loc[name] = new Sk.builtin.func(m);
		};
		method('draw_text', (sp, text) => { sp.kind = 'text'; sp.text = String(text); }, ['text']);
		method('draw_QR', (sp, text) => { sp.kind = 'qr'; sp.qr = qrModules(text); }, ['content']);
		$loc.draw_qrcode = $loc.draw_QR;
		method('draw_sketch', (sp) => { sp.kind = 'sketch'; sp.strokes = pen.strokes.slice(); });
		method('draw_pixel', (sp, pixels, width, height) => {
			sp.kind = 'pixel'; sp.pixels = Array.from(pixels, Number); sp.width = width; sp.height = height;
		}, ['pixel', 'x_size', 'y_size'], [16, 16]);
		method('move_x', (sp, step) => { sp.x += step; }, ['step']);
		method('move_y', (sp, step) => { sp.y += step; }, ['step']);
		method('move_to', (sp, x, y) => { sp.x = x; sp.y = y; }, ['x', 'y']);
		method('move_random', (sp) => { sp.x = Math.floor(Math.random() * 128); sp.y = Math.floor(Math.random() * 128); });
		method('rotate', (sp, angle) => { sp.direction += angle; }, ['angle']);
		method('rotate_to', (sp, angle) => { sp.direction = angle; }, ['angle'], [90]);
		method('set_size', (sp, size) => { sp.size = size; }, ['size'], [100]);
		method('set_align', (sp, align) => { sp.align = align; }, ['align_point'], ['center']);
		method('set_color', (sp, r, g, b) => { sp.color = toColor(r, g, b); }, ['r', 'g', 'b'], [0, 0]);
		method('close_color', (sp) => { sp.color = null; });
		method('mirror', (sp, axis) => { if (axis == 'x') sp.mirrorX = !sp.mirrorX; else sp.mirrorY = !sp.mirrorY; }, ['axis']);
		method('show', (sp) => { sp.visible = true; });
		method('hide', (sp) => { sp.visible = false; });
		method('delete', (sp) => { stage.list = stage.list.filter((other) => other !== sp); });
		const moveLayer = (sp, index) => {
			stage.list = stage.list.filter((other) => other !== sp);
			stage.list.splice(Math.max(0, Math.min(stage.list.length, index)), 0, sp);
		};
		method('z_up', (sp, step) => moveLayer(sp, stage.list.indexOf(sp) + step), ['step'], [1]);
		method('z_down', (sp, step) => moveLayer(sp, stage.list.indexOf(sp) - step), ['step'], [1]);
		method('z_max', (sp) => moveLayer(sp, stage.list.length));
		method('z_min', (sp) => moveLayer(sp, 0));
		method('get_x', (sp) => Math.round(sp.x));
		method('get_y', (sp) => Math.round(sp.y));
		method('get_rotation', (sp) => ((Math.round(sp.direction) + 540) % 360) - 180);
		method('get_xsize', (sp) => sp.size);
		method('get_ysize', (sp) => sp.size);
		method('get_align', (sp) => sp.align);
		$loc.is_touch = new Sk.builtin.func(function (self, other) {
			const box = spriteBox(self.sprite);
			if (!box || !self.sprite.visible) return Sk.builtin.bool.false$;
			if (Sk.builtin.checkString(other)) {
				return new Sk.builtin.bool(box[0] <= 0 || box[1] <= 0 || box[2] >= SCREEN_SIZE - 1 || box[3] >= SCREEN_SIZE - 1);
			}
			const otherBox = other.sprite && other.sprite.visible ? spriteBox(other.sprite) : null;
			return new Sk.builtin.bool(!!otherBox && box[0] <= otherBox[2] && otherBox[0] <= box[2] && box[1] <= otherBox[3] && otherBox[1] <= box[3]);
		});
	}, 'sprite', []);
	cyberpi.sprite = spriteClass;

	const screenObject = {
		fill: [(r, g, b) => { stage.background = toColor(r, g, b); updateStage(); }, ['r', 'g', 'b'], [0, 0]],
		render: [() => { setScreenMode('sprites'); renderScreen(); }],
		enable_autorender: [() => { stage.autorender = true; updateStage(); }],
		disable_autorender: [() => { stage.autorender = false; }],
		get_color: [(x, y) => {
			const ctx = getScreenContext();
			if (!ctx) return 0;
			const [r, g, b] = ctx.getImageData(Math.round(x) * 2, Math.round(y) * 2, 1, 1).data;
			return (r << 16) + (g << 8) + b;
		}, ['x', 'y']]
	};
	// cyberpi.background and cyberpi.screen are the same object on the board
	cyberpi.screen = cyberpi.background = makeObject('screen', screenObject);

	// Pen of the drawing: angle 90 is to the right, the angles turn clockwise
	const penMoveTo = function (x, y) {
		if (pen.down) pen.strokes.push({ x1: pen.x, y1: pen.y, x2: x, y2: y, color: pen.color.slice(), size: pen.size });
		pen.x = x;
		pen.y = y;
		updateStage();
	};
	const penForward = function (step) {
		const radians = (pen.angle - 90) * Math.PI / 180;
		penMoveTo(pen.x + step * Math.cos(radians), pen.y + step * Math.sin(radians));
	};
	cyberpi.sketch = makeObject('sketch', {
		start: [() => { pen.down = true; }],
		end: [() => { pen.down = false; }],
		clear: [() => { pen.strokes = []; updateStage(); }],
		set_speed: [(speed) => { pen.speed = speed; }, ['speed']],
		set_color: [(r, g, b) => { pen.color = toColor(r, g, b); }, ['r', 'g', 'b'], [0, 0]],
		set_size: [(size) => { pen.size = Math.max(1, size); }, ['size']],
		cw: [(angle) => { pen.angle += angle; }, ['angle']],
		ccw: [(angle) => { pen.angle -= angle; }, ['angle']],
		set_angle: [(angle) => { pen.angle = angle; }, ['angle']],
		move: [(step) => penForward(step), ['step']],
		move_x: [(step) => penMoveTo(pen.x + step, pen.y), ['step']],
		move_y: [(step) => penMoveTo(pen.x, pen.y + step), ['step']],
		move_to: [(x, y) => penMoveTo(x, y), ['x', 'y']],
		// Arc drawn with short segments, its center on the right of the pen
		circle: [(radius, angle) => {
			const steps = Math.max(1, Math.ceil(Math.abs(angle) / 10));
			const turn = angle / steps;
			const length = 2 * Math.abs(radius) * Math.sin(Math.abs(turn) * Math.PI / 360);
			for (let i = 0; i < steps; i++) {
				pen.angle += turn / 2;
				penForward(length);
				pen.angle += turn / 2;
			}
		}, ['r', 'angle'], [360]],
		get_x: [() => Math.round(pen.x)],
		get_y: [() => Math.round(pen.y)],
		get_size: [() => pen.size],
		get_angle: [() => ((Math.round(pen.angle) % 360) + 360) % 360],
		is_start: [() => pen.down]
	});

	// --- mBuild modules (cyberpi.<module>): inputs from the sliders of the mosaic, outputs shown in its modules ---
	// ponytail: one module of each type, the index of the mBuild chain is ignored

	// ids of the mosaic modules: mbuild-<module> with '-' instead of '_'
	const mbuildId = (name) => 'mbuild-' + name.replace(/_/g, '-');
	const mb = (name, suffix = '') => Number(Simulator.getSliderValue(mbuildId(name), suffix)) || 0;
	const showModule = (name, html) => $('#' + mbuildId(name) + '_value').html(html);
	const NAMED_COLORS = {
		r: [255, 0, 0], red: [255, 0, 0], o: [255, 128, 0], orange: [255, 128, 0], y: [255, 255, 0], yellow: [255, 255, 0],
		g: [0, 255, 0], green: [0, 255, 0], c: [0, 255, 255], cyan: [0, 255, 255], b: [0, 0, 255], blue: [0, 0, 255],
		p: [128, 0, 255], purple: [128, 0, 255], w: [255, 255, 255], white: [255, 255, 255], k: [0, 0, 0], black: [0, 0, 0]
	};
	const toRgb = (r, g, b) => typeof r == 'string' ? (NAMED_COLORS[r.toLowerCase()] || [0, 0, 0]) : [r, g || 0, b || 0];
	const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));
	const dot = (c, size = 14) => `<span style="display:inline-block;width:${size}px;height:${size}px;margin:1px;border-radius:50%;border:1px solid #888;background-color:rgb(${c.join(',')})"></span>`;
	const nearestColor = (rgb) => Object.entries(NAMED_COLORS).filter(([name]) => name.length > 1)
		.reduce((best, [name, ref]) => {
			const d = Math.hypot(rgb[0] - ref[0], rgb[1] - ref[1], rgb[2] - ref[2]);
			return d < best.d ? { name, d } : best;
		}, { name: null, d: Infinity }).name;
	const I = ['index'];

	// Counters of the button, PIR and magnetic sensors: the rising edges of their sliders
	const counters = { button: 0, pir: 0, magnetic_sensor: 0 };
	const lastStates = {};
	clearInterval(Simulator.intervals['cyberpi-mbuild']);
	Simulator.intervals['cyberpi-mbuild'] = setInterval(() => {
		for (const name of Object.keys(counters)) {
			const state = mb(name, '_v') > 0;
			if (state && lastStates[name] === false) counters[name]++;
			lastStates[name] = state;
		}
	}, 50);
	const counted = (name, extra) => makeObject(name, {
		get_count: [() => counters[name], I],
		reset_count: [() => { counters[name] = 0; }, I],
		...extra
	});
	cyberpi.button = counted('button', { is_press: [() => mb('button', '_v') > 0, I] });
	cyberpi.pir = counted('pir', { is_detect: [() => mb('pir', '_v') > 0, I] });
	cyberpi.magnetic_sensor = counted('magnetic_sensor', { is_detect: [() => mb('magnetic_sensor', '_v') > 0, I] });

	for (const name of ['light_sensor', 'sound_sensor', 'slider', 'ultrasonic', 'ranging_sensor', 'soil_sensor', 'temp_sensor']) {
		cyberpi[name] = makeObject(name, { get: [() => mb(name), I] });
	}
	cyberpi.flame_sensor = makeObject('flame_sensor', { get: [() => mb('flame_sensor'), I], is_detect: [() => mb('flame_sensor') > 50, I] });
	cyberpi.mq2 = makeObject('mq2', {
		get: [() => mb('mq2'), I],
		is_detect: [(level) => mb('mq2') > (level == 'low' ? 60 : 30), ['level', 'index'], ['high', 1]]
	});
	cyberpi.humiture = makeObject('humiture', { get_temp: [() => mb('humiture', '_temp'), I], get_humidity: [() => mb('humiture', '_humidity'), I] });

	const angle = { offset: 0 };
	cyberpi.angle_sensor = makeObject('angle_sensor', {
		get: [() => mb('angle_sensor', '_angle') - angle.offset, I],
		get_speed: [() => mb('angle_sensor', '_speed'), I],
		is_clockwise: [() => mb('angle_sensor', '_speed') > 5, I],
		is_anticlockwise: [() => mb('angle_sensor', '_speed') < -5, I],
		reset: [() => { angle.offset = mb('angle_sensor', '_angle'); }, I]
	});
	cyberpi.joystick = makeObject('joystick', {
		get_x: [() => mb('joystick', '_x'), I],
		get_y: [() => mb('joystick', '_y'), I],
		is_up: [() => mb('joystick', '_y') > 50, I],
		is_down: [() => mb('joystick', '_y') < -50, I],
		is_left: [() => mb('joystick', '_x') < -50, I],
		is_right: [() => mb('joystick', '_x') > 50, I]
	});
	cyberpi.multi_touch = makeObject('multi_touch', {
		is_touch: [(ch) => mb('multi_touch', '_v') > 0 && (ch == 'any' || mb('multi_touch', '_v') == ch), ['ch', 'index'], ['any', 1]],
		reset: [() => { }, ['level', 'index'], ['middle', 1]]
	});

	const dualRgb = (ch) => ['r', 'g', 'b'].map((c) => mb('dual_rgb_sensor', '_' + c + (ch == 2 ? 2 : 1)));
	const light = (rgb) => Math.round((0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 * 100);
	cyberpi.dual_rgb_sensor = makeObject('dual_rgb_sensor', {
		is_color: [(color, ch) => nearestColor(dualRgb(ch)) == color, ['color', 'ch', 'index'], ['white', 1, 1]],
		get_red: [(ch) => dualRgb(ch)[0], ['ch', 'index'], [1, 1]],
		get_green: [(ch) => dualRgb(ch)[1], ['ch', 'index'], [1, 1]],
		get_blue: [(ch) => dualRgb(ch)[2], ['ch', 'index'], [1, 1]],
		get_light: [(ch) => light(dualRgb(ch)), ['ch', 'index'], [1, 1]],
		get_gray_level: [(ch) => light(dualRgb(ch)), ['ch', 'index'], [1, 1]],
		set_led: [() => { }, ['color', 'index'], ['white', 1]],
		off_led: [() => { }, I]
	});

	const motionOffsets = { x: 0, y: 0, z: 0 };
	const motionAngles = () => ({ x: mb('motion_sensor', '_roll'), y: mb('motion_sensor', '_pitch'), z: mb('motion_sensor', '_yaw') });
	cyberpi.motion_sensor = makeObject('motion_sensor', {
		is_shake: [() => mb('motion_sensor', '_shake') > 20, I],
		is_tiltleft: [() => mb('motion_sensor', '_roll') < -15, I],
		is_tiltright: [() => mb('motion_sensor', '_roll') > 15, I],
		is_tiltup: [() => mb('motion_sensor', '_pitch') > 15, I],
		is_tiltdown: [() => mb('motion_sensor', '_pitch') < -15, I],
		is_faceup: [() => Math.abs(mb('motion_sensor', '_roll')) < 15 && Math.abs(mb('motion_sensor', '_pitch')) < 15, I],
		is_facedown: [() => Math.abs(mb('motion_sensor', '_roll')) > 165, I],
		get_roll: [() => mb('motion_sensor', '_roll'), I],
		get_pitch: [() => mb('motion_sensor', '_pitch'), I],
		get_yaw: [() => mb('motion_sensor', '_yaw'), I],
		get_shakeval: [() => mb('motion_sensor', '_shake'), I],
		// Gravity seen by the accelerometer at the angles of the sliders
		get_accel: [(axis) => {
			const roll = degToRad(mb('motion_sensor', '_roll'));
			const pitch = degToRad(mb('motion_sensor', '_pitch'));
			return roundFloat({ x: 9.8 * Math.sin(roll), y: 9.8 * Math.sin(pitch), z: -9.8 * Math.cos(roll) * Math.cos(pitch) }[axis] || 0, 1);
		}, ['axis', 'index']],
		get_gyro: [() => 0, ['axis', 'index']],
		get_rotation: [(axis) => Math.round((motionAngles()[axis] || 0) - motionOffsets[axis]), ['axis', 'index']],
		reset_rotation: [(axis) => {
			for (const a of axis == 'all' ? ['x', 'y', 'z'] : [axis]) motionOffsets[a] = motionAngles()[a];
		}, ['axis', 'index'], ['all', 1]]
	});

	const science = (suffix) => mb('science', suffix);
	cyberpi.science = makeObject('science', {
		humiture_get_temp: [() => science('_temp'), I],
		humiture_get_humidity: [() => science('_humidity'), I],
		soil_get: [() => science('_soil'), I],
		soil_get_resistance: [() => science('_soil') > 0 ? Math.round(1000 / science('_soil')) : 0, I],
		soil_get_adc_value: [() => science('_soil') > 0, I],
		mq2_get: [() => science('_gas'), I],
		mq2_is_active: [() => science('_gas') > 50, I],
		mq2_on: [() => { }, ['threshold', 'index'], [0.5, 1]],
		mq2_off: [() => { }, I],
		flame_get: [() => science('_flame'), I],
		flame_is_active: [() => science('_flame') > 50, I],
		atmos_get: [() => science('_pressure'), I],
		atmos_get_altitude: [() => Math.round(44330 * (1 - Math.pow(science('_pressure') / 1013.25, 0.1903))), I],
		compass_get: [(axis) => Math.round({ x: 50 * Math.cos(degToRad(science('_angle'))), y: 50 * Math.sin(degToRad(science('_angle'))), z: 0 }[axis] || 0), ['axis', 'index']],
		compass_get_angle: [() => science('_angle'), I],
		compass_reset: [() => { }, ['switch', 'index']],
		compass_is_active: [() => science('_magnet') > 0, I],
		pir_is_active: [() => science('_pir') > 0, I],
		touch_get_resistance: [() => science('_touch') > 0 ? 50 : 0, I],
		touch_get_adc_value: [() => science('_touch') > 0, I]
	});

	// Smart camera: the sliders give the block of color or the barcode seen and its position
	const camera = { kp: 0.5, vectorAngle: 0 };
	const cam = (suffix) => mb('smart_camera', suffix);
	const seen = (target, id) => cam(target == 'label' ? '_label' : '_sign') == id;
	const coordinate = (axis) => cam(axis == 'y' ? '_y' : '_x');
	const AREAS = {
		middle: () => Math.abs(cam('_x') - 160) < 60 && Math.abs(cam('_y') - 120) < 40,
		up: () => cam('_y') < 80, down: () => cam('_y') > 160, left: () => cam('_x') < 107, right: () => cam('_x') > 213
	};
	const diffSpeed = (target) => [(id, axis, value) => seen(target, id) ? Math.max(-100, Math.min(100, Math.round(camera.kp * (value - coordinate(axis))))) : 0, ['id', 'axis', 'axis_val', 'index']];
	const isLock = (target) => [(id, axis, value) => seen(target, id) && Math.abs(coordinate(axis) - value) < 20, ['id', 'axis', 'axis_val', 'index']];
	const ifSeen = (target, suffix) => [(id) => seen(target, id) ? cam(suffix) : 0, ['id', 'index']];
	cyberpi.smart_camera = makeObject('smart_camera', {
		set_mode: [() => { }, ['mode', 'index'], ['color', 1]],
		learn: [() => { }, ['sign', 't', 'index'], [1, 'until_button', 1]],
		detect_sign: [(id) => seen('sign', id), ['sign', 'index']],
		detect_sign_location: [(id, location) => seen('sign', id) && (AREAS[location] || (() => false))(), ['sign', 'location', 'index']],
		get_sign_x: ifSeen('sign', '_x'), get_sign_y: ifSeen('sign', '_y'), get_sign_wide: ifSeen('sign', '_w'), get_sign_hight: ifSeen('sign', '_h'),
		open_light: [() => { }, I], close_light: [() => { }, I], reset: [() => { }, I],
		detect_label: [(id) => seen('label', id), ['label', 'index']],
		get_label_x: ifSeen('label', '_x'), get_label_y: ifSeen('label', '_y'),
		set_line: [() => { }, ['mode', 'index'], ['black', 1]],
		detect_cross: [() => cam('_cross') > 0, I],
		get_cross_x: [() => cam('_cross') > 0 ? cam('_x') : 0, I],
		get_cross_y: [() => cam('_cross') > 0 ? cam('_y') : 0, I],
		get_cross_road: [() => cam('_cross'), I],
		get_cross_angle: [(sn) => cam('_cross') >= sn ? Math.round(360 / cam('_cross') * (sn - 1)) - 180 : 0, ['sn', 'index'], [1, 1]],
		get_vector_start_x: [() => 160, I], get_vector_start_y: [() => 239, I],
		get_vector_end_x: [() => cam('_x'), I], get_vector_end_y: [() => cam('_y'), I],
		set_vector_angle: [(value) => { camera.vectorAngle = value; }, ['angle', 'index']],
		get_vector_angle: [() => camera.vectorAngle, I],
		set_kp: [(kp) => { camera.kp = kp; }, ['kp', 'index']],
		get_sign_diff_speed: diffSpeed('sign'), get_label_diff_speed: diffSpeed('label'),
		get_follow_vector_diff_speed: [() => Math.max(-100, Math.min(100, Math.round(camera.kp * (cam('_x') - 160)))), I],
		is_lock_sign: isLock('sign'), is_lock_label: isLock('label')
	});

	// LED matrix 16 x 8
	const matrix = { pixels: Array.from({ length: 16 }, () => Array(8).fill(0)), text: '' };
	const showMatrix = () => showModule('led_matrix', (matrix.text ? '<div>' + $('<div>').text(matrix.text).html() + '</div>' : '') +
		'<div style="display:inline-grid;grid-template-columns:repeat(16,6px);gap:1px;background:#222;padding:2px">' +
		Array.from({ length: 8 }, (_, y) => matrix.pixels.map((col) => `<span style="width:6px;height:6px;background:${col[y] ? '#3fa9f5' : '#444'}"></span>`).join('')).join('') + '</div>');
	const setPixel = (x, y, fn) => {
		if (x >= 0 && x < 16 && y >= 0 && y < 8) matrix.pixels[x][y] = fn(matrix.pixels[x][y]);
		showMatrix();
	};
	const printMatrix = (text) => {
		matrix.text = String(text);
		matrix.pixels.forEach((col) => col.fill(0));
		showMatrix();
	};
	cyberpi.led_matrix = makeObject('led_matrix', {
		show: [(image) => {
			const hex = String(image);
			if (/^[0-9a-f]{32}$/i.test(hex)) {
				matrix.text = '';
				for (let x = 0; x < 16; x++) {
					const column = parseInt(hex.substr(x * 2, 2), 16);
					for (let y = 0; y < 8; y++) matrix.pixels[x][y] = (column >> (7 - y)) & 1;
				}
				showMatrix();
			} else {
				printMatrix(hex);
			}
		}, ['image', 'index'], ['hi', 1]],
		print: [(text) => printMatrix(text), ['message', 'index']],
		print_until_done: [(text) => {
			printMatrix(text);
			return Simulator.sleep_ms(String(text).length * 300);
		}, ['message', 'index']],
		print_at: [(text) => printMatrix(text), ['message', 'x', 'y', 'index']],
		on: [(x, y) => setPixel(x, y, () => 1), ['x', 'y', 'index']],
		off: [(x, y) => setPixel(x, y, () => 0), ['x', 'y', 'index']],
		toggle: [(x, y) => setPixel(x, y, (v) => 1 - v), ['x', 'y', 'index']],
		clear: [() => printMatrix(''), I]
	});

	// RGB LED and LED driver
	const rgbLed = { color: [0, 0, 0] };
	const showRgbLed = () => showModule('rgb_led', dot(rgbLed.color, 28));
	const channelFunctions = (target, show, argNames) => Object.fromEntries(['red', 'green', 'blue'].flatMap((channel, i) => [
		['set_' + channel, [(value, id) => { target(id).forEach((c) => c[i] = clampByte(value)); show(); }, argNames]],
		['add_' + channel, [(value, id) => { target(id).forEach((c) => c[i] = clampByte(c[i] + value)); show(); }, argNames]]
	]));
	cyberpi.rgb_led = makeObject('rgb_led', {
		on: [(r, g, b) => { rgbLed.color = toRgb(r, g, b).map(clampByte); showRgbLed(); }, ['r', 'g', 'b', 'index'], [0, 0, 1]],
		off: [() => { rgbLed.color = [0, 0, 0]; showRgbLed(); }, I],
		...channelFunctions(() => [rgbLed.color], showRgbLed, ['val', 'index']),
		get_red: [() => rgbLed.color[0], I],
		get_green: [() => rgbLed.color[1], I],
		get_blue: [() => rgbLed.color[2], I]
	});
	const DRIVER_LEDS = 12;
	const ledDriver = { leds: Array.from({ length: DRIVER_LEDS }, () => [0, 0, 0]), mode: 'steady' };
	const showLedDriver = () => showModule('led_driver', ledDriver.leds.map((c) => dot(c, 10)).join('') + '<br>' + ledDriver.mode);
	const driverLeds = (id) => id == 'all' || id === null || id === undefined ? ledDriver.leds : [ledDriver.leds[id - 1]].filter(Boolean);
	cyberpi.led_driver = makeObject('led_driver', {
		on: [(r, g, b, id) => { driverLeds(id).forEach((c) => c.splice(0, 3, ...toRgb(r, g, b).map(clampByte))); showLedDriver(); }, ['r', 'g', 'b', 'id', 'index'], [0, 0, 'all', 1]],
		show: [(colors) => {
			String(colors).trim().split(/\s+/).slice(0, DRIVER_LEDS).forEach((color, i) => ledDriver.leds[i] = toRgb(color));
			showLedDriver();
		}, ['color', 'index']],
		off: [(id) => { driverLeds(id).forEach((c) => c.fill(0)); showLedDriver(); }, ['led_id', 'index'], ['all', 1]],
		...channelFunctions(driverLeds, showLedDriver, ['val', 'led_id', 'index']),
		set_mode: [(mode) => { ledDriver.mode = mode; showLedDriver(); }, ['mode', 'index'], ['steady', 1]]
	});

	// Speaker: plays its tone with the audio of the CyberPi
	const speaker = { volume: 50, playing: '' };
	const showSpeaker = () => showModule('speaker', (speaker.playing || '-') + '<br>' + speaker.volume + ' %');
	cyberpi.speaker = makeObject('speaker', {
		play_tone: [(frequency) => {
			speaker.playing = frequency + ' Hz';
			startTone(frequency);
			showSpeaker();
		}, ['freq', 'index']],
		play_music: [(music) => { speaker.playing = '♪ ' + music; showSpeaker(); }, ['music', 'index']],
		play_music_until_done: [(music) => {
			speaker.playing = '♪ ' + music;
			showSpeaker();
			return Simulator.sleep_ms(1000);
		}, ['music', 'index']],
		mute: [() => { speaker.playing = ''; stopTone(); showSpeaker(); }, I],
		set_vol: [(volume) => { speaker.volume = Math.max(0, Math.min(100, volume)); showSpeaker(); }, ['val', 'index']],
		add_vol: [(volume) => { speaker.volume = Math.max(0, Math.min(100, speaker.volume + volume)); showSpeaker(); }, ['val', 'index']],
		get_vol: [() => speaker.volume, I],
		is_play: [() => !!speaker.playing, I]
	});

	// Motor driver, servo driver and smart servo
	const drivers = { motor: 0, servo: 0, released: false };
	const showDriver = (name, text) => showModule(name, text);
	cyberpi.motor_driver = makeObject('motor_driver', {
		set: [(power) => { drivers.motor = Math.max(-100, Math.min(100, power)); showDriver('motor_driver', drivers.motor + ' %'); }, ['power', 'index']],
		add: [(power) => { drivers.motor = Math.max(-100, Math.min(100, drivers.motor + power)); showDriver('motor_driver', drivers.motor + ' %'); }, ['power', 'index']],
		get: [() => drivers.motor, I],
		get_load: [() => Math.abs(drivers.motor) * 5, I],
		stop: [() => { drivers.motor = 0; showDriver('motor_driver', '0 %'); }, I]
	});
	cyberpi.servo_driver = makeObject('servo_driver', {
		set: [(value) => { drivers.servo = Math.max(0, Math.min(180, value)); showDriver('servo_driver', drivers.servo + ' °'); }, ['angle', 'index']],
		add: [(value) => { drivers.servo = Math.max(0, Math.min(180, drivers.servo + value)); showDriver('servo_driver', drivers.servo + ' °'); }, ['angle', 'index']],
		get: [() => drivers.servo, I],
		get_load: [() => 0, I],
		release: [() => { showDriver('servo_driver', drivers.servo + ' ° (released)'); }, I]
	});
	const smartServo = { angle: 0, speed: 0 };
	const showSmartServo = () => showDriver('smart_servo', Math.round(smartServo.angle) + ' °<br>' + smartServo.speed + ' °/s');
	const turnSmartServo = (target, speed) => {
		const duration = Math.abs(target - smartServo.angle) / Math.max(1, 3.6 * Math.abs(speed));
		smartServo.angle = target;
		showSmartServo();
		return Simulator.sleep_ms(duration * 1000);
	};
	cyberpi.smart_servo = makeObject('smart_servo', {
		turn: [(value, speed) => turnSmartServo(smartServo.angle + value, speed), ['angle', 'speed', 'index'], [50, 1]],
		turn_to: [(value, speed) => turnSmartServo(value, speed), ['angle', 'speed', 'index'], [50, 1]],
		run: [(power) => { smartServo.speed = Math.round(power * 3.6); showSmartServo(); }, ['power', 'index']],
		stop: [() => { smartServo.speed = 0; showSmartServo(); }, I],
		get_angle: [() => Math.round(smartServo.angle), I],
		get_speed: [() => smartServo.speed, I],
		release_angle: [() => { }, I],
		lock_angle: [() => { }, I],
		reset: [() => { smartServo.angle = 0; showSmartServo(); }, I]
	});

	// IR transceiver: shows the sent messages, receives nothing
	cyberpi.ir = makeObject('ir', {
		send: [(message) => { showModule('ir', '→ ' + $('<div>').text(String(message)).html()); }, ['message', 'index']],
		send_record: [(record) => { showModule('ir', '→ #' + record); }, ['record_id', 'index']],
		receive: [() => '', I],
		is_receive: [() => false, ['message', 'index']]
	});

	renderScreen();

	return cyberpi;
};
