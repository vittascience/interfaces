from steami import Radio
import random
import math
from steami import key_from_text

steami_radio = Radio()

def math_gcd(a, b):
    while b:
        new_b = a % b
        a = b
        b = new_b
    return abs(a)

def math_gcde(a, b):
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
    return [r, u, v]

def math_isPrime(n):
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
    return True

def math_generate_prime(bits):
    if bits < 8 or bits > 32:
        raise ValueError('bits must be between 8 and 32')
    low = 1 << bits - 1
    high = (1 << bits) - 1
    while True:
        n = random.randint(low, high)
        if n % 2 == 0:
            n += 1
        if math_isPrime(n):
            return n

def math_RSA_generate_keys(bits):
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
    return [pub, priv]

def math_mod_pow(base, exp, mod):
    base %= mod
    result = 1
    while exp > 0:
        if exp & 1:
            result = result * base % mod
        exp >>= 1
        base = base * base % mod
    return result

def math_RSA_cipher_message(message, key):
    n, exp = key
    cipher_numbers = []
    for ch in message:
        m = ord(ch)
        if m >= n:
            raise ValueError('Character code too large for key size.')
        c = math_mod_pow(m, exp, n)
        cipher_numbers.append(str(c))
    return ' '.join(cipher_numbers)

def math_RSA_decipher_message(cipher_text, key):
    n, exp = key
    cipher_numbers = cipher_text.strip().split()
    message_chars = []
    for c_str in cipher_numbers:
        c = int(c_str)
        m = math_mod_pow(c, exp, n)
        message_chars.append(chr(m))
    return ''.join(message_chars)

steami_radio.set_group(1)
cles = math_RSA_generate_keys(8)
cle_serveur = cles[0]
cle_privee = cles[1]
mdp = 'secret'
steami_radio.send_value(math_RSA_cipher_message('MDP_SET', cle_serveur), math_RSA_cipher_message(mdp, cle_serveur))
steami_radio.send(math_RSA_cipher_message(mdp, cle_serveur))
steami_radio.send_value('CLE', str(cle_serveur))
cle_recue = key_from_text(str(cle_serveur))
print(math_RSA_decipher_message(math_RSA_cipher_message(mdp, cle_recue), cle_privee))
