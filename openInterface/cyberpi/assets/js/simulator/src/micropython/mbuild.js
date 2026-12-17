// mbuild - mbuild module

const $builtinmodule = function (name) {

	const mbuild = {};

	mbuild.__name__ = new Sk.builtin.str('mbuild');

	const ultrasonic2 = new Sk.misceval.buildClass(mbuild, function ($gbl, $loc) {

		const get = function (self, index) {
			const index_ = Sk.ffi.remapToJs(index);
			const t = Simulator.getSliderValue(`mbuild-ultrasonic_PORT${index_}`, '_d');
			return new Sk.builtin.float_(roundFloat(343 * t / 1e6 / 2 * 100, 1));
		};
		get.co_varnames = ['self', 'index'];
		get.$defaults = [new Sk.builtin.int_(1)];

		$loc.get = new Sk.builtin.func(get);

		// Brightness of the LEDs of the sensor, by sensor index then LED (1-8)
		const brightnesses = {};

		const set_bri = function (self, brightness, led, index) {
			const brightness_ = Sk.ffi.remapToJs(brightness);
			const led_ = Sk.ffi.remapToJs(led);
			const index_ = Sk.ffi.remapToJs(index);
			brightnesses[index_] = brightnesses[index_] || {};
			for (const l of led_ == 'all' ? [1, 2, 3, 4, 5, 6, 7, 8] : [led_]) {
				brightnesses[index_][l] = brightness_;
			}
			return Sk.builtin.none();
		};

		set_bri.co_varnames = ['self', 'brightness', 'led', 'index'];
		set_bri.$defaults = [new Sk.builtin.int_(100), new Sk.builtin.int_(1), new Sk.builtin.int_(1)];
		$loc.set_bri = new Sk.builtin.func(set_bri);

		const get_bri = function (self, led, index) {
			const led_ = Sk.ffi.remapToJs(led);
			const index_ = Sk.ffi.remapToJs(index);
			const brightness = brightnesses[index_] && brightnesses[index_][led_];
			return new Sk.builtin.int_(brightness !== undefined ? brightness : 100);
		};
		get_bri.co_varnames = ['self', 'led', 'index'];
		get_bri.$defaults = [new Sk.builtin.int_(1), new Sk.builtin.int_(1)];
		$loc.get_bri = new Sk.builtin.func(get_bri);

		const play = function (self, emotion, index) {
			const emotion_ = Sk.ffi.remapToJs(emotion);
			const index_ = Sk.ffi.remapToJs(index);
			return Sk.builtin.none();
		};
		play.co_varnames = ['self', 'emotion', 'index'];
		play.$defaults = [new Sk.builtin.str('happy'), new Sk.builtin.int_(1)];
		$loc.play = new Sk.builtin.func(play);

	}, "ultrasonic2", []);

	mbuild.ultrasonic2 = new ultrasonic2();

	const quad_rgb_sensor = new Sk.misceval.buildClass(mbuild, function ($gbl, $loc) {


		const PROBE_IDS = { L1: 'left1', R1: 'right1', L2: 'left2', R2: 'right2' };

		// 'any' (mBlock "random" probe) is true as soon as one of the 4 probes matches
		const someProbe = function (sensor, test) {
			return new Sk.builtin.bool((sensor == 'any' ? Object.keys(PROBE_IDS) : [sensor]).some(test));
		};

		const onLine = (probe, index) => Simulator.getSliderValue(`mbuildFinder-${PROBE_IDS[probe]}_PORT${index}`, '_v');

		const is_line = function (self, sensor, index) {
			const index_ = Sk.ffi.remapToJs(index);
			return someProbe(Sk.ffi.remapToJs(sensor), (p) => onLine(p, index_));
		}
		is_line.co_varnames = ['self', 'sensor', 'index'];
		is_line.$defaults = [new Sk.builtin.str('L1'), new Sk.builtin.int_(1)];
		$loc.is_line = new Sk.builtin.func(is_line);

		const get_rgb_from_sensor = function (sensor, index, color) {
			const id = PROBE_IDS[sensor];
			const polygon = document.querySelector(`#mbuildFinder-${id}_PORT${index} > div.module-body.body-input > div.module-img-group > svg > polygon`);
			const fill = polygon ? polygon.style.fill.match(/\d+/g) : null;
			// The colour under the probe is only known on a track of the robot simulator:
			// otherwise it is black on the line and white on the background
			const rgb = fill ? fill.map(Number) : (Simulator.getSliderValue(`mbuildFinder-${id}_PORT${index}`, '_v') ? [0, 0, 0] : [255, 255, 255]);
			return rgb[{ r: 0, g: 1, b: 2 }[color]];
		};

		const get_red = function (self, sensor, index) {
			const sensor_ = Sk.ffi.remapToJs(sensor);
			const index_ = Sk.ffi.remapToJs(index);
			return new Sk.builtin.int_(get_rgb_from_sensor(sensor_, index_, 'r'));
		};
		get_red.co_varnames = ['self', 'sensor', 'index'];
		get_red.$defaults = [new Sk.builtin.str('L1'), new Sk.builtin.int_(1)];
		$loc.get_red = new Sk.builtin.func(get_red);

		const get_green = function (self, sensor, index) {
			const sensor_ = Sk.ffi.remapToJs(sensor);
			const index_ = Sk.ffi.remapToJs(index);
			return new Sk.builtin.int_(get_rgb_from_sensor(sensor_, index_, 'g'));
		};
		get_green.co_varnames = ['self', 'sensor', 'index'];
		get_green.$defaults = [new Sk.builtin.str('L1'), new Sk.builtin.int_(1)];
		$loc.get_green = new Sk.builtin.func(get_green);

		const get_blue = function (self, sensor, index) {
			const sensor_ = Sk.ffi.remapToJs(sensor);
			const index_ = Sk.ffi.remapToJs(index);
			return new Sk.builtin.int_(get_rgb_from_sensor(sensor_, index_, 'b'));
		};
		get_blue.co_varnames = ['self', 'sensor', 'index'];
		get_blue.$defaults = [new Sk.builtin.str('L1'), new Sk.builtin.int_(1)];
		$loc.get_blue = new Sk.builtin.func(get_blue);

		const colorDistance = function ([r1, g1, b1], [r2, g2, b2]) {
			return Math.sqrt(
				(r1 - r2) ** 2 +
				(g1 - g2) ** 2 +
				(b1 - b2) ** 2
			);
		};

		const getColorCode = function (inputRGB, threshold = 200) {
			// Mapping lettre ↔ RGB
			const COLORS = {
				red: [255, 0, 0], // red
				yellow: [255, 255, 0], // yellow
				green: [0, 255, 0], // green
				cyan: [0, 255, 255], // cyan
				blue: [0, 0, 255], // blue
				purple: [128, 0, 128], // purple
				white: [255, 255, 255], // white
				black: [0, 0, 0]  // black
			};
			let closest = { code: null, dist: Infinity };
			for (const [code, refRGB] of Object.entries(COLORS)) {
				const d = colorDistance(inputRGB, refRGB);
				if (d < closest.dist) {
					closest = { code, dist: d };
				}
			}
			return closest.dist <= threshold ? closest.code : null;
		};

		const is_color = function (self, color, sensor, index) {
			const color_ = Sk.ffi.remapToJs(color);
			const index_ = Sk.ffi.remapToJs(index);
			return someProbe(Sk.ffi.remapToJs(sensor), (p) => getColorCode(['r', 'g', 'b'].map((c) => get_rgb_from_sensor(p, index_, c))) === color_);
		}
		is_color.co_varnames = ['self', 'color', 'sensor', 'index'];
		is_color.$defaults = [new Sk.builtin.str('red'), new Sk.builtin.str('left1'), new Sk.builtin.int_(1)];
		$loc.is_color = new Sk.builtin.func(is_color);

		const is_background = function (self, sensor, index) {
			const index_ = Sk.ffi.remapToJs(index);
			return someProbe(Sk.ffi.remapToJs(sensor), (p) => !onLine(p, index_));
		};
		is_background.co_varnames = ['self', 'sensor', 'index'];
		is_background.$defaults = [new Sk.builtin.str('L1'), new Sk.builtin.int_(1)];
		$loc.is_background = new Sk.builtin.func(is_background);

		// Values computed from the colour seen under a probe
		const probeMethod = function (compute) {
			const method = function (self, sensor, index) {
				const sensor_ = Sk.ffi.remapToJs(sensor);
				const index_ = Sk.ffi.remapToJs(index);
				const rgb = ['r', 'g', 'b'].map((c) => get_rgb_from_sensor(sensor_, index_, c));
				return Sk.ffi.remapToPy(compute(rgb));
			};
			method.co_varnames = ['self', 'sensor', 'index'];
			method.$defaults = [new Sk.builtin.str('L1'), new Sk.builtin.int_(1)];
			return new Sk.builtin.func(method);
		};
		const brightness = (rgb) => Math.round((0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 * 100);
		$loc.get_light = probeMethod(brightness);
		$loc.get_gray = probeMethod(brightness);
		$loc.get_color = probeMethod((rgb) => (rgb[0] << 16) + (rgb[1] << 8) + rgb[2]);
		$loc.get_color_sta = probeMethod((rgb) => getColorCode(rgb) || 'black');

		// The fill lights of the sensor are not displayed in the simulator
		const fillLightMethod = function (argNames, defaults) {
			const method = function (self) {
				return Sk.builtin.none.none$;
			};
			method.co_varnames = ['self', ...argNames];
			method.$defaults = defaults;
			return new Sk.builtin.func(method);
		};
		$loc.set_led_color = fillLightMethod(['color', 'index'], [new Sk.builtin.str('red'), new Sk.builtin.int_(1)]);
		$loc.set_led = fillLightMethod(['color', 'index'], [new Sk.builtin.str('white'), new Sk.builtin.int_(1)]);
		$loc.off_led = fillLightMethod(['index'], [new Sk.builtin.int_(1)]);

		// Deviation of the sensor from the line (-100: sensor on the left of the line, +100: on the right)
		const get_offset_track = function (self, index) {
			const index_ = Sk.ffi.remapToJs(index);
			// On a track, the robot simulator measures a continuous deviation under the whole probe bar
			const robot = typeof RobotSimulator !== 'undefined' ? RobotSimulator.robot : null;
			if (robot && typeof robot.lineOffset === 'number' && Simulator.pinList.some((module) => module.pin == `PORT${index_}` && /mbuildFinder/.test(module.id))) {
				return new Sk.builtin.int_(robot.lineOffset);
			}
			const positions = { left2: 3, left1: 1, right1: -1, right2: -3 };
			const onLine = Object.keys(positions).filter((id) => Simulator.getSliderValue(`mbuildFinder-${id}_PORT${index_}`, '_v'));
			if (!onLine.length) return new Sk.builtin.int_(0);
			const mean = onLine.reduce((sum, id) => sum + positions[id], 0) / onLine.length;
			return new Sk.builtin.int_(Math.round(mean / 3 * 100));
		};
		get_offset_track.co_varnames = ['self', 'index'];
		get_offset_track.$defaults = [new Sk.builtin.int_(1)];
		$loc.get_offset_track = new Sk.builtin.func(get_offset_track);

		let custom_color = [0, 0, 0, 50];

		// Bit of a probe for get_<mode>_sta : line keeps the historical inverted slider value
		const probe_sta = function (mode, probe, index) {
			const id = { L1: 'left1', R1: 'right1', L2: 'left2', R2: 'right2' }[probe];
			const onLine = Simulator.getSliderValue(`mbuildFinder-${id}_PORT${index}`, '_v');
			if (mode == 'line') return 1 - onLine;
			if (mode == 'ground') return onLine ? 1 : 0;
			const rgb = ['r', 'g', 'b'].map((c) => get_rgb_from_sensor(probe, index, c));
			if (mode == 'custom') return colorDistance(rgb, custom_color.slice(0, 3)) <= custom_color[3] ? 1 : 0;
			return getColorCode(rgb) === mode ? 1 : 0;
		};

		for (const mode of ['line', 'ground', 'white', 'red', 'yellow', 'green', 'cyan', 'blue', 'purple', 'black', 'custom']) {
			const get_sta = function (self, type, index) {
				const index_ = Sk.ffi.remapToJs(index);
				const probes = Sk.ffi.remapToJs(type) == 'middle' ? ['L1', 'R1'] : ['L2', 'L1', 'R1', 'R2'];
				return new Sk.builtin.int_(probes.reduce((sta, probe, i) => sta + (probe_sta(mode, probe, index_) << i), 0));
			};
			get_sta.co_varnames = ['self', 'type', 'index'];
			get_sta.$defaults = [new Sk.builtin.str('all'), new Sk.builtin.int_(1)];
			$loc[`get_${mode}_sta`] = new Sk.builtin.func(get_sta);
		}

		const set_custom_color = function (self, r, g, b, tolerance, index) {
			custom_color = [r, g, b, tolerance].map((v) => Sk.ffi.remapToJs(v));
			return Sk.builtin.none();
		};
		set_custom_color.co_varnames = ['self', 'r', 'g', 'b', 'tolerance', 'index'];
		set_custom_color.$defaults = [new Sk.builtin.int_(50), new Sk.builtin.int_(1)];
		$loc.set_custom_color = new Sk.builtin.func(set_custom_color);

		// Calibration and color mode have no effect in the simulator
		const adjust = function (self, index) {
			return Sk.builtin.none();
		};
		adjust.co_varnames = ['self', 'index'];
		adjust.$defaults = [new Sk.builtin.int_(1)];
		$loc.adjust = new Sk.builtin.func(adjust);

		const color_mode = function (self, mode) {
			return Sk.builtin.none();
		};
		color_mode.co_varnames = ['self', 'mode'];
		color_mode.$defaults = [new Sk.builtin.str('standard')];
		$loc.color_mode = new Sk.builtin.func(color_mode);

	}, "quad_rgb_sensor", []);

	mbuild.quad_rgb_sensor = new quad_rgb_sensor();

	// --- AI Camera 2.0 (mbuild.ai_camera): the sliders of the mbuild-aicamera module give what the camera sees ---
	// ponytail: one target seen at a time (count, position, size, confidence and its type); the angles of the AprilTags are 0

	const cam = (suffix) => Number(Simulator.getSliderValue('mbuild-aicamera', suffix)) || 0;
	const MODES = { 1: 'Face', 2: 'Object', 3: 'Color', 4: 'Tag', 5: 'Gesture', 6: 'Track', 7: 'Posture', 8: 'OCR', 9: 'Speech', 11: 'Model' };
	const EMOTIONS = ['Smile', 'Neutral', 'Shout', 'Frown', 'Annoyed', 'Disgust', 'Nervous'];
	const GESTURES = ['One', 'Five', 'Fist', 'OK', 'Heart', 'Two', 'Three', 'Four', 'Six', 'ILY', 'Gun', 'Thumb'];
	const POSTURES = ['Stand', 'Raise both hands', 'Heart', 'Da', 'Turn left', 'Turn right', 'Sit', 'Lie down', 'Raise left hand', 'Raise right hand', 'Lie sideways', 'Spread arms'];
	const OBJECTS = ['Person', 'Bicycle', 'Car', 'Motorcycle', 'Airplane', 'Bus', 'Train', 'Truck', 'Boat', 'Traffic light', 'Fire hydrant', 'Stop sign',
		'Parking meter', 'Bench', 'Bird', 'Cat', 'Dog', 'Horse', 'Sheep', 'Cow', 'Elephant', 'Bear', 'Zebra', 'Giraffe', 'Backpack', 'Umbrella', 'Handbag', 'Tie',
		'Suitcase', 'Frisbee', 'Skis', 'Snowboard', 'Sports ball', 'Kite', 'Baseball bat', 'Baseball glove', 'Skateboard', 'Surfboard', 'Tennis racket', 'Bottle',
		'Wine glass', 'Cup', 'Fork', 'Knife', 'Spoon', 'Bowl', 'Banana', 'Apple', 'Sandwich', 'Orange', 'Broccoli', 'Carrot', 'Hot dog', 'Pizza', 'Donut', 'Cake',
		'Chair', 'Couch', 'Potted plant', 'Bed', 'Dining table', 'Toilet', 'Tv', 'Laptop', 'Mouse', 'Remote', 'Keyboard', 'Cell phone', 'Microwave', 'Oven',
		'Toaster', 'Sink', 'Refrigerator', 'Book', 'Clock', 'Vase', 'Scissors', 'Teddy bear', 'Hair drier', 'Toothbrush'];
	const camera = { mode: 1, light: 0, faces: [], objects: [], keywords: [] };
	const showCamera = () => $('#mbuild-aicamera-state_value').html((MODES[camera.mode] || '-') + (camera.light ? ' + light' : ''));
	const seen = () => cam('_n') > 0;
	const type = () => Math.max(1, Math.round(cam('_type')));
	const pick = (list) => list[(type() - 1) % list.length];
	// x, y, width, height, confidence (attribute 1 to 5) of the target seen
	const attribute = (a) => seen() ? [cam('_x'), cam('_y'), cam('_w'), cam('_h'), cam('_c')][a - 1] || 0 : 0;
	const attributeIf = (match, a) => match ? attribute(a) : 0;
	// key points of a hand or a body: around the center of the target
	const keyPoint = (point, a) => seen() ? Math.round(a == 1 ? cam('_x') + (point % 5 - 2) * cam('_w') / 10 : cam('_y') + (Math.floor(point / 5) - 2) * cam('_h') / 10) : 0;

	const methods = {
		ai_camera_set_func_switch: [(mode) => { camera.mode = mode; showCamera(); }, ['mode']],
		ai_camera_func_mode_get: [() => MODES[camera.mode] || ''],
		ai_camera_set_fill_light: [(state) => { camera.light = state; showCamera(); }, ['state']],
		ai_camera_face_learn: [(name) => { camera.faces.push(String(name)); }, ['name']],
		ai_camera_face_name_set: [(name1, name2) => { camera.faces = camera.faces.map((f) => f == name1 ? String(name2) : f); }, ['name_1', 'name_2']],
		ai_camera_face_delete_all: [() => { camera.faces = []; }],
		ai_camera_face_delete_by_id: [(name) => { camera.faces = camera.faces.filter((f) => f != name); }, ['name']],
		ai_camera_face_get_feature: [(feature, a) => attribute(a), ['feature', 'attribute']],
		ai_camera_face_get_emotion: [(feature, a) => !seen() ? '' : a == 2 ? (camera.faces[0] || 'Unknown') : pick(EMOTIONS), ['feature', 'attribute']],
		ai_camera_face_get_feature_by_name: [(name, a) => attributeIf(camera.faces.includes(name), a), ['name', 'attribute']],
		ai_camera_face_get_emotion_by_name: [(name) => seen() && camera.faces.includes(name) ? pick(EMOTIONS) : '', ['name', 'attribute']],
		ai_camera_object_get_number: [() => Math.round(cam('_n'))],
		ai_camera_object_name_set: [(name1, name2) => { camera.objects = camera.objects.filter((o) => o != name1).concat([String(name2)]); }, ['name_1', 'name_2']],
		ai_camera_object_name_delete: [(name) => { camera.objects = camera.objects.filter((o) => o != name); }, ['name']],
		ai_camera_object_get_feature: [(feature, a) => attribute(a), ['feature', 'attribute']],
		ai_camera_object_get_result: [() => seen() ? pick(OBJECTS) : '', ['feature']],
		ai_camera_object_get_feature_by_name: [(name, a) => attributeIf(pick(OBJECTS) == name, a), ['name', 'attribute']],
		ai_camera_color_number_get: [(color) => color == 0 || color == type() ? Math.round(cam('_n')) : 0, ['color']],
		ai_camera_color_spatial_attribute_get: [(feature, a) => attributeIf(feature < 8 || feature - 7 == type(), a), ['feature', 'attribute']],
		ai_camera_color_color_get: [() => seen() ? type() : 0, ['feature']],
		ai_camera_tag_func_mode_set: [() => { }, ['mode']],
		ai_camera_tag_actual_size_set: [(size) => { camera.tagSize = size; }, ['size']],
		ai_camera_tag_spatial_attribute_get: [(feature, a) => attribute(a), ['feature', 'attribute']],
		ai_camera_tag_analysis_result_get: [() => seen() ? String(type()) : '', ['feature']],
		ai_camera_tag_analysis_result_spatial_attribute_get: [(result, a) => attributeIf(String(type()) == String(result), a), ['result', 'attribute']],
		ai_camera_tag_angle_offset_get: [() => 0, ['feature', 'axis']],
		ai_camera_tag_analysis_result_angle_offset_get: [() => 0, ['result', 'axis']],
		// distance from the apparent width of a tag of known size (focal length of about 600 pixels)
		ai_camera_tag_distance_get: [() => seen() && cam('_w') > 0 ? Math.round((camera.tagSize || 10) * 600 / cam('_w')) : 0, ['feature']],
		ai_camera_tag_analysis_result_distance_get: [(result) => seen() && String(type()) == String(result) && cam('_w') > 0 ? Math.round((camera.tagSize || 10) * 600 / cam('_w')) : 0, ['result']],
		ai_camera_gesture_get_feature: [(feature, a) => attribute(a), ['feature', 'attribute']],
		ai_camera_gesture_get_gesture: [() => seen() ? pick(GESTURES) : '', ['feature']],
		ai_camera_gesture_get_center_object_feature: [(gesture, a) => attributeIf(gesture == type(), a), ['type', 'attribute']],
		ai_camera_gesture_get_center_gesture_key_point: [(feature, point, a) => keyPoint(point, a), ['feature', 'point', 'attribute']],
		ai_camera_gesture_get_object_key_point_coordinate: [(gesture, point, a) => gesture == type() ? keyPoint(point, a) : 0, ['type', 'point', 'attribute']],
		ai_camera_line_recognition_get_line: [() => seen()],
		ai_camera_line_recognition_get_line_coordinate: [(point) => seen() ? [cam('_x'), 479, cam('_x'), 240, cam('_x') + cam('_offset'), 0][point - 1] || 0 : 0, ['point']],
		ai_camera_line_recognition_get_offset: [() => seen() ? Math.round(cam('_offset')) : 0],
		ai_camera_line_recognition_get_branch_number: [() => 0],
		ai_camera_line_recognition_get_branch_angle: [() => 0, ['branch']],
		ai_camera_pose_get_feature: [(feature, a) => attribute(a), ['feature', 'attribute']],
		ai_camera_pose_get_type: [() => seen() ? pick(POSTURES) : '', ['feature']],
		ai_camera_pose_get_feature_by_name: [(posture, a) => attributeIf(posture == type(), a), ['type', 'attribute']],
		ai_camera_pose_get_key_point_coordinate: [(feature, point, a) => keyPoint(point, a), ['feature', 'point', 'attribute']],
		ai_camera_pose_get_key_point_coordinate_by_name: [(posture, point, a) => posture == type() ? keyPoint(point, a) : 0, ['type', 'point', 'attribute']],
		ai_camera_text_get_text_coordinate: [(feature, a) => attribute(a), ['feature', 'attribute']],
		ai_camera_text_get_text: [() => seen() ? 'TEXT' + type() : '', ['feature']],
		ai_camera_text_get_text_coordinate_by_result: [(result, a) => attributeIf('TEXT' + type() == result, a), ['result', 'attribute']],
		// speech: the type slider gives the number of the recorded keyword heard
		ai_camera_speech_recognition_get_result: [() => seen() ? (camera.keywords[type() - 1] || '') : ''],
		ai_camera_speech_recognition_get_keyword: [() => seen() && type() <= camera.keywords.length],
		ai_camera_speech_recognition_set_keyword: [(keyword) => { camera.keywords.push(String(keyword)); }, ['keyword']],
		ai_camera_speech_recognition_get_keyword_number: [() => camera.keywords.length],
		ai_camera_speech_recognition_get_keyword_by_id: [(id) => camera.keywords[id - 1] || '', ['id']],
		ai_camera_speech_recognition_get_keyword_id: [(keyword) => camera.keywords.indexOf(String(keyword)) + 1, ['keyword']],
		ai_camera_image_load_model_by_id: [(id) => { camera.mode = 11; showCamera(); }, ['id']],
		ai_camera_image_detection_get_feature: [(feature, a) => attribute(a), ['feature', 'attribute']],
		ai_camera_image_detection_get_type: [() => seen() ? 'Class' + type() : '', ['feature']],
		ai_camera_image_detection_get_feature_by_type: [(name, a) => attributeIf('Class' + type() == name, a), ['type', 'attribute']],
		ai_camera_image_classification_get_result: [() => seen() ? 'Class' + type() : ''],
		ai_camera_image_classification_get_confidence: [() => seen() ? cam('_c') : 0]
	};
	const ai_camera = Sk.misceval.buildClass(mbuild, function ($gbl, $loc) {
		for (const [name, [fn, argNames = []]] of Object.entries(methods)) {
			// the last argument of every function is the index of the camera on the mBuild chain (1)
			const method = function (self, ...args) {
				const result = fn(...args.map((arg) => Sk.ffi.remapToJs(arg)));
				return result === undefined ? Sk.builtin.none.none$ : Sk.ffi.remapToPy(result);
			};
			method.co_varnames = ['self', ...argNames, 'index'];
			method.$defaults = [new Sk.builtin.int_(1)];
			$loc[name] = new Sk.builtin.func(method);
		}
	}, "ai_camera", []);
	mbuild.ai_camera = new ai_camera();

	return mbuild;
};
