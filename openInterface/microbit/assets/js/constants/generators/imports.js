//micropython libraries
const IMPORT_UTIME = "import utime";
const IMPORT_TIME = "import time";
const IMPORT_MATH = "import math";
const IMPORT_RANDOM = "import random";
const IMPORT_GC = "import gc";
const IMPORT_SYS = "import sys";
const IMPORT_OS = "import os";
const IMPORT_USTRUCT = "import ustruct";
const IMPORT_NEOPIXEL = "import neopixel";
//microbit libraries
const IMPORT_MICROBIT_ALL = "from microbit import *";
const IMPORT_RADIO = "import radio";
const IMPORT_MUSIC = "import music";
const IMPORT_SPEECH = "import speech";
const IMPORT_AUDIO = "import audio";
const IMPORT_MACHINE_PULSE_MS = "from machine import time_pulse_us";
const IMPORT_LOG = "import log";
//custom libraries
const IMPORT_GAME = "from game import GAME";
const IMPORT_SPRITE = "from sprite import SPRITE";
const IMPORT_BAR_GRAPH = "import bar_graph";
const IMPORT_STEPPER_MOTOR = "from stepper import StepperMotor";
const IMPORT_RFID_READER = 'import rfid_reader';
const IMPORT_VOICE_RECOGNITION = "import voiceRecognition";
const IMPORT_FINGERPRINT = "import fingerprint";
//robot libraries
const IMPORT_BUGGY_MOVE = "from buggyMove import MOVEMotor";
const IMPORT_CUTEBOT = "import cutebot";
const IMPORT_MAQUEEN_PLUS_V1 = "import maqueenplusv1";
const IMPORT_MAQUEEN_PLUS_V2 = "import maqueenplusv2";
const IMPORT_MAQUEEN_PLUS_V3 = "import maqueenplusv3";
const IMPORT_DFROBOT_LIDAR_SENSOR = "import matrixLidarDistanceSensor";
const IMPORT_CUTEBOTPRO = "from cutebotpro import CBP";
const IMPORT_TELLO = 'from tello import Tello';
const IMPORT_UHANDBIT = "from uhandbit import *";
const IMPORT_WUKONG = 'from wukong import WUKONG';
const IMPORT_SUPERBIT = "import superbit";
const IMPORT_WOM_SENSOR_KIT = "import WOM_Sensor_Kit";
const IMPORT_YAHBOOM_BITBOT = "import yahboom_bitbot";
//grove modules libraries - I2C
const IMPORT_BMP280 = "from bmp280 import BMP280";
const IMPORT_COLOR_SENSOR = "from color_sensor import GroveI2cColorSensorV2";
const IMPORT_DS1307 = "from ds1307 import DS1307";
const IMPORT_MULTICHANNELGAS = "from multichannel_gas import GAS";
const IMPORT_GAS_GMXXX = "from gas_gmxxx import GAS_GMXXX";
const IMPORT_HM330X = "from hm330x import HM330X";
const IMPORT_LCD1602 = "from lcd_i2c import LCD1602";
const IMPORT_LCD_I2C_8574 = "from lcd_i2c_8574 import I2cLcd";
const IMPORT_PCF85063TP = "from pcf85063tp import RTC_HP";
const IMPORT_SCD30 = "from scd30 import SCD30";
const IMPORT_SGP30 = "from sgp30 import SGP30";
const IMPORT_SHT31 = "from sht31 import SHT31";
const IMPORT_SHT35 = "from sht3x import SHT35";
const IMPORT_HP206C = "from hp206c import HP206C"
const IMPORT_SI1145 = "from si1145 import SI1145";
const IMPORT_SI1151 = "from si1151 import SI1151";
const IMPORT_TH02 = "from th02 import TH02";
const IMPORT_GESTURE = "from gesture import GESTURE";
const IMPORT_TCS3472 = "from tcs3472 import TCS3472";
const IMPORT_BME280 = "from bme280 import BME280";
const IMPORT_OLED = "from oled import OLED";
const IMPORT_OLEDM = "from oled_mp import OLEDM";
const IMPORT_MORPION = "from morpion import MORPION";
const IMPORT_HT16K33_MATRIX = "from ht16k33matrix import HT16K33Matrix";
const IMPORT_RGB_LED_MATRIX = "from rgb_led_matrix import GroveTwoRGBLedMatrix";
const IMPORT_HUSKYLENS = "from huskyLens import HuskyLensLibrary";
const IMPORT_WATER_LEVEL = "import water_level";
const IMPORT_VL53L0X = "from vl53l0x import VL53L0X";
const IMPORT_VEML6040 = "from veml6040 import PiicoDev_VEML6040";
const IMPORT_KITRONIK_SERVO_DRIVER = "from kitronik_servo_driver import KitronikServoBoard";
const IMPORT_REKABIT = "from rekabit import *";
const IMPORT_DFR0548 = "import dfr0548";
const IMPORT_HUSKYLENSV2 = "from huskylens_v2 import HuskyLensV2";
//grove modules libraries - Pins
const IMPORT_TM1637 = "from tm1637 import TM1637";
const IMPORT_MY9221 = "from my9221 import MY9221";
const IMPORT_DHT11 = "from dht11 import DHT11";
const IMPORT_DHT11_V2 = "from dht11_v2 import DHT11";
const IMPORT_MFRC522 = 'from mfrc522 import MFRC522';
//modules libraries - custom
const IMPORT_NEC_REMOTE = "from nec_remote import NEC_8, NEC_16";
//IA 
const IMPORT_AI = "from edgeModel import Model";