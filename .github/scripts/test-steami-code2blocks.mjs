// Run via: .github/scripts/with-steami-browser.sh . node .github/scripts/test-steami-code2blocks.mjs
// Optional argument: path to a micropython-steami-lib checkout for the raw-example diagnostic.
import {spawnSync} from 'node:child_process';
import {readdir, readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';

const page = new URL(process.env.STEAMI_URL ?? 'http://127.0.0.1:8000/steami/');
const devtools = new URL(process.env.CHROME_DEVTOOLS_URL ?? 'http://127.0.0.1:9222');
page.searchParams.set('mode', 'mixed');
page.searchParams.delete('simu');

async function until(description, predicate, timeout = 20000) {
  const end = Date.now() + timeout;
  do {
    const value = await predicate();
    if (value) return value;
    await delay(120);
  } while (Date.now() < end);
  throw new Error(description + ' timed out');
}

async function openTab() {
  await until('Chrome DevTools ready', async () => {
    try {
      const r = await fetch(new URL('/json/version', devtools), {signal: AbortSignal.timeout(1000)});
      return r.ok;
    } catch {
      return false;
    }
  });
  const url = new URL('/json/new', devtools);
  url.search = 'about:blank';
  const response = await fetch(url, {method: 'PUT', signal: AbortSignal.timeout(5000)});
  if (!response.ok) throw new Error('Cannot create Chrome tab: ' + response.status);
  const tab = await response.json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  const pending = new Map();
  let lastId = 0;
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    const handler = pending.get(message.id);
    if (handler) handler(message);
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Chrome websocket timed out')), 5000);
    socket.addEventListener('open', () => {clearTimeout(timer); resolve();}, {once: true});
    socket.addEventListener('error', () => {clearTimeout(timer); reject(new Error('Chrome websocket failed'));}, {once: true});
  });
  function request(method, params = {}) {
    const id = ++lastId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {pending.delete(id); reject(new Error(method + ' timed out'));}, 20000);
      pending.set(id, message => {
        clearTimeout(timer);
        pending.delete(id);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
      });
      socket.send(JSON.stringify({id, method, params}));
    });
  }
  async function evaluate(expression) {
    const result = await request('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  }
  async function close() {
    socket.close();
    await fetch(new URL('/json/close/' + tab.id, devtools), {signal: AbortSignal.timeout(5000)}).catch(() => {});
  }
  return {request, evaluate, close};
}

// Programs of the py2vitta-equal fixtures: the helper functions of the blocks are in the code as the blocks write them.
const fixtureProgram = (name) => readFile(new URL(`fixtures/py2vitta-equal/${name}`, import.meta.url), 'utf8');
const BOARD_CONFIG_PROGRAM = await fixtureProgram('carte-nom-etalonnage.py');
const BLE_THERMOMETER_PROGRAM = await fixtureProgram('thermometre-bluetooth.py');
const RADIO_MESSAGES_PROGRAM = await fixtureProgram('radio-messages.py');
const KIT_CH04_CLIENT_PROGRAM = await fixtureProgram('kit-ch04-client.py');
const KIT_CH04_CLIENT_FULL_PROGRAM = await fixtureProgram('kit-ch04-client-complet.py');
const KIT_CH04_SERVER_PROGRAM = await fixtureProgram('kit-ch04-serveur.py');
const KIT_CH10_CLIENT_PROGRAM = await fixtureProgram('kit-ch10-client.py');
const KIT_CH10_SERVER_PROGRAM = await fixtureProgram('kit-ch10-serveur.py');
const KIT_CH11_ATTACKER_PROGRAM = await fixtureProgram('kit-ch11-malveillante.py');
const KIT_RSA_PROGRAM = await fixtureProgram('kit-rsa.py');
const KIT_CH13_PROGRAM = await fixtureProgram('kit-ch13-chiffre.py');
const KIT_CH06_CLIENT_PROGRAM = await fixtureProgram('kit-ch06-client.py');
const KIT_CH06_SERVER_PROGRAM = await fixtureProgram('kit-ch06-serveur.py');
const KIT_CH07_SAFE_PROGRAM = await fixtureProgram('kit-ch07-coffre-fort.py');
const KIT_CH09_SAFE_PROGRAM = await fixtureProgram('kit-ch09-coffre-fort.py');
const KIT_CH09_SAFE_START_PROGRAM = await fixtureProgram('kit-ch09-coffre-fort-depart.py');
const KIT_CH09_TRANSMITTER_PROGRAM = await fixtureProgram('kit-ch09-emettrice.py');

// The helper of the Caesar cipher block, in the form the STeaMi blocks write it (steamicc/interfaces#230).
const CAESAR_CIPHER_HELPER = `def caesar_cipher(text, shift, mode):
    result = ''
    for c in text:
        if c.isalpha():
            decalage = shift % 26
            if mode == 'DECODE':
                decalage = -decalage
            base = ord('A') if c.isupper() else ord('a')
            result = result + chr((ord(c) - base + decalage) % 26 + base)
        else:
            result = result + c
    return result
`;
const CAESAR_BRUTE_FORCE_HELPER = `def caesar_cipher_brute_force(text):
    known_words = ['le', 'la', 'les', 'de', 'des', 'et', 'bonjour', 'salut', 'tu', 'es', 'un', 'une', 'je', 'il']
    best_results = []
    best_score = 0
    print('Message à décrypter : ' + str(text))
    print('Tentatives de déchiffrement (force brute) :')
    for key in range(1, 26):
        attempt = caesar_cipher(text, key, 'DECODE')
        score = 0
        lower_text = attempt.lower()
        for word in known_words:
            if word in lower_text:
                score = score + 1
        key_text = str(key)
        if key < 10:
            key_text = ' ' + str(key_text)
        print('Clé ' + str(key_text) + ' : ' + str(attempt) + ' (score: ' + str(score) + ')')
        if score > best_score:
            best_results = [(key, attempt)]
            best_score = score
        elif score == best_score:
            best_results.append((key, attempt))
    print('\\nMeilleure(s) correspondance(s) :')
    for best in best_results:
        key_text = str(best[0])
        if best[0] < 10:
            key_text = ' ' + str(key_text)
        print('>> Clé ' + str(key_text) + ' : ' + str(best[1]))
    return [best[1] for best in best_results]
`;

const CASES = [
  {
    name: 'indent-nested',
    code: `while True:
    for i in range(3):
        print(i)
`,
    expectTypes: [],
    allowGeneric: true,
    regenMustInclude: ['\n        print(str(i))'],
    regenMustExclude: ['\n  print'],
  },
  {
    name: 'no-machine',
    code: `from steami import Screen
steami_screen = Screen()
steami_screen.begin()
steami_screen.show()
`,
    expectTypes: [],
    allowGeneric: true,
    regenMustExclude: ['import machine'],
  },
  {
    name: 'title-literal',
    code: `from steami import Screen
s = Screen()
s.title('Bonjour')
`,
    expectTypes: ['display_steami_title'],
    regenMustInclude: ["steami_screen.title('Bonjour')"],
    regenMustExclude: ["str('Bonjour')"],
  },
  {
    name: 'subtitle-literal',
    code: `from steami import Screen
s = Screen()
s.subtitle('distance : oui')
`,
    expectTypes: ['display_steami_subtitle'],
    regenMustInclude: ["subtitle('distance : oui')"],
    regenMustExclude: ['split('],
  },
  {
    name: 'print-release',
    code: `from steami import Steami
print(Steami.release_name())
`,
    expectTypes: ['io_steami_release'],
    regenMustInclude: ['print(Steami.release_name())'],
    regenMustExclude: ['str(Steami.release_name())'],
  },
  {
    name: 'print-variable',
    code: `compteur = 1
print(compteur)
`,
    expectTypes: [],
    allowGeneric: true,
    regenMustInclude: ['print(str(compteur))'],
  },
  {
    name: 'handle-chip-error-and-usb-set-name-expr',
    code: `from steami import Screen, Humidity, UsbFile
screen = Screen()
humidite = Humidity()
fichier = UsbFile()
print(screen.chip())
print(humidite.chip())
if fichier.set_name('TEMP', 'CSV'):
    fichier.write_line('ok')
else:
    print(fichier.error())
`,
    expectTypes: ['io_steami_handleInfo', 'communication_steami_usb_nameOk', 'communication_steami_usb_write'],
    regenMustInclude: [
      'steami_screen.chip()',
      'steami_humidity.chip()',
      "steami_usbfile.set_name('TEMP', 'CSV')",
      'steami_usbfile.error()',
    ],
  },
  {
    // dbfs() has no block (readinto() has one since steamicc/interfaces#157).
    name: 'handle-error-stays-raw-when-instance-has-raw-method',
    code: `from steami import Microphone
micro = Microphone()
n = micro.dbfs()
if n != n:
    print(micro.error())
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['io_steami_handleInfo'],
    regenMustInclude: ['micro = Microphone()', 'micro.dbfs()', 'micro.error()'],
  },
  {
    // steamicc/interfaces#134: a begin() whose sensor the blocks take over is the
    // block « démarrer », not dropped: error() would otherwise say "not started".
    name: 'sensor-begin-becomes-the-start-block',
    code: `from steami import Microphone
micro = Microphone()
micro.begin()
if micro.error() != '':
    print('pas de micro')
print(micro.read())
`,
    expectTypes: ['io_steami_handleBegin', 'io_steami_handleInfo', 'sensors_steami_microphoneLevel'],
    regenMustMatch: ["steami_microphone = Microphone\\(\\)\\n+steami_microphone\\.begin\\(\\)\\nif steami_microphone\\.error\\(\\) != '':"],
    regenMustExclude: ['micro.begin()'],
  },
  {
    // The block « démarrer » as a condition: begin() answers True when the sensor answered.
    name: 'sensor-begin-as-a-condition-and-a-value',
    code: `from steami import Battery, Gesture
batterie = Battery()
gestes = Gesture()
if not batterie.begin():
    print(batterie.error())
a_des_gestes = gestes.begin()
print(a_des_gestes)
`,
    expectTypes: ['io_steami_handleBeginStatus', 'logic_negate', 'variables_set'],
    regenMustInclude: ['if not steami_battery.begin():\n', 'a_des_gestes = steami_gesture.begin()\n'],
  },
  {
    // The screen block begins its screen in its init: no « démarrer » block for it.
    name: 'screen-begin-makes-no-start-block',
    code: `from steami import Screen
ecran = Screen()
ecran.begin()
ecran.title('a')
ecran.show()
`,
    expectTypes: ['display_steami_title'],
    forbiddenTypes: ['io_steami_handleBegin'],
    regenMustMatch: ['^(?![\\s\\S]*\\.begin\\(\\)[\\s\\S]*\\.begin\\(\\))'],
  },
  {
    name: 'board-begin-is-v1c-claim-chip-and-status',
    code: `from steami import Steami, Chip, Status
Steami.begin()
if Steami.is_v1c():
    for chip in [Chip.BME280, Chip.LIS2MDL]:
        Steami.claim(chip)
    if Steami.claim(Chip.BME280) == Status.OK:
        print('ok')
`,
    expectTypes: [
      'io_steami_boardBegin',
      'io_steami_boardIsV1c',
      'io_steami_chip',
      'io_steami_status',
      'io_steami_boardClaim',
      'io_steami_boardClaimStatus',
    ],
    regenMustInclude: [
      'Steami.begin()',
      'Steami.is_v1c()',
      'Chip.BME280',
      'Chip.LIS2MDL',
      'Steami.claim(chip)',
      'Steami.claim(Chip.BME280) == Status.OK',
    ],
  },
  {
    name: 'board-begin-with-release-arg-stays-raw',
    code: `from steami import Steami
Steami.begin('V1c')
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['io_steami_boardBegin'],
    regenMustInclude: ["Steami.begin('V1c')"],
  },
  {
    name: 'buttons-dynamic-name-converts-to-block',
    code: `from steami import Buttons
buttons = Buttons()
for name in ['A', 'B']:
    if buttons.is_pressed(name):
        print(buttons.get_presses(name))
    if buttons.was_pressed(name) or buttons.was_released(name):
        print(name)
`,
    expectTypes: ['io_steami_buttonStateDynamic', 'io_steami_buttonPressCountDynamic'],
    regenMustInclude: [
      'steami_buttons.is_pressed(name)',
      'steami_buttons.get_presses(name)',
      'steami_buttons.was_pressed(name)',
      'steami_buttons.was_released(name)',
    ],
  },
  {
    name: 'buttons-dynamic-invalid-args-stay-raw',
    code: `from steami import Buttons
buttons = Buttons()
print(buttons.get_presses(name, 1))
print(buttons.was_released())
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['io_steami_buttonStateDynamic', 'io_steami_buttonPressCountDynamic'],
    regenMustInclude: ['buttons.get_presses(name, 1)', 'buttons.was_released()'],
  },
  {
    name: 'microphone-window-ready-peak-and-loud-threshold',
    code: `from steami import Microphone
mic = Microphone()
mic.set_window(200)
while True:
    if mic.level_ready():
        print(mic.read(), mic.peak(), mic.is_loud(70))
`,
    expectTypes: [
      'sensors_steami_microphoneWindow',
      'sensors_steami_microphoneReady',
      'sensors_steami_microphonePeak',
      'sensors_steami_microphoneLoudThreshold',
    ],
    regenMustInclude: [
      'steami_microphone.set_window(200)',
      'steami_microphone.level_ready()',
      'steami_microphone.peak()',
      'steami_microphone.is_loud(70)',
    ],
  },
  {
    name: 'microphone-invalid-args-stay-raw',
    code: `from steami import Microphone
mic = Microphone()
mic.set_window(200, 1)
print(mic.level_ready(1))
print(mic.peak(1))
print(mic.is_loud(70, 1))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: [
      'sensors_steami_microphoneWindow',
      'sensors_steami_microphoneReady',
      'sensors_steami_microphonePeak',
      'sensors_steami_microphoneLoudThreshold',
    ],
    regenMustInclude: ['mic.set_window(200, 1)', 'mic.level_ready(1)', 'mic.peak(1)', 'mic.is_loud(70, 1)'],
  },
  {
    name: 'screen-text-height-default-and-scaled',
    code: `from steami import Screen
screen = Screen()
h1 = screen.text_height()
h2 = screen.text_height(2)
h3 = screen.text_height(scale=3)
print(h1, h2, h3)
`,
    expectTypes: ['display_steami_textHeight'],
    regenMustInclude: ['steami_screen.text_height()', 'steami_screen.text_height(2)', 'steami_screen.text_height(3)'],
  },
  {
    name: 'screen-text-height-invalid-args-stays-raw',
    code: `from steami import Screen
screen = Screen()
print(screen.text_height(1, 2))
print(screen.text_height(other=2))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['display_steami_textHeight'],
    regenMustInclude: ['screen.text_height(1, 2)', 'screen.text_height(other=2)'],
  },
  {
    name: 'screen-face-custom-bitmap-and-dynamic-compact',
    code: `from steami import Screen
CLIN_D_OEIL = [0, 4, 100, 0, 0, 66, 60, 0]
compact = True
screen = Screen()
screen.clear()
screen.face(CLIN_D_OEIL, compact=True)
screen.face('happy', compact=compact)
screen.show()
`,
    expectTypes: ['display_steami_faceCustom'],
    forbiddenTypes: ['display_steami_face'],
    regenMustInclude: [
      'steami_screen.face(CLIN_D_OEIL, compact=True)',
      "steami_screen.face('happy', compact=compact)",
    ],
  },
  {
    name: 'screen-face-with-explicit-color-stays-raw',
    code: `from steami import Screen
screen = Screen()
screen.face('happy', compact=True, color=1)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['display_steami_face', 'display_steami_faceCustom'],
    regenMustInclude: ["screen.face('happy', compact=True, color=1)"],
  },
  {
    name: 'calibrate-seconds-statement-converts-to-block',
    code: `from steami import Compass, Magnetometer
boussole = Compass()
champ = Magnetometer()
boussole.calibrate(12)
champ.calibrate(8, save=True)
`,
    expectTypes: ['sensors_steami_calibrateDuration'],
    forbiddenTypes: ['sensors_steami_compassCalibrate', 'sensors_steami_magnetometerCalibrate'],
    regenMustInclude: ['steami_compass.calibrate(12)', 'steami_magnetometer.calibrate(8, save=True)'],
  },
  {
    name: 'calibrate-invalid-kwargs-stays-raw',
    code: `from steami import Compass
boussole = Compass()
boussole.calibrate(12, flag)
boussole.calibrate(12, extra=1)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_calibrateDuration', 'sensors_steami_compassCalibrate'],
    regenMustInclude: ['boussole.calibrate(12, flag)', 'boussole.calibrate(12, extra=1)'],
  },
  {
    name: 'with-open-file-write-converts-to-block',
    code: `with open('/flash/mesures.csv', 'a') as fichier:
    for seconde in range(10):
        fichier.write(str(seconde) + ';ok\\n')
`,
    expectTypes: ['communication_steami_withOpen', 'communication_steami_fileWrite'],
    regenMustInclude: ["with open('/flash/mesures.csv', 'a') as fichier:", 'fichier.write('],
  },
  {
    name: 'file-write-outside-with-open-or-as-expr-stays-raw',
    code: `with open('/flash/mesures.csv', 'a') as fichier:
    written = fichier.write('x')
other.write('y')
`,
    expectTypes: ['communication_steami_withOpen'],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_fileWrite'],
    regenMustInclude: ["written = fichier.write('x')", "other.write('y')"],
  },
  {
    name: 'gesture-read-with-timeout-converts-to-block',
    code: `from steami import Gesture
geste = Gesture()
while True:
    direction = geste.read(200)
    if direction != 'NONE':
        print(direction)
`,
    expectTypes: ['sensors_steami_gestureTimeout'],
    forbiddenTypes: ['sensors_steami_gesture'],
    regenMustInclude: ['steami_gesture.read(200)'],
  },
  {
    name: 'gesture-read-with-keyword-timeout-converts-to-block',
    code: `from steami import Gesture
geste = Gesture()
direction = geste.read(timeout_ms=150)
print(direction)
`,
    expectTypes: ['sensors_steami_gestureTimeout'],
    forbiddenTypes: ['sensors_steami_gesture'],
    regenMustInclude: ['steami_gesture.read(150)'],
  },
  {
    name: 'gesture-read-invalid-args-stays-raw',
    code: `from steami import Gesture
geste = Gesture()
print(geste.read(200, 1))
print(geste.read(other=200))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_gestureTimeout', 'sensors_steami_gesture'],
    regenMustInclude: ['geste.read(200, 1)', 'geste.read(other=200)'],
  },
  {
    name: 'color-read-unpacking-preserves-single-read',
    code: `from steami import Color
couleur = Color()
while True:
    rouge, vert, bleu = couleur.read()
    print(rouge, vert, bleu)
`,
    expectTypes: ['variables_set_tuple', 'sensors_steami_colorRgb'],
    forbiddenTypes: ['sensors_steami_color'],
    regenMustInclude: ['rouge, vert, bleu = steami_color.read()'],
  },
  {
    name: 'color-read-preserves-constructor-arguments',
    code: `from steami import Color
couleur = Color(custom_bus)
r, g, b = couleur.read()
print(r, g, b)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_colorRgb'],
    regenMustInclude: ['couleur = Color(custom_bus)', 'r, g, b = couleur.read()'],
  },
  {
    name: 'color-read-preserves-instance-with-raw-method',
    code: `from steami import Color
couleur = Color()
print(couleur.rgb())
r, g, b = couleur.read()
print(r, g, b)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_colorRgb'],
    regenMustInclude: ['couleur = Color()', 'r, g, b = couleur.read()'],
  },
  {
    name: 'three-axis-unpacking-accelerometer-magnetometer-gyroscope',
    code: `from steami import Accelerometer, Magnetometer, Gyroscope
acc = Accelerometer()
champ = Magnetometer()
gyro = Gyroscope()
while True:
    ax, ay, az = acc.read()
    mx, my, mz = champ.read()
    gx, gy, gz = gyro.read()
    print(ax, ay, az, mx, my, mz, gx, gy, gz)
`,
    expectTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    forbiddenTypes: ['sensors_steami_acceleration', 'sensors_steami_magneticField', 'sensors_steami_rotation'],
    regenMustInclude: [
      'ax, ay, az = steami_accelerometer.read()',
      'mx, my, mz = steami_magnetometer.read()',
      'gx, gy, gz = steami_gyroscope.read()',
    ],
  },
  {
    name: 'three-axis-unpacking-parenthesized-and-qualified-steami',
    code: `import steami
acc = steami.Accelerometer()
(x, y, z) = acc.read()
print(x, y, z)
`,
    expectTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    forbiddenTypes: ['sensors_steami_acceleration'],
    regenMustInclude: ['x, y, z = steami_accelerometer.read()'],
  },
  {
    name: 'three-axis-read-to-single-variable',
    code: `from steami import Accelerometer
acc = Accelerometer()
vec = acc.read()
print(vec)
`,
    expectTypes: ['variables_set', 'sensors_steami_axes'],
    forbiddenTypes: ['sensors_steami_acceleration'],
    regenMustInclude: ['vec = steami_accelerometer.read()'],
  },
  {
    name: 'three-axis-read-preserves-constructor-arguments',
    code: `from steami import Accelerometer
acc = Accelerometer(custom_bus)
x, y, z = acc.read()
print(x, y, z)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    regenMustInclude: ['acc = Accelerometer(custom_bus)', 'x, y, z = acc.read()'],
  },
  {
    name: 'three-axis-read-preserves-rebound-instance',
    code: `from steami import Accelerometer
acc = Accelerometer()
acc = other_sensor
x, y, z = acc.read()
print(x, y, z)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    regenMustInclude: ['x, y, z = acc.read()'],
  },
  {
    name: 'three-axis-read-preserves-shadowed-parameter',
    code: `from steami import Accelerometer
acc = Accelerometer()
def read_axes(acc):
    x, y, z = acc.read()
    return x
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    regenMustInclude: ['x, y, z = acc.read()'],
  },
  {
    name: 'three-axis-read-preserves-instance-with-raw-method',
    code: `from steami import Magnetometer
mag = Magnetometer()
print(mag.status())
x, y, z = mag.read()
print(x, y, z)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    regenMustInclude: ['mag = Magnetometer()', 'x, y, z = mag.read()'],
  },
  {
    name: 'three-axis-read-preserves-multiple-instances',
    code: `from steami import Accelerometer
a1 = Accelerometer()
a2 = Accelerometer()
x, y, z = a1.read()
print(x, y, z)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    regenMustInclude: ['x, y, z = a1.read()'],
  },
  {
    name: 'three-axis-read-ignores-non-steami-class',
    code: `class Accelerometer:
    def read(self):
        return (1, 2, 3)
acc = Accelerometer()
x, y, z = acc.read()
print(x, y, z)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    regenMustInclude: ['x, y, z = acc.read()'],
  },
  {
    name: 'three-axis-read-with-args-and-bad-unpack-stays-raw',
    code: `from steami import Gyroscope
gyro = Gyroscope()
x, y, z = gyro.read(1)
a, b = gyro.read()
head, *rest = gyro.read()
_, ny, nz = gyro.read()
print(x, a, head, ny, nz)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple', 'sensors_steami_axes'],
    regenMustInclude: [
      'x, y, z = gyro.read(1)',
      'a, b = gyro.read()',
      'head, *rest = gyro.read()',
      '_, ny, nz = gyro.read()',
    ],
  },
  {
    name: 'non-three-axis-tuple-unpacking-stays-raw',
    code: `def comfort_label(temp, hum, pres):
    return 'OK', 1
label, color = comfort_label(20, 50, 1013)
print(label, color)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['variables_set_tuple'],
    regenMustInclude: ['label, color = comfort_label(20, 50, 1013)'],
  },
  {
    name: 'chained-comparison-keeps-all-bounds-and-one-read',
    code: `def read_value():
    return 3
if 1 < read_value() <= 5:
    print('ok')
`,
    expectTypes: ['untranslatable_expression'],
    allowGeneric: true,
    regenMustInclude: ['1 < read_value() <= 5'],
  },
  {
    name: 'parenthesized-chain-keeps-all-bounds',
    code: `low = 1
value = 3
high = 5
if value > 0 and (low < value <= high):
    print('ok')
`,
    expectTypes: ['untranslatable_expression', 'logic_operation'],
    allowGeneric: true,
    regenMustInclude: ['value > 0 and (low < value <= high)'],
  },
  {
    name: 'screen-color-import-kept-for-variable-reference',
    code: `from steami import Screen
from steami_screen import GREEN
screen = Screen()
screen.show()
print(GREEN)
`,
    expectTypes: ['display_steami_show'],
    allowGeneric: true,
    regenMustInclude: ['from steami_screen import GREEN', 'print(str(GREEN))'],
  },
  {
    name: 'with-open-preserves-context-and-loop',
    code: `try:
    with open('/flash/mesures.csv') as fichier:
        for ligne in fichier:
            print(ligne.rstrip())
except OSError:
    print('No file')
`,
    expectTypes: ['communication_steami_withOpen', 'controls_forEach', 'exception_try'],
    regenMustInclude: ["with open('/flash/mesures.csv') as fichier:", 'for ligne in fichier:', 'except OSError:'],
  },
  {
    name: 'with-open-explicit-mode-is-preserved',
    code: `with open('data', 'rb') as stream:
    print(stream)
`,
    expectTypes: ['communication_steami_withOpen'],
    regenMustInclude: ["with open('data', 'rb') as stream:"],
  },
  {
    name: 'with-multiple-contexts-stays-raw',
    code: `with open('data') as stream, open('other') as other:
    print(stream, other)
`,
    expectTypes: ['untranslatable_block'],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_withOpen'],
    regenMustInclude: ["with open('data') as stream, open('other') as other:"],
  },
  {
    name: 'ticks-with-explicit-operands',
    code: `import utime
start = utime.ticks_ms()
print(utime.ticks_diff(utime.ticks_ms(), start))
`,
    expectTypes: ['io_initChronometer_simple', 'io_steami_ticksDiff'],
    regenMustInclude: ['utime.ticks_diff(utime.ticks_ms(), start)'],
    forbiddenTypes: ['io_getChronometer'],
  },
  {
    name: 'ticks-from-time-module',
    code: `import time
start = time.ticks_ms()
print(time.ticks_diff(time.ticks_ms(), start))
`,
    expectTypes: ['io_initChronometer_simple', 'io_steami_ticksDiff'],
    regenMustInclude: ['utime.ticks_diff(utime.ticks_ms(), start)'],
    forbiddenTypes: ['io_getChronometer'],
  },
  {
    name: 'try-finally-preserves-led-cleanup',
    code: `from steami import Led
led = Led()
try:
    led.on(Led.RED)
finally:
    led.off()
`,
    expectTypes: ['exception_try'],
    regenMustInclude: ['from steami import Led', 'finally:', '.off()'],
  },
  {
    name: 'sensors-custom-names',
    code: `from steami import Temperature, Humidity, Pressure, Distance, Proximity
from steami import Battery, Accelerometer, Gyroscope, Magnetometer, Compass
from steami import Light, Color, Gesture, Microphone
import time

t = Temperature()
h = Humidity()
p = Pressure()
d = Distance()
pr = Proximity()
bat = Battery()
acc = Accelerometer()
gyr = Gyroscope()
mag = Magnetometer()
cmp = Compass()
lgt = Light()
col = Color()
ges = Gesture()
mic = Microphone()

while True:
    v1 = t.read()
    v2 = h.read()
    v3 = h.dew_point()
    v4 = p.read()
    v5 = p.altitude()
    v6 = d.read()
    v7 = d.cm()
    v8 = d.cm() / 100
    v9 = pr.read()
    v10 = pr.is_near(80)
    v11 = bat.percent()
    v12 = bat.voltage()
    v13 = bat.is_charging()
    v14 = acc.x()
    v15 = acc.is_shaken()
    v16 = acc.orientation()
    v17 = acc.is_falling()
    v18 = gyr.z()
    v19 = mag.strength()
    v20 = cmp.heading()
    v21 = cmp.direction()
    v22 = lgt.read()
    v23 = col.red()
    v24 = ges.read()
    v25 = mic.read()
    v26 = mic.is_loud()
    v27 = mic.frequency()
    time.sleep_ms(500)
`,
    expectTypes: [
      'sensors_steami_temperature', 'sensors_steami_humidity', 'sensors_steami_dewPoint',
      'sensors_steami_pressure', 'sensors_steami_distance', 'sensors_steami_proximity',
      'sensors_steami_isNear', 'sensors_steami_battery', 'sensors_steami_batteryCharging',
      'sensors_steami_acceleration', 'sensors_steami_shaken', 'sensors_steami_orientation',
      'sensors_steami_falling', 'sensors_steami_rotation', 'sensors_steami_magneticField',
      'sensors_steami_compassHeading', 'sensors_steami_compassDirection', 'sensors_steami_light',
      'sensors_steami_color', 'sensors_steami_gesture', 'sensors_steami_microphoneLevel',
      'sensors_steami_microphoneLoud', 'sensors_steami_microphoneFrequency', 'io_pause',
    ],
  },
  {
    name: 'io-buttons-buzzer-pads-board',
    code: `from steami import Buttons, Pad, PAD_P24, PAD_P28, Steami, Function, tone, no_tone
from time import sleep

b = Buttons()
p_in = Pad(PAD_P24)
p_out = Pad(PAD_P28)
p_in.set_input(True)
p_out.set_output()
rel = Steami.release_name()
has_t = Steami.has(Function.TEMPERATURE)
btn = b.wait_for_press()

while True:
    if b.is_pressed("A"):
        tone(880, 150)
        p_out.write(1)
    if b.was_pressed("B"):
        no_tone()
    if b.was_released("MENU"):
        n = b.get_presses("UP")
        x = p_in.read()
    sleep(1)
`,
    expectTypes: [
      'io_steami_padInput', 'io_steami_padOutput', 'io_steami_release', 'io_steami_hasFunction',
      'io_steami_waitForButton', 'io_steami_buttonPressed', 'io_steami_tone', 'io_steami_padWrite',
      'io_steami_buttonWasPressed', 'io_steami_noTone', 'io_steami_buttonWasReleased',
      'io_steami_buttonPressCount', 'io_steami_padRead', 'io_pause',
    ],
  },
  {
    name: 'usbfile-is-empty',
    code: `from steami import UsbFile

f = UsbFile()
if f.is_empty():
    f.write_line("temps_s;temperature_C")
vide = f.is_empty()
`,
    expectTypes: ['communication_steami_usb_isEmpty', 'communication_steami_usb_write'],
    regenMustInclude: ['if steami_usbfile.is_empty():', 'vide = steami_usbfile.is_empty()'],
  },
  {
    // A value only: with an argument, or alone on its line, no block holds the call.
    name: 'usbfile-is-empty-stays-raw',
    code: `from steami import UsbFile

f = UsbFile()
f.is_empty()
vide = f.is_empty(1)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_usb_isEmpty'],
    regenMustInclude: ['f.is_empty()', 'f.is_empty(1)'],
  },
  {
    name: 'display-screen-led-usbfile',
    code: `from steami import Screen, Led, UsbFile, Temperature

s = Screen()
s.begin()
led = Led()
f = UsbFile()
temp = Temperature()

f.set_name("TEMP", "CSV")
f.clear()
f.write_line("celsius")
led.on(Led.RED)
led.toggle(Led.BLUE)
led.off()

while True:
    s.clear()
    s.title("Meteo")
    s.value(temp.read(), unit="C")
    s.subtitle("STeaMi")
    s.gauge(50, 0, 100)
    s.bar(75, 100)
    s.compass(90)
    s.watch(10, 30, 0)
    s.face("happy", compact=True)
    s.circle(s.u(64), s.u(64), s.u(20))
    s.rect(s.u(10), s.u(10), s.u(30), s.u(20))
    s.triangle(s.u(10), s.u(10), s.u(20), s.u(30), s.u(40), s.u(10), fill=True)
    s.arc(s.u(64), s.u(64), s.u(30), 0, 180, width=s.u(3))
    s.show()
`,
    expectTypes: [
      'communication_steami_usb_name', 'communication_steami_usb_clear', 'communication_steami_usb_write',
      'display_steami_ledOn', 'display_steami_ledToggle', 'display_steami_ledOff',
      'display_steami_clearOledScreen', 'display_steami_title', 'display_steami_value',
      'display_steami_subtitle', 'display_steami_gauge', 'display_steami_bar',
      'display_steami_compass', 'display_steami_watch', 'display_steami_face',
      'display_steami_circle', 'display_steami_rectangle', 'display_steami_triangle',
      'display_steami_arc', 'display_steami_show',
    ],
  },
  {
    name: 'calibration-statement-and-expr',
    code: `from steami import Compass, Magnetometer

c = Compass()
m = Magnetometer()
c.calibrate(save=True)
ok = m.calibrate(10, save=False)
`,
    expectTypes: [
      'sensors_steami_compassCalibrate',
      'sensors_steami_magnetometerCalibrationOk',
    ],
  },
  {
    // A static Steami call that stays raw must keep its import, even when every
    // imported class init was translated (remainingClasses is then empty).
    name: 'import-kept-for-raw-static-call',
    code: `from steami import Steami, Temperature

t = Temperature()
print(t.read())
Steami.last_error()
`,
    expectTypes: ['sensors_steami_temperature'],
    allowGeneric: true,
    regenMustInclude: ['Steami.last_error()'],
    regenMustMatch: ['import[^\\n]*\\bSteami\\b'],
  },
  {
    // tone(freq) is continuous in the lib (duration_ms=0), not a 250 ms beep.
    name: 'tone-continuous-default',
    code: `from steami import tone

tone(880)
`,
    expectTypes: ['io_steami_tone'],
    regenMustMatch: ['tone\\(int\\(880\\)(, int\\(0\\))?\\)'],
  },
  {
    // Methods whose block has no input for the argument must stay raw.
    name: 'sensor-args-kept-raw',
    code: `from steami import Pressure, Accelerometer, Gesture, Microphone

p = Pressure()
a = Accelerometer()
g = Gesture()
m = Microphone()
print(p.altitude(1020))
print(a.is_shaken(3))
print(g.read(500))
print(m.is_loud(80))
print(m.frequency(60))
`,
    expectTypes: [],
    allowGeneric: true,
    regenMustInclude: ['altitude(1020)', 'is_shaken(3)', 'read(500)', 'is_loud(80)', 'frequency(60)'],
  },
  {
    // calibrate(seconds) as a statement must keep the duration.
    name: 'calibrate-seconds-statement',
    code: `from steami import Compass

c = Compass()
c.calibrate(10)
`,
    expectTypes: [],
    allowGeneric: true,
    regenMustInclude: ['calibrate(10'],
  },
  {
    // steamicc/interfaces#164: the timeout of wait_for_press() is the optional
    // input of the block; empty, the block waits without end as before.
    name: 'wait-for-press-timeout',
    code: `from steami import Buttons

b = Buttons()
nom = b.wait_for_press(5000)
autre = b.wait_for_press()
print(str(nom) + str(autre))
`,
    expectTypes: ['io_steami_waitForButton'],
    countTypes: {io_steami_waitForButton: 2},
    regenMustInclude: ['nom = steami_buttons.wait_for_press(5000)\n', 'autre = steami_buttons.wait_for_press()\n'],
  },
  {
    // A timeout of None waits without end: it is not a number for the TIMEOUT input,
    // so the call stays code (steamicc/interfaces#164, review).
    name: 'wait-for-press-none-stays-code',
    code: `from steami import Buttons
b = Buttons()
nom = b.wait_for_press(None)
print(nom)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['io_steami_waitForButton'],
    regenMustInclude: ['wait_for_press(None)'],
  },
  {
    // arc default width is 1 in the lib; an explicit color cannot be represented.
    name: 'arc-width-and-color',
    code: `from steami import Screen

s = Screen()
s.arc(s.u(64), s.u(64), s.u(30), 0, 90)
s.arc(120, 120, 50, 0, 90, s.RED, 3)
`,
    expectTypes: ['display_steami_arc'],
    allowGeneric: true,
    regenMustMatch: ['width=\\w+\\.u\\(1\\)'],
    regenMustInclude: ['s.RED'],
  },
  {
    // Multi-line subtitle: the regenerated string literal must contain an
    // escaped newline (\n) so the generator's .split("\n") yields two lines,
    // not a literal backslash-n displayed on screen.
    name: 'subtitle-multiline',
    code: `from steami import Screen

s = Screen()
s.subtitle("ligne1", "ligne2")
`,
    expectTypes: ['display_steami_subtitle'],
    regenMustInclude: ["str('ligne1\\nligne2').split('\\n')"],
  },
  {
    // Inside a loop Blockly indents every generated line: a triple-quoted
    // literal would get the indentation inside the string (second line shown
    // with leading spaces). The newline must stay an escape sequence.
    name: 'subtitle-multiline-in-loop',
    code: `from steami import Screen

s = Screen()
while True:
    s.subtitle("ligne1", "ligne2")
`,
    expectTypes: ['display_steami_subtitle'],
    regenMustInclude: ["str('ligne1\\nligne2').split('\\n')"],
  },
  {
    name: 'screen-geometry-centered-text-explicit-calls',
    code: `from steami import Screen, Temperature
from time import sleep

screen = Screen()
temperature = Temperature()
cx, cy = screen.center
h = screen.text_height()

while True:
    t = round(temperature.read(), 1)
    screen.clear()
    screen.text("Température", at=(cx - screen.text_width("Température") // 2, cy - h))
    screen.text(str(t) + " °C", at=(cx - screen.text_width(str(t) + " °C") // 2, cy))
    screen.show()
    sleep(1)
`,
    expectTypes: ['variables_set_tuple', 'display_steami_center', 'display_steami_textHeight',
      'display_steami_textWidth', 'math_steami_intDivide', 'display_steami_textPixels'],
    regenMustInclude: [
      'steami_screen.center',
      'h = steami_screen.text_height()',
      "steami_screen.text('Température', at=(cx - steami_screen.text_width('Température') // 2, cy - h))",
      '// 2, cy))',
      'steami_screen.show()',
    ],
  },
  {
    name: 'screen-geometry-centered-text-for-loop-stays-raw',
    code: `from steami import Screen, Temperature
from time import sleep

screen = Screen()
temperature = Temperature()
cx, cy = screen.center
h = screen.text_height()

while True:
    t = round(temperature.read(), 1)
    screen.clear()
    for texte, y in (("Température", cy - h), (str(t) + " °C", cy)):
        screen.text(texte, at=(cx - screen.text_width(texte) // 2, y))
    screen.show()
    sleep(1)
`,
    expectTypes: ['variables_set_tuple', 'display_steami_center', 'display_steami_textHeight', 'untranslatable_block'],
    allowGeneric: true,
    regenMustInclude: [
      'for texte, y in (("Température", cy - h), (str(t) + " °C", cy)):',
      'screen.text(texte, at=(cx - screen.text_width(texte) // 2, y))',
    ],
  },
  {
    name: 'screen-dimensions-u-and-integer-quotient',
    code: `from steami import Screen

screen = Screen()
w = screen.width
hh = screen.height
r = screen.radius
n = screen.max_chars
m = screen.u(10)
q = 15 * hh // 2
screen.text("ok", at=(screen.u(8), screen.u(16)))
screen.text("px", at=(w // 2, r), scale=2)
`,
    expectTypes: ['display_steami_dimension', 'display_steami_toPixels', 'math_steami_intDivide',
      'display_steami_addOledText'],
    allowGeneric: true,
    regenMustInclude: [
      'w = steami_screen.width', 'hh = steami_screen.height', 'r = steami_screen.radius',
      'n = steami_screen.max_chars', 'm = steami_screen.u(10)', 'q = (15 * hh) // 2',
      'screen.text("px", at=(w // 2, r), scale=2)',
    ],
  },
  {
    name: 'screen-text-width-scale-and-bad-args',
    code: `from steami import Screen

screen = Screen()
a = screen.text_width("abc")
b = screen.text_width("abc", 2)
c = screen.text_width("abc", scale=3)
d = screen.text_width("abc", 1, 2)
`,
    expectTypes: ['display_steami_textWidth'],
    allowGeneric: true,
    regenMustInclude: [
      "a = steami_screen.text_width('abc')",
      "b = steami_screen.text_width('abc', 2)",
      "c = steami_screen.text_width('abc', 3)",
      "screen.text_width('abc', 1, 2)",
    ],
  },
  {
    name: 'integer-quotient-outside-screen-and-true-division',
    code: `a = 7
b = a // 2
c = a / 2
d = (a + 1) // (a - 1)
`,
    expectTypes: ['math_steami_intDivide', 'math_arithmetic'],
    regenMustInclude: ['b = a // 2', 'c = a / 2', 'd = (a + 1) // (a - 1)'],
  },
  {
    // time.ticks_diff with the t0 chronometer reuses the shared translation.
    name: 'ticks-diff-chronometer-from-time-module',
    code: `import time
t0 = time.ticks_ms()
print(time.ticks_diff(time.ticks_ms(), t0))
`,
    expectTypes: ['io_getChronometer'],
    allowGeneric: true,
    regenMustInclude: ['ticks_diff(utime.ticks_ms(), t0)'],
  },
  {
    // `*` is not a name: the cleanup must neither crash nor keep the star import
    // once every use is translated.
    name: 'star-import-converts-and-is-removed',
    code: `from steami import *
t = Temperature()
print(t.read())
`,
    expectTypes: ['sensors_steami_temperature'],
    regenMustExclude: ['import *', 't = Temperature()'],
  },
  {
    name: 'star-import-kept-for-raw-code',
    code: `from steami import *
t = Temperature()
print(t.read())
Steami.last_error()
`,
    expectTypes: ['sensors_steami_temperature'],
    allowGeneric: true,
    regenMustInclude: ['from steami import *', 'Steami.last_error()'],
  },
  {
    // triangle(x0, y0, x1, y1, x2, y2, color, fill): the 7th argument is the colour,
    // given to the colour input (steamicc/interfaces#151); a fill that is not
    // True or False has no choice of the block.
    name: 'screen-triangle-color-and-dynamic-fill-stay-raw',
    code: `from steami import Screen
from steami_screen import RED
s = Screen()
s.triangle(s.u(0), s.u(0), s.u(10), s.u(0), s.u(5), s.u(8), RED, True)
s.triangle(s.u(0), s.u(0), s.u(10), s.u(0), s.u(5), s.u(8), fill=flag)
s.triangle(s.u(0), s.u(0), s.u(10), s.u(0), s.u(5), s.u(8), fill=True)
`,
    expectTypes: ['display_steami_triangle', 'display_steami_screenColor'],
    allowGeneric: true,
    regenMustInclude: ['steami_screen.u(8), color=RED, fill=True)', 'fill=flag)', 'steami_screen.u(8), fill=True)'],
    regenMustExclude: ['fill=False'],
  },
  {
    // Arguments without a block input (colour, fill, scale, offset) keep the call raw. The label of
    // value() has an input since steamicc/interfaces#164 (case value-label).
    name: 'screen-arguments-without-input-stay-raw',
    code: `from steami import Screen
s = Screen()
s.circle(10, 10, 5, s.RED, flag)
s.rect(1, 2, 3, 4, fill=flag)
s.pixel(1, 2, (255, 0, 0))
s.text('a', at='N', color=s.RED, scale=2)
s.value(3, unit='C', label='T', scale=3)
s.bar(3, 10, y_offset=5)
s.gauge(3, 0, 10, s.RED, 4)
s.graph([1, 2], 0, 10, color=s.RED)
s.menu(['a', 'b'], 0, s.RED)
s.compass(90, s.RED)
s.watch(1, 2, 3, s.RED)
s.title('x', color=s.RED)
s.subtitle('a', color=s.RED)
s.clear(s.RED)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['display_steami_circle', 'display_steami_rectangle', 'display_steami_drawOledLine',
      'display_steami_setOledPixel', 'display_steami_addOledText', 'display_steami_textAt', 'display_steami_value',
      'display_steami_bar', 'display_steami_gauge', 'display_steami_graph', 'display_steami_menu',
      'display_steami_compass', 'display_steami_watch', 'display_steami_title', 'display_steami_subtitle',
      'display_steami_clearOledScreen', 'display_steami_setOledBackground'],
    regenMustInclude: ['s.RED, flag)', 'fill=flag)', '(255, 0, 0)', 'scale=2)', "label='T', scale=3)",
      'y_offset=5)', 'gauge(3, 0, 10, s.RED, 4)', 'graph([1, 2], 0, 10, color=s.RED)', '0, s.RED)',
      'compass(90, s.RED)', 'watch(1, 2, 3, s.RED)', "title('x', color=s.RED)", "subtitle('a', color=s.RED)",
      's.clear(s.RED)'],
  },
  {
    // Dynamic or lost arguments (a variable position, a splat, `a or b`) keep the call raw.
    name: 'screen-dynamic-arguments-stay-raw',
    code: `from steami import Screen
s = Screen()
s.text('a', pos)
s.text('a', 10, 20)
s.text('a', at='XX')
s.clear(c)
s.clear(*c)
s.subtitle(*lines)
s.subtitle(a, b)
s.pixel(1, 2, c)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['display_steami_addOledText', 'display_steami_clearOledScreen', 'display_steami_subtitle',
      'display_steami_setOledPixel'],
    regenMustInclude: ["s.text('a', pos)", "s.text('a', 10, 20)", "s.text('a', at='XX')",
      's.clear(c)', 's.clear(*c)', 's.subtitle(*lines)', 's.subtitle(a, b)', 's.pixel(1, 2, c)'],
  },
  {
    // The core keeps `a or b` among the arguments: the text block, centred.
    name: 'screen-text-of-a-boolean-operation',
    code: `from steami import Screen
s = Screen()
s.text(a or b)
`,
    expectTypes: ['display_steami_textAt', 'logic_operation'],
    allowGeneric: true,
    regenMustInclude: ["steami_screen.text(str(a or b), at='CENTER')"],
  },
  {
    // text() without `at` is centred by the library: the block of the named
    // positions, at the centre (steamicc/interfaces#151); a pixel tuple keeps its pixels.
    name: 'screen-text-default-center-and-positional-pixels',
    code: `from steami import Screen
s = Screen()
s.text('a')
s.text('b', (10, 20))
s.clear(WHITE)
`,
    expectTypes: ['display_steami_textAt', 'display_steami_textPixels', 'display_steami_setOledBackground'],
    forbiddenTypes: ['display_steami_addOledText'],
    regenMustInclude: ["text('a', at='CENTER')", "text('b', at=(10, 20))", 'clear((255, 255, 255))'],
  },
  {
    // The colours of the screen: the library constants, imported as a program
    // imports them, and RGB tuples (steamicc/interfaces#151).
    name: 'screen-colours-of-the-drawings',
    code: `from steami import Screen
from steami_screen import RED, WHITE
s = Screen()
ORANGE = (255, 165, 0)
s.clear()
s.rect(s.u(1), s.u(2), s.u(3), s.u(4), color=RED, fill=True)
s.circle(s.u(1), s.u(2), s.u(3), color=ORANGE)
s.circle(s.u(1), s.u(2), s.u(3), fill=True)
s.triangle(s.u(1), s.u(2), s.u(3), s.u(4), s.u(5), s.u(6), color=(0, 0, 255), fill=True)
s.value('ON', unit='', color=RED)
s.gauge(3, 0, 10, color=RED)
s.text('a', at='N', color=WHITE)
s.text('b', at=(10, 20), color=RED)
s.line(s.u(1), s.u(2), s.u(3), s.u(4), color=WHITE)
s.show()
`,
    expectTypes: ['display_steami_screenColor', 'display_steami_screenColorRgb', 'display_steami_rectangle',
      'display_steami_circle', 'display_steami_triangle', 'display_steami_value', 'display_steami_gauge',
      'display_steami_textAt', 'display_steami_textPixels', 'display_steami_drawOledLine'],
    regenMustInclude: ['from steami_screen import RED', 'from steami_screen import WHITE', 'ORANGE = (255, 165, 0)',
      'steami_screen.rect(steami_screen.u(1), steami_screen.u(2), steami_screen.u(3), steami_screen.u(4), color=RED, fill=True)',
      'steami_screen.circle(steami_screen.u(1), steami_screen.u(2), steami_screen.u(3), color=ORANGE)\n',
      'steami_screen.circle(steami_screen.u(1), steami_screen.u(2), steami_screen.u(3), fill=True)',
      'steami_screen.u(6), color=(0, 0, 255), fill=True)', "steami_screen.value('ON', unit='', color=RED)",
      'steami_screen.gauge(3, 0, 10, color=RED)', "steami_screen.text('a', at='N', color=WHITE)",
      "steami_screen.text('b', at=(10, 20), color=RED)",
      'steami_screen.line(steami_screen.u(1), steami_screen.u(2), steami_screen.u(3), steami_screen.u(4), color=WHITE)'],
    regenMustExclude: ['WHITE = ', 'RED = '],
  },
  {
    // A colour given by a function of the program (activites/sound-meter).
    name: 'screen-colour-returned-by-a-function',
    code: `from steami import Screen
from steami_screen import GREEN, RED
s = Screen()
def couleur(db):
    if db >= 80:
        return RED
    return GREEN
db = 70
s.gauge(db, 30, 100, color=couleur(db))
s.show()
`,
    expectTypes: ['display_steami_screenColor', 'display_steami_gauge', 'procedures_callreturn'],
    regenMustInclude: ['from steami_screen import GREEN', 'from steami_screen import RED', 'return RED',
      'steami_screen.gauge(db, 30, 100, color=couleur(db))'],
  },
  {
    // A name the program does not import from steami_screen is its own variable,
    // and an RGB tuple of something else than 0..255 numbers is no colour block.
    name: 'screen-colour-names-of-the-program-stay-variables',
    code: `from steami import Screen
s = Screen()
RED = (200, 0, 0)
point = (1, 2, 300)
s.rect(s.u(1), s.u(2), s.u(3), s.u(4), color=RED)
s.show()
`,
    expectTypes: ['display_steami_rectangle', 'display_steami_screenColorRgb'],
    forbiddenTypes: ['display_steami_screenColor'],
    allowGeneric: true,
    regenMustInclude: ['RED = (200, 0, 0)', 'point = (1, 2, 300)', 'steami_screen.u(4), color=RED)'],
    regenMustExclude: ['from steami_screen import RED'],
  },
  {
    // An import by another name binds the colour name to another colour: the name
    // stays a variable and the import stays, so the drawing keeps its colour.
    name: 'screen-colour-name-bound-by-an-aliased-import',
    code: `from steami import Screen
from steami_screen import RED
from steami_screen import GREEN as RED
s = Screen()
s.rect(s.u(1), s.u(2), s.u(3), s.u(4), color=RED)
s.show()
`,
    expectTypes: ['display_steami_rectangle'],
    forbiddenTypes: ['display_steami_screenColor'],
    allowGeneric: true,
    regenMustMatch: ['from steami_screen import RED\\n(.*\\n)*from steami_screen import GREEN as RED\\n'],
    regenMustInclude: ['steami_screen.u(4), color=RED)'],
  },
  {
    // A colour imported from steami_screen and bound again by a parameter or an
    // assignment is the program's variable there.
    name: 'screen-colour-name-shadowed-by-a-parameter-or-an-assignment',
    code: `from steami import Screen
from steami_screen import BLUE, RED
s = Screen()
def dessiner(RED):
    s.rect(s.u(1), s.u(2), s.u(3), s.u(4), color=RED)
BLUE = 3
dessiner(BLUE)
s.show()
`,
    expectTypes: ['display_steami_rectangle'],
    forbiddenTypes: ['display_steami_screenColor'],
    allowGeneric: true,
    regenMustInclude: ['def dessiner(RED):', 'BLUE = 3', 'steami_screen.u(4), color=RED)'],
  },
  {
    // A tuple of three bytes is an RGB block only as a colour: given to a colour
    // input, or held by a name the program draws with (directly, in a list of
    // colours or a branch of a conditional value). Other tuples stay code.
    name: 'rgb-literal-only-where-the-program-uses-a-colour',
    code: `from steami import Screen
from steami_screen import RED
s = Screen()
version = (1, 0, 2)
for i in (1, 2, 3):
    print(i)
FOND = (10, 20, 30)
JAUGE = RED if version[0] > 0 else (170, 170, 170)
couleurs = [RED, (0, 0, 255)]
for couleur in couleurs:
    s.rect(s.u(1), s.u(2), s.u(3), s.u(4), color=couleur)
s.rect(s.u(1), s.u(2), s.u(3), s.u(4), color=FOND)
s.gauge(3, 0, 10, color=JAUGE)
s.circle(s.u(1), s.u(2), s.u(3), color=(1, 2, 3))
s.show()
`,
    expectTypes: ['display_steami_screenColorRgb'],
    countTypes: { display_steami_screenColorRgb: 4 },
    allowGeneric: true,
    genericMustInclude: ['untranslatable_expression:(1, 0, 2)'],
    regenMustInclude: ['version = (1, 0, 2)', 'for i in (1, 2, 3):', 'FOND = (10, 20, 30)', 'couleurs = [RED, (0, 0, 255)]',
      'JAUGE = RED if version[0] > 0 else (170, 170, 170)', 'color=(1, 2, 3))'],
  },
  {
    // Any three numeric items given as a colour: the RGB block.
    name: 'screen-colour-rgb-of-variables',
    code: `from steami import Screen
s = Screen()
r = 255
g = 165
b = 0
s.rect(s.u(1), s.u(2), s.u(3), s.u(4), color=(r, g, b), fill=True)
s.show()
`,
    expectTypes: ['display_steami_rectangle', 'display_steami_screenColorRgb'],
    regenMustInclude: ['steami_screen.u(4), color=(r, g, b), fill=True)'],
  },
  {
    // Shapes in real pixels (coordinates not in screen.u()): the blocks draw in the
    // 128 grid and would scale them on the V1c, so they stay code, as a text in
    // pixels has its own block.
    name: 'screen-shapes-in-pixels-stay-code',
    code: `from steami import Screen
from steami_screen import RED
s = Screen()
s.rect(0, 10, 128, 10, RED, fill=True)
s.circle(64, 64, 8)
s.triangle(0, 0, 10, 0, 5, 8)
s.line(0, 0, s.u(10), s.u(10), RED)
s.show()
`,
    expectTypes: [],
    forbiddenTypes: ['display_steami_rectangle', 'display_steami_circle', 'display_steami_triangle',
      'display_steami_drawOledLine'],
    allowGeneric: true,
    regenMustInclude: ['s.rect(0, 10, 128, 10, RED, fill=True)', 's.circle(64, 64, 8)', 's.triangle(0, 0, 10, 0, 5, 8)',
      's.line(0, 0, s.u(10), s.u(10), RED)'],
  },
  {
    // The subtitle block generates a splat: converting its code back keeps every text.
    name: 'subtitle-generated-splat-round-trip',
    code: `from steami import Screen
s = Screen()
s.subtitle(*str('A').split("\\n"))
s.subtitle(*str('B').split("\\n"))
`,
    expectTypes: ['display_steami_subtitle'],
    regenMustInclude: ["subtitle('A')", "subtitle('B')"],
    regenMustExclude: ['split('],
  },
  {
    // steamicc/interfaces#134: py2vitta writes `subtitle(a, b)` as one text split
    // into lines; a line computed by a block is part of the text.
    name: 'subtitle-of-a-text-and-a-value-split-into-lines',
    code: `from steami import Battery, Screen
s = Screen()
b = Battery()
s.subtitle(*str('Pas de jauge\\n' + str(b.error())).split('\\n'))
`,
    expectTypes: ['display_steami_subtitle', 'io_steami_handleInfo'],
    regenMustInclude: [String.raw`steami_screen.subtitle(*str('Pas de jauge\n' + str(steami_battery.error())).split('\n'))`],
  },
  {
    // steamicc/interfaces#134: the value block writes its unit, '' for none, and the
    // blocks write the functions right after the objects (py2vitta's order).
    name: 'value-without-unit-and-function-after-the-objects',
    code: `from steami import Microphone, Screen
s = Screen()
s.begin()
m = Microphone()
N = 3

def dessiner(niveau):
    s.value(niveau, unit='')
    s.show()
dessiner(m.read())
`,
    expectTypes: ['display_steami_value', 'procedures_defnoreturn'],
    regenMustInclude: ["steami_screen.value(niveau, unit='')"],
    regenMustMatch: ['steami_microphone = Microphone\\(\\)\\n+def dessiner\\(niveau\\):[\\s\\S]*\\nN = 3\\n'],
  },
  {
    // steamicc/interfaces#134: a colour held by a variable or passed as an argument.
    name: 'led-of-a-variable-colour',
    code: `from steami import Led
leds = Led()

def allumer(couleur):
    leds.on(couleur)
    leds.toggle(couleur)
    leds.off(couleur)
allumer(Led.BLUE)
c = Led.RED
leds.on(c)
leds.on(Led.GREEN)
`,
    expectTypes: ['display_steami_ledOnDynamic', 'display_steami_ledToggleDynamic', 'display_steami_ledOffDynamic',
      'display_steami_ledColor', 'display_steami_ledOn'],
    regenMustInclude: ['steami_led.on(couleur)\n', 'steami_led.toggle(couleur)\n', 'steami_led.off(couleur)\n',
      'allumer(Led.BLUE)\n', 'c = Led.RED\n', 'steami_led.on(c)\n', 'steami_led.on(Led.GREEN)\n', 'from steami import Led\n'],
  },
  {
    // steamicc/interfaces#134: a connector pin read with its pull-up resistor.
    name: 'digital-pin-read-with-pull-up',
    code: `import machine
p1 = machine.Pin('P1', machine.Pin.IN, machine.Pin.PULL_UP)
p2 = machine.Pin('P2', machine.Pin.IN)
niveau = p1.value()
autre = p2.value()
`,
    expectTypes: ['io_steami_readDigitalPinPullUp', 'io_readDigitalPin'],
    regenMustInclude: ["p1 = machine.Pin('P1', machine.Pin.IN, machine.Pin.PULL_UP)\n", 'niveau = p1.value()\n',
      "p2 = machine.Pin('P2', machine.Pin.IN)\n", 'autre = p2.value()\n'],
  },
  {
    name: 'subtitle-multiline-keeps-apostrophe',
    code: `from steami import Screen
s = Screen()
s.subtitle("L'eau", "ok")
`,
    expectTypes: ['display_steami_subtitle'],
    regenMustInclude: ["str(\"L'eau\\nok\").split"],
  },
  {
    // Generated literals are written like ast.unparse (Python repr): single quotes.
    name: 'python-style-quotes-buttons-face-subtitle',
    code: `from steami import Screen, Buttons
s = Screen()
b = Buttons()
s.face("happy", compact=False)
if b.is_pressed("A"):
    s.title("x")
if b.was_pressed("B"):
    s.title("y")
s.value(b.get_presses("UP"))
s.subtitle(*str(1).split("\\n"))
print("fin" + "\\n")
`,
    expectTypes: ['display_steami_face', 'io_steami_buttonPressed', 'io_steami_buttonWasPressed',
      'display_steami_subtitle', 'io_steami_buttonPressCount'],
    regenMustInclude: ["get_presses('UP')", "steami_screen.face('happy', compact=False)", "steami_buttons.is_pressed('A')",
      "steami_buttons.was_pressed('B')", ".split('\\n'))", " + '\\n')"],
    regenMustExclude: ['"'],
  },
  {
    // Text with an apostrophe: written as repr() does, in double quotes.
    name: 'python-style-quotes-text-with-apostrophe',
    code: `from steami import Screen
s = Screen()
s.title("l'écran")
s.subtitle("l'écran")
`,
    expectTypes: ['display_steami_title', 'display_steami_subtitle'],
    regenMustInclude: ['steami_screen.title("l\'écran")', 'steami_screen.subtitle("l\'écran")'],
  },
  {
    // steamicc/interfaces#123: round() is a builtin, the program does not import math.
    name: 'round-without-math-import',
    code: `from steami import Screen, Microphone
s = Screen()
m = Microphone()
s.value(round(m.read()), unit="dB")
print(round(m.read()))
`,
    expectTypes: ['math_round', 'display_steami_value'],
    regenMustInclude: ['round(steami_microphone.read())'],
    regenMustExclude: ['import math'],
  },
  {
    // The math functions still import math next to a round().
    name: 'round-with-math-function-keeps-math-import',
    code: `import math
print(round(2.5))
print(math.sqrt(2))
`,
    expectTypes: ['math_round'],
    regenMustInclude: ['import math', 'round(2.5)', 'math.sqrt(2)'],
  },
  {
    // steamicc/interfaces#124: a printed literal keeps its first and last characters.
    name: 'print-literal-keeps-its-text',
    code: `print('Bonjour !')
print("no result")
print("l'eau")
`,
    expectTypes: ['communication_serialWrite', 'text'],
    regenMustInclude: ["print('Bonjour !')", "print('no result')", 'print("l\'eau")'],
  },
  {
    // steamicc/interfaces#124: the literals of a join are not wrapped in str().
    name: 'print-join-of-literals-and-str',
    code: `x = 3
print('a' + str(x) + 'b')
`,
    expectTypes: ['communication_serialWrite'],
    regenMustInclude: ["print('a' + str(x) + 'b')"],
  },
  {
    // steamicc/interfaces#124: the graph block writes its own utime.sleep_ms(50).
    name: 'graph-serial-write-absorbs-its-pause',
    code: `from steami import Temperature
import utime
t = Temperature()
while True:
    print('@Graph:Temp:' + str(t.read()) + '|')
    utime.sleep_ms(50)
    utime.sleep(1)
`,
    expectTypes: ['communication_graphSerialWrite', 'io_pause'],
    regenMustInclude: ["    utime.sleep_ms(50)\n    utime.sleep(1)"],
    regenMustMatch: ['^(?![\\s\\S]*sleep_ms\\(50\\)[\\s\\S]*sleep_ms\\(50\\))'],
  },
  {
    // A pause of another length after the graph stays a pause block.
    name: 'graph-serial-write-keeps-another-pause',
    code: `from steami import Temperature
import utime
t = Temperature()
print('@Graph:Temp:' + str(t.read()) + '|')
utime.sleep_ms(200)
`,
    expectTypes: ['communication_graphSerialWrite', 'io_pause'],
    regenMustInclude: ['utime.sleep_ms(50)\nutime.sleep_ms(200)'],
  },
  {
    // steamicc/interfaces#124: the line, text and pixel blocks show the screen
    // themselves: the show() after them is theirs, not a second show block.
    name: 'self-showing-screen-blocks-absorb-their-show',
    code: `from steami import Screen
s = Screen()
s.clear()
s.line(s.u(24), s.u(64), s.u(104), s.u(64))
s.show()
s.text('a', at=(s.u(40), s.u(60)))
s.show()
s.triangle(s.u(64), s.u(24), s.u(29), s.u(84), s.u(99), s.u(84), fill=False)
s.show()
`,
    expectTypes: ['display_steami_drawOledLine', 'display_steami_addOledText', 'display_steami_triangle'],
    regenMustInclude: ['steami_screen.line(steami_screen.u(24), steami_screen.u(64), steami_screen.u(104), steami_screen.u(64))\n'
      + 'steami_screen.show()\nsteami_screen.text(',
    "steami_screen.text('a', at=(steami_screen.u(40), steami_screen.u(60)))\nsteami_screen.show()\nsteami_screen.triangle("],
    regenMustExclude: ['steami_screen.show()\nsteami_screen.show()'],
  },
  {
    // steamicc/interfaces#124: the voltage is written like ast.unparse.
    name: 'adc-voltage-spaced-like-ast-unparse',
    code: `import pyb
p0 = pyb.ADC('P0')
print(p0.read() / 4096 * 3.3)
`,
    expectTypes: ['io_getVoltage'],
    regenMustInclude: ['p0.read() / 4096 * 3.3'],
  },
  {
    // A name imported from time and still used by raw code must keep its import.
    name: 'time-import-kept-for-raw-reference',
    code: `from time import sleep
sleep(1)
f = lambda: sleep(2)
f()
`,
    expectTypes: ['io_pause'],
    allowGeneric: true,
    regenMustInclude: ['from time import sleep', 'lambda: sleep(2)'],
  },
  {
    name: 'qualified-steami-board-methods',
    code: `import steami
steami.Steami.begin()
print(steami.Steami.release_name())
if steami.Steami.has(steami.Function.SCREEN) and steami.Steami.is_v1c():
    steami.Steami.claim(steami.Chip.BME280)
`,
    expectTypes: ['io_steami_boardBegin', 'io_steami_release', 'io_steami_hasFunction', 'io_steami_boardIsV1c',
      'io_steami_boardClaim', 'io_steami_chip'],
    regenMustInclude: ['Steami.release_name()', 'Steami.has(Function.SCREEN)', 'Steami.claim(Chip.BME280)'],
  },
  {
    name: 'steami-screen-module-screen',
    code: `import steami_screen
screen = steami_screen.Screen(display)
screen.title("ok")
screen.show()
`,
    expectTypes: ['display_steami_title', 'display_steami_show'],
    regenMustExclude: ['import steami_screen'],
  },
  {
    // The blocks name the screen instance `steami_screen`: when the program uses
    // the module for more than the constructor, the screen stays raw, in order.
    name: 'steami-screen-module-used-elsewhere-stays-raw',
    code: `import steami_screen
screen = steami_screen.Screen(display)
screen.text("ok", color=steami_screen.RED)
screen.show()
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['display_steami_show'],
    regenMustMatch: ['import steami_screen\\nscreen = steami_screen\\.Screen\\(display\\)\\n[^\\n]*color=steami_screen\\.RED\\)\\nscreen\\.show\\(\\)'],
  },
  {
    // steamicc/interfaces#73: the shared converter turns any .format() call into
    // a text join of its string and name arguments, dropping the format string.
    name: 'format-with-spec-stays-raw',
    code: `def une_decimale(valeur):
    return "{:.1f}".format(valeur) if valeur > 0 else "--"

print("{:.1f}".format(3.14159))
print("{} et {}".format(1, len("ab")))
print(foo("a"))
`,
    expectTypes: ['untranslatable_expression'],
    allowGeneric: true,
    // print(x) removes the quotes of its argument's text (shared ast_communication.js)
    regenMustInclude: ['"{:.1f}".format(valeur)', '"{:.1f}".format(3.14159)', '"{} et {}".format(1, len("ab"))', "foo('a')"],
    regenMustExclude: ['str(valeur)', '{:.1f}.format(3', 'foo(a)'],
  },
  {
    // The text join block writes ('{}' * N).format(...): that shape still converts.
    name: 'format-of-a-text-join-converts',
    code: `a = 1
c = 2
print(('{}' * 3).format(a, 'b', c))
`,
    expectTypes: ['text_join'],
    regenMustInclude: ["('{}' * 3).format(a, 'b', c)"],
  },
  {
    // steamicc/interfaces#73: a screen or sensor that raw code still uses (a
    // drawing option the blocks lack, a tuple of sensors) names the instance of
    // the blocks: one Screen() and one begin(), as in the program.
    name: 'instance-kept-by-raw-code-aliases-the-block-instance',
    code: `from steami import Screen, Temperature
from steami_screen import RED
ecran = Screen()
ecran.begin()
t = Temperature()
for capteur in (t,):
    capteur.begin()
ecran.clear()
ecran.title("T")
ecran.graph([1, 2], min_val=0, max_val=3, color=RED)
ecran.value(t.read(), unit="C")
ecran.show()
`,
    expectTypes: ['display_steami_title', 'display_steami_value', 'sensors_steami_temperature'],
    allowGeneric: true,
    regenMustInclude: ['ecran = steami_screen', 't = steami_temperature', 'ecran.graph([1, 2], min_val=0, max_val=3, color=RED)',
      'from steami_screen import RED'],
    regenMustExclude: ['ecran = Screen()', 'ecran.begin()', 't = Temperature()'],
    regenMustMatch: ['^(?![\\s\\S]*Screen\\(\\)[\\s\\S]*Screen\\(\\))', '^(?![\\s\\S]*\\.begin\\(\\)[\\s\\S]*screen\\.begin\\(\\))',
      'steami_screen = Screen\\(\\)[\\s\\S]*ecran = steami_screen',
      // steamicc/interfaces#101: the raw drawing call runs on to the show()
      'steami_screen\\.clear\\(\\)\\nsteami_screen\\.title'],
  },
  {
    // steamicc/interfaces#99, #134: the block « démarrer » uses the instance of the
    // blocks, the raw call the program's variable, made its alias: one object
    // begun once, no NameError.
    name: 'sensor-with-only-raw-calls-aliases-the-instance-of-the-start-block',
    code: `from steami import Pressure
p = Pressure()
p.begin()
print(p.altitude(1013.25))
`,
    expectTypes: ['io_steami_handleBegin'],
    allowGeneric: true,
    regenMustInclude: ['from steami import Pressure', 'steami_pressure = Pressure()', 'p = steami_pressure',
      'steami_pressure.begin()', 'p.altitude(1013.25)'],
    regenMustExclude: ['p = Pressure()', 'p.begin()'],
  },
  {
    name: 'screen-with-only-raw-calls-keeps-its-instance',
    code: `from steami import Screen
from steami_screen import RED
ecran = Screen()
ecran.begin()
ecran.graph([50], min_val=0, max_val=100, color=RED)
`,
    expectTypes: [],
    allowGeneric: true,
    regenMustInclude: ['from steami import Screen', 'ecran = Screen()', 'ecran.begin()',
      'ecran.graph([50], min_val=0, max_val=100, color=RED)'],
    regenMustExclude: ['= steami_screen', 'steami_screen = ', 'steami_screen.'],
  },
  {
    // begin() alone is the block « démarrer »: the program keeps its sensor, started.
    name: 'begin-only-instance-is-the-start-block',
    code: `from steami import Temperature
t = Temperature()
t.begin()
`,
    expectTypes: ['io_steami_handleBegin'],
    regenMustInclude: ['from steami import Temperature', 'steami_temperature = Temperature()', 'steami_temperature.begin()'],
    regenMustExclude: ['t = Temperature()', 't.begin()'],
  },
  {
    // steamicc/interfaces#73: an import over several lines, every name translated.
    name: 'multiline-steami-import-is-removed',
    code: `from steami import (
    Temperature,
    Humidity,
)
t = Temperature()
h = Humidity()
print(t.read(), h.read())
`,
    expectTypes: ['sensors_steami_temperature', 'sensors_steami_humidity'],
    regenMustExclude: ['from steami import (', 't = Temperature()'],
  },
  {
    // steamicc/interfaces#73: the names the blocks import leave the raw import,
    // which keeps only the names raw code still uses.
    name: 'steami-import-keeps-only-raw-names',
    code: `from steami import (Temperature, Humidity, Steami as S,)
t = Temperature()
h = Humidity()
print(t.read(), h.read())
S.last_error()
`,
    expectTypes: ['sensors_steami_temperature', 'sensors_steami_humidity'],
    allowGeneric: true,
    regenMustInclude: ['from steami import Steami as S\n', 'S.last_error()'],
    regenMustExclude: ['Humidity, Steami', 't = Temperature()'],
  },
  {
    // steamicc/interfaces#73, micropython-steami-sample examples/steami-board/weather-station
    // (docstring shortened): the three symptoms together. The page titles are read
    // at PAGES[int(page)], the index the list block writes: PAGES[page] stays code
    // (steamicc/interfaces#159), and code in the title would add a show() after clear().
    name: 'weather-station-example',
    code: `"""Carte : une station météo sur quatre pages de l'écran."""

import math
from time import sleep_ms

from steami import (
    Buttons,
    Compass,
    Gesture,
    Humidity,
    Pressure,
    Screen,
    Steami,
    Temperature,
)
from steami_screen import BLUE, RED

ecran = Screen()
ecran.begin()  # réserve l'image en mémoire, au début du programme
temperature = Temperature()
humidite = Humidity()
pression = Pressure()
boussole = Compass()
boutons = Buttons()
gestes = Gesture()  # V1a et V1b seulement
for fonction in (temperature, humidite, pression, boussole, boutons):
    fonction.begin()
a_des_gestes = gestes.begin()  # sur une V1c : écrit E20 et rend False
Steami.print_info()

COULEUR_JAUGE = BLUE if Steami.is_v1c() else (170, 170, 170)
PAGES = ("Température", "Humidité", "Pression", "Boussole")
TAILLE_HISTORIQUE = 40
historique = []  # les 40 dernières pressions
page = 0


def une_decimale(valeur):
    """La valeur avec une décimale, ou « -- » quand elle vaut nan."""
    return "{:.1f}".format(valeur) if not math.isnan(valeur) else "--"


def dessiner(page):
    ecran.clear()
    if page == 0:
        ecran.title(PAGES[int(page)])
        ecran.value(une_decimale(temperature.read()), unit="C")
    elif page == 1:
        h = humidite.read()
        ecran.gauge(h, min_val=0, max_val=100, color=COULEUR_JAUGE)
        ecran.title(PAGES[int(page)])
        ecran.value(une_decimale(h), unit="%")
    elif page == 2:
        ecran.title(PAGES[int(page)])
        ecran.graph(historique, min_val=950, max_val=1050, color=RED)
        ecran.subtitle("hPa")
    else:
        ecran.compass(boussole.heading())  # la rose remplit l'écran : pas d'autre texte
    ecran.show()


try:
    while True:
        if boutons.was_pressed("RIGHT") or boutons.was_pressed("A"):
            page = (page + 1) % 4
        if boutons.was_pressed("LEFT") or boutons.was_pressed("B"):
            page = (page + 3) % 4
        if a_des_gestes and gestes.read() == Gesture.RIGHT:
            page = (page + 1) % 4
        historique.append(pression.read())
        if len(historique) > TAILLE_HISTORIQUE:
            historique.pop(0)
        dessiner(page)
        sleep_ms(200)
except KeyboardInterrupt:
    pass
finally:
    ecran.clear()
    ecran.show()
`,
    expectTypes: ['display_steami_title', 'display_steami_value', 'sensors_steami_temperature', 'io_steami_buttonWasPressed'],
    allowGeneric: true,
    regenMustInclude: ['"{:.1f}".format(valeur)', 'ecran = steami_screen', 'temperature = steami_temperature',
      'gestes = steami_gesture', 'steami_screen.gauge(h, 0, 100, color=COULEUR_JAUGE)',
      // the colours have their blocks (steamicc/interfaces#151); RED stays imported for the raw graph
      'COULEUR_JAUGE = BLUE if Steami.is_v1c() else (170, 170, 170)', 'from steami_screen import BLUE\n',
      'from steami_screen import RED\n', "ecran.graph(historique, min_val=950, max_val=1050, color=RED)"],
    regenMustExclude: ['str(valeur)', 'ecran = Screen()', 'ecran.begin()', 'from steami import ('],
    regenMustMatch: ['^(?![\\s\\S]*Screen\\(\\)[\\s\\S]*Screen\\(\\))', '^(?![\\s\\S]*\\ntemperature = Temperature\\(\\))',
      // Gesture stays imported for the raw Gesture.RIGHT; Steami.print_info() has
      // its block (steamicc/interfaces#157), which imports Steami.
      'from steami import Gesture\\n', 'from steami import Steami\\n', '\\nSteami\\.print_info\\(\\)\\n',
      // steamicc/interfaces#101: the show() after the if/elif/else is enough
      'steami_screen\\.clear\\(\\)\\n\\s*if page == 0:'],
  },
  {
    // steamicc/interfaces#101: every branch of the if/else shows the screen.
    name: 'clear-before-an-if-else-showing-in-every-branch',
    code: `from steami import Screen
ecran = Screen()
page = 0
ecran.clear()
if page == 0:
    ecran.title("Page 0")
    ecran.show()
else:
    ecran.title("Page 1")
    ecran.show()
`,
    expectTypes: ['display_steami_clearOledScreen', 'controls_if', 'display_steami_show'],
    regenMustMatch: ['steami_screen\\.clear\\(\\)\\nif page == 0:'],
  },
  {
    // steamicc/interfaces#101: the else branch does not show the cleared screen.
    name: 'clear-before-an-if-else-with-a-branch-not-showing',
    code: `from steami import Screen
ecran = Screen()
page = 0
ecran.clear()
if page == 0:
    ecran.title("Page 0")
    ecran.show()
else:
    ecran.title("Page 1")
`,
    expectTypes: ['display_steami_clearOledScreen', 'controls_if', 'display_steami_show'],
    regenMustInclude: ['steami_screen.clear()\nsteami_screen.show()\nif page == 0:'],
  },
  {
    // steamicc/interfaces#130: ast.unparse writes `a and (not b)`; the negation in
    // parentheses is an operand of the and/or block, not an empty input (True).
    name: 'parenthesized-not-in-a-boolean-operation',
    code: `fort = False
maintenant = True
if maintenant and (not fort):
    print('a')
x = fort or (not maintenant)
`,
    expectTypes: ['logic_operation', 'logic_negate'],
    regenMustInclude: ['if maintenant and (not fort):', 'x = fort or (not maintenant)'],
  },
  {
    // steamicc/interfaces#130: a text method on a list item works on that item,
    // not on a variable named after the code (`NOMS_5Bchoix_5D.lower()`). The
    // index is written int(choix), as the block writes it (steamicc/interfaces#159).
    name: 'text-method-on-a-list-item',
    code: `NOMS = ['HAPPY', 'SAD']
choix = 0
print(NOMS[int(choix)].lower())
`,
    expectTypes: ['text_changeCase', 'lists_getIndex'],
    regenMustInclude: ['print(NOMS[int(choix)].lower())'],
    regenMustExclude: ['_5B'],
  },
  {
    // A list method on a list item has no block for that item: it stays code.
    name: 'list-method-on-a-list-item-stays-code',
    code: `L = [[1], [2]]
L[0].append(3)
`,
    expectTypes: [],
    allowGeneric: true,
    regenMustInclude: ['L[0].append(3)'],
    regenMustExclude: ['_5B'],
  },
  {
    // steamicc/interfaces#130: the global block holds one name; a statement with
    // several names stays code instead of keeping only the last one.
    name: 'global-with-several-names-keeps-them-all',
    code: `temp = 0
hum = 0

def lire():
    global temp, hum
    temp = 1
    hum = 2
`,
    expectTypes: ['procedures_defnoreturn'],
    allowGeneric: true,
    regenMustInclude: ['    global temp, hum\n'],
  },
  {
    // steamicc/interfaces#192: an import protected by try stays where it is, as
    // code; moved to the head, it raised the error that except should catch.
    name: 'import-inside-try-stays-in-place',
    code: `try:
    import bluetooth
except ImportError:
    bluetooth = None

if bluetooth:
    print('BLE')
`,
    expectTypes: [],
    allowGeneric: true,
    genericMustInclude: ['untranslatable_block:import bluetooth'],
    regenMustInclude: ['try:\n    import bluetooth\nexcept ImportError:\n'],
    regenMustExclude: ['    pass\n'],
  },
  {
    // steamicc/interfaces#192: an import inside a function or an if stays there too.
    name: 'import-inside-a-function-stays-in-place',
    code: `def attendre():
    import machine
    machine.idle()

if True:
    from steami import Screen
`,
    expectTypes: ['procedures_defnoreturn'],
    allowGeneric: true,
    genericMustInclude: ['untranslatable_block:import machine', 'untranslatable_block:from steami import Screen'],
    regenMustInclude: ['def attendre():\n    import machine\n', 'if True:\n    from steami import Screen\n'],
  },
  {
    // steamicc/interfaces#193: the procedure block holds plain parameter names;
    // a default value, *args or **kwargs keeps the function as code, with its calls.
    name: 'function-with-a-default-parameter-stays-code',
    code: `def f(r, s=3):
    return r + s

def g(*valeurs, **options):
    print(len(valeurs))

x = f(1)
g(1, 2)
`,
    expectTypes: [],
    allowGeneric: true,
    genericMustInclude: ['untranslatable_block:def f(r, s=3):\n    return r + s'],
    regenMustInclude: ['def f(r, s=3):\n', 'def g(*valeurs, **options):\n', 'x = f(1)\n'],
  },
  {
    name: 'function-with-plain-parameters-is-a-block',
    code: `def f(r, s):
    return r + s

x = f(1, 3)
`,
    expectTypes: ['procedures_defreturn', 'procedures_callreturn'],
    regenMustInclude: ['def f(r, s):\n'],
  },
  {
    name: 'global-with-one-name-is-a-block',
    code: `temp = 0

def lire():
    global temp
    temp = 1
`,
    expectTypes: ['variables_global'],
    regenMustInclude: ['    global temp\n'],
  },
  {
    // steamicc/interfaces#130: the screen passed to a function of the program is
    // the screen of the blocks, not a second variable `steami_screen2`.
    name: 'screen-passed-to-a-raw-function-keeps-its-name',
    code: `from steami import Screen
from show_lines import show_lines
steami_screen = Screen()
steami_screen.clear()
show_lines(steami_screen, ['a', 'b'])
steami_screen.show()
`,
    expectTypes: ['display_steami_clearOledScreen'],
    allowGeneric: true,
    regenMustInclude: ["show_lines(steami_screen, ['a', 'b'])"],
    regenMustExclude: ['steami_screen2'],
  },
  {
    // steamicc/interfaces#130: a text keeps its escape sequences as one character
    // each, written back like ast.unparse (`'\nClap'`, not `'\\nClap'`).
    name: 'escape-sequences-in-texts',
    code: String.raw`n = 3
x = 'Claps: ' + str(n) + '\nClap your hands'
y = 'a\tb\\c'
z = "l'eau\n"
print('fin\x01')
`,
    expectTypes: ['text_join_simple', 'text'],
    regenMustInclude: [String.raw`x = 'Claps: ' + str(n) + '\nClap your hands'`, String.raw`y = 'a\tb\\c'`,
      String.raw`z = "l'eau\n"`, String.raw`print('fin\x01')`],
  },
  {
    // steamicc/interfaces#130: the shared print reads a text with an escape
    // sequence in a join as newlines to add and dropped the rest of the join.
    name: 'print-of-a-join-with-an-escape-sequence-keeps-the-join',
    code: String.raw`n = 3
print('a\tb' + str(n))
print(str(n) + '\n')
`,
    expectTypes: ['communication_serialWrite'],
    regenMustInclude: [String.raw`print('a\tb' + str(n))`, String.raw`print(str(n) + '\n')`],
  },
  {
    // steamicc/interfaces#130: the menu block writes the selection as the library
    // names it (`selected=choix`), not `int(choix + 1) - 1`.
    name: 'menu-selection-written-as-a-keyword',
    code: `from steami import Screen
s = Screen()
e = ['a', 'b']
choix = 0
s.menu(e, selected=choix)
s.menu(e, 1)
s.menu(e, selected=choix * 2)
`,
    expectTypes: ['display_steami_menu'],
    regenMustInclude: ['steami_screen.menu(e, selected=choix)\n', 'steami_screen.menu(e, selected=1)\n',
      'steami_screen.menu(e, selected=choix * 2)\n'],
  },
  {
    // steamicc/interfaces#130: an unpacking is written like ast.unparse.
    name: 'tuple-unpacking-written-like-ast-unparse',
    code: `from steami import Color
c = Color()
rouge, vert, bleu = c.read()
print(rouge + vert + bleu)
`,
    expectTypes: ['variables_set_tuple', 'sensors_steami_colorRgb'],
    regenMustInclude: ['rouge, vert, bleu = steami_color.read()\n'],
  },
  {
    // steamicc/interfaces#130: the repeat block writes int() around a computed
    // count: `range(int(n))` is that block with n, not with int(n).
    name: 'repeat-count-in-int-is-the-count-of-the-block',
    code: `n = 3
for count in range(int(n)):
    print('x')
`,
    expectTypes: ['controls_repeat'],
    regenMustInclude: ['for count in range(int(n)):\n'],
  },
  {
    // steamicc/interfaces#156: the PWM blocks write a duty cycle in percent
    // through machine.PWM, and their code comes back to the same blocks.
    name: 'pwm-percent-duty-round-trips',
    code: `import machine
import utime

pwm_p10 = machine.PWM(machine.Pin('P10'), freq=100, duty_u16=0)

pwm_p10.freq(int(1000))
pwm_p10.duty_u16(32768)
for niveau in range(0, 101, 10):
    pwm_p10.duty_u16(int(min(max(niveau, 0), 100) * 65535 / 100))
    utime.sleep_ms(30)
pwm_p10.duty_u16(0)
`,
    expectTypes: ['io_setPwm', 'io_writePwm', 'io_stopPwm'],
    regenMustInclude: ["pwm_p10 = machine.PWM(machine.Pin('P10'), freq=100, duty_u16=0)\n",
      'pwm_p10.freq(int(1000))\npwm_p10.duty_u16(32768)\n',
      '    pwm_p10.duty_u16(int(min(max(niveau, 0), 100) * 65535 / 100))\n',
      'pwm_p10.duty_u16(0)\n'],
    regenMustExclude: ['pyb', 'pulse_width'],
  },
  {
    // The servo block has its own machine.PWM at 50 Hz (servo_p10), apart from
    // the 100 Hz one of the PWM blocks: both come back as their blocks.
    name: 'servo-angle-round-trips-next-to-a-pwm-block',
    code: `import machine
import utime

servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)

pwm_p7 = machine.PWM(machine.Pin('P7'), freq=100, duty_u16=0)
pwm_p7.freq(int(440))
pwm_p7.duty_u16(32768)
for angle in range(-90, 91, 10):
    servo_p10.duty_u16(int((1550 + min(max(angle, -90), 90) * 950 / 90) * 65535 / 20000))
    utime.sleep(0.3)
servo_p10.duty_u16(int((1550 + min(max(0, -90), 90) * 950 / 90) * 65535 / 20000))
`,
    expectTypes: ['actuators_setServoAngle', 'io_setPwm'],
    countTypes: {actuators_setServoAngle: 2},
    regenMustInclude: ["servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)\n",
      "pwm_p7 = machine.PWM(machine.Pin('P7'), freq=100, duty_u16=0)\n",
      '    servo_p10.duty_u16(int((1550 + min(max(angle, -90), 90) * 950 / 90) * 65535 / 20000))\n'],
    regenMustExclude: ['pyb', 'setServoAngle'],
  },
  {
    // steamicc/interfaces#153: value() draws str(x) and x alike unless x is a
    // float out of range ('nan' against '--'): the text conversion of a call
    // stays, as it does for a name.
    name: 'value-keeps-the-text-conversion-of-a-call',
    code: `from steami import Microphone, Screen
s = Screen()
m = Microphone()
db = m.read()
s.value(str(round(db)), unit='dB')
s.value(str(m.read()), unit='dB')
s.value(str(db), unit='dB')
s.value(round(db), unit='dB')
print(str(round(db)))
`,
    expectTypes: ['display_steami_value', 'variables_force_type', 'math_round'],
    countTypes: {variables_force_type: 3},
    regenMustInclude: ["steami_screen.value(str(round(db)), unit='dB')\n",
      "steami_screen.value(str(steami_microphone.read()), unit='dB')\n",
      "steami_screen.value(str(db), unit='dB')\n", "steami_screen.value(round(db), unit='dB')\n",
      'print(str(round(db)))\n'],
  },
  {
    // The old pyb form wrote timer ticks: it is not the percent block.
    name: 'pwm-pyb-pulse-width-is-not-the-percent-block',
    code: `import pyb
p10 = pyb.Pin('P10', pyb.Pin.OUT_PP)
tim_p10 = pyb.Timer(16, freq=100)
pwm_p10 = tim_p10.channel(1, pyb.Timer.PWM, pin=p10)
pwm_p10.pulse_width(int(128))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['io_writePwm'],
    regenMustInclude: ['pulse_width(int(128))'],
  },
  {
    // steamicc/interfaces#157: the board report and the configuration zone.
    name: 'board-report-revision-and-origin-blocks',
    code: `from steami import Steami
Steami.print_info()
r = Steami.revision()
o = Steami.origin()
print(str(r) + ' ' + o)
`,
    expectTypes: ['io_steami_printInfo', 'io_steami_boardRevision', 'io_steami_boardOrigin'],
    regenMustInclude: ['from steami import Steami\n', 'Steami.print_info()\n', 'r = Steami.revision()\n',
      'o = Steami.origin()\n'],
  },
  {
    // The configuration zone: the board name (read, written) and the calibrations it keeps. Each block calls a helper
    // function of FUNCTIONS_STEAMI that is in the program; it comes back with the helpers.
    name: 'board-config-name-and-calibration-blocks',
    code: BOARD_CONFIG_PROGRAM,
    expectTypes: ['io_steami_boardName', 'io_steami_setBoardName', 'io_steami_calibrationStored'],
    countTypes: {io_steami_boardName: 2, io_steami_setBoardName: 1, io_steami_calibrationStored: 2},
    fieldsMustInclude: ['io_steami_calibrationStored.SENSOR=magnetometer', 'io_steami_calibrationStored.SENSOR=microphone'],
    regenMustInclude: ['def steami_board_name():\n', 'def steami_set_board_name(name):\n',
      'def steami_calibration_stored(sensor):\n', "if steami_board_name() == '':\n",
      "    steami_set_board_name('STeaMi-1')\n", "steami_calibration_stored('magnetometer')",
      "steami_calibration_stored('microphone')", 'config.load_strict()\n', 'config.save()\n'],
  },
  {
    // Every calibration of the menu, with the helper functions of the blocks only called: the blocks put them back.
    name: 'calibration-stored-every-sensor',
    code: `from steami import Steami
print(str(steami_calibration_stored('magnetometer')))
print(str(steami_calibration_stored('accelerometer')))
print(str(steami_calibration_stored('microphone')))
print(str(steami_calibration_stored('bme280')))
print(str(steami_calibration_stored('wsen_hids')))
print(str(steami_calibration_stored('wsen_pads')))
`,
    expectTypes: ['io_steami_calibrationStored'],
    countTypes: {io_steami_calibrationStored: 6},
    fieldsMustInclude: ['magnetometer', 'accelerometer', 'microphone', 'bme280', 'wsen_hids', 'wsen_pads']
      .map(k => 'io_steami_calibrationStored.SENSOR=' + k),
    regenMustInclude: ['def steami_calibration_stored(sensor):\n', "bool(config.get_temperature_calibration(sensor))",
      "steami_calibration_stored('wsen_pads')"],
  },
  {
    // The Bluetooth thermometer: the factory runs once before the program, the block updates the value in the loop.
    name: 'ble-thermometer-block',
    code: BLE_THERMOMETER_PROGRAM,
    expectTypes: ['communication_steami_thermometer', 'sensors_steami_temperature'],
    countTypes: {communication_steami_thermometer: 1},
    regenMustInclude: ['import bluetooth\n', 'def steami_ble_thermometer():\n',
      'bluetooth.UUID(6170)', 'bluetooth.UUID(10862)', 'steami_ble_publish = steami_ble_thermometer()\n',
      'steami_ble_publish(steami_temperature.read())\n'],
    regenMustExclude: ['aioble', 'asyncio'],
  },
  {
    // The thermometer with a computed value and with its helper only called.
    name: 'ble-thermometer-computed-value',
    code: `import bluetooth
import utime
mesure = 20
while True:
    steami_ble_publish(mesure + 1.5)
    utime.sleep_ms(500)
`,
    expectTypes: ['communication_steami_thermometer'],
    regenMustInclude: ['steami_ble_publish(mesure + 1.5)\n', 'def steami_ble_thermometer():\n',
      'steami_ble_publish = steami_ble_thermometer()\n'],
  },
  {
    // The 8 radio message blocks, shaped like the micro:bit ones: the helper of the three "if received" blocks and the
    // registrations of their kinds come back with the blocks.
    name: 'radio-message-blocks',
    code: RADIO_MESSAGES_PROGRAM,
    expectTypes: ['communication_steami_radio_config', 'communication_steami_radio_sendString',
      'communication_steami_radio_sendNumber', 'communication_steami_radio_sendValue',
      'communication_steami_radio_onStringReceived', 'communication_steami_radio_onNumberReceived',
      'communication_steami_radio_onValueReceived', 'communication_steami_radio_showActivity'],
    countTypes: {communication_steami_radio_config: 1, communication_steami_radio_sendString: 2,
      communication_steami_radio_sendNumber: 1, communication_steami_radio_sendValue: 1,
      communication_steami_radio_onStringReceived: 1, communication_steami_radio_onNumberReceived: 1,
      communication_steami_radio_onValueReceived: 1, communication_steami_radio_showActivity: 1},
    regenMustInclude: ['def steami_radio_take(want):\n', 'steami_radio_asked.append(0)\n', 'steami_radio_asked.append(1)\n',
      'steami_radio_asked.append(2)\n', 'steami_radio.set_group(3)\n', "steami_radio.send('salut')\n",
      'steami_radio.send(str(n))\n', "steami_radio.send_value('', n)\n", "steami_radio.send_value('compteur', n)\n",
      'steami_radio.show_activity(steami_screen)\n', '    stringData = steami_radio_take(0)\n    if stringData != None:\n',
      '    numberData = steami_radio_take(1)\n    if numberData != None:\n',
      '    name, value = steami_radio_take(2)\n    if name != None:\n'],
  },
  {
    // The client of the kit's chapter 4: group 1, button A asks for the balance, the answer is shown.
    name: 'radio-kit-ch04-client',
    code: KIT_CH04_CLIENT_PROGRAM,
    expectTypes: ['communication_steami_radio_config', 'communication_steami_radio_sendValue',
      'communication_steami_radio_onValueReceived', 'io_steami_buttonWasPressed'],
    countTypes: {communication_steami_radio_onValueReceived: 1, communication_steami_radio_sendValue: 1},
    regenMustInclude: ['steami_radio.set_group(1)\n', "steami_radio.send_value('demande_solde', 1025)\n",
      'steami_radio_asked.append(2)\n', "if name == 'reponse_solde':\n", 'steami_screen.title(str(value))\n'],
    regenMustExclude: ['steami_radio_asked.append(0)', 'steami_radio_asked.append(1)'],
  },
  {
    // The attacker of the kit's chapter 11: a calculation text that carries a second line, sent to the group 1. The text
    // holds apostrophes and a line break, which the blocks write as a Python text (not as raw code).
    name: 'radio-kit-ch11-attacker',
    code: KIT_CH11_ATTACKER_PROGRAM,
    expectTypes: ['communication_steami_radio_config', 'communication_steami_radio_sendValue', 'variables_set'],
    regenMustInclude: ['steami_radio.set_group(1)\n', "steami_radio.send_value('CALCUL', calcul)\n",
      String.raw`calcul = "1+1\nsteami_screen.face('skull')"` + '\n'],
    fieldsMustInclude: ["text.TEXT=1+1\nsteami_screen.face('skull')"],
  },
  {
    // The chapter 13 of the kit: ciphers in both sockets of the value block and in the text block. They are read by the
    // hand-written translations of the send blocks (a learned translation left the call generic: interfaces#226).
    name: 'radio-kit-ch13-ciphers-in-the-send-blocks',
    code: KIT_CH13_PROGRAM,
    expectTypes: ['communication_steami_radio_config', 'communication_steami_radio_sendValue',
      'communication_steami_radio_sendString', 'math_RSA_cipher_message'],
    countTypes: {communication_steami_radio_sendValue: 2, communication_steami_radio_sendString: 1,
      math_RSA_cipher_message: 4},
    regenMustInclude: ["steami_radio.send_value(math_RSA_cipher_message('MDP_SET', cle_serveur), math_RSA_cipher_message(mdp, cle_serveur))\n",
      'steami_radio.send(math_RSA_cipher_message(mdp, cle_serveur))\n', "steami_radio.send_value('CLE', str(cle_serveur))\n"],
    regenMustExclude: ['untranslatable'],
  },
  {
    // A text in the number block would not fit its socket: a name left empty with a text value stays a value block.
    name: 'radio-send-value-with-an-empty-name-and-a-text',
    code: `from steami import Radio
steami_radio = Radio()
steami_radio.set_group(1)
steami_radio.send_value('', 'abc')
steami_radio.send_value('', 3)
`,
    expectTypes: ['communication_steami_radio_sendValue', 'communication_steami_radio_sendNumber'],
    countTypes: {communication_steami_radio_sendValue: 1, communication_steami_radio_sendNumber: 1},
    regenMustInclude: ["steami_radio.send_value('', 'abc')\n", "steami_radio.send_value('', 3)\n"],
  },
  {
    // RSA with 8-bit primes, a message enciphered character by character, deciphered, and a key received as a text.
    name: 'rsa-kit-program',
    code: KIT_RSA_PROGRAM,
    expectTypes: ['math_RSA_generate_keys', 'math_RSA_cipher_message', 'math_RSA_decipher_message',
      'communication_steami_keyFromText'],
    countTypes: {math_RSA_generate_keys: 1, math_RSA_cipher_message: 2, math_RSA_decipher_message: 2,
      communication_steami_keyFromText: 1},
    regenMustInclude: ['from steami import key_from_text\n', 'def math_RSA_generate_keys(bits):\n',
      'math_RSA_generate_keys(8)', 'math_RSA_cipher_message(', 'math_RSA_decipher_message(', 'key_from_text('],
    // The modular power helper is written once for the two blocks that use it.
    regenMustMatch: [String.raw`^(?![\s\S]*def math_mod_pow[\s\S]*def math_mod_pow)[\s\S]*def math_mod_pow`],
  },
  {
    // steamicc/interfaces#230: the Caesar blocks come back from their Python, in both modes, whatever the text and shift.
    name: 'caesar-cipher-block-encode',
    code: CAESAR_CIPHER_HELPER + `
print(caesar_cipher('Bonjour', 3, 'ENCODE'))
`,
    expectTypes: ['text_caesar_cipher'],
    countTypes: {text_caesar_cipher: 1},
    regenMustInclude: ["print(caesar_cipher('Bonjour', 3, 'ENCODE'))\n", 'def caesar_cipher(text, shift, mode):\n'],
    regenMustExclude: ['untranslatable'],
    fieldsMustInclude: ['text_caesar_cipher.MODE=ENCODE'],
  },
  {
    name: 'caesar-cipher-block-decode-with-variables',
    code: CAESAR_CIPHER_HELPER + `
message = 'Ere'
decalage = 3
print(caesar_cipher(message, decalage, 'DECODE'))
`,
    expectTypes: ['text_caesar_cipher'],
    countTypes: {text_caesar_cipher: 1},
    regenMustInclude: ["print(caesar_cipher(message, decalage, 'DECODE'))\n"],
    regenMustExclude: ['untranslatable'],
    fieldsMustInclude: ['text_caesar_cipher.MODE=DECODE'],
  },
  {
    // The brute force block calls the cipher: both helpers are written, in the order of the generator.
    name: 'caesar-brute-force-block',
    code: CAESAR_CIPHER_HELPER + `
` + CAESAR_BRUTE_FORCE_HELPER + `
resultats = caesar_cipher_brute_force('Ere')
`,
    expectTypes: ['text_caesar_cipher_brute_force'],
    countTypes: {text_caesar_cipher_brute_force: 1},
    regenMustInclude: ["resultats = caesar_cipher_brute_force('Ere')\n", 'def caesar_cipher_brute_force(text):\n'],
    regenMustExclude: ['untranslatable'],
  },
  {
    // A caesar_cipher function of the program that is not the helper of the block stays the program's own function.
    name: 'caesar-cipher-function-of-the-program-stays-code',
    code: `def caesar_cipher(text, shift, mode):
    return text

print(caesar_cipher('abc', 1, 'ENCODE'))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['text_caesar_cipher'],
  },
  {
    name: 'caesar-kit-ch06-client',
    code: KIT_CH06_CLIENT_PROGRAM,
    expectTypes: ['text_caesar_cipher', 'communication_steami_radio_sendValue'],
    countTypes: {text_caesar_cipher: 4},
    regenMustInclude: ["steami_radio.send_value(caesar_cipher('demande_solde', 3, 'ENCODE'), caesar_cipher(identifiant, 3, 'ENCODE'))\n",
      "if caesar_cipher(name, 3, 'DECODE') == 'reponse_solde':\n"],
    regenMustExclude: ['untranslatable'],
    regenMustMatch: [String.raw`^(?![\s\S]*def caesar_cipher[\s\S]*def caesar_cipher)[\s\S]*def caesar_cipher`],
  },
  {
    name: 'caesar-kit-ch06-server',
    code: KIT_CH06_SERVER_PROGRAM,
    expectTypes: ['text_caesar_cipher', 'communication_steami_radio_sendValue'],
    countTypes: {text_caesar_cipher: 6},
    regenMustInclude: ["index_solde = identifiants.index(caesar_cipher(value, 3, 'DECODE'))\n"],
    regenMustExclude: ['untranslatable'],
  },
  {
    // steamicc/interfaces#231: the servo of the safe comes back as its block next to a function of the program and the
    // radio helper (py2vitta used to move the functions above the servo object).
    name: 'servo-kit-ch07-safe',
    code: KIT_CH07_SAFE_PROGRAM,
    expectTypes: ['actuators_setServoAngle', 'communication_steami_radio_onStringReceived', 'procedures_defnoreturn'],
    countTypes: {actuators_setServoAngle: 2},
    regenMustInclude: ["servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)\n\ndef steami_radio_take(want):\n"],
    regenMustExclude: ['untranslatable'],
  },
  {
    name: 'servo-kit-ch09-safe',
    code: KIT_CH09_SAFE_PROGRAM,
    expectTypes: ['actuators_setServoAngle', 'communication_steami_radio_onStringReceived'],
    countTypes: {actuators_setServoAngle: 2},
    regenMustExclude: ['untranslatable'],
  },
  {
    name: 'servo-kit-ch09-safe-start',
    code: KIT_CH09_SAFE_START_PROGRAM,
    expectTypes: ['actuators_setServoAngle', 'communication_steami_radio_onStringReceived'],
    countTypes: {actuators_setServoAngle: 2},
    regenMustExclude: ['untranslatable'],
  },
  {
    // steamicc/interfaces#231: ord(c), the code of a character, is a block of the text category.
    name: 'ord-block',
    code: `lettre = 'A'
print(ord(lettre) + ord('b'))
`,
    expectTypes: ['text_steami_ord'],
    countTypes: {text_steami_ord: 2},
    regenMustInclude: ["print(str(ord(lettre) + ord('b')))\n"],
    regenMustExclude: ['untranslatable'],
  },
  {
    // An ord of the program (a function, or a name given another value) is not the block.
    name: 'ord-function-of-the-program-stays-code',
    code: `def ord(c):
    return 1

print(ord('a'))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['text_steami_ord'],
  },
  {
    name: 'ord-with-two-arguments-stays-code',
    code: `print(ord('a', 'b'))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['text_steami_ord'],
  },
  {
    name: 'ord-kit-ch09-transmitter',
    code: KIT_CH09_TRANSMITTER_PROGRAM,
    expectTypes: ['text_steami_ord', 'procedures_defreturn'],
    countTypes: {text_steami_ord: 1},
    regenMustInclude: ["        h = h + ord(c)\n"],
    regenMustExclude: ['untranslatable'],
  },
  {
    // steamicc/interfaces#224: the radio activity block generates the screen init, which the learned translation
    // used to ignore: the screen blocks next to it stayed code.
    name: 'radio-activity-keeps-screen-blocks',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()

steami_radio.set_group(1)
steami_screen.clear()
steami_screen.title('Client')
steami_screen.show()
steami_radio.show_activity(steami_screen)
`,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_clearOledScreen', 'display_steami_title',
      'display_steami_show'],
    forbiddenTypes: ['untranslatable_block', 'call_expression', 'call_expression_editable_return'],
    regenMustInclude: ["steami_screen.title('Client')\n", 'steami_radio.show_activity(steami_screen)\n'],
  },
  {
    // The kit program with its activity icon: the screen blocks stay blocks (steamicc/interfaces#224).
    name: 'radio-activity-kit-ch04-client-full',
    code: KIT_CH04_CLIENT_FULL_PROGRAM,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_clearOledScreen', 'display_steami_title',
      'display_steami_show'],
    forbiddenTypes: ['untranslatable_block', 'call_expression', 'call_expression_editable_return'],
  },
  {
    // The kit program with its activity icon: the screen blocks stay blocks (steamicc/interfaces#224).
    name: 'radio-activity-kit-ch04-server',
    code: KIT_CH04_SERVER_PROGRAM,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_clearOledScreen', 'display_steami_title',
      'display_steami_show'],
    forbiddenTypes: ['untranslatable_block', 'call_expression', 'call_expression_editable_return'],
  },
  {
    // The kit program with its activity icon: the screen blocks stay blocks (steamicc/interfaces#224).
    name: 'radio-activity-kit-ch10-client',
    code: KIT_CH10_CLIENT_PROGRAM,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_clearOledScreen', 'display_steami_title',
      'display_steami_show'],
    forbiddenTypes: ['untranslatable_block', 'call_expression', 'call_expression_editable_return'],
    // One screen and one radio, each created and begun once, as the program wrote them.
    regenMustInclude: ['steami_radio.show_activity(steami_screen)\n'],
    regenMustMatch: [String.raw`^(?![\s\S]*steami_screen = Screen\(\)[\s\S]*steami_screen = Screen\(\))[\s\S]*steami_screen = Screen\(\)`,
      String.raw`^(?![\s\S]*steami_radio = Radio\(\)[\s\S]*steami_radio = Radio\(\))[\s\S]*steami_radio = Radio\(\)`,
      String.raw`^(?![\s\S]*steami_screen\.begin\(\)[\s\S]*steami_screen\.begin\(\))[\s\S]*steami_screen\.begin\(\)`],
  },
  {
    // The kit program with its activity icon: the screen blocks stay blocks (steamicc/interfaces#224).
    name: 'radio-activity-kit-ch10-server',
    code: KIT_CH10_SERVER_PROGRAM,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_clearOledScreen', 'display_steami_title',
      'display_steami_show'],
    forbiddenTypes: ['untranslatable_block', 'call_expression', 'call_expression_editable_return'],
  },
  {
    // steamicc/interfaces#224: the screen blocks that take values, a text, a shape or a face next to the activity block.
    name: 'radio-activity-next-to-every-screen-block',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
steami_radio.set_group(1)
steami_screen.clear()
steami_screen.value(5, unit='')
steami_screen.text('a', at='CENTER')
steami_screen.circle(steami_screen.u(64), steami_screen.u(64), steami_screen.u(40))
steami_screen.face('happy', compact=False)
steami_screen.show()
steami_radio.show_activity(steami_screen)
`,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_clearOledScreen', 'display_steami_value',
      'display_steami_textAt', 'display_steami_circle', 'display_steami_face', 'display_steami_show'],
    forbiddenTypes: ['untranslatable_block', 'call_expression', 'call_expression_editable_return'],
    regenMustInclude: ["steami_screen.value(5, unit='')\n", "steami_screen.face('happy', compact=False)\n"],
  },
  {
    // steamicc/interfaces#228: Screen.scroll(text) is the « faire défiler le texte » block, a delay or a colour keep the call as code.
    name: 'scroll-text-block',
    code: `from steami import Screen

steami_screen = Screen()
steami_screen.begin()
n = 0
steami_screen.scroll('Bonjour !')
steami_screen.scroll(str(n))
steami_screen.scroll(text='a')
steami_screen.show()
`,
    expectTypes: ['display_steami_scroll', 'display_steami_show'],
    countTypes: {display_steami_scroll: 3},
    forbiddenTypes: ['untranslatable_block', 'call_expression', 'call_expression_editable_return'],
    regenMustInclude: ["steami_screen.scroll('Bonjour !')\n", 'steami_screen.scroll(str(n))\n', "steami_screen.scroll('a')\n"],
  },
  {
    name: 'scroll-text-with-a-delay-or-a-colour-stays-code',
    code: `from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_screen.scroll('a', 40)
steami_screen.scroll('b', color=(255, 0, 0))
`,
    allowGeneric: true,
    expectTypes: [],
    forbiddenTypes: ['display_steami_scroll'],
    regenMustInclude: ["steami_screen.scroll('a', 40)\n", "steami_screen.scroll('b', color=(255, 0, 0))\n"],
  },
  {
    // The radio is used by code that stays raw: its init does not come back as `steami_radio = steami_radio`, nor twice.
    name: 'radio-activity-with-raw-radio-code',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
steami_radio.mystery(1)
steami_screen.title('x')
steami_radio.show_activity(steami_screen)
`,
    allowGeneric: true,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_title'],
    regenMustInclude: ['steami_radio = Radio()\n', 'steami_radio.mystery(1)\n'],
    regenMustExclude: ['steami_radio = steami_radio'],
    regenMustMatch: [String.raw`^(?![\s\S]*steami_radio = Radio\(\)[\s\S]*steami_radio = Radio\(\))[\s\S]*steami_radio = Radio\(\)`],
  },
  {
    // Two Radio() constructors: the radio is no valid instance, the name steami_radio still gives the block; the other one stays code.
    name: 'radio-activity-two-radio-constructors',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
steami_radio.set_group(1)
steami_radio2 = Radio()
steami_screen.title('x')
steami_radio.show_activity(steami_screen)
`,
    allowGeneric: true,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_title'],
    genericMustInclude: ['untranslatable_block:steami_radio2 = Radio()'],
    regenMustInclude: ['steami_radio2 = Radio()\n', 'steami_radio.show_activity(steami_screen)\n'],
  },
  {
    // steami_radio without any init (a NameError in the program): the block writes its own init.
    name: 'radio-activity-no-radio-init',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_screen.title('x')
steami_radio.show_activity(steami_screen)
`,
    expectTypes: ['communication_steami_radio_showActivity', 'display_steami_title'],
    regenMustInclude: ['steami_radio = Radio()\n', 'steami_radio.show_activity(steami_screen)\n'],
  },
  {
    // Another name for the radio: no block writes it, the call is not the activity block.
    name: 'radio-activity-other-radio-name',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
radio = Radio()
radio.set_group(1)
steami_screen.title('x')
radio.show_activity(steami_screen)
`,
    allowGeneric: true,
    expectTypes: [],
    forbiddenTypes: ['communication_steami_radio_showActivity'],
    regenMustInclude: ['radio.show_activity(steami_screen)\n'],
  },
  {
    // An argument that is not the screen: the call stays code.
    name: 'radio-activity-not-a-screen-argument',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
steami_radio.set_group(1)
steami_screen.title('x')
steami_radio.show_activity(5)
`,
    allowGeneric: true,
    expectTypes: [],
    forbiddenTypes: ['communication_steami_radio_showActivity'],
    genericMustInclude: ['call_expression:steami_radio'],
    regenMustInclude: ['steami_radio.show_activity(5)\n'],
  },
  {
    // The block has no "on" input: a second argument keeps the call as code.
    name: 'radio-activity-two-arguments',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
steami_radio.set_group(1)
steami_screen.title('x')
steami_radio.show_activity(steami_screen, False)
`,
    allowGeneric: true,
    expectTypes: [],
    forbiddenTypes: ['communication_steami_radio_showActivity'],
    genericMustInclude: ['call_expression:steami_radio'],
    regenMustInclude: ['steami_radio.show_activity(steami_screen, False)\n'],
  },
  {
    // The activity call as a value is not a statement: it stays code.
    name: 'radio-activity-in-an-expression',
    code: `from steami import Radio
from steami import Screen

steami_screen = Screen()
steami_screen.begin()
steami_radio = Radio()
steami_radio.set_group(1)
steami_screen.title('x')
x = steami_radio.show_activity(steami_screen)
`,
    allowGeneric: true,
    expectTypes: [],
    forbiddenTypes: ['communication_steami_radio_showActivity'],
    regenMustInclude: ['x = steami_radio.show_activity(steami_screen)\n'],
  },
  {
    name: 'exec-of-a-text',
    code: `exec("steami_screen.face('skull')")
`,
    expectTypes: ['io_steami_exec'],
    regenMustInclude: [`exec("steami_screen.face('skull')")\n`],
  },
  {
    // The text holds apostrophes, quotation marks, a backslash and a line break: it comes back as the same text.
    name: 'exec-of-a-text-with-quotes-and-a-line-break',
    code: String.raw`exec('print(\'a\\n\')\nprint("b")')` + '\n',
    expectTypes: ['io_steami_exec'],
    fieldsMustInclude: ['text.TEXT=print(\'a\\n\')\nprint("b")'],
    regenMustInclude: [String.raw`exec('print(\'a\\n\')\nprint("b")')` + '\n'],
  },
  {
    name: 'exec-of-a-variable',
    code: `calcul = 'x'
exec(calcul)
`,
    expectTypes: ['io_steami_exec'],
    regenMustInclude: ['exec(calcul)\n'],
  },
  {
    name: 'key-from-text',
    code: `from steami import key_from_text
cle = key_from_text('(3233, 17)')
`,
    expectTypes: ['communication_steami_keyFromText'],
    regenMustInclude: ['from steami import key_from_text\n', "cle = key_from_text('(3233, 17)')\n"],
  },
  {
    name: 'skull-face',
    code: `from steami import Screen
steami_screen = Screen()
steami_screen.begin()
steami_screen.clear()
steami_screen.face('skull', compact=False)
steami_screen.show()
`,
    expectTypes: ['display_steami_face'],
    forbiddenTypes: ['display_steami_faceCustom'],
    fieldsMustInclude: ['display_steami_face.EXPRESSION=skull'],
    regenMustInclude: ["steami_screen.face('skull', compact=False)\n"],
  },
  {
    // steamicc/interfaces#157: the addresses answering on each I2C bus.
    name: 'i2c-scan-of-both-buses',
    code: `import machine
from steami import Steami
steami_external_i2c = machine.I2C("I2CEXT", freq=100000)
interne = Steami.i2c().scan()
externe = steami_external_i2c.scan()
print(str(len(interne)) + ' ' + str(len(externe)))
`,
    expectTypes: ['io_steami_i2cScan'],
    countTypes: {io_steami_i2cScan: 2},
    regenMustInclude: ['interne = Steami.i2c().scan()\n', 'externe = steami_external_i2c.scan()\n',
      'steami_external_i2c = machine.I2C("I2CEXT", freq=100000)\n'],
  },
  {
    // The Bluetooth blocks: every Radio method with a block.
    name: 'radio-bluetooth-blocks',
    code: `from steami import Radio
radio = Radio()
print(radio.name())
radio.set_interval(200)
radio.listen()
radio.advertise('STeaMi-A', 12)
radio.scan(1000)
if radio.received('STeaMi-B'):
    print(str(radio.value('STeaMi-B')) + ' ' + str(radio.rssi('STeaMi-B')))
cartes = radio.devices('STeaMi')
radio.stop_advertising()
radio.listen(False)
`,
    expectTypes: ['communication_steami_radio_name', 'communication_steami_radio_interval',
      'communication_steami_radio_listen', 'communication_steami_radio_advertise', 'communication_steami_radio_scan',
      'communication_steami_radio_received', 'communication_steami_radio_value', 'communication_steami_radio_rssi',
      'communication_steami_radio_devices', 'communication_steami_radio_stopAdvertising'],
    countTypes: {communication_steami_radio_listen: 2},
    regenMustInclude: ['from steami import Radio\n', 'steami_radio = Radio()\n', 'steami_radio.set_interval(200)\n',
      'steami_radio.listen()\n', "steami_radio.advertise('STeaMi-A', 12)\n", 'steami_radio.scan(1000)\n',
      "if steami_radio.received('STeaMi-B'):\n", "steami_radio.value('STeaMi-B')", "steami_radio.rssi('STeaMi-B')",
      "cartes = steami_radio.devices('STeaMi')\n", 'steami_radio.stop_advertising()\n', 'steami_radio.listen(False)\n'],
  },
  {
    // advertise(): no name is the board's name, None is no argument, size=1
    // only with a value; listen(True) and keyword arguments by position.
    name: 'radio-advertise-forms',
    code: `from steami import Radio
radio = Radio()
radio.advertise(value=3)
radio.advertise(None, 'bonjour')
radio.advertise('STeaMi-A')
radio.advertise()
radio.advertise(name='STeaMi-A', value=-5, size=1)
radio.advertise('STeaMi-A', 7, size=2)
radio.listen(on=True)
print(radio.devices())
print(radio.value(name='STeaMi-B'))
`,
    expectTypes: ['communication_steami_radio_advertise', 'communication_steami_radio_listen',
      'communication_steami_radio_devices', 'communication_steami_radio_value'],
    countTypes: {communication_steami_radio_advertise: 6},
    regenMustInclude: ['steami_radio.advertise(value=3)\n', "steami_radio.advertise(value='bonjour')\n",
      "steami_radio.advertise('STeaMi-A')\n", 'steami_radio.advertise()\n',
      "steami_radio.advertise('STeaMi-A', -5, size=1)\n", "steami_radio.advertise('STeaMi-A', 7)\n",
      'steami_radio.listen()\n', 'steami_radio.devices()', "steami_radio.value('STeaMi-B')"],
  },
  {
    // value= before name=: the block writes name then value. Reordered only
    // when one of them has no effect; two calls keep their order as code.
    name: 'radio-advertise-keyword-order',
    code: `from steami import Radio
def nom():
    return 'STeaMi-A'
def mesure():
    return 3
radio = Radio()
radio.advertise(value=5, name=nom())
radio.advertise(value=mesure(), name='STeaMi-B')
radio.advertise(value=mesure(), name=nom())
`,
    expectTypes: ['communication_steami_radio_advertise'],
    countTypes: {communication_steami_radio_advertise: 2},
    allowGeneric: true,
    regenMustInclude: ['steami_radio.advertise(nom(), 5)\n', "steami_radio.advertise('STeaMi-B', mesure())\n",
      'radio.advertise(value=mesure(), name=nom())'],
  },
  {
    // What a Radio block cannot hold stays code: a computed size, a size
    // without value, a computed listen(), the count of scan().
    name: 'radio-calls-kept-as-code',
    code: `from steami import Radio
radio = Radio()
taille = 1
radio.advertise('STeaMi-A', 3, size=taille)
radio.advertise('STeaMi-A', size=1)
radio.listen(taille == 1)
n = radio.scan(500)
print(n)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise', 'communication_steami_radio_listen',
      'communication_steami_radio_scan'],
    regenMustInclude: ["radio.advertise('STeaMi-A', 3, size=taille)", "radio.advertise('STeaMi-A', size=1)",
      'radio.listen(taille == 1)', 'n = radio.scan(500)', 'radio = Radio()'],
  },
  {
    // steamicc/interfaces#157: a buffer of samples filled by the microphone.
    name: 'microphone-samples-into-a-buffer',
    code: `from array import array
from steami import Microphone
micro = Microphone()
tampon = array('h', bytes(2 * 1600))
n = micro.readinto(tampon)
if n == 0:
    print('Pas de microphone')
else:
    print(str(n) + ' ' + str(tampon[0]))
`,
    expectTypes: ['sensors_steami_microphoneBuffer', 'sensors_steami_microphoneReadInto'],
    regenMustInclude: ['from array import array\n', "tampon = array('h', bytes(2 * 1600))\n",
      'n = steami_microphone.readinto(tampon)\n'],
  },
  {
    // The program's own array() is not the buffer block.
    name: 'an-array-function-of-the-program-is-not-the-buffer-block',
    code: `def array(kind, data):
    return len(data)

taille = array('h', bytes(2 * 4))
print(str(taille))
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_microphoneBuffer'],
    regenMustInclude: ["array('h', bytes(2 * 4))"],
    regenMustExclude: ['from array import array'],
  },
  {
    // steamicc/interfaces#157: the threshold of frequency(), 50 dB SPL when empty.
    name: 'microphone-frequency-threshold',
    code: `from steami import Microphone
m = Microphone()
a = m.frequency()
b = m.frequency(60)
c = m.frequency(min_db=55)
print(str(a) + str(b) + str(c))
`,
    expectTypes: ['sensors_steami_microphoneFrequency'],
    countTypes: {sensors_steami_microphoneFrequency: 3},
    regenMustInclude: ['a = steami_microphone.frequency()\n', 'b = steami_microphone.frequency(60)\n',
      'c = steami_microphone.frequency(55)\n'],
  },  {
    // steamicc/interfaces#159: an item read at int(expression) is the list block
    // « obtenir l'élément n° », which writes the same int() back.
    name: 'list-item-read-at-an-int-index',
    code: `l = [1, 2, 3]
s = 'abc'
m = [[1, 2], [3, 4]]
i = 1
a = l[int(i)]
b = l[int(i + 1)]
c = s[int(i)]
d = m[int(i)][0]
e = m[int(i)][int(i)]
f = m[1][-1]
`,
    expectTypes: ['lists_getIndex', 'text_charAt'],
    regenMustInclude: ['a = l[int(i)]\n', 'b = l[int(i + 1)]\n', 'c = s[int(i)]\n', 'd = m[int(i)][0]\n',
      'e = m[int(i)][int(i)]\n', 'f = m[1][-1]\n'],
  },
  {
    // steamicc/interfaces#159: the list blocks write a computed index as int(...):
    // an item read at another index stays code instead of gaining an int().
    name: 'list-item-read-at-another-index-stays-code',
    code: `l = [1, 2, 3]
s = 'abc'
i = 1
a = l[i]
b = l[i + 1]
c = l[-i]
d = s[i]
e = list(l)[0]
f = l[+1]
g = l[int(2)]
h = l[int(1.5)]
`,
    expectTypes: [],
    allowGeneric: true,
    genericMustInclude: ['untranslatable_expression:l[i]', 'untranslatable_expression:l[i + 1]',
      'untranslatable_expression:l[-i]', 'untranslatable_expression:s[i]', 'untranslatable_expression:list(l)[0]',
      'untranslatable_expression:l[+1]',
      // review of #159: the block would write l[2] and l[1]
      'untranslatable_expression:l[int(2)]', 'untranslatable_expression:l[int(1.5)]'],
    regenMustInclude: ['a = l[i]\n', 'b = l[i + 1]\n', 'c = l[-i]\n', 'd = s[i]\n', 'e = list(l)[0]\n', 'f = l[+1]\n',
      'g = l[int(2)]\n', 'h = l[int(1.5)]\n'],
    regenMustExclude: ['int(i'],
  },
  {
    // steamicc/interfaces#159: an item written at int(expression) keeps its index
    // (it was written l[0] = v).
    name: 'list-item-written-at-an-int-index',
    code: `l = [1, 2, 3]
m = [[1, 2], [3, 4]]
i = 1
l[int(i)] = 5
l[int(i + 1)] = 6
m[int(i)][1] = 7
m[0][int(i)] = 8
l[0] = 9
l[2] = 10
l[-1] = 11
l[-2] = 12
`,
    expectTypes: ['lists_setIndex'],
    countTypes: {lists_setIndex: 8},
    regenMustInclude: ['l[int(i)] = 5\n', 'l[int(i + 1)] = 6\n', 'm[int(i)][1] = 7\n', 'm[0][int(i)] = 8\n',
      'l[0] = 9\n', 'l[2] = 10\n', 'l[-1] = 11\n', 'l[-2] = 12\n'],
  },
  {
    // steamicc/interfaces#159: an item written at another index stays code
    // instead of becoming l[0] = v.
    name: 'list-item-written-at-another-index-stays-code',
    code: `l = [1, 2, 3]
i = 1
l[i] = 5
l[i + 1] = 6
l[-i] = 7
l[0:1] = [8]
l[+1] = 9
list(l)[0] = 10
l[int(2)] = 11
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['lists_setIndex'],
    genericMustInclude: ['untranslatable_block:l[i] = 5', 'untranslatable_block:l[i + 1] = 6',
      'untranslatable_block:l[-i] = 7', 'untranslatable_block:l[0:1] = [8]', 'untranslatable_block:l[+1] = 9',
      'untranslatable_block:list(l)[0] = 10', 'untranslatable_block:l[int(2)] = 11'],
    regenMustExclude: ['l[0] = ', 'NaN'],
  },
  {
    // steamicc/interfaces#159: pop() as a value removes the item it names (it
    // became l[0], which neither removes nor reads the last item).
    name: 'pop-as-a-value-keeps-its-index',
    code: `l = [1, 2, 3, 4, 5, 6]
i = 1
a = l.pop()
b = l.pop(0)
c = l.pop(2)
d = l.pop(-1)
e = l.pop(-2)
f = l.pop(int(i))
print(l.pop())
`,
    expectTypes: ['lists_getIndex'],
    countTypes: {lists_getIndex: 7},
    regenMustInclude: ['a = l.pop()\n', 'b = l.pop(0)\n', 'c = l.pop(2)\n', 'd = l.pop(-1)\n', 'e = l.pop(-2)\n',
      'f = l.pop(int(i))\n', 'print(str(l.pop()))\n'],
  },
  {
    // steamicc/interfaces#159: pop() at an index the block cannot write stays code.
    name: 'pop-at-another-index-stays-code',
    code: `l = [1, 2, 3]
i = 1
a = l.pop(i)
b = l.pop(int(2))
l.pop(i)
l.pop(int(i))
l.pop()
l.pop(0)
`,
    expectTypes: ['lists_getIndex'],
    countTypes: {lists_getIndex: 3},
    allowGeneric: true,
    genericMustInclude: ['untranslatable_expression:l.pop(i)', 'untranslatable_block:l.pop(i)',
      'untranslatable_expression:l.pop(int(2))'],
    regenMustInclude: ['a = l.pop(i)\n', 'b = l.pop(int(2))\n', '\nl.pop(i)\n', 'l.pop(int(i))\n', 'l.pop()\n', 'l.pop(0)\n'],
  },
  {
    // steamicc/interfaces#158: the subtitle keeps the str() of a call, as the
    // value block does (#153): a number plugged into its text input broke the
    // conversion (Connection checks failed).
    name: 'subtitle-keeps-the-text-conversion-of-a-call',
    code: `from steami import Humidity, Microphone, Screen
ecran = Screen()
ecran.begin()
micro = Microphone()
humidite = Humidity()
ecran.subtitle(str(micro.read()))
ecran.subtitle(*str(str(round(micro.read()))).split('\\n'))
ecran.subtitle(humidite.chip())
ecran.subtitle(*str(humidite.chip()).split('\\n'))
ecran.subtitle(str((micro.read())))
`,
    expectTypes: ['display_steami_subtitle', 'variables_force_type', 'sensors_steami_microphoneLevel'],
    countTypes: {display_steami_subtitle: 5, variables_force_type: 3},
    regenMustInclude: ["steami_screen.subtitle(*str(str(steami_microphone.read())).split('\\n'))\n",
      "steami_screen.subtitle(*str(str(round(steami_microphone.read()))).split('\\n'))\n",
      // the block's own str() is not kept twice
      "steami_screen.subtitle(*str(steami_humidity.chip()).split('\\n'))\nsteami_screen.subtitle(*str(steami_humidity.chip()).split('\\n'))\n"],
  },
  {
    // steamicc/interfaces#164: the label drawn above the value is an optional
    // input of the value block; empty, the block writes what it wrote before.
    name: 'value-label',
    code: `from steami import Screen
from steami_screen import BLUE
s = Screen()
s.begin()
s.value(21.5, unit='°C', label='TEMP')
s.value(3, unit='', label='N', color=BLUE)
s.value('ON', unit='')
`,
    expectTypes: ['display_steami_value'],
    countTypes: {display_steami_value: 3},
    regenMustInclude: ["steami_screen.value(21.5, unit='°C', label='TEMP')\n",
      "steami_screen.value(3, unit='', label='N', color=BLUE)\n", "steami_screen.value('ON', unit='')\n"],
  },
  {
    // steamicc/interfaces#164: the heading corrected for the tilt of the board.
    name: 'compass-heading-tilt-compensated',
    code: `from steami import Compass
c = Compass()
a = c.heading()
b = c.heading_tilt_compensated()
print(str(a) + str(b))
`,
    expectTypes: ['sensors_steami_compassHeading', 'sensors_steami_compassHeadingTilt'],
    regenMustInclude: ['a = steami_compass.heading()\n', 'b = steami_compass.heading_tilt_compensated()\n'],
  },
  {
    // steamicc/interfaces#164: a text of line breaks alone between two values is
    // a text block, which the join writes as it is ('\n', not str("\n")).
    name: 'newline-alone-in-a-text-join',
    code: `from steami import Screen
s = Screen()
s.begin()
a = 'x'
b = 'y'
t = str(a) + '\\n' + str(b)
s.subtitle(*str(str(a) + '\\n' + str(b)).split('\\n'))
print(t)
`,
    expectTypes: ['text_join_simple', 'display_steami_subtitle'],
    forbiddenTypes: ['text_newline'],
    regenMustInclude: ["t = str(a) + '\\n' + str(b)\n", "steami_screen.subtitle(*str(str(a) + '\\n' + str(b)).split('\\n'))\n"],
  },
  {
    // steamicc/interfaces#137: tone() and is_near() accept only the library's
    // keyword names (frequency, duration_ms, threshold_mm).
    name: 'tone-and-is-near-library-keywords',
    code: `from steami import Proximity, tone

p = Proximity()
print(p.is_near(threshold_mm=80))
tone(frequency=440, duration_ms=200)
`,
    expectTypes: ['sensors_steami_isNear', 'io_steami_tone'],
    regenMustInclude: ['steami_proximity.is_near(80)', 'tone(int(440), int(200))'],
  },
  {
    // steamicc/interfaces#137: keyword names the library rejects stay raw code.
    name: 'tone-and-is-near-invalid-keywords-stay-raw',
    code: `from steami import Proximity, tone

p = Proximity()
print(p.is_near(threshold=80))
tone(freq=440, duration=200)
tone(440, duration=200)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_isNear', 'io_steami_tone'],
    regenMustInclude: ['is_near(threshold=80)', 'tone(freq=440, duration=200)', 'tone(440, duration=200)'],
  },
  {
    // steamicc/interfaces#154: arc() and pixel() convert to 128-grid blocks
    // when their coordinates (and arc width) are in screen.u().
    name: 'arc-and-pixel-in-screen-units',
    code: `from steami import Screen

s = Screen()
s.pixel(s.u(10), s.u(20), ((255, 255, 255) if (1) else (0, 0, 0)))
s.arc(s.u(64), s.u(64), s.u(30), 0, 180, width=s.u(2))
s.show()
`,
    expectTypes: ['display_steami_setOledPixel', 'display_steami_arc', 'display_steami_show'],
    regenMustInclude: [
      'steami_screen.pixel(steami_screen.u(10), steami_screen.u(20), ((255, 255, 255) if (1) else (0, 0, 0)))',
      'steami_screen.arc(steami_screen.u(64), steami_screen.u(64), steami_screen.u(30), 0, 180, width=steami_screen.u(2))',
    ],
  },
  {
    // steamicc/interfaces#154: arc() and pixel() in raw pixel coordinates stay raw code.
    name: 'arc-and-pixel-raw-pixels-stay-raw',
    code: `from steami import Screen

s = Screen()
s.pixel(10, 20)
s.pixel(10, 20, ((255, 255, 255) if (1) else (0, 0, 0)))
s.arc(64, 64, 30, 0, 180)
s.arc(s.u(64), s.u(64), s.u(30), 0, 180, width=3)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['display_steami_setOledPixel', 'display_steami_arc'],
    regenMustInclude: [
      's.pixel(10, 20)',
      's.arc(64, 64, 30, 0, 180)',
      'width=3)',
    ],
  },
  {
    // steamicc/interfaces#175: classes imported from another module stay raw.
    name: 'non-steami-radio-and-distance-imports-stay-raw',
    code: `from radiolib import Radio
from mylib import Distance

r = Radio()
r.advertise("HI")
d = Distance()
print(d.read())
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise', 'sensors_steami_distance'],
    regenMustInclude: [
      'from radiolib import Radio',
      'from mylib import Distance',
      'r = Radio()',
      'r.advertise(',
      'd = Distance()',
      'd.read()',
    ],
    regenMustExclude: ['from steami import', 'steami_radio', 'steami_distance'],
  },
  {
    // steamicc/interfaces#175: user-defined class with a STeaMi name stays raw.
    name: 'user-defined-radio-class-stays-raw',
    code: `class Radio:
    def advertise(self, msg):
        pass

r = Radio()
r.advertise("HI")
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['class Radio:', 'r = Radio()', 'r.advertise('],
    regenMustExclude: ['from steami import', 'steami_radio'],
  },
  {
    // steamicc/interfaces#175: function parameter/local shadowing keeps inner
    // calls raw while module-level calls still convert.
    name: 'function-shadowing-keeps-local-calls-raw',
    code: `from steami import Radio

r = Radio()

def send_other(r):
    r.advertise("LOCAL")

def send_local():
    r = other()
    r.advertise("LOCAL2")

r.listen()
`,
    expectTypes: ['communication_steami_radio_listen'],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['r.advertise(', 'steami_radio.listen()'],
  },
  {
    // steamicc/interfaces#175: a module-level variable reassigned later is not a
    // STeaMi block object.
    name: 'reassigned-steami-var-stays-raw',
    code: `from steami import Radio

r = Radio()
r = other
r.advertise("HI")
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['from steami import Radio', 'r = Radio()', 'r = other', 'r.advertise('],
    regenMustExclude: ['steami_radio'],
  },
  {
    // steamicc/interfaces#175: multiple instances of the same STeaMi class
    // cannot share one block singleton and stay raw.
    name: 'multiple-steami-instances-stay-raw',
    code: `from steami import Radio

a = Radio()
b = Radio()
a.listen()
b.received("X")
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_listen', 'communication_steami_radio_received'],
    regenMustInclude: ['from steami import Radio', 'a = Radio()', 'b = Radio()', 'a.listen()', 'b.received('],
    regenMustExclude: ['steami_radio'],
  },
  {
    // steamicc/interfaces#175: two Pad instances on the same pin stay raw,
    // while different pins still convert.
    name: 'duplicate-pad-same-pin-stays-raw',
    code: `from steami import Pad, PAD_P24

p1 = Pad(PAD_P24)
p2 = Pad(PAD_P24)
p1.set_output()
p2.write(1)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['io_steami_padOutput', 'io_steami_padWrite'],
    regenMustInclude: ['p1 = Pad(PAD_P24)', 'p2 = Pad(PAD_P24)', 'p1.set_output()', 'p2.write(1)'],
    regenMustExclude: ['steami_pad_p24'],
  },
  // steamicc/interfaces#188: same decisions as the normalizer
  // (test_py2vitta_normalize.py, ScopeAgreementTests).
  {
    // A parameter `d` hides the module's Distance, even outside any call.
    name: 'scope-188-distance-meters-on-a-parameter-stays-raw',
    code: `from steami import Distance

d = Distance()

def f(d):
    x = d.cm() / 100
    return d.cm() / 100 + x

print(d.cm())
`,
    expectTypes: ['sensors_steami_distance'],
    allowGeneric: true,
    countTypes: {sensors_steami_distance: 1},
    regenMustInclude: ['x = d.cm() / 100', 'return d.cm() / 100 + x'],
  },
  {
    // The program of the issue: no call around `d.cm() / 100`.
    name: 'scope-188-distance-meters-outside-any-call',
    code: `from steami import Distance
d = Distance()
def f(d):
    x = d.cm() / 100
    return x
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_distance'],
    regenMustInclude: ['x = d.cm() / 100'],
  },
  {
    name: 'scope-188-distance-meters-returned-outside-any-call',
    code: `from steami import Distance
d = Distance()
def f(d):
    return d.cm() / 100
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_distance'],
    regenMustInclude: ['return d.cm() / 100'],
  },
  {
    name: 'scope-188-import-in-try-is-a-steami-import',
    code: `try:
    from steami import Radio
except ImportError:
    pass
r = Radio()
r.advertise('A', 200, size=2)
`,
    expectTypes: ['communication_steami_radio_advertise'],
    allowGeneric: true,
    regenMustInclude: ["steami_radio.advertise('A', 200)"],
    regenMustExclude: ['size=2'],
  },
  {
    // An import in an if stays there, as code (steamicc/interfaces#192): moved to
    // the head, it would run when the condition is false. The radio of a module
    // imported that way stays code too, with its arguments.
    name: 'scope-188-import-steami-in-if-stays-in-place',
    code: `import sys
if sys.platform:
    import steami
r = steami.Radio()
r.advertise('A', 200, size=2)
`,
    expectTypes: [],
    allowGeneric: true,
    genericMustInclude: ['untranslatable_block:import steami'],
    regenMustInclude: ['if sys.platform:\n    import steami\n', 'size=2'],
  },
  {
    // A constructor call under a shadowed class name still counts as a second Radio.
    name: 'scope-188-constructor-under-a-shadowed-name-still-counts',
    code: `from steami import Radio

r = Radio()

def f(Radio):
    x = Radio()
    return x

r.advertise('A', 200, size=2)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['r = Radio()', 'x = Radio()', "r.advertise('A', 200, size=2)"],
    regenMustExclude: ['steami_radio'],
  },
  {
    name: 'scope-188-local-variable-of-the-same-name',
    code: `from steami import Radio

r = Radio()

def f():
    r = 3
    return r

r.advertise('A', 200, size=2)
print(f())
`,
    expectTypes: ['communication_steami_radio_advertise'],
    allowGeneric: true,
    regenMustInclude: ['r = 3', "steami_radio.advertise('A', 200)"],
  },
  {
    // A class attribute of the same name is a rebinding: the object stays code.
    name: 'scope-188-class-body-binding-keeps-the-object-raw',
    code: `from steami import Radio

r = Radio()

class K:
    r = other
    r.advertise('A', 200, size=2)

r.advertise('B', 200, size=2)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['r = Radio()', "r.advertise('A', 200, size=2)", "r.advertise('B', 200, size=2)"],
    regenMustExclude: ['steami_radio'],
  },
  {
    name: 'scope-188-lambda-parameter',
    code: `from steami import Radio

r = Radio()
g = lambda r: r.advertise('A', 200, size=2)
r.advertise('B', 200, size=2)
`,
    expectTypes: ['communication_steami_radio_advertise'],
    allowGeneric: true,
    countTypes: {communication_steami_radio_advertise: 1},
    regenMustInclude: ["lambda r: r.advertise('A', 200, size=2)", "steami_radio.advertise('B', 200)"],
  },
  {
    name: 'scope-188-comprehension-variable-keeps-the-object-raw',
    code: `from steami import Distance

d = Distance()
values = [d.cm() for d in range(3)]
print(d.cm())
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_distance'],
    regenMustInclude: ['d = Distance()', '[d.cm() for d in range(3)]'],
    regenMustExclude: ['steami_distance'],
  },
  {
    name: 'scope-188-global-rebinding-keeps-the-object-raw',
    code: `from steami import Radio

r = Radio()

def f():
    global r
    r = 3

r.advertise('A', 200, size=2)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['r = Radio()', "r.advertise('A', 200, size=2)"],
    regenMustExclude: ['steami_radio'],
  },
  {
    name: 'scope-188-global-read',
    code: `from steami import Radio

r = Radio()

def f():
    global r
    r.advertise('A', 200, size=2)

f()
`,
    expectTypes: ['communication_steami_radio_advertise'],
    allowGeneric: true,
    regenMustInclude: ["steami_radio.advertise('A', 200)"],
    regenMustExclude: ['size=2'],
  },
  {
    name: 'scope-188-del-keeps-the-object-raw',
    code: `from steami import Radio

r = Radio()
r.advertise('A', 200, size=2)
del r
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['r = Radio()', "r.advertise('A', 200, size=2)", 'del r'],
    regenMustExclude: ['steami_radio'],
  },
  {
    // A `global r` in g, under f where r is a parameter: g reads the module's r.
    name: 'scope-188-global-under-a-function-where-the-name-is-local',
    code: `from steami import Radio

r = Radio()

def f(r):
    def g():
        global r
        r.advertise('A', 200, size=2)
    return g

f(0)()
r.advertise('B', 200, size=2)
`,
    expectTypes: ['communication_steami_radio_advertise'],
    allowGeneric: true,
    countTypes: {communication_steami_radio_advertise: 1},
    regenMustInclude: ["r.advertise('A', 200, size=2)", "steami_radio.advertise('B', 200)"],
  },
  {
    // A class attribute `d` in a class inside a function.
    name: 'scope-188-class-in-a-function-binding-the-name-keeps-the-object-raw',
    code: `from steami import Distance

d = Distance()

def f():
    class K:
        d = 3
    return K.d

print(f(), d.cm())
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_distance'],
    regenMustInclude: ['d = 3', 'd = Distance()', 'd.cm()'],
    regenMustExclude: ['steami_distance'],
  },
  {
    name: 'scope-188-match-capture-keeps-the-object-raw',
    code: `from steami import Radio

r = Radio()

def f(x):
    match x:
        case r:
            return r

r.advertise('A', 200, size=2)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['communication_steami_radio_advertise'],
    regenMustInclude: ['r = Radio()', "r.advertise('A', 200, size=2)"],
    regenMustExclude: ['steami_radio'],
  },
  {
    name: 'scope-188-meters-block',
    code: `from steami import Distance

d = Distance()
print(d.cm() / 100)
print((d.cm()) / (100))
`,
    expectTypes: ['sensors_steami_distance'],
    countTypes: {sensors_steami_distance: 2, math_arithmetic: 0},
    fieldsMustInclude: ['sensors_steami_distance.UNIT=Meter'],
    fieldsMustExclude: ['sensors_steami_distance.UNIT=Centimeter'],
    regenMustInclude: ['steami_distance.cm() / 100'],
  },
  {
    name: 'scope-188-meters-block-needs-the-integer-100',
    code: `from steami import Distance

d = Distance()
print(d.cm() / 100.0)
`,
    // An arithmetic block; the core keeps 100.0 as code, as written.
    expectTypes: ['sensors_steami_distance', 'math_arithmetic'],
    allowGeneric: true,
    regenMustInclude: ['steami_distance.cm() / 100.0'],
    fieldsMustInclude: ['sensors_steami_distance.UNIT=Centimeter'],
    fieldsMustExclude: ['sensors_steami_distance.UNIT=Meter'],
  },
  {
    name: 'scope-188-meters-block-needs-a-steami-distance',
    code: `foo = make()
print(foo.cm() / 100)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_distance'],
    regenMustInclude: ['foo.cm() / 100'],
  },
  {
    name: 'scope-188-meters-block-needs-one-distance',
    code: `from steami import Distance

d = Distance()
e = Distance()
print(d.cm() / 100)
`,
    expectTypes: [],
    allowGeneric: true,
    forbiddenTypes: ['sensors_steami_distance'],
    regenMustInclude: ['d.cm() / 100'],
    regenMustExclude: ['steami_distance'],
  },
  {
    // The meters block has no argument: `cm(5)` stays code.
    name: 'scope-188-meters-block-keeps-an-argument',
    code: `from steami import Distance

d = Distance()
print(d.cm(5) / 100)
`,
    expectTypes: [],
    allowGeneric: true,
    fieldsMustExclude: ['sensors_steami_distance.UNIT=Meter'],
    regenMustInclude: ['.cm(5) / 100'],
  },
];

const tab = await openTab();
try {
  await tab.request('Page.enable');
  await tab.request('Page.navigate', {url: page.toString()});
  await until('Vittascience workspace & Python2Blocks loaded', () => tab.evaluate(`
    Boolean(window.Blockly && Blockly.getMainWorkspace && Blockly.getMainWorkspace() && window.Python2Blocks)
  `));
  await tab.evaluate(`window.Python2Blocks.initParser()`);

  let failed = 0;
  for (const tc of CASES) {
    const res = await tab.evaluate(`(async () => {
      const code = ${JSON.stringify(tc.code)};
      const p2b = window.Python2Blocks;
      const ws = Blockly.getMainWorkspace();
      // injectBlocks catches a conversion error, logs it and keeps the previous
      // workspace: record the errors so that a crash cannot pass unnoticed.
      const errors = [];
      const consoleError = console.error;
      console.error = (...args) => { errors.push(args.map(String).join(' ')); };
      ws.clear();
      p2b.code = code;
      try {
        p2b.injectBlocks();
      } catch (e) {
        errors.push(String(e));
      } finally {
        console.error = consoleError;
      }
      const blocks = ws.getAllBlocks(false).map(b => b.type);
      const generic = ws.getAllBlocks(false)
        .filter(b => /^(call_expression|untranslatable_)/.test(b.type))
        .map(b => b.type + ':' + (b.getFieldValue('NAME') || b.getFieldValue('CODE') || ''));
      const regen = (() => { try { return Blockly.Python.workspaceToCode(ws); } catch (e) { return 'ERR: ' + e.message; } })();
      const classes = p2b._classes;
      const xmlText = CodeManager.getSharedInstance()._workspaceToXml();
      const fields = ws.getAllBlocks(false).flatMap(b => b.inputList.flatMap(i => i.fieldRow
        .filter(f => f.name).map(f => b.type + '.' + f.name + '=' + f.getValue())));
      return {errors, blocks, generic, regen, classes, fields, xmlLength: xmlText.length};
    })()`);

    const forbidden = (tc.forbiddenTypes || []).filter(t => res.blocks.includes(t));
    const missing = tc.expectTypes.filter(t => !res.blocks.includes(t));
    const regenMissing = (tc.regenMustInclude || []).filter(s => !res.regen.includes(s));
    const regenUnmatched = (tc.regenMustMatch || []).filter(r => !new RegExp(r).test(res.regen));
    const regenUnexpected = (tc.regenMustExclude || []).filter(s => res.regen.includes(s));
    const miscounted = Object.entries(tc.countTypes || {})
      .filter(([t, n]) => res.blocks.filter(b => b === t).length !== n)
      .map(([t, n]) => `${t}: ${res.blocks.filter(b => b === t).length} instead of ${n}`);
    const genericMissing = (tc.genericMustInclude || []).filter(g => !res.generic.includes(g));
    const fieldsMissing = (tc.fieldsMustInclude || []).filter(f => !res.fields.includes(f));
    const fieldsUnexpected = (tc.fieldsMustExclude || []).filter(f => res.fields.includes(f));
    const ok = fieldsMissing.length === 0 && fieldsUnexpected.length === 0 && (tc.allowGeneric || res.generic.length === 0) && missing.length === 0
      && forbidden.length === 0 && regenMissing.length === 0 && regenUnmatched.length === 0
      && regenUnexpected.length === 0 && res.errors.length === 0 && miscounted.length === 0
      && genericMissing.length === 0;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${tc.name} (${res.blocks.length} blocks, generic=${res.generic.length}, missing=${missing.length})`);
    if (!ok) {
      failed += 1;
      if (res.generic.length) console.log('  generic:', res.generic);
      if (missing.length) console.log('  missing:', missing);
      if (forbidden.length) console.log('  forbidden:', forbidden);
      if (regenMissing.length) console.log('  regen missing:', regenMissing);
      if (regenUnmatched.length) console.log('  regen unmatched:', regenUnmatched);
      if (regenUnexpected.length) console.log('  regen unexpected:', regenUnexpected);
      if (miscounted.length) console.log('  miscounted:', miscounted);
      if (genericMissing.length) console.log('  generic missing:', genericMissing);
      if (fieldsMissing.length) console.log('  fields missing:', fieldsMissing);
      if (fieldsUnexpected.length) console.log('  fields unexpected:', fieldsUnexpected);
      if (res.errors.length) console.log('  errors:', res.errors);
      console.log('  classes:', res.classes);
      console.log('  regen:\n' + res.regen);
    }
  }

  const stableLoad = await tab.evaluate(`(() => {
    const cm = CodeManager.getSharedInstance();
    const ws = Blockly.getMainWorkspace();
    ws.clear();
    const xml = '<xml><block type="on_start" id="start" x="20" y="20"></block>' +
      '<block type="procedures_defreturn" id="procedure" x="200" y="20"></block></xml>';
    const load = Blockly.Xml.domToWorkspace;
    Blockly.Xml.domToWorkspace = function (dom, workspace) {
      const ids = load(dom, workspace);
      // Reproduce a render-time bump moving the start block below the procedure.
      const start = workspace.getBlockById('start');
      const pos = start.getRelativeToSurfaceXY();
      start.moveBy(40 - pos.x, 100 - pos.y);
      return ids;
    };
    try {
      cm._xmlToWorkspace(xml);
    } finally {
      Blockly.Xml.domToWorkspace = load;
    }
    return ws.getTopBlocks(true).map(b => b.id).join(',') === 'start,procedure';
  })()`);
  console.log(`${stableLoad ? 'PASS' : 'FAIL'} XML reload keeps saved top block order`);
  if (!stableLoad) failed += 1;

  // Legacy log blocks left the toolbox: saved projects still load and write through steami.UsbFile.
  const legacyLog = await tab.evaluate(`(() => {
    const ws = Blockly.getMainWorkspace();
    ws.clear();
    const xml = '<xml><block type="on_start" x="20" y="20"><statement name="DO">' +
      '<block type="communication_log_setLabel"><mutation items="2"></mutation>' +
      '<value name="ADD0"><block type="text"><field name="TEXT">Temp "C"</field></block></value>' +
      '<value name="ADD1"><block type="math_number"><field name="NUM">3</field></block></value>' +
      '<next><block type="communication_log_addData"><mutation items="1"></mutation>' +
      '<value name="ADD0"><block type="math_number"><field name="NUM">21</field></block></value>' +
      '<next><block type="communication_log_deleteLogs"></block></next></block></next>' +
      '</block></statement></block></xml>';
    try {
      CodeManager.getSharedInstance()._xmlToWorkspace(xml);
      const toolbox = JSON.stringify(TOOLBOX_VITTASCIENCE_CONTENT) + JSON.stringify(TOOLBOX_SCRATCH_CONTENT);
      return {types: ws.getAllBlocks(false).map(b => b.type), code: Blockly.Python.workspaceToCode(ws),
        inToolbox: /communication_log_(setLabel|addData|deleteLogs)/.test(toolbox)};
    } catch (e) {
      return {error: e.message};
    }
  })()`);
  const legacyOk = !legacyLog.error && !legacyLog.inToolbox && legacyLog.types.includes('communication_log_deleteLogs') &&
    [
      'from steami import UsbFile',
      "steami_usbfile.set_name('DATA', 'CSV')",
      "steami_usbfile.write_line(str('Temp \"C\"') + ',' + str(3))",
      'steami_usbfile.write_line(str(21))',
      'steami_usbfile.clear()',
    ].every(s => legacyLog.code.includes(s)) &&
    !/DaplinkBridge|machine\.I2C|log_erase/.test(legacyLog.code);
  console.log(`${legacyOk ? 'PASS' : 'FAIL'} legacy log blocks load and write through UsbFile`);
  if (!legacyOk) {
    failed += 1;
    console.log(legacyLog.error ?? legacyLog.code);
  }

  // Block XML for the clear()/show() cases (steamicc/interfaces#101): each
  // helper takes the XML of the blocks that follow it.
  const stmt = (type, inner = '', attrs = '') => next =>
    `<block type="${type}"${attrs}>${inner}${next ? `<next>${next}</next>` : ''}</block>`;
  const seq = (...blocks) => blocks.reduceRight((next, b) => b(next), '');
  const textXml = s => `<block type="text"><field name="TEXT">${s}</field></block>`;
  const cond = name => `<block type="variables_get"><field name="VAR">${name}</field></block>`;
  const clear = stmt('display_steami_clearOledScreen');
  const show = stmt('display_steami_show');
  const title = (s, value = textXml(s)) => stmt('display_steami_title', `<value name="TEXT">${value}</value>`);
  const setVar = (name, value) => stmt('variables_set', `<field name="VAR">${name}</field>` +
    `<value name="VALUE"><block type="math_number"><field name="NUM">${value}</field></block></value>`);
  const pause = (attrs = '') => stmt('io_pause', '<field name="UNIT">MILLI</field>' +
    '<value name="TIME"><block type="math_number"><field name="NUM">500</field></block></value>', attrs);
  const flow = kind => stmt('controls_flow_statements', `<field name="FLOW">${kind}</field>`);
  const raw = code => stmt('untranslatable_block', `<field name="CODE">${code}</field>`);
  // if/elif.../else: one condition per branch in `branches`, `otherwise` is the else chain.
  const ifBlock = (branches, otherwise) => stmt('controls_if',
    `<mutation elseif="${branches.length - 1}" else="${otherwise === undefined ? 0 : 1}"></mutation>` +
    branches.map((body, i) => `<value name="IF${i}">${cond('c' + i)}</value><statement name="DO${i}">${body}</statement>`).join('') +
    (otherwise === undefined ? '' : `<statement name="ELSE">${otherwise}</statement>`));
  const loop = (type, body) => stmt(type, type === 'controls_repeat'
    ? `<value name="TIMES"><block type="math_number"><field name="NUM">3</field></block></value><statement name="DO">${body}</statement>`
    : `<field name="MODE">WHILE</field><value name="BOOL">${cond('c')}</value><statement name="DO">${body}</statement>`);
  const numXml = n => `<block type="math_number"><field name="NUM">${n}</field></block>`;
  const print = name => stmt('communication_serialWrite', `<value name="TEXT">${cond(name)}</value>`);
  // « [Radio] si une chaîne / un nombre / une valeur est reçu(e) » around the blocks of `body` (a chain of XML).
  const radioReceive = (kind, variable, body, attrs = '') => {
    const fields = kind === 'onValue'
      ? '<field name="VAR_NAME">name</field><field name="VAR_VALUE">value</field>'
      : `<field name="VAR">${variable}</field>`;
    const chain = typeof body === 'function' ? body(null) : body;
    return stmt(`communication_steami_radio_${kind}Received`, `${fields}<statement name="DO">${chain}</statement>`, attrs);
  };
  // The clear() of the blocks followed by a show(), at any indentation.
  const CLEAR_THEN_SHOW = /steami_screen\.clear\([^)]*\)\n\s*steami_screen\.show\(\)/;

  // Block programs whose generated code depends on the neighbouring blocks.
  const GENERATED = [
    {
      name: 'claim without chip imports Chip',
      xml: '<block type="io_steami_boardClaim"></block>',
      include: ['from steami import Chip', 'Steami.claim(Chip.BME280)'],
    },
    {
      name: 'claim status without chip imports Chip',
      xml: '<block type="variables_set"><field name="VAR">ok</field>' +
        '<value name="VALUE"><block type="io_steami_boardClaimStatus"></block></value></block>',
      include: ['from steami import Chip', 'ok = Steami.claim(Chip.BME280)'],
    },
    {
      name: 'clear shows when the only show is in a branch',
      xml: '<block type="display_steami_clearOledScreen"><next><block type="controls_if">' +
        '<value name="IF0"><block type="logic_boolean"><field name="BOOL">FALSE</field></block></value>' +
        '<statement name="DO0"><block type="display_steami_show"></block></statement></block></next></block>',
      include: ['steami_screen.clear()\nsteami_screen.show()\nif False:'],
    },
    {
      name: 'clear leaves the show to the drawing that follows',
      xml: '<block type="display_steami_clearOledScreen"><next><block type="display_steami_title">' +
        '<value name="TEXT"><block type="text"><field name="TEXT">T</field></block></value>' +
        '<next><block type="display_steami_show"></block></next></block></next></block>',
      include: ["steami_screen.clear()\nsteami_screen.title('T')\nsteami_screen.show()"],
    },
    // clear() needs no show() of its own: every path shows the screen next.
    {
      name: 'clear leaves the show to a show after an if without else',
      xml: seq(clear, ifBlock([title('A')(null)]), show),
      include: ["steami_screen.clear()\nif c0:\n    steami_screen.title('A')\nsteami_screen.show()"],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      // openInterface/steami/examples/07-temperature-barre-ecran.py
      name: 'clear leaves the show to a show after an if/else that computes and draws',
      xml: seq(clear, title('T'), ifBlock([title('A')(null)], seq(setVar('temp', 21), title('B'),
        stmt('display_steami_bar', `<value name="VALUE">${cond('temp')}</value>`))), show),
      include: ["steami_screen.clear()\nsteami_screen.title('T')\nif c0:", 'temp = 21', '\nsteami_screen.show()'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear leaves the show to every branch of an if/elif/else',
      xml: seq(clear, ifBlock([seq(title('A'), show), seq(title('B'), show)], seq(title('C'), show))),
      include: ["steami_screen.clear()\nif c0:\n    steami_screen.title('A')\n    steami_screen.show()\nelif c1:"],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      // Without a colour and with the box unticked, the code of the drawings is
      // the one written before the colours (steamicc/interfaces#151).
      name: 'drawings without colour write no color= nor fill=',
      xml: '<block type="display_steami_rectangle"><field name="FILL">FALSE</field><next>' +
        '<block type="display_steami_circle"><next><block type="display_steami_value"><next>' +
        '<block type="display_steami_gauge"><next><block type="display_steami_drawOledLine"><next>' +
        '<block type="display_steami_addOledText"></block></next></block></next></block></next></block></next>' +
        '</block></next></block>',
      include: ['steami_screen.rect(steami_screen.u(0), steami_screen.u(0), steami_screen.u(0), steami_screen.u(0))\n',
        'steami_screen.circle(steami_screen.u(0), steami_screen.u(0), steami_screen.u(0))\n',
        "steami_screen.value(0, unit=str(''))\n", 'steami_screen.gauge(0, 0, 100)\n',
        'steami_screen.line(steami_screen.u(0), steami_screen.u(0), steami_screen.u(0), steami_screen.u(0))\n',
        "steami_screen.text(str(''), at=(steami_screen.u(0), steami_screen.u(0)))\n"],
      exclude: ['color=', 'fill=', 'steami_screen import'],
    },
    {
      name: 'colour blocks import their constant and write an RGB tuple',
      xml: '<block type="display_steami_rectangle"><field name="FILL">TRUE</field>' +
        '<value name="COLOR"><block type="display_steami_screenColorRgb">' +
        '<value name="R"><block type="math_number"><field name="NUM">255</field></block></value>' +
        '<value name="G"><block type="math_number"><field name="NUM">165</field></block></value>' +
        '<value name="B"><block type="math_number"><field name="NUM">0</field></block></value></block></value><next>' +
        '<block type="display_steami_textAt"><field name="AT">S</field>' +
        '<value name="TEXT"><block type="text"><field name="TEXT">a</field></block></value>' +
        '<value name="COLOR"><block type="display_steami_screenColor"><field name="COLOR">YELLOW</field></block>' +
        '</value></block></next></block>',
      include: ['from steami_screen import YELLOW', 'steami_screen.u(0), color=(255, 165, 0), fill=True)\n',
        "steami_screen.text('a', at='S', color=YELLOW)\n"],
      exclude: [/text\('a'[^\n]*\n\s*steami_screen\.show\(\)/],
    },
    {
      name: 'clear leaves the show to nested if/else branches',
      xml: seq(clear, ifBlock([seq(ifBlock([show(null)], show(null)))], seq(title('C'), show))),
      include: ['steami_screen.clear()\nif c0:\n    if c0:\n        steami_screen.show()\n    else:\n        steami_screen.show()\nelse:'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear leaves the show to a branch that leaves after showing',
      xml: loop('controls_repeat', seq(clear, ifBlock([seq(title('A'), show, flow('CONTINUE'))]), title('B'), show))(null),
      include: ["    steami_screen.clear()\n    if c0:\n        steami_screen.title('A')\n        steami_screen.show()\n        continue"],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear leaves the show to a block that shows its text',
      xml: seq(clear, stmt('display_steami_addOledText', `<value name="TEXT">${textXml('A')}</value>`)),
      include: ['steami_screen.clear()\nsteami_screen.text('],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear skips a disabled pause before the show',
      xml: seq(clear, pause(' disabled="true"'), show),
      include: ['steami_screen.clear()\nsteami_screen.show()'],
      exclude: [/sleep/, 'steami_screen.show()\nsteami_screen.show()'],
    },
    {
      name: 'clear leaves the show to a show after a repeat loop that draws',
      xml: seq(clear, loop('controls_repeat', title('A')(null)), show),
      include: ['steami_screen.clear()\nfor ', "  steami_screen.title('A')\nsteami_screen.show()"],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear at the end of an if branch leaves the show to a show after the if',
      xml: seq(ifBlock([seq(title('A'), clear)]), show),
      include: ['if c0:', '  steami_screen.clear()\nsteami_screen.show()'],
      exclude: [/steami_screen\.clear\(\)\n  steami_screen\.show\(\)/],
    },
    {
      name: 'clear leaves the show to raw drawing code on the screen of the blocks',
      xml: seq(raw('ecran = steami_screen'), clear, raw('ecran.graph([1, 2], min_val=0, max_val=3, color=RED)'), show),
      include: ['steami_screen.clear()\necran.graph('],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      // wiki_steami docs/software/blocs/carte.md: a print between the clear and the drawing
      name: 'clear leaves the show to a show after a print to the serial port',
      xml: seq(clear, stmt('communication_serialWrite', `<value name="TEXT">${textXml('V1c')}</value>`), title('A'),
        ifBlock([title('B')(null)], title('C')(null)), show),
      include: ["steami_screen.clear()\nprint('V1c')\nsteami_screen.title('A')"],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear shows before a graph print, which pauses',
      xml: seq(clear, stmt('communication_graphSerialWrite', '<mutation items="0"></mutation>'), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nprint('],
    },
    {
      name: 'background leaves the show to the drawing that follows',
      xml: seq(stmt('display_steami_setOledBackground', '<field name="BACKGROUND">1</field>'), title('A'), show),
      include: ["steami_screen.clear((255, 255, 255))\nsteami_screen.title('A')\nsteami_screen.show()"],
      exclude: [CLEAR_THEN_SHOW],
    },
    // clear() keeps its show(): some path waits or leaves before any show.
    {
      name: 'clear shows when one branch of an if/else has no show',
      xml: seq(clear, ifBlock([show(null)], title('B')(null))),
      include: ['steami_screen.clear()\nsteami_screen.show()\nif c0:'],
    },
    {
      name: 'clear shows when a branch leaves before the show',
      xml: loop('controls_repeat', seq(clear, ifBlock([flow('BREAK')(null)]), show))(null),
      include: ['    steami_screen.clear()\n    steami_screen.show()\n    if c0:\n        break'],
    },
    {
      name: 'clear shows before a pause',
      xml: seq(clear, pause(), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nutime.sleep_ms(500)\nsteami_screen.show()'],
    },
    {
      name: 'clear shows when a branch pauses before the show',
      xml: seq(clear, ifBlock([pause()(null)]), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nif c0:'],
    },
    {
      name: 'clear shows when the only show is in a while loop',
      xml: seq(clear, loop('controls_whileUntil', show(null))),
      include: ['steami_screen.clear()\nsteami_screen.show()\nwhile c:'],
    },
    {
      name: 'clear shows when the only show is in a repeat loop',
      xml: seq(clear, loop('controls_repeat', show(null))),
      include: ['steami_screen.clear()\nsteami_screen.show()\nfor '],
    },
    {
      name: 'clear shows when a drawing waits for a button',
      xml: seq(clear, title('', '<block type="io_steami_waitForButton"></block>'), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nsteami_screen.title(steami_buttons.wait_for_press())'],
    },
    {
      name: 'clear shows before unknown raw code',
      xml: seq(clear, raw('sleep(1)'), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nsleep(1)'],
    },
    {
      name: 'clear shows before raw drawing code on another screen',
      xml: seq(clear, raw('other.title(&quot;A&quot;)'), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nother.title("A")'],
    },
    {
      name: 'clear shows when the show after the if is in an enclosing loop only',
      xml: seq(loop('controls_repeat', ifBlock([clear(null)])(null)), show),
      include: ['        steami_screen.clear()\n        steami_screen.show()'],
    },
    {
      name: 'clear shows when a condition clears the USB file',
      xml: seq(clear, stmt('controls_if', '<mutation else="1"></mutation>' +
        '<value name="IF0"><block type="communication_steami_usb_clearOk"></block></value>' +
        `<statement name="DO0">${seq(title('OK'), show)}</statement><statement name="ELSE">${seq(title('KO'), show)}</statement>`)),
      include: ['steami_screen.clear()\nsteami_screen.show()\nif steami_usbfile.clear():'],
    },
    {
      name: 'clear shows before unknown code in a value',
      xml: seq(clear, stmt('variables_set', '<field name="VAR">x</field>' +
        '<value name="VALUE"><block type="untranslatable_expression"><field name="CODE">attendre(5000)</field></block></value>'),
      title('A'), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nx = attendre(5000)'],
    },
    {
      name: 'clear shows before a function call outside a screen block',
      xml: seq(clear, stmt('variables_set', '<field name="VAR">x</field>' +
        '<value name="VALUE"><block type="procedures_callreturn"><mutation name="mesurer"></mutation></block></value>'), show),
      include: ['steami_screen.clear()\nsteami_screen.show()\nx = mesurer()'],
    },
    {
      name: 'clear leaves the show to a screen block drawing a function call',
      xml: seq(clear, title('', '<block type="procedures_callreturn"><mutation name="mesurer"></mutation></block>'), show),
      include: ['steami_screen.clear()\nsteami_screen.title(str(mesurer()))'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear shows when the only show is under a button state',
      xml: seq(clear, stmt('io_steami_onSwitchButtonState', '<field name="SWITCH">A_BUTTON</field>' +
        `<field name="STATE">PRESSED</field><statement name="DO">${seq(title('A'), show)}</statement>`)),
      include: ['steami_screen.clear()\nsteami_screen.show()\nif steami_buttons.is_pressed(\'A\'):'],
    },
    {
      name: 'clear leaves the show to a show after a button state',
      xml: seq(clear, stmt('io_steami_onSwitchButtonState', '<field name="SWITCH">A_BUTTON</field>' +
        `<field name="STATE">PRESSED</field><statement name="DO">${title('A')(null)}</statement>`), show),
      include: ['steami_screen.clear()\nif steami_buttons.is_pressed(\'A\'):'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'nested clears leave the show to the show after the if',
      xml: seq(clear, ifBlock([seq(clear, title('A'))]), show),
      include: ['steami_screen.clear()\nif c0:\n    steami_screen.clear()\n'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      // Each clear or background is shown, by its own show() or a later one:
      // the walk over the next blocks does not start again from each of them.
      name: 'a long chain of backgrounds generates in linear time',
      xml: seq(...Array.from({length: 40}, (_, i) =>
        stmt('controls_if', `<value name="IF0">${cond('c' + i)}</value><statement name="DO0">` +
          seq(stmt('display_steami_setOledBackground', '<field name="BACKGROUND">1</field>'), title('A')) + '</statement>')), show),
      include: ['if c39:\n    steami_screen.clear((255, 255, 255))\n'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'background shows when nothing shows after it',
      xml: seq(stmt('display_steami_setOledBackground', '<field name="BACKGROUND">0</field>'), title('A')),
      include: ['steami_screen.clear((0, 0, 0))\nsteami_screen.show()'],
    },
    {
      name: 'a digital pin read imports machine for its machine.Pin',
      xml: stmt('variables_set', '<field name="VAR">v</field><value name="VALUE"><block type="io_readDigitalPin"></block></value>')(null),
      include: ['import machine', 'machine.Pin('],
    },
    {
      name: 'a pulse read imports machine for machine.time_pulse_us',
      xml: stmt('variables_set', '<field name="VAR">v</field><value name="VALUE"><block type="io_readPulseIn">' +
        '<value name="STATE"><block type="logic_boolean"><field name="BOOL">TRUE</field></block></value></block></value>')(null),
      include: ['import machine', 'machine.time_pulse_us('],
    },
    {
      name: 'the grove colored button indents its try/except with four spaces',
      xml: stmt('io_setGroveColoredButton', '<value name="STATE"><block type="logic_boolean"><field name="BOOL">TRUE</field></block></value>')(null),
      include: ['import machine', 'try:\n    ', 'except:\n    '],
    },
    {
      name: 'value converts a non-text unit',
      xml: '<block type="display_steami_value"><value name="VALUE"><block type="math_number"><field name="NUM">3</field></block></value>' +
        '<value name="UNIT"><block type="variables_get"><field name="VAR">u</field></block></value></block>',
      include: ['steami_screen.value(3, unit=str(u))'],
    },
    {
      name: 'pwm write converts a percent to duty_u16 of machine.PWM',
      xml: stmt('io_writePwm', `<field name="PIN">'P10'</field><value name="VALUE"><block type="math_arithmetic">` +
        '<field name="OP">ADD</field><value name="A">' + cond('a') + '</value><value name="B">' + cond('b') +
        '</value></block></value>')(null),
      include: ['import machine', "pwm_p10 = machine.PWM(machine.Pin('P10'), freq=100, duty_u16=0)",
        'pwm_p10.duty_u16(int(min(max(a + b, 0), 100) * 65535 / 100))'],
      exclude: ['pyb', 'pulse_width'],
    },
    {
      name: 'pwm square signal sets the frequency and half the period',
      xml: stmt('io_setPwm', `<field name="PIN">'P7'</field><value name="FREQUENCY"><block type="math_number">` +
        '<field name="NUM">440</field></block></value>')(null),
      include: ["pwm_p7 = machine.PWM(machine.Pin('P7'), freq=100, duty_u16=0)", 'pwm_p7.freq(int(440))\npwm_p7.duty_u16(32768)'],
      exclude: ['pyb', 'pulse_width'],
    },
    {
      name: 'servo angle writes a clamped pulse of 0.6 to 2.5 ms on its own 50 Hz PWM',
      xml: stmt('actuators_setServoAngle', `<field name="PIN">'P10'</field><value name="ANGLE"><block type="math_number">` +
        '<field name="NUM">45</field></block></value>')(null),
      include: ['import machine', "servo_p10 = machine.PWM(machine.Pin('P10'), freq=50, duty_u16=0)",
        'servo_p10.duty_u16(int((1550 + min(max(45, -90), 90) * 950 / 90) * 65535 / 20000))'],
      exclude: ['pyb', 'pwm_p10', 'ValueError', 'def setServoAngle'],
    },
    {
      name: 'pwm stop writes a zero duty',
      xml: stmt('io_stopPwm', `<field name="PIN">'P11'</field>`)(null),
      include: ["pwm_p11 = machine.PWM(machine.Pin('P11'), freq=100, duty_u16=0)", 'pwm_p11.duty_u16(0)'],
      exclude: ['pyb', 'pulse_width'],
    },
    {
      name: 'i2c scan of the external bus declares the bus of the Grove blocks',
      xml: stmt('variables_set', '<field name="VAR">a</field><value name="VALUE"><block type="io_steami_i2cScan">' +
        '<field name="BUS">EXT</field></block></value>')(null),
      include: ['import machine', 'steami_external_i2c = machine.I2C("I2CEXT", freq=100000)',
        'a = steami_external_i2c.scan()'],
      exclude: ['Steami'],
    },
    {
      name: 'frequency without a threshold writes frequency()',
      xml: stmt('variables_set', '<field name="VAR">f</field><value name="VALUE">' +
        '<block type="sensors_steami_microphoneFrequency"></block></value>')(null),
      include: ['f = steami_microphone.frequency()\n'],
    },
    // Radio messages (steami.Radio), shaped like the micro:bit radio blocks.
    {
      name: 'radio config sets the group',
      xml: stmt('communication_steami_radio_config', '<value name="GROUP">' + numXml(7) + '</value>')(null),
      include: ['from steami import Radio', 'steami_radio = Radio()', 'steami_radio.set_group(7)\n'],
    },
    {
      name: 'radio send string writes a text as it is and wraps anything else in str()',
      xml: seq(stmt('communication_steami_radio_sendString', `<value name="STR">${textXml('salut')}</value>`),
        stmt('communication_steami_radio_sendString', `<value name="STR">${cond('x')}</value>`)),
      include: ["steami_radio.send('salut')\n", 'steami_radio.send(str(x))\n'],
    },
    {
      name: 'radio send number sends a value without a name',
      xml: stmt('communication_steami_radio_sendNumber', '<value name="N">' + numXml(1025) + '</value>')(null),
      include: ["steami_radio.send_value('', 1025)\n"],
    },
    {
      name: 'radio send value sends a name and its value',
      xml: stmt('communication_steami_radio_sendValue', `<value name="NAME">${textXml('demande_solde')}</value>` +
        '<value name="VALUE">' + numXml(1025) + '</value>')(null),
      include: ["steami_radio.send_value('demande_solde', 1025)\n"],
    },
    {
      name: 'radio show activity gives the screen of the blocks to the radio',
      xml: stmt('communication_steami_radio_showActivity')(null),
      include: ['from steami import Screen', 'steami_screen.begin()', 'steami_radio.show_activity(steami_screen)\n'],
    },
    {
      name: 'radio on string received polls the shared helper for the kind 0 and registers it',
      xml: radioReceive('onString', 'stringData', seq(print('stringData')))(null),
      include: ['def steami_radio_take(want):\n', 'steami_radio_asked.append(0)\n',
        'stringData = steami_radio_take(0)\nif stringData != None:\n    print(str(stringData))'],
      exclude: ['steami_radio_asked.append(1)', 'steami_radio_asked.append(2)'],
    },
    {
      name: 'radio on number received polls the shared helper for the kind 1 and registers it',
      xml: radioReceive('onNumber', 'numberData', seq(print('numberData')))(null),
      include: ['steami_radio_asked.append(1)\n', 'numberData = steami_radio_take(1)\nif numberData != None:\n'],
      exclude: ['steami_radio_asked.append(0)', 'steami_radio_asked.append(2)'],
    },
    {
      name: 'radio on value received unpacks the name and the value',
      xml: radioReceive('onValue', null, seq(print('name'), print('value')))(null),
      include: ['steami_radio_asked.append(2)\n',
        'name, value = steami_radio_take(2)\nif name != None:\n    print(str(name))\n    print(str(value))'],
      exclude: ['steami_radio_asked.append(0)', 'steami_radio_asked.append(1)'],
    },
    {
      name: 'radio receive blocks write the helper once and register each block (the helper counts the blocks of a kind)',
      xml: seq(radioReceive('onString', 'stringData', print('stringData')),
        radioReceive('onString', 'stringData', print('stringData')),
        radioReceive('onValue', null, print('value'))),
      include: ['steami_radio_asked.append(0)\n', 'steami_radio_asked.append(2)\n'],
      exclude: ['steami_radio_asked.append(1)', /def steami_radio_take[\s\S]*def steami_radio_take/,
        /steami_radio_asked\.append\(0\)[\s\S]*steami_radio_asked\.append\(0\)[\s\S]*steami_radio_asked\.append\(0\)/],
    },
    {
      name: 'a disabled radio receive block does not register its kind',
      xml: seq(radioReceive('onString', 'stringData', print('stringData')),
        radioReceive('onNumber', 'numberData', print('numberData'), ' disabled="true"')),
      include: ['steami_radio_asked.append(0)\n'],
      exclude: ['steami_radio_asked.append(1)', 'numberData'],
    },
    // The show analysis (display.js): the radio receive blocks run their branch like a button state.
    {
      name: 'clear shows when the only show is under a radio receive block',
      xml: seq(clear, radioReceive('onString', 'stringData', seq(title('A'), show))),
      include: ['steami_screen.clear()\nsteami_screen.show()\nstringData = steami_radio_take(0)'],
    },
    {
      name: 'clear leaves the show to a show after a radio receive block',
      xml: seq(clear, radioReceive('onValue', null, title('A')(null)), show),
      include: ['steami_screen.clear()\nname, value = steami_radio_take(2)'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear leaves the show to a radio receive block inside an if before the show',
      xml: seq(clear, ifBlock([radioReceive('onNumber', 'numberData', title('A')(null))(null)]), show),
      include: ['steami_screen.clear()\nif c0:\n    numberData = steami_radio_take(1)'],
      exclude: [CLEAR_THEN_SHOW],
    },
    {
      name: 'clear shows before a radio send, which waits for the air to be quiet',
      xml: seq(clear, stmt('communication_steami_radio_sendString', `<value name="STR">${textXml('a')}</value>`), show),
      include: ["steami_screen.clear()\nsteami_screen.show()\nsteami_radio.send('a')"],
    },
    // « faire défiler le texte » (display_steami_scroll): scroll() flushes its own band and waits for the text to pass.
    {
      name: 'scroll writes a text as it is and wraps anything else in str()',
      xml: seq(stmt('display_steami_scroll', `<value name="TEXT">${textXml('Bonjour !')}</value>`),
        stmt('display_steami_scroll', `<value name="TEXT">${cond('x')}</value>`)),
      include: ['from steami import Screen', "steami_screen.scroll('Bonjour !')\n", 'steami_screen.scroll(str(x))\n'],
      exclude: ['.show()'],
    },
    {
      name: 'clear shows before a scroll, which only flushes the middle band and takes time',
      xml: seq(clear, stmt('display_steami_scroll', `<value name="TEXT">${textXml('a')}</value>`), show),
      include: ["steami_screen.clear()\nsteami_screen.show()\nsteami_screen.scroll('a')\nsteami_screen.show()"],
    },
    {
      name: 'a title before a scroll gets no show of its own and the scroll adds none',
      xml: seq(title('A'), stmt('display_steami_scroll', `<value name="TEXT">${textXml('a')}</value>`)),
      include: ["steami_screen.title('A')\nsteami_screen.scroll('a')\n"],
      exclude: ['.show()'],
    },
    {
      name: 'a scroll after a clear and a show does not change the show of the clear',
      xml: seq(clear, show, stmt('display_steami_scroll', `<value name="TEXT">${textXml('a')}</value>`)),
      include: ["steami_screen.clear()\nsteami_screen.show()\nsteami_screen.scroll('a')\n"],
    },
    // « exécuter le code python » (io_steami_exec): the text is written as a Python text, whatever it holds.
    {
      name: 'exec runs a text written as a Python text',
      xml: stmt('io_steami_exec', `<value name="CODE">${textXml('print(1)')}</value>`)(null),
      include: ["exec('print(1)')\n"],
    },
    {
      name: 'exec of a text with an apostrophe is written between quotation marks',
      xml: stmt('io_steami_exec', `<value name="CODE">${textXml("steami_screen.face('skull')")}</value>`)(null),
      include: [`exec("steami_screen.face('skull')")\n`],
    },
    {
      name: 'exec of a text with a line break and both quotes escapes them',
      xml: stmt('io_steami_exec', `<value name="CODE">${textXml(`1+1\nprint('a')\nprint("b")`)}</value>`)(null),
      include: [String.raw`exec('1+1\nprint(\'a\')\nprint("b")')` + '\n'],
    },
    {
      name: 'exec of a variable gives the variable',
      xml: stmt('io_steami_exec', `<value name="CODE">${cond('calcul')}</value>`)(null),
      include: ['exec(calcul)\n'],
    },
    {
      name: 'exec leaves no flag for the next text of the program',
      xml: seq(stmt('io_steami_exec', `<value name="CODE">${cond('calcul')}</value>`),
        stmt('communication_serialWrite', `<value name="TEXT">${textXml("l'ecran")}</value>`)),
      include: ['exec(calcul)\n', `print("l'ecran")\n`],
    },
    {
      name: 'a clear before exec is shown first, as exec can wait',
      xml: seq(clear, stmt('io_steami_exec', `<value name="CODE">${cond('calcul')}</value>`)),
      include: ['steami_screen.clear()\nsteami_screen.show()\nexec(calcul)\n'],
    },
    // send_value: a value that is neither a number, a text nor a boolean (a list, a certificate) goes as text.
    {
      name: 'send_value of a list goes as text',
      xml: stmt('communication_steami_radio_sendValue', `<value name="NAME">${textXml('cle')}</value><value name="VALUE">` +
        `<block type="lists_create_with"><mutation items="2"></mutation><value name="ADD0">${numXml(3233)}</value>` +
        `<value name="ADD1">${numXml(17)}</value></block></value>`)(null),
      include: ["steami_radio.send_value('cle', str([3233, 17]))\n"],
    },
    {
      name: 'send_value of a number, a text, a boolean and a variable stays as it is',
      xml: seq(
        stmt('communication_steami_radio_sendValue', `<value name="NAME">${textXml('a')}</value><value name="VALUE">${numXml(5)}</value>`),
        stmt('communication_steami_radio_sendValue', `<value name="NAME">${textXml('b')}</value><value name="VALUE">${textXml('x')}</value>`),
        stmt('communication_steami_radio_sendValue', `<value name="NAME">${textXml('c')}</value><value name="VALUE">` +
          '<block type="logic_boolean"><field name="BOOL">TRUE</field></block></value>'),
        stmt('communication_steami_radio_sendValue', `<value name="NAME">${textXml('d')}</value><value name="VALUE">${cond('v')}</value>`)),
      include: ["steami_radio.send_value('a', 5)\n", "steami_radio.send_value('b', 'x')\n",
        "steami_radio.send_value('c', True)\n", "steami_radio.send_value('d', v)\n"],
      exclude: ['str('],
    },
    // The helper of the radio messages and the radio instance are reserved names: a variable of the program is renamed.
    {
      name: 'a variable named like a name of the radio helper is renamed',
      xml: seq(...[['steami_radio_pending', 1], ['steami_radio_take', 2], ['steami_radio_seen', 3]].map(([name, n]) =>
        stmt('variables_set', `<field name="VAR">${name}</field><value name="VALUE">${numXml(n)}</value>`)),
        radioReceive('onString', 'stringData', print('stringData'))),
      include: ['steami_radio_pending2 = 1\n', 'steami_radio_take2 = 2\n', 'steami_radio_seen2 = 3\n', 'steami_radio_pending = []\n'],
    },
    {
      name: 'convert text to key calls key_from_text of the library',
      xml: stmt('variables_set', '<field name="VAR">cle</field><value name="VALUE">' +
        `<block type="communication_steami_keyFromText"><value name="TEXT">${textXml('(3233, 17)')}</value></block></value>`)(null),
      include: ['from steami import key_from_text\n', "cle = key_from_text('(3233, 17)')\n"],
    },
    {
      name: 'convert text to key with an empty input gives the example key, which the library accepts',
      xml: stmt('variables_set', '<field name="VAR">cle</field><value name="VALUE">' +
        '<block type="communication_steami_keyFromText"></block></value>')(null),
      include: ["cle = key_from_text('(3233, 17)')\n"],
    },
    {
      name: 'exec with an empty input runs nothing',
      xml: stmt('io_steami_exec')(null),
      include: ["exec('')\n"],
    },
    {
      name: 'convert text to key of a variable',
      xml: stmt('variables_set', '<field name="VAR">cle</field><value name="VALUE">' +
        `<block type="communication_steami_keyFromText"><value name="TEXT">${cond('recu')}</value></block></value>`)(null),
      include: ['cle = key_from_text(recu)\n'],
    },
    {
      name: 'the skull face',
      xml: stmt('display_steami_face', '<field name="EXPRESSION">skull</field><field name="SIZE">False</field>')(null),
      include: ["steami_screen.face('skull', compact=False)\n"],
    },
    {
      name: 'RSA keys of 8 bits from the toolbox default',
      xml: stmt('variables_set', '<field name="VAR">cles</field><value name="VALUE">' +
        `<block type="math_RSA_generate_keys"><value name="PRIME_LENGTH">${numXml(8)}</value></block></value>`)(null),
      include: ['cles = math_RSA_generate_keys(8)\n', 'def math_RSA_generate_keys(bits):\n', 'import random\n', 'import math\n'],
    },
    {
      name: 'samples read into an empty input use a buffer of 1600 samples',
      xml: stmt('variables_set', '<field name="VAR">n</field><value name="VALUE">' +
        '<block type="sensors_steami_microphoneReadInto"></block></value>')(null),
      include: ['from array import array', "n = steami_microphone.readinto(array('h', bytes(2 * 1600)))"],
    },
  ];
  for (const gc of GENERATED) {
    const code = await tab.evaluate(`(() => {
      const ws = Blockly.getMainWorkspace();
      ws.clear();
      try {
        Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(
          '<xml><block type="on_start" x="20" y="20"><statement name="DO">' + ${JSON.stringify(gc.xml)} + '</statement></block></xml>'), ws);
        return Blockly.Python.workspaceToCode(ws);
      } catch (e) {
        return 'ERR: ' + e.message;
      }
    })()`);
    const ok = !code.startsWith('ERR: ') && gc.include.every(s => code.includes(s))
      && !(gc.exclude || []).some(e => (e instanceof RegExp ? e.test(code) : code.includes(e)));
    console.log(`${ok ? 'PASS' : 'FAIL'} generated: ${gc.name}`);
    if (!ok) {
      failed += 1;
      console.log(code);
    }
  }

  // Radio messages shared between the "if received" blocks (Review Focus 1): the generated program runs under CPython
  // with a fake steami.Radio whose receive() gives the queue, one message per call, then None.
  const turns = (count, body) => stmt('controls_repeat',
    `<value name="TIMES">${numXml(count)}</value><statement name="DO">${body}</statement>`);
  const onString = radioReceive('onString', 'stringData', print('stringData'));
  const onNumber = radioReceive('onNumber', 'numberData', print('numberData'));
  const onValue = radioReceive('onValue', null, seq(print('name'), print('value')));
  const queue = (...messages) => messages;
  const string = text => [0, null, text, 'AAAA'];
  const number = n => [Number.isInteger(n) ? 1 : 2, '', n, 'AAAA'];
  const named = (name, value) => [typeof value === 'string' ? 3 : (Number.isInteger(value) ? 1 : 2), name, value, 'AAAA'];
  const RADIO_DISTRIBUTION = [
    {
      name: 'each receive block gets its own kind, whatever the polling order',
      blocks: [onString, onNumber, onValue], count: 3,
      queue: queue(named('n', 5), string('hi'), number(7)),
      printed: ['n', '5', 'hi', '7'],
    },
    {
      name: 'the same queue in the reverse polling order',
      blocks: [onValue, onNumber, onString], count: 3,
      queue: queue(named('n', 5), string('hi'), number(7)),
      printed: ['n', '5', 'hi', '7'],
    },
    {
      name: 'three strings with the string block only arrive in three turns',
      blocks: [onString], count: 3, queue: queue(string('a'), string('b'), string('c')),
      printed: ['a', 'b', 'c'],
    },
    {
      name: 'a number with no number block in the program is dropped and does not block the strings',
      blocks: [onString], count: 4, queue: queue(number(7), string('s1'), string('s2'), string('s3')),
      printed: ['s1', 's2', 's3'],
    },
    {
      name: 'a named value with no value block is dropped too',
      blocks: [onString, onNumber], count: 4, queue: queue(named('n', 5), string('s1'), number(2.5), string('s2')),
      printed: ['s1', '2.5', 's2'],
    },
    {
      name: 'the value is a number for the kinds 1 and 2 and a text for the kind 3',
      blocks: [onValue], count: 3, queue: queue(named('t', 'hello'), named('x', 2.5), named('k', 3)),
      printed: ['t', 'hello', 'x', '2.5', 'k', '3'],
    },
    {
      name: 'a text value without a name has no block and is dropped',
      blocks: [onString, onValue], count: 3, queue: queue(named('', 'z'), string('a'), named('v', 1)),
      printed: ['a', 'v', '1'],
    },
    {
      // The value is asked by a block that is never reached (an if that is never true): the string block sees the value
      // twice, one full turn apart, and drops it, so that the strings behind it are not stalled.
      name: 'a value pending while the value block sits in a never-taken if no longer stalls the strings',
      blocks: [onString, stmt('controls_if', '<value name="IF0"><block type="logic_boolean"><field name="BOOL">FALSE</field>' +
        `</block></value><statement name="DO0">${onValue(null)}</statement>`)],
      count: 4, queue: queue(named('n', 5), string('a'), string('b')),
      printed: ['a', 'b'],
    },
    {
      name: 'two blocks of the same kind share one message: it goes to one of them',
      blocks: [onString, radioReceive('onString', 'stringData', print('stringData'))], count: 2, queue: queue(string('a')),
      printed: ['a'],
    },
    {
      name: 'two blocks of one kind before the block of the message: the message is not dropped within the turn',
      blocks: [onString, radioReceive('onString', 'stringData', print('stringData')), onNumber], count: 1, queue: queue(number(7)),
      printed: ['7'],
    },
    {
      // The value block is never reached: the string block sees the value once, a full turn later it is dropped, and the
      // string behind it arrives.
      name: 'a value dropped after one full turn, then the string arrives',
      blocks: [stmt('controls_if', '<value name="IF0"><block type="logic_boolean"><field name="BOOL">FALSE</field>' +
        `</block></value><statement name="DO0">${onValue(null)}</statement>`), onString],
      count: 3, queue: queue(named('n', 5), string('a')),
      printed: ['a'],
    },
    {
      name: 'a message whose block is reached later in the same turn is not dropped',
      blocks: [onString, onNumber], count: 2, queue: queue(number(7), string('s')),
      printed: ['7', 's'],
    },
    {
      name: 'an empty string is a string',
      blocks: [onString], count: 2, queue: queue(string(''), string('x')),
      printed: ['', 'x'],
    },
  ];
  for (const rd of RADIO_DISTRIBUTION) {
    const xml = turns(rd.count, seq(...rd.blocks))(null);
    const code = await tab.evaluate(`(() => {
      const ws = Blockly.getMainWorkspace();
      ws.clear();
      try {
        Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(
          '<xml><block type="on_start" x="20" y="20"><statement name="DO">' + ${JSON.stringify(xml)} + '</statement></block></xml>'), ws);
        return Blockly.Python.workspaceToCode(ws);
      } catch (e) {
        return 'ERR: ' + e.message;
      }
    })()`);
    const preamble = [
      'import json, sys, types',
      `QUEUE = json.loads(${JSON.stringify(JSON.stringify(rd.queue))})`,
      'class Radio:',
      '    def receive(self):',
      '        return tuple(QUEUE.pop(0)) if QUEUE else None',
      "steami = types.ModuleType('steami')",
      'steami.Radio = Radio',
      "sys.modules['steami'] = steami",
      '',
    ].join('\n');
    const run = code.startsWith('ERR: ') ? null : spawnSync('python3', ['-I', '-c', preamble + code], {encoding: 'utf8', timeout: 20000});
    const printed = run && run.status === 0 ? run.stdout.split('\n').slice(0, -1) : null;
    const ok = printed !== null && JSON.stringify(printed) === JSON.stringify(rd.printed);
    console.log(`${ok ? 'PASS' : 'FAIL'} radio distribution: ${rd.name}`);
    if (!ok) {
      failed += 1;
      console.log(run ? `${run.stdout}${run.stderr}` : code);
      console.log('expected', rd.printed, 'got', printed);
      console.log(code);
    }
  }

  // RSA blocks: the modular power helper is written once whichever blocks use it, and the program runs
  // (the cipher and the decipher blocks both call it).
  const keyOf = (n, e) => `<block type="lists_create_with"><mutation items="2"></mutation>` +
    `<value name="ADD0">${numXml(n)}</value><value name="ADD1">${numXml(e)}</value></block>`;
  const rsaCipher = (message, key) => `<block type="math_RSA_cipher_message"><value name="MESSAGE">${message}</value>` +
    `<value name="KEY">${key}</value></block>`;
  const rsaDecipher = (message, key) => `<block type="math_RSA_decipher_message"><value name="MESSAGE">${message}</value>` +
    `<value name="KEY">${key}</value></block>`;
  const RSA_PROGRAMS = [
    {name: 'the cipher block alone', uses: [rsaCipher(textXml('Hi'), keyOf(3233, 17))], helpers: 1},
    {name: 'the decipher block alone', uses: [rsaDecipher(textXml('1 2'), keyOf(3233, 2753))], helpers: 1},
    {name: 'the cipher and the decipher blocks together',
      uses: [rsaCipher(textXml('Hi'), keyOf(3233, 17)), rsaDecipher(textXml('1 2'), keyOf(3233, 2753))], helpers: 1},
  ];
  for (const rp of RSA_PROGRAMS) {
    const xml = seq(...rp.uses.map(use => stmt('communication_serialWrite', `<value name="TEXT">${use}</value>`)));
    const code = await tab.evaluate(`(() => {
      const ws = Blockly.getMainWorkspace();
      ws.clear();
      try {
        Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(
          '<xml><block type="on_start" x="20" y="20"><statement name="DO">' + ${JSON.stringify(xml)} + '</statement></block></xml>'), ws);
        return Blockly.Python.workspaceToCode(ws);
      } catch (e) {
        return 'ERR: ' + e.message;
      }
    })()`);
    const helpers = (code.match(/^def math_mod_pow\(/gm) || []).length;
    const ok = !code.startsWith('ERR: ') && helpers === rp.helpers;
    console.log(`${ok ? 'PASS' : 'FAIL'} RSA helper: ${rp.name} writes the modular power function ${rp.helpers} time(s)`);
    if (!ok) {
      failed += 1;
      console.log(`found ${helpers}`);
      console.log(code);
    }
  }
  {
    // The enciphered text deciphers back to the message, with the key pair of the textbook example (3233 = 61 * 53).
    const xml = stmt('variables_set', `<field name="VAR">c</field><value name="VALUE">${rsaCipher(textXml('Hi!'), keyOf(3233, 17))}</value>`)(
      stmt('communication_serialWrite', `<value name="TEXT">${rsaDecipher(cond('c'), keyOf(3233, 2753))}</value>`)(null));
    const code = await tab.evaluate(`(() => {
      const ws = Blockly.getMainWorkspace();
      ws.clear();
      try {
        Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(
          '<xml><block type="on_start" x="20" y="20"><statement name="DO">' + ${JSON.stringify(xml)} + '</statement></block></xml>'), ws);
        return Blockly.Python.workspaceToCode(ws);
      } catch (e) {
        return 'ERR: ' + e.message;
      }
    })()`);
    const run = code.startsWith('ERR: ') ? null : spawnSync('python3', ['-I', '-c', code], {encoding: 'utf8', timeout: 20000});
    const ok = run !== null && run.status === 0 && run.stdout === 'Hi!\n';
    console.log(`${ok ? 'PASS' : 'FAIL'} RSA helper: the cipher and decipher blocks run together and give the message back`);
    if (!ok) {
      failed += 1;
      console.log(run ? `${run.stdout}${run.stderr}` : code);
    }
  }

  // Caesar cipher blocks (steamicc/interfaces#230): the helpers are written once, the program runs, and a text
  // enciphered then deciphered comes back. The brute force block lists the shifts and finds the one of the message.
  {
    const caesar = (text, shift, mode) => `<block type="text_caesar_cipher"><field name="MODE">${mode}</field>` +
      `<value name="TEXT">${text}</value><value name="SHIFT">${numXml(shift)}</value></block>`;
    const brute = text => `<block type="text_caesar_cipher_brute_force"><field name="LANG">fr</field>` +
      `<value name="TEXT">${text}</value></block>`;
    const write = value => stmt('communication_serialWrite', `<value name="TEXT">${value}</value>`);
    const CAESAR_PROGRAMS = [
      {
        name: 'a text enciphered by a block and deciphered by another comes back',
        xml: write(caesar(caesar(textXml('Bonjour, ca va ? 123 Zz'), 29, 'ENCODE'), 29, 'DECODE'))(null),
        printed: 'Bonjour, ca va ? 123 Zz\n', helpers: {caesar_cipher: 1, caesar_cipher_brute_force: 0},
      },
      {
        name: 'the shift is read as the common block reads it (3 gives Erqmrxu)',
        xml: write(caesar(textXml('Bonjour'), 3, 'ENCODE'))(null),
        printed: 'Erqmrxu\n', helpers: {caesar_cipher: 1, caesar_cipher_brute_force: 0},
      },
      {
        name: 'the brute force block writes the cipher helper once and finds the shift',
        xml: write(brute(textXml('Ere le fhe')))(null),
        printed: null, helpers: {caesar_cipher: 1, caesar_cipher_brute_force: 1},
      },
      {
        name: 'the cipher and brute force blocks together write each helper once',
        xml: write(caesar(textXml('Bonjour'), 3, 'ENCODE'))(write(brute(textXml('Erqmrxu')))(null)),
        printed: null, helpers: {caesar_cipher: 1, caesar_cipher_brute_force: 1},
      },
    ];
    for (const cp of CAESAR_PROGRAMS) {
      const code = await tab.evaluate(`(() => {
        const ws = Blockly.getMainWorkspace();
        ws.clear();
        try {
          Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(
            '<xml><block type="on_start" x="20" y="20"><statement name="DO">' + ${JSON.stringify(cp.xml)} + '</statement></block></xml>'), ws);
          return Blockly.Python.workspaceToCode(ws);
        } catch (e) {
          return 'ERR: ' + e.message;
        }
      })()`);
      const count = name => (code.match(new RegExp(`^def ${name}\\(`, 'gm')) || []).length;
      const run = code.startsWith('ERR: ') ? null : spawnSync('python3', ['-I', '-c', code], {encoding: 'utf8', timeout: 20000});
      const ok = run !== null && run.status === 0
        && Object.entries(cp.helpers).every(([name, n]) => count(name) === n)
        && (cp.printed === null ? /Clé +\d+ : /.test(run.stdout) : run.stdout === cp.printed);
      console.log(`${ok ? 'PASS' : 'FAIL'} Caesar blocks: ${cp.name}`);
      if (!ok) {
        failed += 1;
        console.log(run ? `${run.stdout}${run.stderr}` : code);
        console.log(code);
      }
    }
  }

  // The block « code of the character » (steamicc/interfaces#231): the program runs and gives the code of the character,
  // a lone block with nothing in its input gives the code of 'a', and every toolbox and message holds the block.
  {
    const ord = text => `<block type="text_steami_ord"><value name="CHAR">${text}</value></block>`;
    const write = value => stmt('communication_serialWrite', `<value name="TEXT">${value}</value>`);
    const ORD_PROGRAMS = [
      {name: 'the code of A is 65', xml: write(ord(textXml('A')))(null), printed: '65\n'},
      {name: 'the code of an accented character', xml: write(ord(textXml('é')))(null), printed: '233\n'},
      {name: 'an empty input gives the code of a', xml: write(ord(''))(null), printed: '97\n'},
    ];
    for (const op of ORD_PROGRAMS) {
      const code = await tab.evaluate(`(() => {
        const ws = Blockly.getMainWorkspace();
        ws.clear();
        try {
          Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(
            '<xml><block type="on_start" x="20" y="20"><statement name="DO">' + ${JSON.stringify(op.xml)} + '</statement></block></xml>'), ws);
          return Blockly.Python.workspaceToCode(ws);
        } catch (e) {
          return 'ERR: ' + e.message;
        }
      })()`);
      const run = code.startsWith('ERR: ') ? null : spawnSync('python3', ['-I', '-c', code], {encoding: 'utf8', timeout: 20000});
      const ok = run !== null && run.status === 0 && run.stdout === op.printed;
      console.log(`${ok ? 'PASS' : 'FAIL'} Ord block: ${op.name}`);
      if (!ok) {
        failed += 1;
        console.log(run ? `${run.stdout}${run.stderr}` : code);
        console.log(code);
      }
    }
    const messages = await tab.evaluate(`['TEXT_STEAMI_ORD_TITLE', 'TEXT_STEAMI_ORD_TOOLTIP'].map(k => !!Blockly.Msg[k])`);
    const okMessages = messages.every(Boolean);
    console.log(`${okMessages ? 'PASS' : 'FAIL'} Ord block: its messages are defined`);
    if (!okMessages) failed += 1;
    const inToolboxes = await tab.evaluate(`[JSON.stringify(TOOLBOX_VITTASCIENCE_CONTENT), JSON.stringify(TOOLBOX_SCRATCH_CONTENT)].map(t => t.includes('text_steami_ord'))`);
    const okToolboxes = inToolboxes.every(Boolean);
    console.log(`${okToolboxes ? 'PASS' : 'FAIL'} Ord block: it is in the Vittascience and Scratch toolboxes`);
    if (!okToolboxes) failed += 1;
  }

  // The blocks that run a text (Review Focus 3): the program generated for « exécuter le code python » runs exactly the
  // text of the block, quotes, backslashes and line breaks included. exec is replaced by a recorder, then the injection of
  // the kit's chapter 11 runs for real against a screen that records its faces.
  const generateProgram = async xml => tab.evaluate(`(() => {
    const ws = Blockly.getMainWorkspace();
    ws.clear();
    try {
      Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(
        '<xml><block type="on_start" x="20" y="20"><statement name="DO">' + ${JSON.stringify(xml)} + '</statement></block></xml>'), ws);
      return Blockly.Python.workspaceToCode(ws);
    } catch (e) {
      return 'ERR: ' + e.message;
    }
  })()`);
  const EXEC_TEXTS = [
    "1+1\nsteami_screen.face('skull')",
    `print('a')\nprint("b")\nprint('c\\n')`,
    'x = "it\'s"\ty = \'\'\'q\'\'\'',
    'back\\slash \\\\ \\x41 and a line break\r\nthen a tab\t.',
    "l'écran \u2603 \u0001 end",
    '',
  ];
  for (const text of EXEC_TEXTS) {
    const code = await generateProgram(stmt('io_steami_exec',
      // A carriage return and a control character only reach the field as character references.
      `<value name="CODE">${textXml(text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/[\r\u0001]/g, c => `&#${c.charCodeAt(0)};`))}</value>`)(null));
    // The recorder is installed before the program, which then holds exec(<the text>): what it recorded is the text.
    const preamble = 'import builtins, json, sys\nbuiltins.exec = lambda code: sys.stdout.buffer.write(json.dumps(code, ensure_ascii=False).encode())\n';
    const run = code.startsWith('ERR: ') ? null : spawnSync('python3', ['-I', '-c', preamble + code], {encoding: 'utf8', timeout: 20000});
    const ok = run !== null && run.status === 0 && run.stdout === JSON.stringify(text);
    console.log(`${ok ? 'PASS' : 'FAIL'} exec runs the text of the block exactly: ${JSON.stringify(text).slice(0, 40)}`);
    if (!ok) {
      failed += 1;
      console.log(run ? `${run.stdout}${run.stderr}` : code);
      console.log(code);
    }
  }
  {
    // The injection of the kit's chapter 11, run for real: the second line of the calculation draws the skull.
    const code = await generateProgram(stmt('io_steami_exec',
      `<value name="CODE">${textXml("1+1\nsteami_screen.face('skull')")}</value>`)(null));
    const preamble = [
      'class Screen:',
      '    def face(self, name, compact=False):',
      '        print("face", name)',
      'steami_screen = Screen()',
      '',
    ].join('\n');
    const run = code.startsWith('ERR: ') ? null : spawnSync('python3', ['-I', '-c', preamble + code], {encoding: 'utf8', timeout: 20000});
    const ok = run !== null && run.status === 0 && run.stdout === 'face skull\n';
    console.log(`${ok ? 'PASS' : 'FAIL'} exec of the injection text of the kit draws the skull`);
    if (!ok) {
      failed += 1;
      console.log(run ? `${run.stdout}${run.stderr}` : code);
    }
  }

  // The fixtures of the kit run under CPython with a fake steami module: the attacker sends the injection text with
  // its line break, and the RSA program deciphers what it enciphered, with the key it read back from a text.
  const runWithFakeSteami = (program, extra = '') => spawnSync('python3', ['-I', '-c', [
    'import sys, types',
    'steami = types.ModuleType("steami")',
    'class Radio:',
    '    def set_group(self, group):',
    '        print("group", group)',
    '    def send_value(self, name, value):',
    '        print("send_value", repr(name), repr(value))',
    'steami.Radio = Radio',
    'def key_from_text(text):',
    '    n, e = text.strip("()").split(",")',
    '    return (int(n), int(e))',
    'steami.key_from_text = key_from_text',
    'sys.modules["steami"] = steami',
    extra,
    program,
  ].join('\n')], {encoding: 'utf8', timeout: 30000});
  {
    const run = runWithFakeSteami(KIT_CH11_ATTACKER_PROGRAM);
    const ok = run.status === 0 && run.stdout === 'group 1\n' + "send_value 'CALCUL' \"1+1\\nsteami_screen.face('skull')\"\n";
    console.log(`${ok ? 'PASS' : 'FAIL'} kit fixture: the attacker of the chapter 11 sends the calculation with its second line`);
    if (!ok) {
      failed += 1;
      console.log(run.stdout + run.stderr);
    }
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const run = runWithFakeSteami(KIT_RSA_PROGRAM);
    const ok = run.status === 0 && run.stdout === 'Bonjour\nSalut\n';
    console.log(`${ok ? 'PASS' : 'FAIL'} kit fixture: the RSA program with keys of 8 bits deciphers what it enciphered (run ${attempt + 1})`);
    if (!ok) {
      failed += 1;
      console.log(run.stdout + run.stderr);
    }
  }

  // Toolboxes: the RSA blocks, « exécuter le code python » and « convertir le texte en clé » are in both, with the same
  // STeaMi blocks in each (the library extractor refuses toolboxes that differ), and the toolbox default for the length
  // of the primes is 8 bits.
  const toolboxes = await tab.evaluate(`(() => {
    const types = (toolbox) => [...new Set(JSON.stringify(toolbox).match(/(?<=["'])[a-z0-9_]+(?=["'])/gi))];
    const steami = (toolbox) => types(toolbox).filter(t => /^(display|io|sensors|communication)_steami_/.test(t)).sort();
    const rsa = ['math_RSA_generate_keys', 'math_RSA_cipher_message', 'math_RSA_decipher_message'];
    const mine = ['io_steami_exec', 'communication_steami_keyFromText', ...rsa];
    return {
      missing: [TOOLBOX_VITTASCIENCE_CONTENT, TOOLBOX_SCRATCH_CONTENT].map(t => mine.filter(b => !types(t).includes(b))),
      differ: JSON.stringify(steami(TOOLBOX_VITTASCIENCE_CONTENT)) !== JSON.stringify(steami(TOOLBOX_SCRATCH_CONTENT)),
      noBlock: mine.filter(b => !Blockly.Blocks[b]),
      rsaCategory: JSON.stringify(TOOLBOX_VITTASCIENCE_SUBCATEGORIES).includes('"toolboxitemid":"math_encryption"'),
      rsaContents: JSON.stringify(TOOLBOX_VITTASCIENCE_CONTENT.math).includes('"subCategoryId":"math_encryption"'),
      radio: (() => {
        const eight = ['config', 'sendString', 'sendNumber', 'sendValue', 'onStringReceived', 'onNumberReceived',
          'onValueReceived', 'showActivity'].map(b => 'communication_steami_radio_' + b);
        const blocksOf = (list) => (list || []).flatMap(g => g.contents ? g.contents.flatMap(c => c.blocks || []) : (g.blocks || []));
        const vitta = TOOLBOX_VITTASCIENCE_CONTENT.communication.find(g => g.subCategoryId === 'communication_radio');
        const scratch = TOOLBOX_SCRATCH_CONTENT.communication.find(g => g.label === '%{BKY_SUBCATEGORY_INTEGRATED_RADIO}');
        const category = TOOLBOX_VITTASCIENCE_SUBCATEGORIES.communication.find(c => c.toolboxitemid === 'communication_radio');
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        const inBlueTooth = [TOOLBOX_VITTASCIENCE_CONTENT, TOOLBOX_SCRATCH_CONTENT].map(t => t.communication
          .filter(g => g.subCategoryId !== 'communication_radio' && g.label !== '%{BKY_SUBCATEGORY_INTEGRATED_RADIO}')
          .flatMap(g => g.contents ? g.contents.flatMap(c => c.blocks || []) : g.blocks).filter(b => eight.includes(b)));
        const key = 'communication_steami_keyFromText';
        const rsaGroupScratch = TOOLBOX_SCRATCH_CONTENT.math.find(g => g.label === '%{BKY_SUBCATEGORY_ENCRYPTION}');
        const rsaGroupVitta = TOOLBOX_VITTASCIENCE_CONTENT.math.find(g => g.subCategoryId === 'math_encryption');
        return {
          vitta: vitta && same(blocksOf([vitta]), eight), scratch: scratch && same(scratch.blocks, eight),
          name: category?.name === '%{BKY_SUBCATEGORY_INTEGRATED_RADIO}', duplicated: inBlueTooth.map(l => l.length),
          keyInRsa: [blocksOf([rsaGroupVitta]).includes(key), (rsaGroupScratch?.blocks || []).includes(key)],
          keyInRadio: JSON.stringify(TOOLBOX_VITTASCIENCE_CONTENT.communication).includes(key)
            || JSON.stringify(TOOLBOX_SCRATCH_CONTENT.communication).includes(key),
          rsaLabelScratch: Boolean(rsaGroupScratch) && ['math_RSA_generate_keys', 'math_RSA_cipher_message',
            'math_RSA_decipher_message'].every(b => rsaGroupScratch.blocks.includes(b)),
          group: ToolboxManager.DB_.get()['communication_steami_radio_config'] || '',
        };
      })(),
      primes: ToolboxManager.DB_.get()['math_RSA_generate_keys'] || '',
      exec: ToolboxManager.DB_.get()['io_steami_exec'] || '',
    };
  })()`);
  const toolboxesOk = toolboxes.missing.every(m => m.length === 0) && !toolboxes.differ && toolboxes.noBlock.length === 0
    && toolboxes.rsaCategory && toolboxes.rsaContents
    && toolboxes.radio.vitta && toolboxes.radio.scratch && toolboxes.radio.name
    && toolboxes.radio.duplicated.every(n => n === 0) && toolboxes.radio.keyInRsa.every(Boolean) && !toolboxes.radio.keyInRadio
    && toolboxes.radio.rsaLabelScratch && /name=.GROUP.[\s\S]*<field name=.NUM.>0</.test(toolboxes.radio.group)
    && /name=.PRIME_LENGTH.[\s\S]*<field name=.NUM.>8</.test(toolboxes.primes) && /CODE/.test(toolboxes.exec);
  console.log(`${toolboxesOk ? 'PASS' : 'FAIL'} toolbox: RSA, exec and key from text in both toolboxes, primes of 8 bits by default`);
  if (!toolboxesOk) {
    failed += 1;
    console.log(JSON.stringify(toolboxes, null, 1));
  }

  // Messages: each new block has its title and tooltip in English and in French, and the French has no long dash.
  {
    const keys = ['IO_STEAMI_EXEC', 'COMMUNICATION_STEAMI_KEYFROMTEXT'].flatMap(k => [k + '_TITLE', k + '_TOOLTIP'])
      .concat(['DISPLAY_STEAMI_FACE_SKULL']);
    const expected = {
      en: {IO_STEAMI_EXEC_TITLE: 'execute python code %1', COMMUNICATION_STEAMI_KEYFROMTEXT_TITLE: 'convert text %1 to key',
        DISPLAY_STEAMI_FACE_SKULL: 'skull'},
      fr: {IO_STEAMI_EXEC_TITLE: 'exécuter le code python %1', COMMUNICATION_STEAMI_KEYFROMTEXT_TITLE: 'convertir le texte %1 en clé',
        DISPLAY_STEAMI_FACE_SKULL: 'tête de mort'},
    };
    for (const lang of ['en', 'fr']) {
      const messages = await readFile(new URL(`../../openInterface/steami/assets/js/blocks/msg/blocks/js/${lang}.js`, import.meta.url), 'utf8');
      const value = key => messages.match(new RegExp(`Blockly\\.Msg\\["${key}"\\] = "(.*)";`))?.[1];
      const missing = keys.filter(k => !value(k));
      const wrong = Object.entries(expected[lang]).filter(([k, v]) => value(k) !== v);
      const longDash = lang === 'fr' && keys.some(k => value(k)?.includes('—'));
      const ok = missing.length === 0 && wrong.length === 0 && !longDash;
      console.log(`${ok ? 'PASS' : 'FAIL'} messages (${lang}): title and tooltip of the exec and key from text blocks, the skull`);
      if (!ok) {
        failed += 1;
        console.log({missing, wrong, longDash});
      }
    }
  }

  // Tooltips of the receive blocks (one message goes to one block of its kind, a message nobody takes in a turn is
  // dropped) and of the key block (an empty socket gives the example key), in English and in French, without a long dash.
  for (const lang of ['en', 'fr']) {
    const messages = await readFile(new URL(`../../openInterface/steami/assets/js/blocks/msg/blocks/js/${lang}.js`, import.meta.url), 'utf8');
    const tooltip = key => messages.match(new RegExp(`Blockly\\.Msg\\["${key}"\\] = "(.*)";`))?.[1] || '';
    const receive = lang === 'en' ? /one block of its kind[\s\S]*nobody takes during a loop turn is dropped/
      : /un seul bloc de son type[\s\S]*personne ne prend pendant un tour de boucle est jeté/;
    const empty = lang === 'en' ? /empty text gives the example key \(3233, 17\)/ : /texte vide donne la clé d’exemple \(3233, 17\)/;
    const received = ['ONSTRINGRECEIVED', 'ONNUMBERRECEIVED', 'ONVALUERECEIVED'].map(k => tooltip(`COMMUNICATION_STEAMI_RADIO_${k}_TOOLTIP`));
    const key = tooltip('COMMUNICATION_STEAMI_KEYFROMTEXT_TOOLTIP');
    const ok = received.every(t => receive.test(t) && !t.includes('—')) && empty.test(key) && !key.includes('—');
    console.log(`${ok ? 'PASS' : 'FAIL'} tooltips (${lang}): receive blocks and key from text explain the rules of the radio`);
    if (!ok) {
      failed += 1;
      console.log({received, key});
    }
  }

  // A PWM pin missing from the menu falls back to the first PWM pin: the
  // variable is named after the pin it declares (steamicc/interfaces#156).
  const pwmFallback = await tab.evaluate(`(() => {
    const ws = Blockly.getMainWorkspace();
    ws.clear();
    try {
      const block = ws.newBlock('io_writePwm');
      block.getFieldValue = (name) => (name === 'PIN' ? "'P99'" : null);
      Blockly.Python.init(ws);
      const line = Blockly.Python.io_writePwm(block);
      return line + Blockly.Python.finish('');
    } catch (e) {
      return 'ERR: ' + e.message;
    }
  })()`);
  const fallbackOk = pwmFallback.includes("pwm_p7 = machine.PWM(machine.Pin('P7'), freq=100, duty_u16=0)")
    && pwmFallback.includes('pwm_p7.duty_u16(') && !pwmFallback.includes('P99');
  console.log(`${fallbackOk ? 'PASS' : 'FAIL'} generated: a PWM pin missing from the menu is named after the pin it declares`);
  if (!fallbackOk) {
    failed += 1;
    console.log(pwmFallback);
  }

  // The heading corrected for the tilt is in both toolboxes (steamicc/interfaces#164).
  const tiltInToolboxes = await tab.evaluate(`(() => [TOOLBOX_VITTASCIENCE_CONTENT, TOOLBOX_SCRATCH_CONTENT]
    .every((toolbox) => JSON.stringify(toolbox).includes('"sensors_steami_compassHeadingTilt"')))()`);
  console.log(`${tiltInToolboxes ? 'PASS' : 'FAIL'} toolbox: the tilt-compensated heading is in both toolboxes`);
  if (!tiltInToolboxes) failed += 1;

  // The toolbox gives « remplir … » a buffer of 1600 samples (steamicc/interfaces#157).
  const readIntoDefault = await tab.evaluate(`(() => {
    const xml = ToolboxManager.DB_.get()['sensors_steami_microphoneReadInto'] || '';
    return /name=.BUFFER.[\\s\\S]*sensors_steami_microphoneBuffer[\\s\\S]*name=.SIZE.[\\s\\S]*1600/.test(xml);
  })()`);
  console.log(`${readIntoDefault ? 'PASS' : 'FAIL'} toolbox: the samples block holds a buffer of 1600 samples`);
  if (!readIntoDefault) failed += 1;

  // The built-in block examples: their blocks still generate the Python saved
  // with them (steamicc/interfaces#101: an extra show() after clear() in 07).
  const examplesDir = new URL('../../openInterface/steami/examples/', import.meta.url);
  for (const file of (await readdir(examplesDir)).filter(name => name.endsWith('.py')).sort()) {
    const text = await readFile(new URL(file, examplesDir), 'utf8');
    const xml = text.match(/^Blocks: ([\s\S]*?<\/xml>)/m)?.[1];
    const saved = text.split('"""').slice(2).join('"""').trim();
    const code = xml && await tab.evaluate(`(() => {
      const ws = Blockly.getMainWorkspace();
      ws.clear();
      try {
        Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(${JSON.stringify(xml)}), ws);
        return Blockly.Python.workspaceToCode(ws);
      } catch (e) {
        return 'ERR: ' + e.message;
      }
    })()`);
    const ok = Boolean(code) && code.trim() === saved;
    console.log(`${ok ? 'PASS' : 'FAIL'} example blocks generate their saved code: ${file}`);
    if (!ok) {
      failed += 1;
      console.log(code ?? 'no Blocks XML');
    }
  }

  // Diagnostic pass on real micropython-steami-lib examples if present
  const libRoot = process.argv[2];
  const sampleFiles = libRoot
    ? ['temperature.py', 'distance.py', 'led.py'].map(name => `${libRoot}/lib/steami/examples/${name}`)
    : [];
  console.log('\n--- Diagnostic on real examples (raw, before external preprocessor) ---');
  for (const file of sampleFiles) {
    let raw;
    try {
      raw = await readFile(file, 'utf8');
    } catch {
      continue;
    }
    const res = await tab.evaluate(`(() => {
      const code = ${JSON.stringify(raw)};
      const p2b = window.Python2Blocks;
      const ws = Blockly.getMainWorkspace();
      p2b.code = code;
      p2b.injectBlocks();
      const blocks = ws.getAllBlocks(false).map(b => b.type);
      const generic = blocks.filter(t => /^(call_expression|untranslatable_)/.test(t));
      return {blocks, generic};
    })()`);
    console.log(`${file.split('/').pop()}: ${res.blocks.length} blocks, generic=${res.generic.length} (${res.generic.join(', ')})`);
  }

  // Review of steamicc/interfaces#159: an override of a Python2Blocks method
  // warns when the instance or the method is missing at load time, instead of
  // leaving the shared translation in place without a word. Last check: the
  // module is evaluated again, and its interceptors are registered twice.
  const missing = await tab.evaluate(`(async () => {
    const saved = window.Python2Blocks;
    const warnings = [];
    const warn = console.warn;
    console.warn = (...args) => { warnings.push(args.map(String).join(' ')); };
    try {
      delete window.Python2Blocks;
      await import('/openInterface/steami/assets/js/blocks/code2Blocks/ast_steami.js?missing-python2blocks');
    } catch (e) {
      warnings.push('ERROR ' + e);
    } finally {
      console.warn = warn;
      window.Python2Blocks = saved;
    }
    return warnings;
  })()`);
  const overridden = ['determineSubscriptExpressionBlockType', 'determineGlobalBlockType',
    'determineStringLiteralBlockType', 'determineIdentifierBlockType', 'determineTupleBlockType',
    'determineCallExpressionBlockType'];
  const unwarned = overridden.filter(name => !missing.some(w => w.includes(name)));
  console.log(`${unwarned.length === 0 ? 'PASS' : 'FAIL'} a missing Python2Blocks override warns`);
  if (unwarned.length) {
    console.log('  not warned:', unwarned, 'warnings:', missing);
    failed += 1;
  }

  if (failed > 0) process.exitCode = 1;
} finally {
  await tab.close();
}
