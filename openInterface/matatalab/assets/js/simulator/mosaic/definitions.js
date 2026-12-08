Simulator.Mosaic.BOARD_HEADER = `<object id="board-viewer" class="mt-3 mb-3" type="image/svg+xml" role="img" aria-label="Board simulator view"></object>`;

Simulator.Mosaic.externalLibraries = {
    // js common libraries
    'src/lib/utime.js': Simulator.PATH_LIB_COMMON + 'micropython/time.js',
    // js matatalab library
    'src/lib/matatalab.js': Simulator.PATH_LIB + 'matatalab.js',
};

Simulator.Mosaic.groveRegex = {};

Simulator.Mosaic.specific = (() => {
    const YELLOW = "#f9d142";
    const module = (id, title, regex, options) => ({ regex, id: 'matatalab-' + id, get title() { return i18next.t('code.simulator.modules.' + title) }, pin: 'Matatalab', ...options });
    const listener = (suffix, value, unit = '', title = undefined, color = YELLOW) => ({ suffix, default: value, unit, color, title });
    const motion = (name, unit) => ({ suffix: '_' + name, default: 0, unit, color: YELLOW, get title() { return i18next.t('code.simulator.modules.' + name) } });

    const motor = { type: 'output', value: 0, picture: "Roue.png", pictureAnimation: "Roue-animation.png" };
    const MOTORS = /matatalab\.(forward|backward|move|turn_(left|right)|set_(gear|speed)|stop|dance|action)\(/;

    const state = {
        type: 'input',
        listeners: [listener('_v', 'OFF')],
        releaser: true, // pressed with a click on its picture
        class: "button",
        picture: "Bouton.png",
        pictureAnimation: "Bouton-animation.png",
        animate: (Animator) => Animator.button()
    };
    // the programs can give the name of the button, gesture... with a variable: all the modules are then displayed
    const call = (name, value) => new RegExp(`matatalab\\.${name}\\(\\s*(["']${value}["']|[^"'\\s])`);
    const buttons = {
        play: 'buttonPlay',
        delete: 'buttonDelete',
        forward: 'buttonForward',
        backward: 'buttonBackward',
        left: 'buttonLeft',
        right: 'buttonRight',
        music: 'buttonMusic'
    };

    const fill = (element, rgb) => {
        if (element) element.style.fill = rgb.some((c) => c > 0) ? `rgb(${rgb.join(',')})` : '';
    };
    const setEye = async (side, rgb) => {
        // the program can start before the picture of the board is loaded
        await Simulator.waitBoardViewer();
        fill(document.getElementById("board-viewer")?.contentDocument?.getElementById('eye-' + side), rgb);
    };
    // the MatataCon controller, an option of the robot, is a module of the mosaic
    const CONTROLLER_PICTURE = `<svg class="matatacon-picture" xmlns="http://www.w3.org/2000/svg" viewBox="320 110 160 160" width="104" height="104" aria-hidden="true">
        <defs><filter id="matatacon-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        <style>.matatacon-picture .off{fill:#d5dbe3;stroke:#9aa7b8;stroke-width:1.5}.matatacon-picture [id^="matatacon-led-"][style*="fill"]{filter:url(#matatacon-glow)}</style>
        <circle cx="400" cy="190" r="78" fill="#ffffff" stroke="#c9ced6" stroke-width="3"/>
        <circle cx="400" cy="190" r="64" fill="#f3f4f7"/>
        <circle id="matatacon-led-1" class="off" cx="425.0" cy="146.7" r="7.5"/><circle id="matatacon-led-2" class="off" cx="443.3" cy="165.0" r="7.5"/><circle id="matatacon-led-3" class="off" cx="450.0" cy="190.0" r="7.5"/><circle id="matatacon-led-4" class="off" cx="443.3" cy="215.0" r="7.5"/><circle id="matatacon-led-5" class="off" cx="425.0" cy="233.3" r="7.5"/><circle id="matatacon-led-6" class="off" cx="400.0" cy="240.0" r="7.5"/><circle id="matatacon-led-7" class="off" cx="375.0" cy="233.3" r="7.5"/><circle id="matatacon-led-8" class="off" cx="356.7" cy="215.0" r="7.5"/><circle id="matatacon-led-9" class="off" cx="350.0" cy="190.0" r="7.5"/><circle id="matatacon-led-10" class="off" cx="356.7" cy="165.0" r="7.5"/><circle id="matatacon-led-11" class="off" cx="375.0" cy="146.7" r="7.5"/><circle id="matatacon-led-12" class="off" cx="400.0" cy="140.0" r="7.5"/>
        <circle cx="400" cy="190" r="26" fill="#f7a52c"/><path d="M392 177l22 13-22 13z" fill="#fff"/>
    </svg>`;
    const CONTROLLER = /matatalab\.(is_(button|gesture|color|light|message|sound|obstacle)|get_(acceleration|angle|brightness|color|message|shaking)|send_message|set_ring\w*|ring_\w+)\(/;

    return {
        ringLeds: Array.from({ length: 12 }, (_, i) => i + 1),
        setEye,
        setRingLed: (led, rgb) => fill(document.getElementById('matatacon-led-' + led), rgb),

        createSliders: function () {
            const set = (id, min, max, value) => $('#matatalab-' + id).slider({ min, max, value });
            for (const button of Object.keys(buttons)) set(`button-${button}_slider_v`, 0, 1, 0);
            for (const id of ['sound', 'obstacle', 'fall']) set(id + '_slider_v', 0, 1, 0);
            set('light_slider_v', 0, 255, 127);
            set('message_slider_v', 0, 6, 0);
            for (const channel of ['r', 'g', 'b']) set('color_slider_' + channel, 0, 255, 0);
            for (const angle of ['pitch', 'roll', 'yaw']) set('motion_slider_' + angle, -180, 180, 0);
            set('motion_slider_shake', 0, 100, 0);
            for (const axis of ['x', 'y', 'z']) set('acceleration_slider_' + axis, -20, 20, 0);
        },

        definitions: [
            module('controller', 'matatacon', CONTROLLER, { type: 'output', value: '', getBodyInjection: () => CONTROLLER_PICTURE }),
            module('motorLeft', 'motorLeft', MOTORS, motor),
            module('motorRight', 'motorRight', MOTORS, motor),
            ...Object.entries(buttons).map(([button, title]) => module('button-' + button, title, call('is_button', button), state)),
            module('sound', 'groveSound', /matatalab\.is_sound\(/, {
                ...state, picture: "Capteur de son-micro.png", pictureAnimation: "Capteur de son-animation.png",
                animate: (Animator) => {
                    $(Animator.valueId).text(Animator.value ? "ON" : "OFF");
                    $(Animator.animId).css('opacity', Animator.value);
                }
            }),
            module('obstacle', 'obstacleSensor', /matatalab\.is_obstacle\(/, {
                ...state, picture: "Capteur-ligne-line.png", pictureAnimation: "Capteur-ligne-anim.png",
                animate: (Animator) => Animator.translation('digital')
            }),
            module('fall', 'freeFall', call('is_gesture', 'fall'), {
                ...state, picture: "Accélerateur.png", pictureAnimation: "Accelérateur-animation.png",
                animate: (Animator) => Animator.rotate(0, 1, Animator.value ? "ON" : "OFF")
            }),
            module('light', 'groveLight', /matatalab\.(is_light|get_brightness)\(/, {
                type: 'input', listeners: [listener('_v', 127)], class: 'light',
                picture: "Luminosité.png", pictureAnimation: "Luminosité-animation.png",
                animate: (Animator) => Animator.opacity(0, 255)
            }),
            module('color', 'colorSensor', /matatalab\.(is_color|get_color)\(/, {
                type: 'input', class: 'RGB-circle', pictureAnimation: "Transparent.png",
                listeners: [listener('_r', 0, '', 'R', "#dc3545"), listener('_g', 0, '', 'G', "#22b573"), listener('_b', 0, '', 'B', "#3fa9f5")],
                animate: (Animator) => {
                    const value = (channel) => Simulator.getSliderValue('matatalab-color', '_' + channel);
                    $(Animator.animId).css('background-color', `rgb(${value('r')},${value('g')},${value('b')})`);
                    $(Animator.valueId).html(Animator.value);
                }
            }),
            module('motion', 'groveMotion', /matatalab\.(is_gesture|get_angle|get_shaking)\(/, {
                type: 'input', picture: "gyroscope.png",
                listeners: [motion('roll', '°'), motion('pitch', '°'), motion('yaw', '°'), motion('shake', '')],
                animate: (Animator) => $(Animator.valueId).text(Animator.value)
            }),
            module('acceleration', 'accelerometer', /matatalab\.get_acceleration\(/, {
                type: 'input', picture: "Accélerateur.png", pictureAnimation: "Accelérateur-animation.png",
                listeners: ['x', 'y', 'z'].map((axis) => listener('_' + axis, 0, 'm/s²', axis.toUpperCase())),
                animate: (Animator) => Animator.rotate(-20, 20)
            }),
            module('message', 'receivedMessage', /matatalab\.(get_message|is_message)\(/, {
                type: 'input', listeners: [listener('_v', 0)],
                animate: (Animator) => $(Animator.valueId).text(Animator.value)
            }),
            module('sender', 'sentMessage', /matatalab\.send_message\(/, { type: 'output', value: '-' })
        ]
    };
})();
