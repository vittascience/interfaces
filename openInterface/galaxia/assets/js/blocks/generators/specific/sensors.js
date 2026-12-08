/**
 * @fileoverview Sensors generators for Esp32.
 */

// Galaxia Sensors

Blockly.Python.sensors_getAcceleration = function (block) {
    const axis = block.getFieldValue("AXIS");
    if (axis !== "strength") {
        return ["accelerometer.get_" + axis + "()", Blockly.Python.ORDER_ATOMIC];
    } else {
        Blockly.Python.addImport('math', IMPORT_MATH);
        return ["math.sqrt(accelerometer.get_x()**2 + accelerometer.get_y()**2 + accelerometer.get_z()**2)", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.io_onMovement = function (block) {
    var branchCode = Blockly.Python.statementToCode(block, "DO") || Blockly.Python.PASS;
    return "if accelerometer.current_gesture() == '" + block.getFieldValue("MOV") + "' :" + NEWLINE + branchCode;
};

Blockly.Python.sensors_getLight = function () {
    return ["led.read_light_level()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_calibrateCompass = function () {
    return "compass.calibrate()" + NEWLINE;
};

Blockly.Python.sensors_getCompass = function () {
    return ["compass.heading()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getTemperature = function (block) {
    var code = "temperature()";
    switch (block.getFieldValue("UNIT")) {
        case "FAHRENHEIT":
            code += "*9/5 + 32";
            break;
        case "KELVIN":
            code += " + 273.15";
            break;
    }
    return [code, Blockly.Python.ORDER_ADDITIVE];
};

Blockly.Python.sensors_getRotation = function (block) {
    Blockly.Python.addImport('math', IMPORT_MATH);
    if (block.getFieldValue("AXIS") === "pitch") {
        return ["math.atan2(accelerometer.get_y(), -accelerometer.get_z()) * 180.0/math.pi", Blockly.Python.ORDER_ATOMIC];
    } else {
        return ["math.atan2(accelerometer.get_x(), math.sqrt(accelerometer.get_y()**2 + accelerometer.get_z()**2)) * 180.0/math.pi", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.sensors_getMagneticForce = function (block) {
    var option = block.getFieldValue("AXIS");
    if (option == "NORM") {
        Blockly.Python.addImport('math', IMPORT_MATH);
        return ["math.sqrt((compass.get_x() ** 2 + compass.get_y() ** 2) + compass.get_z() ** 2)", Blockly.Python.ORDER_ATOMIC];
    } else {
        return ["compass.get_" + option + "()", Blockly.Python.ORDER_ATOMIC];
    }
};

// Climate sensors

Blockly.Python.sensors_linky = function (block) {
    Blockly.Python.addImport('esp32_linky', IMPORT_ESP32_LINKY);
    const pin = block.getFieldValue("PIN");
    Blockly.Python.addInit('linky_' + pin.replace('p', ''), '# Linky on ' + pin);
    Blockly.Python.addInit('linky', `linky = Linky(${pin.replace('p', '')}, unit=True)`);
    const mode = block.getFieldValue("ADDR");
    return [`linky.get_data("${mode}")`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getBmp280Data = function (block) {
    const addr = block.getFieldValue("ADDR");
    Blockly.Python.addImport('bmp280', IMPORT_ESP32_BMP280);
    Blockly.Python.addInit('bmp280', "bmp280 = BMP280(i2c=I2C(scl=Pin(13), sda=Pin(14)), addr=" + addr + ")");
    Blockly.Python.addPowerOn('bmp280', "bmp280.set_default_measure()");
    switch (block.getFieldValue("DATA")) {
        case "TEMP":
            var code = "bmp280.temperature()";
            if (block.getInput("TEMP_UNIT")) {
                switch (block.getFieldValue("UNIT")) {
                    case "FAHRENHEIT":
                        code += "*9/5 + 32";
                        break;
                    case "KELVIN":
                        code += " + 273.15";
                        break;
                }
            }
            return [code, Blockly.Python.ORDER_ADDITIVE];
        case "PRESS":
            return ["bmp280.pressure()", Blockly.Python.ORDER_ATOMIC];
        case "ALT":
            return ["bmp280.altitude()", Blockly.Python.ORDER_ATOMIC];
    }
};

// Gas sensors

Blockly.Python.sensors_getSgp30Gas = function (block) {
    Blockly.Python.addImport('esp32_sgp30', IMPORT_ESP32_SGP30);
    Blockly.Python.addInit('sgp30', "sgp30 = SGP30(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    switch (block.getFieldValue("GAS")) {
        case "CO2":
            return ["sgp30.co2_equivalent()", Blockly.Python.ORDER_ATOMIC];
        case "TVOC":
            return ["sgp30.total_organic_compound()", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.sensors_getO2gas = function (block) {
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Dioxygen Sensor');
    Blockly.Python.addFunction('getAnalogMean', FUNCTIONS_GALAXIA.DEF_GET_ANALOG_MEAN);
    Blockly.Python.addFunction('readO2', FUNCTIONS_GALAXIA.DEF_O2SENSOR_READ);
    return ["readO2(" + pinName + ")", Blockly.Python.ORDER_ATOMIC];
};

// SCD30 SENSOR _ READ CO2/TEMP/HUM BLOCK
Blockly.Python.sensors_SCD30_readData = function (block) {
    Blockly.Python.addImport('esp32_scd30', IMPORT_ESP32_SCD30);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addInit('scd30_data', "scd30_data = [0, 0, 0]");
    Blockly.Python.addInit('t_scd', "t_scd = utime.ticks_ms()");
    Blockly.Python.addFunction('scd30_read', FUNCTIONS_GALAXIA.DEF_SCD30_READ);
    Blockly.Python.addInit('scd30', "scd30 = SCD30(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    switch (block.getFieldValue("DATA")) {
        case "CO2":
            return ["scd30_read(0)", Blockly.Python.ORDER_ATOMIC];
        case "TEMP":
            var code = "scd30_read(1)";
            if (block.getInput("TEMP_UNIT")) {
                switch (block.getFieldValue("UNIT")) {
                    case "FAHRENHEIT":
                        code += "*9/5 + 32";
                        break;
                    case "KELVIN":
                        code += " + 273.15";
                        break;
                }
            }
            return [code, Blockly.Python.ORDER_ADDITIVE];
        case "HUM":
            return ["scd30_read(2)", Blockly.Python.ORDER_ATOMIC];
    }
};

//SCD30 SENSOR FORCE RECALIBRATION
Blockly.Python.sensors_SCD30_forcedCalibration = function (block) {
    const co2ppm = Blockly.Python.valueToCode(block, "DEFAULT", Blockly.Python.ORDER_NONE) || "0";
    Blockly.Python.addImport('esp32_scd30', IMPORT_ESP32_SCD30);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addInit('scd30', "scd30 = SCD30(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    Blockly.Python.addFunction('scd30_calibrateSensor', FUNCTIONS_GALAXIA.DEF_SCD30_CALIBRATE);
    return "scd30.set_forced_recalibration(" + co2ppm + ")" + NEWLINE;
}
Blockly.Python.sensors_getMultichannelGas = function (block) {
    Blockly.Python.addImport('esp32_gas', IMPORT_ESP32_GAS);
    Blockly.Python.addInit('multichannel_gas', "multichannel = GAS(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    return ["multichannel.calc_gas(multichannel." + block.getFieldValue("GAS") + ")", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getAirQualityValue = function (block) {
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Air Quality Sensor');
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getParticulateMatter = function (block) {
    Blockly.Python.addImport('hm330x', IMPORT_ESP32_HM330X);
    Blockly.Python.addInit('hm330x', "hm330x = HM330X(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    return ["hm330x.getData(" + block.getFieldValue("TYPE") + ")", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_DHT11ReadData = function (block) {
    const pin = block.getFieldValue("PIN");
    const pinNumber = pin.replace('pin', '');
    const pinName = Blockly.Python.Generators.digital_read(pin, 'DHT11 Sensor');
    Blockly.Python.addImport('dht', IMPORT_DHT);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addInit('dht11_' + pinNumber, "dht11_" + pinNumber + " = dht.DHT11(" + pinName + ")");
    Blockly.Python.addFunction('dht_getMeasure', FUNCTIONS_GALAXIA.DEF_DHT_GET_MEASURE);
    switch (block.getFieldValue('DATA')) {
        case 'TEMP':
            const unit = block.getFieldValue("UNIT") || "celsius";
            return ["dht_getMeasure(dht11_" + pinNumber + ", 't', unit='" + unit.toLowerCase() + "')", Blockly.Python.ORDER_ATOMIC];
        case 'HUM':
            return ["dht_getMeasure(dht11_" + pinNumber + ", 'h')", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.sensors_DHT22ReadData = function (block) {
    const pin = block.getFieldValue("PIN");
    const pinNumber = pin.replace('p', '');
    const pinName = Blockly.Python.Generators.digital_read(pin, 'DHT22 Sensor');
    Blockly.Python.addImport('dht', IMPORT_DHT);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addInit('dht22_' + pinNumber, "dht22_" + pinNumber + " = dht.DHT22(" + pinName + ")");
    Blockly.Python.addFunction('dht_getMeasure', FUNCTIONS_GALAXIA.DEF_DHT_GET_MEASURE);
    switch (block.getFieldValue('DATA')) {
        case 'TEMP':
            const unit = block.getFieldValue("UNIT") || "celsius";
            return ["dht_getMeasure(dht22_" + pinNumber + ", 't', unit='" + unit.toLowerCase() + "')", Blockly.Python.ORDER_ATOMIC];
        case 'HUM':
            return ["dht_getMeasure(dht22_" + pinNumber + ", 'h')", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.sensors_TH02readData = function (block) {
    Blockly.Python.addImport('esp32_th02', IMPORT_ESP32_TH02);
    Blockly.Python.addInit('th02', 'th02 = TH02(i2c=I2C(scl=Pin(13), sda=Pin(14)))');
    let data = block.getFieldValue("DATA");
    switch (data) {
        case "TEMP":
            var code = "th02.get_temperature()";
            if (block.getInput("TEMP_UNIT")) {
                switch (block.getFieldValue("UNIT")) {
                    case "FAHRENHEIT":
                        code += "*9/5 + 32";
                        break;
                    case "KELVIN":
                        code += " + 273.15";
                        break;
                }
            }
            return [code, Blockly.Python.ORDER_ADDITIVE];
        case "HUM":
            return ["th02.get_humidity()", Blockly.Python.ORDER_ATOMIC];
        default:
            throw Error("Unhandled data option for th02 sensor :'" + data + "'")
    }
};

Blockly.Python.sensors_getGroveMoisture = function (block) {
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Moisture Sensor');
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getGroveTemperature = function (block) {
    Blockly.Python.addImport('math', IMPORT_MATH);
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Temperature Sensor');
    Blockly.Python.addFunction('getGroveTemperature', FUNCTIONS_GALAXIA.DEF_GROVE_GET_TEMP);
    let code;
    switch (block.getFieldValue("UNIT")) {
        case "CELSIUS":
            code = "getGroveTemperature(" + pinName + ")";
            break;
        case "FAHRENHEIT":
            code = "getGroveTemperature(" + pinName + ", unit='fahrenheit')";
            break;
        case "KELVIN":
            code = "getGroveTemperature(" + pinName + ", unit='kelvin')";
            break;
    }
    return [code, Blockly.Python.ORDER_ATOMIC]
};

Blockly.Python.sensors_getGroveHighTemperature = function (block) {
    const pinA0Name = Blockly.Python.Generators.analog_read(block.getFieldValue("A0"), 'High Temperature thmc');
    const pinA1Name = Blockly.Python.Generators.analog_read(block.getFieldValue("A1"), 'High Temperature room');
    Blockly.Python.addImport('math', IMPORT_MATH);
    Blockly.Python.addConstant('thmc_table', FUNCTIONS_GALAXIA.DEF_GROVE_HIGHTEMP_THMC_TABLE);
    Blockly.Python.addFunction('getAnalogMean', FUNCTIONS_GALAXIA.DEF_GET_ANALOG_MEAN);
    Blockly.Python.addFunction('K_VtoT', FUNCTIONS_GALAXIA.DEF_GROVE_HIGHTEMP_KVTOT);
    Blockly.Python.addFunction('getRoomTemp', FUNCTIONS_GALAXIA.DEF_GROVE_HIGHTEMP_GET_ROOM_TEMP);
    Blockly.Python.addFunction('getThmcTemp', FUNCTIONS_GALAXIA.DEF_GROVE_HIGHTEMP_GET_THMC_TEMP);
    Blockly.Python.addPowerOn('highTemp_tempRoom_' + pinA0Name, "tempRoom_" + pinA0Name + " = getRoomTemp(" + pinA1Name + ")");
    let code = "getThmcTemp(" + pinA0Name + ", tempRoom_" + pinA0Name + ")";
    switch (block.getFieldValue("UNIT")) {
        case "FAHRENHEIT":
            code += "*9/5 + 32";
            break;
        case "KELVIN":
            code += " + 273.15";
            break;
    }
    return [code, Blockly.Python.ORDER_ADDITIVE];
};

Blockly.Python.sensors_barometerReadData = function (block) {
    Blockly.Python.addImport('esp32_hp206c', IMPORT_ESP32_HP206C);
    Blockly.Python.addInit('hp206c', 'hp206c = HP206C(i2c=I2C(scl=Pin(13), sda=Pin(14)))');
    const data = block.getFieldValue("DATA");
    switch (data) {
        case "TEMP":
            if (block.getInput("TEMP_UNIT")) {
                switch (block.getFieldValue("UNIT")) {
                    case "FAHRENHEIT":
                        return ["hp206c.get_measurement('temp_fahrenheit')", Blockly.Python.ORDER_ATOMIC];
                    case "KELVIN":
                        return ["hp206c.get_measurement('temp_celsius') + 273.15", Blockly.Python.ORDER_ATOMIC];
                    default:
                        return ["hp206c.get_measurement('temp_celsius')", Blockly.Python.ORDER_ATOMIC];
                }
            }
        case "PRESS":
            return ["hp206c.get_measurement('pressure')", Blockly.Python.ORDER_ATOMIC];
        case "ALT":
            return ["hp206c.get_measurement('altitude')", Blockly.Python.ORDER_ATOMIC];
        default:
            throw Error("Unhandled data option for sht35 sensor :'" + data + "'")
    }
};

Blockly.Python.sensors_SHT31readData = function (block) {
    const data = block.getFieldValue("DATA");
    Blockly.Python.addImport('esp32_sht31', IMPORT_ESP32_SHT31);
    Blockly.Python.addInit('sht31', 'sht31 = SHT31(i2c=I2C(scl=Pin(13), sda=Pin(14)))');
    switch (data) {
        case "TEMP":
            var code;
            code = "sht31.get_temp_humi()[0]";
            if (block.getInput("TEMP_UNIT")) {
                switch (block.getFieldValue("UNIT")) {
                    case "FAHRENHEIT":
                        code += "*9/5 + 32";
                        break;
                    case "KELVIN":
                        code += " + 273.15";
                        break;
                }
            }
            return [code, Blockly.Python.ORDER_ADDITIVE];
        case "HUM":
            return ["sht31.get_temp_humi()[1]", Blockly.Python.ORDER_ATOMIC];
        default:
            throw Error("Unhandled data option for sht31 sensor :'" + data + "'")
    }
};

Blockly.Python.sensors_SHT35readData = function (block) {
    Blockly.Python.addImport('esp32_sht35', IMPORT_ESP32_SHT35);
    Blockly.Python.addInit('sht35', 'sht35 = SHT35(i2c=I2C(scl=Pin(13), sda=Pin(14)))');
    const data = block.getFieldValue("DATA");
    switch (data) {
        case "TEMP":
            if (block.getInput("TEMP_UNIT")) {
                switch (block.getFieldValue("UNIT")) {
                    case "FAHRENHEIT":
                        return ["sht35.get_measurement('temp_fahrenheit')", Blockly.Python.ORDER_ATOMIC];
                    case "KELVIN":
                        return ["sht35.get_measurement('temp_celsius') + 273.15", Blockly.Python.ORDER_ATOMIC];
                    default:
                        return ["sht35.get_measurement('temp_celsius')", Blockly.Python.ORDER_ATOMIC];
                }
            }
        case "HUM":
            return ["sht35.get_measurement('humidity')", Blockly.Python.ORDER_ATOMIC];
        default:
            throw Error("Unhandled data option for sht35 sensor :'" + data + "'")
    }
};

Blockly.Python.sensors_DS18B20_getTemperature = function (block) {
    const pin = block.getFieldValue("PIN");
    const pinName = Blockly.Python.Generators.digital_read(pin, 'DS18X20 Sensor');
    const objName = 'ds18b20_' + pinName;
    Blockly.Python.addImport('esp32_ds18b20', IMPORT_ESP32_DS18B20);
    Blockly.Python.addImport('onewire', IMPORT_ONEWIRE);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addFunction('ds18b20_measure', FUNCTIONS_GALAXIA.DEF_DS18B20_MEASURE);
    Blockly.Python.addInit(objName, objName + " = DS18X20(onewire.OneWire(" + pinName + "))");
    const objRoms = objName + '_roms';
    Blockly.Python.addPowerOn(objRoms, objRoms + " = " + objName + ".scan()");
    Blockly.Python.addPowerOn(objName + '_print', "print('[DS18B20_INFO - " + pin + "]: roms = ' + str(" + objRoms + "))");
    let code = "ds18b20_measure(" + objName + ", " + objRoms + ")";
    if (block.getInput("TEMP_UNIT")) {
        switch (block.getFieldValue("UNIT")) {
            case "FAHRENHEIT":
                code += "*9/5 + 32";
                break;
            case "KELVIN":
                code += " + 273.15";
                break;
        }
    }
    return [code, Blockly.Python.ORDER_ADDITIVE];
};

Blockly.Python.sensors_getGroveWaterAmount = function (block) {
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Water Sensor');
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getRainGauge = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Rain Gauge');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getAnemometer = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Anemometer');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

// Sound & Light sensors

Blockly.Python.sensors_getGroveLight = function (block) {
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Light Sensor');
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getSunlightData = function (block) {
    const version = block.getFieldValue("VERSION");
    let obj = 'si1145';
    switch (version) {
        case 'SI1151':
            obj = 'si1151';
            Blockly.Python.addImport('esp32_' + obj, IMPORT_ESP32_SI1151);
            break;
        default:
        case 'SI1145':
            Blockly.Python.addImport('esp32_' + obj, IMPORT_ESP32_SI1145);
    }
    Blockly.Python.addInit(obj, obj + " = " + version + "(I2C(scl=Pin(13), sda=Pin(14)))");
    switch (block.getFieldValue("LIGHT")) {
        case "UV":
            return [obj + ".read_uv()", Blockly.Python.ORDER_ATOMIC];
        case "VIS":
            return [obj + ".read_visible()", Blockly.Python.ORDER_ATOMIC];
        case "IR":
            return [obj + ".read_ir()", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.sensors_getUVindex = function (block) {
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'UV Sensor');
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addFunction("getUVindex", FUNCTIONS_GALAXIA.DEF_GROVE_GET_UV_INDEX);
    return ["getUVindex(" + pinName + ")", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_colorSensor_getData = function (block) {
    Blockly.Python.addImport('color_sensor', IMPORT_ESP32_COLOR_SENSOR);
    Blockly.Python.addInit('color_sensor', "colorSensor = TCS34725(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    return ["colorSensor.html_rgb()[" + block.getFieldValue("DATA") + "]", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getGroveSound = function (block) {
    const pinName = Blockly.Python.Generators.analog_read(block.getFieldValue("PIN"), 'Sound Sensor');
    return [pinName + ".read()", Blockly.Python.ORDER_ATOMIC];
};

// Distance & Movement sensors

Blockly.Python.sensors_getGroveUltrasonicRanger = function (block) {
    let data = "";
    switch (block.getFieldValue("DATA")) {
        case "DIST":
            data = "distance";
            break;
        case "TIME":
            data = "duration";
            break;
    }
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    switch (block.getFieldValue("SENSOR")) {
        case "GROVE":
            const pin = block.getFieldValue("PIN");
            Blockly.Python.addFunction('grove_getUltrasonicData', FUNCTIONS_GALAXIA.DEF_GROVE_ULTRASONIC);
            Blockly.Python.addInit('ultrasonic_' + pin, '# Ultrasonic on ' + pin);
            return ["grove_getUltrasonicData(" + pin.replace('p', '') + ", data='" + data + "')", Blockly.Python.ORDER_ATOMIC];
        case "HC-SR04":
            const pinTRIG = block.getFieldValue("TRIG");
            const pinECHO = block.getFieldValue("ECHO");
            const pinName_TRIG = Blockly.Python.Generators.digital_write(pinTRIG);
            const pinName_ECHO = Blockly.Python.Generators.digital_read(pinECHO);
            Blockly.Python.addInit('hcsr04_' + pinTRIG + '_codeFlag', '# Ultrasonic TRIG/ECHO on ' + pinTRIG + '/' + pinECHO);
            Blockly.Python.addFunction('hcsr04_getUltrasonicData', FUNCTIONS_GALAXIA.DEF_HCSR04_ULTRASONIC);
            return ["hcsr04_getUltrasonicData(" + pinName_TRIG + ", " + pinName_ECHO + ", data='" + data + "')", Blockly.Python.ORDER_ATOMIC];
    }
};

Blockly.Python.sensors_getGroveLineFinder = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Line Finder');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getGroveMotion = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Motion Sensor');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getPiezoVibration = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Vibration Sensor');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getGroveTilt = function (block) {
    const pinName = Blockly.Python.Generators.digital_read(block.getFieldValue("PIN"), 'Tilt Sensor');
    return [pinName + ".value()", Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getMlx90621Temperature = function (block) {
    Blockly.Python.addImport('esp32_mlx90621', IMPORT_ESP32_MLX90621);
    Blockly.Python.addInit('mlx90621', "mlx90621 = MLX90621(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    Blockly.Python.addPowerOn('mlx90621', "mlx90621.mlx90621_init()");
    const dataType = block.getFieldValue("DATA_TYPE");
    return [`mlx90621.mlx90621_read_ir('${dataType}')`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_getMlx90621TempData = function (block) {
    Blockly.Python.addImport('esp32_mlx90621', IMPORT_ESP32_MLX90621);
    Blockly.Python.addInit('mlx90621', "mlx90621 = MLX90621(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    Blockly.Python.addPowerOn('mlx90621', "mlx90621.mlx90621_init()");
    const dataType = block.getFieldValue("DATA_TYPE");
    return [`mlx90621.get_${dataType}_temp()`, Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.sensors_displayMlx90621Values = function (block) {
    Blockly.Python.addImport('esp32_mlx90621', IMPORT_ESP32_MLX90621);
    Blockly.Python.addInit('mlx90621', "mlx90621 = MLX90621(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    Blockly.Python.addPowerOn('mlx90621', "mlx90621.mlx90621_init()");
    Blockly.Python.addFunction('mlx90621_temp_to_color', FUNCTIONS_GALAXIA.DEF_MLX90621_TEMP_TO_COLOR);
    Blockly.Python.addFunction('mlx90621_display_values', FUNCTIONS_GALAXIA.DEF_MLX90621_DISPLAY_VALUES);
    return "mlx90621_display_values()" + NEWLINE;
};

Blockly.Python.sensors_displayMlx90621CustomValues = function (block) {
    Blockly.Python.addImport('import_ujson', "import ujson");
    // Blockly.Python.addImport('esp32_mlx90621', IMPORT_ESP32_MLX90621);
    // Blockly.Python.addInit('mlx90621', "mlx90621 = MLX90621(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
    // Blockly.Python.addPowerOn('mlx90621', "mlx90621.mlx90621_init()");
    Blockly.Python.addFunction('mlx90621_temp_to_color', FUNCTIONS_GALAXIA.DEF_MLX90621_TEMP_TO_COLOR);
    Blockly.Python.addFunction('mlx90621_display_values', FUNCTIONS_GALAXIA.DEF_MLX90621_DISPLAY_VALUES);
    Blockly.Python.addFunction('min_max_list_of_sublists', FUNCTIONS.DEF_MIN_MAX_FROM_LIST_OF_SUB_LISTS);
    const values = Blockly.Python.valueToCode(block, "VALUES", Blockly.Python.ORDER_NONE) || "None";
    return `mlx90621_display_values(${values})` + NEWLINE;
};

Blockly.Python.sensors_getWaterLevel = function () {
    Blockly.Python.addImport('esp32_water_level', IMPORT_ESP32_WATER_LEVEL);
    return ["esp32_water_level.measurePercentLevel(I2C(scl=Pin(13), sda=Pin(14)))", Blockly.Python.ORDER_ATOMIC];
};