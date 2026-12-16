const INCLUDE_MATH = "#include <math.h>";
//material includes for arduino
const INCLUDE_ARDUINO = "#include <Arduino.h>";
const INCLUDE_AVR_PGMSPACE = "#include <avr/pgmspace.h>";
const INCLUDE_ONE_WIRE = "#include <OneWire.h>";
const INCLUDE_SOFTWARE_SERIAL = "#include <SoftwareSerial.h>";
const INCLUDE_SOFTWARE_SERIAL_2 = "#include <SoftwareSerial2.h>";
const INCLUDE_SPI = "#include <SPI.h>";
const INCLUDE_VIRTUAL_WIRE = "#include <VirtualWire.h>";
const INCLUDE_WIRE = "#include <Wire.h>";
//input/output modules
const INCLUDE_GROVE_ENCODER = "#include <GroveEncoder.h>";
//communication modules
const INCLUDE_PRINTF = "#include <printf.h>";
const INCLUDE_DS1307 = "#include <DS1307.h>";
const INCLUDE_PCF85063TP = "#include <PCF85063TP.h>";
const INCLUDE_ADAFRUIT_I2CDEVICE = "#include <Adafruit_I2CDevice.h>";
const INCLUDE_RTCLIB = "#include <RTClib.h>";
const INCLUDE_IR_REMOTE = "#include <IRremote.hpp>";
const INCLUDE_IR_BARRIER = "#include <IrBarrier.h>";
const INCLUDE_NRF24L01 = "#include <nRF24L01.h>";
const INCLUDE_RF24 = "#include <RF24.h>";
const INCLUDE_SD = "#include <SD.h>";
const INCLUDE_SDFAT = "#include <SdFat.h>";
const INCLUDE_SEEED_RFID = "#include <SeeedRFID.h>";
//display modules
const INCLUDE_ADAFRUIT_NEOPIXEL = "#include <Adafruit_NeoPixel.h>";
const INCLUDE_CHAINABLE_LED = "#include <ChainableLED.h>";
const INCLUDE_GROVE_LED_BAR = "#include <Grove_LED_Bar.h>";
const INCLUDE_RGB_LCD = "#include <rgb_lcd.h>";
const INCLUDE_LIQUID_CRYSTAL_I2C = "#include <LiquidCrystal_I2C.h>"
const INCLUDE_RGB_LED_MATRIX = "#include <grove_two_rgb_led_matrix.h>";
const INCLUDE_SEEED_OLED = "#include <SeeedOLED.h>";
const INCLUDE_U8G2LIB = "#include <U8g2lib.h>";
const INCLUDE_TM1637 = "#include <TM1637.h>";
//actuators modules
const INCLUDE_SERVO = "#include <Servo.h>";
const INCLUDE_GROVE_I2C_MOTOR_DRIVER = "#include <Grove_I2C_Motor_Driver.h>";
const INCLUDE_SPARK_FUN_MINI_MOTO = "#include <SparkFunMiniMoto.h>";
const INCLUDE_DUAL_MC33926_MOTOR_SHIELD = "#include <DualMC33926MotorShield.h>";
const INCLUDE_MULTI_CHANNEL_RELAY = "#include <multi_channel_relay.h>";
const INCLUDE_TB6612FNG_MOTOR_DRIVER = "#include <Grove_Motor_Driver_TB6612FNG.h>";
const INCLUDE_STEPPER = "#include <Stepper.h>";
//sensors modules
const INCLUDE_ADAFRUIT_BMP280 = "#include <Adafruit_BMP280_I2C.h>";
const INCLUDE_SEEED_BME280 = "#include <Seeed_BME280.h>";
const INCLUDE_ADAFRUIT_INA219 = "#include <Adafruit_INA219.h>";
const INCLUDE_ADAFRUIT_SGP30 = "#include <Adafruit_SGP30.h>";
const INCLUDE_ADAFRUIT_SI1145 = "#include <Adafruit_SI1145.h>";
const INCLUDE_ADAFRUIT_TCS34725 = "#include <Adafruit_TCS34725.h>";
const INCLUDE_ADAFRUIT_VC0706 = "#include <Adafruit_VC0706.h>";
const INCLUDE_AIR_QUALITY_SENSOR = "#include <Air_Quality_Sensor.h>";
const INCLUDE_DHT = "#include <DHT.h>";
const INCLUDE_DPS310 = "#include <Dps310.h>";
const INCLUDE_HIGH_TEMP = "#include <High_Temp.h>";
const INCLUDE_MAX6675 = "#include <max6675.h>";
const INCLUDE_MULTICHANNEL_GAS_SENSOR = "#include <MutichannelGasSensor.h>";
const INCLUDE_MULTICHANNEL_GAS_GMXXX = "#include <Multichannel_Gas_GMXXX.h>";
const INCLUDE_PAJ7620 = "#include <paj7620.h>";
const INCLUDE_TH02_DEV = "#include <TH02_dev.h>";
const INCLUDE_SCD30 = "#include <SCD30.h>";
const INCLUDE_SHT31 = "#include <SHT31.h>";
const INCLUDE_ULTRASONIC = "#include <Ultrasonic.h>";
const INCLUDE_SEEED_BME680 = "#include <seeed_bme680.h>";
const INCLUDE_SEEED_HM330X = "#include <Seeed_HM330X.h>";
const INCLUDE_ADAFRUIT_MLX90614 = "#include <Adafruit_MLX90614.h>";
const INCLUDE_DFROBOT_MAX30102 = "#include <DFRobot_BloodOxygen_S.h>";
const INCLUDE_MLX90621 = "#include <MLX90621.h>";
// MP3
const INCLUDE_SEEED_GROVE_MP3 = "#include <SeeedGroveMP3.h>";
const INCLUDE_AI = '#include "EdgeModel"';
// UNO R4 WiFi
const INCLUDE_ARDUINO_LED_MATRIX = "#include <Arduino_LED_Matrix.h>";
const INCLUDE_ARDUINO_GRAPHICS = "#include <ArduinoGraphics.h>";
const INCLUDE_MODULINO = "#include <Modulino.h>";
const INCLUDE_WIFIS3 = "#include <WiFiS3.h>";
const INCLUDE_VITTASCIENCE_SERVER = "#include <Vittascience_Server.h>";
const INCLUDE_VITTASCIENCE_CLIENT = "#include <Vittascience_Client.h>";
const INCLUDE_WEB_PAGE_SCRIPTS = "#include \"WebPageScripts.h\"";
const INCLUDE_ARDUINO_JSON = "#include <ArduinoJson.h>";
const INCLUDE_R4_HTTP_CLIENT = "#include <R4HttpClient.h>";
// IA
const INCLUDE_HUSKYLENS = "#include <HUSKYLENS.h>";