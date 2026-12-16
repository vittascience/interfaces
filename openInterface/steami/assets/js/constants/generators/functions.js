// Helper functions of the blocks, written as ast.unparse prints them (4 spaces, single quotes): the translation of a
// program back into blocks recognizes a helper by its code, and py2vitta compares the program with what the blocks
// regenerate. No comment or docstring inside a helper: ast.unparse keeps neither.
const FUNCTIONS_STEAMI = {
    BOARD_NAME: `def steami_board_name():
    config = Steami.config()
    if not config:
        return ''
    return config.board_name or ''`,
    SET_BOARD_NAME: `def steami_set_board_name(name):
    config = Steami.config()
    if not config:
        raise OSError('no config zone')
    config.load_strict()
    config.board_name = name
    config.save()`,
    CALIBRATION_STORED: `def steami_calibration_stored(sensor):
    config = Steami.config()
    if not config:
        return False
    if sensor == 'magnetometer':
        return bool(config.get_magnetometer_calibration())
    if sensor == 'accelerometer':
        return bool(config.get_accelerometer_calibration())
    if sensor == 'microphone':
        return bool(config.get_microphone_calibration())
    return bool(config.get_temperature_calibration(sensor))`,
    BLE_THERMOMETER: `def steami_ble_thermometer():
    ble = bluetooth.BLE()
    ble.active(True)
    handle = ble.gatts_register_services(((bluetooth.UUID(6170), ((bluetooth.UUID(10862), bluetooth.FLAG_READ),)),))[0][0]
    name = 'STeaMi-{:02X}{:02X}'.format(*ble.config('mac')[1][-2:]).encode()
    advert = bytes([2, 1, 6, 3, 3, 26, 24, len(name) + 1, 9]) + name

    def irq(event, data):
        if event == 2:
            ble.gap_advertise(250000, adv_data=advert, connectable=True)

    def publish(celsius):
        if celsius == celsius:
            hundredths = int(celsius * 100)
            ble.gatts_write(handle, bytes([hundredths & 255, hundredths >> 8 & 255]))
    ble.irq(irq)
    ble.gap_advertise(250000, adv_data=advert, connectable=True)
    return publish`,
    RADIO_TAKE: `def steami_radio_take(want):
    if not steami_radio_pending:
        heard = steami_radio.receive()
        if heard != None:
            steami_radio_pending.append(heard)
            steami_radio_seen.clear()
    if not steami_radio_pending:
        return None if want < 2 else (None, None)
    message = steami_radio_pending[0]
    if message[0] == 0:
        kind = 0
    elif message[0] == 3 and message[1] == '':
        kind = 3
    elif message[1]:
        kind = 2
    else:
        kind = 1
    if kind == want:
        steami_radio_pending.pop(0)
        return message[2] if want < 2 else (message[1], message[2])
    if kind not in steami_radio_asked or len([w for w in steami_radio_seen if w == want]) >= len([k for k in steami_radio_asked if k == want]):
        steami_radio_pending.pop(0)
    else:
        steami_radio_seen.append(want)
    return None if want < 2 else (None, None)

steami_radio_pending = []
steami_radio_asked = []
steami_radio_seen = []`,
    // The helpers of the common RSA blocks (generators/specific/communication.js takes them in place of the common ones),
    // with the same results (the blocks always give the length of the primes). Written in the form the translation of a
    // program back into blocks recognizes: as ast.unparse prints them, with plain parameters (a function with a default
    // value stays code) and without what py2vitta rewrites (a swap of values, a floor division, which would also go
    // through a float that cannot hold the numbers of the keys).
    RSA_GCD: `def math_gcd(a, b):
    while b:
        new_b = a % b
        a = b
        b = new_b
    return abs(a)`,
    RSA_GCDE: `def math_gcde(a, b):
    r = a
    rp = b
    u = 1
    up = 0
    v = 0
    vp = 1
    while rp != 0:
        q = divmod(r, rp)[0]
        new_rp = r - q * rp
        r = rp
        rp = new_rp
        new_up = u - q * up
        u = up
        up = new_up
        new_vp = v - q * vp
        v = vp
        vp = new_vp
    return [r, u, v]`,
    RSA_IS_PRIME: `def math_isPrime(n):
    if not isinstance(n, int or float):
        try:
            n = float(n)
        except:
            return False
    if n == 2 or n == 3:
        return True
    if n <= 1 or n % 1 != 0:
        return False
    if n % 2 == 0 or n % 3 == 0:
        return False
    for x in range(6, int(math.sqrt(n)) + 2, 6):
        if n % (x - 1) == 0 or n % (x + 1) == 0:
            return False
    return True`,
    RSA_GENERATE_PRIME: `def math_generate_prime(bits):
    if bits < 8 or bits > 32:
        raise ValueError('bits must be between 8 and 32')
    low = 1 << bits - 1
    high = (1 << bits) - 1
    while True:
        n = random.randint(low, high)
        if n % 2 == 0:
            n += 1
        if math_isPrime(n):
            return n`,
    RSA_GENERATE_KEYS: `def math_RSA_generate_keys(bits):
    if bits < 8 or bits > 32:
        raise ValueError('bits must be between 8 and 32')
    p = math_generate_prime(bits)
    q = math_generate_prime(bits)
    while p == q:
        q = math_generate_prime(bits)
    n = p * q
    phi = (p - 1) * (q - 1)
    e = 65537
    if math_gcd(e, phi) != 1:
        e = random.randint(3, phi - 1)
        while math_gcd(e, phi) != 1:
            e = random.randint(3, phi - 1)
    r, u, v = math_gcde(e, phi)
    d = u % phi
    pub = (n, e)
    priv = (n, d)
    return [pub, priv]`,
    RSA_MOD_POW: `def math_mod_pow(base, exp, mod):
    base %= mod
    result = 1
    while exp > 0:
        if exp & 1:
            result = result * base % mod
        exp >>= 1
        base = base * base % mod
    return result`,
    RSA_CIPHER: `def math_RSA_cipher_message(message, key):
    n, exp = key
    cipher_numbers = []
    for ch in message:
        m = ord(ch)
        if m >= n:
            raise ValueError('Character code too large for key size.')
        c = math_mod_pow(m, exp, n)
        cipher_numbers.append(str(c))
    return ' '.join(cipher_numbers)`,
    RSA_DECIPHER: `def math_RSA_decipher_message(cipher_text, key):
    n, exp = key
    cipher_numbers = cipher_text.strip().split()
    message_chars = []
    for c_str in cipher_numbers:
        c = int(c_str)
        m = math_mod_pow(c, exp, n)
        message_chars.append(chr(m))
    return ''.join(message_chars)`,
    // The helpers of the common Caesar cipher blocks (generators/specific/communication.js takes them in place of the
    // common ones), with the same results (steamicc/interfaces#230). Written in the form the translation of a program back
    // into blocks recognizes: as ast.unparse prints them, and as py2vitta leaves them (no `+=` on a text, no format()
    // with a width, which it rewrites; no `_` variable, which it renames). A function with a default value stays code,
    // so the brute force one has no `lang` parameter: the block always calls the common helper with one argument, which
    // means French (the common generator ignores the language field of the block).
    CAESAR_CIPHER: `def caesar_cipher(text, shift, mode):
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
    return result`,
    CAESAR_CIPHER_BRUTE_FORCE: `def caesar_cipher_brute_force(text):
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
    return [best[1] for best in best_results]`,

/****** ROBOTS CATEGORY ******/

DEF_DONUTBOT_LINE_FOLLOWING:
`def donutbot_line_following():
  D = donutbot_get_line('right')
  C = donutbot_get_line('center')
  G = donutbot_get_line('left')
  if C and not D and not G:
    donutbot_move_forward(1050)
  if G:
    donutbot_rot_trigo(700)
  if D:
    donutbot_rot_clock(700)`
};
function steamiImport(name) {
    Blockly.Python.addImport("steami_" + name, IMPORT_STEAMI(name));
}

function steamiInstance(name) {
    steamiImport(name);
    const instance = "steami_" + name.toLowerCase();
    if (name === "Screen") {
        // Integer keys are emitted first by Object.keys. Allocate the frame
        // before any microphone read, regardless of workspace traversal order.
        Blockly.Python.addInit("0", `${instance} = Screen()\n${instance}.begin()`);
    } else {
        Blockly.Python.addInit(instance, `${instance} = ${name}()`);
    }
    return instance;
}

function steamiReading(name, call) {
    return [steamiInstance(name) + "." + call, Blockly.Python.ORDER_ATOMIC];
}

function steamiValue(block, input, fallback) {
    return Blockly.Python.valueToCode(block, input, Blockly.Python.ORDER_NONE) || fallback;
}

// Code of a text input: as is when the connected block outputs a String
// (text, text_join, io_steami_release), wrapped in str() otherwise.
function steamiTextArg(block, inputName) {
    const code = steamiValue(block, inputName, "''");
    const target = block.getInputTargetBlock(inputName);
    const check = target && target.outputConnection && target.outputConnection.getCheck();
    return check && check.includes("String") ? code : `str(${code})`;
}
