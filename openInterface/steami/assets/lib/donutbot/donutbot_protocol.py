"""Wire format of the STeaMi <-> ESP32 link.

Mirror of ``esp/src/protocol.h`` (the reference). ``tests/test_protocol_sync.py``
fails if the two files disagree.

Request  (master -> ESP32): ``cmd seq len payload... crc8``
Response (ESP32 -> master): ``cmd seq status len payload... crc8``

Integers are little-endian; the CRC is CRC-8/SMBUS (poly 0x07, init 0).
"""

from donutbot_compat import const

VERSION = const(1)
DEFAULT_I2C_ADDRESS = const(0x42)

MAX_FRAME = const(32)
REQUEST_OVERHEAD = const(4)
RESPONSE_OVERHEAD = const(5)
MAX_REQUEST_PAYLOAD = const(28)
MAX_RESPONSE_PAYLOAD = const(27)

HELLO_MAGIC = b"DB"
REBOOT_MAGIC = b"\xb0\x07"

# --- Status codes ------------------------------------------------------------
STATUS_OK = const(0x00)
STATUS_BAD_CRC = const(0x01)
STATUS_BAD_FRAME = const(0x02)
STATUS_UNKNOWN_COMMAND = const(0x03)
STATUS_BAD_LENGTH = const(0x04)
STATUS_BAD_VALUE = const(0x05)
STATUS_UNAVAILABLE = const(0x06)
STATUS_BUSY = const(0x07)
STATUS_IO_ERROR = const(0x08)

STATUS_NAMES = {
    STATUS_OK: "ok",
    STATUS_BAD_CRC: "bad crc",
    STATUS_BAD_FRAME: "bad frame",
    STATUS_UNKNOWN_COMMAND: "unknown command",
    STATUS_BAD_LENGTH: "bad length",
    STATUS_BAD_VALUE: "bad value",
    STATUS_UNAVAILABLE: "unavailable",
    STATUS_BUSY: "busy",
    STATUS_IO_ERROR: "i/o error",
}

# --- Commands ----------------------------------------------------------------
CMD_HELLO = const(0x00)
CMD_STATUS = const(0x01)
CMD_REBOOT = const(0x02)
CMD_WATCHDOG = const(0x03)

CMD_DRIVE = const(0x10)
CMD_STOP = const(0x11)
CMD_MOTOR_STATE = const(0x12)
CMD_ODOMETRY = const(0x13)
CMD_ODOMETRY_RESET = const(0x14)

CMD_LED_FILL = const(0x20)
CMD_LED_SET = const(0x21)
CMD_LED_BRIGHTNESS = const(0x22)
CMD_FLOOR_LIGHT = const(0x23)

CMD_COLORS = const(0x30)
CMD_COLOR_CONFIG = const(0x31)
CMD_DISTANCE = const(0x32)
CMD_BUTTONS = const(0x33)
CMD_POWER = const(0x34)
CMD_SNAPSHOT = const(0x35)

CMD_GROVE_ANALOG = const(0x40)
CMD_GROVE_DIGITAL_MODE = const(0x41)
CMD_GROVE_DIGITAL_WRITE = const(0x42)
CMD_GROVE_DIGITAL_READ = const(0x43)
CMD_GROVE_I2C_WRITE = const(0x44)
CMD_GROVE_I2C_READ = const(0x45)
CMD_GROVE_I2C_SCAN = const(0x46)

# --- STATUS.devices bits ------------------------------------------------------
DEV_MUX = const(1 << 0)
DEV_COLOR_LEFT = const(1 << 1)
DEV_COLOR_CENTER = const(1 << 2)
DEV_COLOR_RIGHT = const(1 << 3)
DEV_TOF = const(1 << 4)
DEV_ULTRASONIC = const(1 << 5)
DEV_MOTOR_LEFT = const(1 << 6)
DEV_MOTOR_RIGHT = const(1 << 7)

DEVICE_NAMES = (
    (DEV_MUX, "mux"),
    (DEV_COLOR_LEFT, "color_left"),
    (DEV_COLOR_CENTER, "color_center"),
    (DEV_COLOR_RIGHT, "color_right"),
    (DEV_TOF, "tof"),
    (DEV_ULTRASONIC, "ultrasonic"),
    (DEV_MOTOR_LEFT, "motor_left"),
    (DEV_MOTOR_RIGHT, "motor_right"),
)

# --- STATUS.flags bits --------------------------------------------------------
FLAG_WATCHDOG_TRIPPED = const(1 << 0)
FLAG_SERVO_ECHO = const(1 << 1)

# --- Distance reading status --------------------------------------------------
READING_OK = const(0)
READING_OUT_OF_RANGE = const(1)
READING_NO_SENSOR = const(2)
READING_TIMEOUT = const(3)

# --- MOTOR_STATE flags --------------------------------------------------------
MOTOR_ONLINE = const(1 << 0)
MOTOR_MOVING = const(1 << 1)
MOTOR_TORQUE = const(1 << 2)

# --- Buttons ------------------------------------------------------------------
BTN_FRONT = const(1 << 0)
BTN_BACK = const(1 << 1)
BTN_LEFT = const(1 << 2)
BTN_RIGHT = const(1 << 3)
BTN_CENTER = const(1 << 4)

# --- STOP modes / Grove pin modes -------------------------------------------
STOP_BRAKE = const(0)
STOP_COAST = const(1)

PIN_IN = const(0)
PIN_IN_PULLUP = const(1)
PIN_IN_PULLDOWN = const(2)
PIN_OUT = const(3)


def crc8(data, crc=0):
    """CRC-8/SMBUS of ``data`` (bytes-like)."""
    for byte in data:
        crc ^= byte
        for _ in range(8):
            crc = ((crc << 1) ^ 0x07) & 0xFF if crc & 0x80 else (crc << 1) & 0xFF
    return crc


def encode_request(cmd, seq, payload=b""):
    """Builds a request frame."""
    if len(payload) > MAX_REQUEST_PAYLOAD:
        raise ValueError("payload too long")
    frame = bytearray((cmd, seq & 0xFF, len(payload))) + payload
    frame.append(crc8(frame))
    return frame


def decode_response(raw, cmd, seq):
    """Validates a response read from the bus.

    Returns ``(status, payload)``, or ``None`` if ``raw`` is not the valid
    response to request (``cmd``, ``seq``): stale, not ready yet or corrupted.
    ``raw`` may be longer than the frame (extra bytes are ignored).
    """
    if len(raw) < RESPONSE_OVERHEAD or raw[0] != cmd or raw[1] != (seq & 0xFF):
        return None
    length = raw[3]
    end = RESPONSE_OVERHEAD - 1 + length
    if end >= len(raw) or crc8(memoryview(raw)[:end]) != raw[end]:
        return None
    return raw[2], bytes(raw[4:end])
