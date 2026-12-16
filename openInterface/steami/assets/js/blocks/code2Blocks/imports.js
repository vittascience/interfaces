import '/openInterface/wb55/assets/js/blocks/code2Blocks/ast_io.js'; // io blocks
import '/openInterface/wb55/assets/js/blocks/code2Blocks/ast_display.js'; // display blocks
import '/openInterface/wb55/assets/js/blocks/code2Blocks/ast_actuators.js'; // actuators blocks
import '/openInterface/wb55/assets/js/blocks/code2Blocks/ast_sensors.js'; // sensors blocks
import '/openInterface/wb55/assets/js/blocks/code2Blocks/ast_robot.js'; // robot blocks
import '/openInterface/steami/assets/js/blocks/code2Blocks/ast_steami.js'; // STeaMi high-level blocks

const LIB_IMPORT = {
    // Micropython libraries
    IMPORT_UTIME: "import utime",
    IMPORT_TIME: "import time",
    IMPORT_TIME_SLEEP: "from time import sleep",
    IMPORT_TIME_SLEEP_MS: "from time import sleep_ms",
    IMPORT_TIME_SLEEP_US: "from time import sleep_us",
    IMPORT_UTIME_SLEEP: "from utime import sleep",
    IMPORT_UTIME_SLEEP_MS: "from utime import sleep_ms",
    IMPORT_UTIME_SLEEP_US: "from utime import sleep_us",
    IMPORT_STEAMI: "import steami",
    IMPORT_STEAMI_STAR: "from steami import *",
    IMPORT_STEAMI_SCREEN_MOD: "from steami_screen import Screen",
    IMPORT_STEAMI_SCREEN_MODULE: "import steami_screen",
    IMPORT_STEAMI_TEMPERATURE: "from steami import Temperature",
    IMPORT_STEAMI_HUMIDITY: "from steami import Humidity",
    IMPORT_STEAMI_PRESSURE: "from steami import Pressure",
    IMPORT_STEAMI_DISTANCE: "from steami import Distance",
    IMPORT_STEAMI_PROXIMITY: "from steami import Proximity",
    IMPORT_STEAMI_BATTERY: "from steami import Battery",
    IMPORT_STEAMI_ACCELEROMETER: "from steami import Accelerometer",
    IMPORT_STEAMI_GYROSCOPE: "from steami import Gyroscope",
    IMPORT_STEAMI_MAGNETOMETER: "from steami import Magnetometer",
    IMPORT_STEAMI_COMPASS: "from steami import Compass",
    IMPORT_STEAMI_LIGHT: "from steami import Light",
    IMPORT_STEAMI_COLOR: "from steami import Color",
    IMPORT_STEAMI_GESTURE: "from steami import Gesture",
    IMPORT_STEAMI_BUTTONS: "from steami import Buttons",
    IMPORT_STEAMI_MICROPHONE: "from steami import Microphone",
    IMPORT_STEAMI_SCREEN: "from steami import Screen",
    IMPORT_STEAMI_LED: "from steami import Led",
    IMPORT_STEAMI_USBFILE: "from steami import UsbFile",
    IMPORT_STEAMI_PAD: "from steami import Pad",
    IMPORT_STEAMI_RADIO: "from steami import Radio",
    IMPORT_STEAMI_PAD_P24: "from steami import PAD_P24",
    IMPORT_STEAMI_PAD_P25: "from steami import PAD_P25",
    IMPORT_STEAMI_PAD_P28: "from steami import PAD_P28",
    IMPORT_STEAMI_PAD_P29: "from steami import PAD_P29",
    IMPORT_STEAMI_BOARD: "from steami import Steami",
    IMPORT_STEAMI_FUNCTION: "from steami import Function",
    IMPORT_STEAMI_CHIP: "from steami import Chip",
    IMPORT_STEAMI_STATUS: "from steami import Status",
    IMPORT_STEAMI_TONE: "from steami import tone",
    IMPORT_STEAMI_NO_TONE: "from steami import no_tone",
    IMPORT_DAPLINK_BRIDGE: "from daplink_bridge import DaplinkBridge",
    IMPORT_DAPLINK_FLASH: "from daplink_flash import DaplinkFlash",
    IMPORT_MATH: "import math",
    IMPORT_RANDOM: "import random",
    IMPORT_UJSON: "import ujson",
    IMPORT_GC: "import gc",
    IMPORT_SYS: "import sys",
    IMPORT_OS: "import os",
    IMPORT_RE: "import re",
    IMPORT_USTRUCT: "import ustruct",
    IMPORT_BINASCII: "import binascii",
    IMPORT_NEOPIXEL: "import neopixel",
    IMPORT_DHT: "import dht",
    IMPORT_ONEWIRE: "import onewire",

    // STM32 libraries
    IMPORT_MACHINE: "import machine",
    IMPORT_PYB: "import pyb",

    // Bluetooth libraries
    IMPORT_BLUETOOTH: "import bluetooth",
    IMPORT_STM32_BLE: "from stm32_ble import BlueUart",
    IMPORT_STM32_BLE_ADVERTISING: "from stm32_bleAdvertising import adv_payload",
    IMPORT_STM32_BLE_SENSOR: "from stm32_ble_sensor import BLESensor",
    IMPORT_STM32_BLE_UART: "from stm32_ble_uart import UART_BLE",

    // STeaMi sensor drivers
    IMPORT_LIS2MDL: "from lis2mdl import LIS2MDL",

    // Robot libraries
    IMPORT_STM32_ALPHABOT_V2: "from stm32_alphabot_v2 import AlphaBot_v2",
    IMPORT_STM32_TRSENSORS: "from stm32_TRsensors import TRSensors",

    // Grove modules libraries - I2C
    IMPORT_STM32_BMP280: "from stm32_bmp280 import BMP280",
    IMPORT_STM32_COLOR_SENSOR: "from stm32_colorSensor import TCS34725",
    IMPORT_STM32_GAS: "from stm32_gas import GAS",
    IMPORT_STM32_HM330X: "from stm32_hm330x import HM330X",
    IMPORT_STM32_LCD1602: "from stm32_lcd_i2c import LCD1602",
    IMPORT_STM32_PCF85063TP: "from stm32_pcf85063tp import RTC",
    IMPORT_STM32_SCD30: "from stm32_scd30 import SCD30",
    IMPORT_STM32_SGP30: "from stm32_sgp30 import SGP30",
    IMPORT_STM32_SHT31: "from stm32_sht31 import SHT31",
    IMPORT_STM32_SI1145: "from stm32_si1145 import SI1145",
    IMPORT_STM32_SSD1306_I2C: "from stm32_ssd1306 import SSD1306, SSD1306_I2C",
    IMPORT_STM32_TH02: "from stm32_th02 import TH02",
    IMPORT_STM32_HT16K33_MATRIX: "from stm32_ht16k33matrix import HT16K33Matrix",
    IMPORT_STM32_RGB_LED_MATRIX: "from stm32_rgb_led_matrix import GroveTwoRGBLedMatrix",
    IMPORT_STM32_VL53L0X: "from stm32_vl53l0x import VL53L0X",
    IMPORT_STM32_M24SR64: "from stm32_m24sr64 import NFCTag",

    // Grove modules libraries - Pins
    IMPORT_STM32_CHAINABLE_LED: "from stm32_chainableLED import P9813",
    IMPORT_STM32_TM1637: "from stm32_tm1637 import TM1637",
    IMPORT_STM32_MY9221: "from stm32_my9221 import MY9221",
    IMPORT_STM32_DHT11: "from stm32_dht import DHT11",
    IMPORT_STM32_DHT22: "from stm32_dht import DHT22",
    IMPORT_STM32_DS18X20: "from stm32_ds18x20 import DS18X20",

    // Grove modules libraries - custom
    IMPORT_STM32_NEC: "from stm32_nec import NEC_8, NEC_16",
    IMPORT_STM32_LORA: "from stm32_LoRa import *"
};


// comments of the initializations generated by the blocks
const EXCLUDED_COMMENTS = ['Neopixel on ', '^# [A-Za-z0-9 /\\-]+ on [A-Z]+[0-9]']

// Vittascience project header docstrings (ignored if a saved project file is pasted into code mode)
const EXCLUDED_DOCSTRINGS = ['^\\s*Interface:\\s*steami\\b'];

const CLASS_METHODS = {
    "GroveTwoRGBLedMatrix": {
        "call": { astCallBack: "GroveTwoRGBLedMatrix", argsNode: ''}
    },
    // pin declaration of the machine module (ex: "d5 = machine.Pin('D5', machine.Pin.OUT)"), see ast_io.js
    "machine.Pin": {
        "call": { astCallBack: "pyb.Pin", argsNode: ''}
    },
    // pin declaration (ex: "d0 = pyb.Pin('D0', pyb.Pin.OUT)"), see ast_io.js
    "pyb.Pin": {
        "call": { astCallBack: "pyb.Pin", argsNode: ''}
    },
    "pyb": {
        "call": { astCallBack: "define_pyb_led", argsNode: ''}
    },
    "neopixel": {
        "subscript": { astCallBack: "set_neopixel", argsNode: 'tuple'}
    },

    "LCD1602": {
        "call": { astCallBack: "define_lcd", argsNode: ''}
    },
    "AlphaBot_v2": {
        "call": { astCallBack: "AlphaBot_v2", argsNode: ''}
    },
    "SSD1306_I2C": {
        "call": { astCallBack: "SSD1306_I2C", argsNode: ''}
    },
    // STeaMi high-level classes
    "Temperature": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Humidity": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Pressure": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Distance": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Proximity": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Battery": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Accelerometer": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Gyroscope": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Magnetometer": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Compass": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Light": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Color": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Gesture": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Buttons": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Microphone": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Screen": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Led": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "UsbFile": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Pad": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "Radio": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Temperature": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Humidity": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Pressure": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Distance": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Proximity": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Battery": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Accelerometer": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Gyroscope": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Magnetometer": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Compass": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Light": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Color": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Gesture": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Buttons": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Microphone": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Screen": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Led": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.UsbFile": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Pad": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami.Radio": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
    "steami_screen.Screen": { "call": { astCallBack: "steami_class_init", argsNode: '' } },
};

const MICROPYTHON_CLASSES = {
    "Pin": {
        "call": { astCallBack: "define_pin", argsNode: 'string'}
    },
};



// assignments translated by utils.prototypeBlocks (ex: chronometer "t0 = utime.ticks_ms()")
const RESERVED_WORDS = ['t0'];

// constants generated by the blocks (ex: "NP_LED_COUNT_D0 = 20" of the neopixel blocks)
const PYTHON_EXCLUDED_VARIABLES = ['^NP_LED_COUNT_'];

export default {LIB_IMPORT, EXCLUDED_COMMENTS, EXCLUDED_DOCSTRINGS, CLASS_METHODS, MICROPYTHON_CLASSES, RESERVED_WORDS, PYTHON_EXCLUDED_VARIABLES};


