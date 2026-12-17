const LIBRARIES_H = {
    // arduino libraries
    "Wire.h": {
        load: function (rt) { }
    },
    "SPI.h": {
        load: function (rt) { }
    },
    // Arduino UNO Q bridge: Bridge.begin() and the Monitor console (which behaves like Serial in the simulator)
    "Arduino_RouterBridge.h": {
        load: function (rt) {
            const Bridge_t = rt.newClass("BridgeClass", []);
            rt.defVar("Bridge", Bridge_t, { t: Bridge_t, v: { members: {} }, left: false });
            rt.regFunc(function (rt, _this) { }, Bridge_t, "begin", [], rt.voidTypeLiteral);

            // Link with the Python part of the app (QAppSimulator.js, Arduino UNO Q interface)
            rt.regFunc(function (rt, _this, name, func) {
                if (typeof QAppSimulator !== 'undefined') QAppSimulator.provideCpp(Simulator.getStringFromInterpretor(name), rt, func.v.name);
            }, Bridge_t, "provide", ["?"], rt.voidTypeLiteral);

            const callPython = async function (rt, _this, name, ...args) {
                return typeof QAppSimulator !== 'undefined' ? QAppSimulator.callPython(rt, name, args) : null;
            };
            const Susp_call = function (rt, _this, ...args) {
                return rt.asyncToSuspension(async (...a) => { await callPython(...a); }, [rt, _this, ...args]);
            };
            rt.regAsyncFunc(Susp_call, callPython);
            rt.regFunc(Susp_call, Bridge_t, "call", ["?"], rt.voidTypeLiteral);

            // Bridge.call(...).result(var) of the "call with a return value" block (see QAppSimulator.getProjectCode)
            const resultTypes = {
                String: (rt, value) => rt.String_makeValueFromJSString(value === null ? '' : String(value)),
                int: (rt, value) => rt.val(rt.intTypeLiteral, Math.trunc(Number(value)) || 0),
                float: (rt, value) => rt.val(rt.floatTypeLiteral, Number(value) || 0),
                bool: (rt, value) => rt.val(rt.boolTypeLiteral, Boolean(value))
            };
            for (const type in resultTypes) {
                const callResult = async function (rt, _this, name, ...args) {
                    return resultTypes[type](rt, await callPython(rt, _this, name, ...args));
                };
                const Susp_callResult = function (rt, _this, ...args) {
                    return rt.asyncToSuspension(callResult, [rt, _this, ...args]);
                };
                rt.regAsyncFunc(Susp_callResult, callResult);
                rt.regFunc(Susp_callResult, Bridge_t, "callResult_" + type, ["?"], type === 'String' ? rt.String_t : (type === 'int' ? rt.intTypeLiteral : (type === 'float' ? rt.floatTypeLiteral : rt.boolTypeLiteral)));
            }

            // Same class as Serial (defined in HardwareSerial.h), so print/println/read/available are shared
            const HardwareSerial_t = { type: "class", name: "HardwareSerial" };
            rt.defVar("Monitor", HardwareSerial_t, {
                t: HardwareSerial_t,
                v: {
                    members: {
                        _rx: rt.val(rt.unsignedcharTypeLiteral, 0),
                        _tx: rt.val(rt.unsignedcharTypeLiteral, 1)
                    }
                },
                left: false
            });
            // Monitor.begin() takes no baudrate
            rt.regFunc(function (rt, _this) { }, HardwareSerial_t, "begin", [], rt.voidTypeLiteral);
        }
    },
    "Stepper.h": {
        load: function (rt) {
            const Stepper_t = rt.newClass("Stepper", [{
                type: rt.intTypeLiteral,
                name: "stepsPerRevolution"
            }, {
                type: rt.doubleTypeLiteral,
                name: "rpm"
            }]);

            // ordre du constructeur Stepper.h pour le 28BYJ-48 : IN1, IN3, IN2, IN4
            rt.regFunc(function (rt, _this, stepsPerRevolution, in1, in3, in2, in4) {
                _this.v.members.stepsPerRevolution.v = stepsPerRevolution.v;
                _this.v.members.rpm.v = 0;
                const pins = [in1, in2, in3, in4].map(pin => Simulator.getPinString(pin.v, true));
                $('#stepper28BYJ48 .subtitle-module').html(pins.map((pin, i) => 'IN' + (i + 1) + ': ' + pin).join(' / '));
            }, Stepper_t, "__init__", [rt.intTypeLiteral, rt.intTypeLiteral, rt.intTypeLiteral, rt.intTypeLiteral, rt.intTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, rpm) {
                _this.v.members.rpm.v = rpm.v;
            }, Stepper_t, "setSpeed", [rt.doubleTypeLiteral], rt.voidTypeLiteral);

            // bloquant comme sur la carte : dure |pas| / (pas/tour * tr/min) minutes
            const step = async function (rt, _this, steps) {
                const stepsPerRevolution = _this.v.members.stepsPerRevolution.v;
                const rpm = _this.v.members.rpm.v;
                const duration = rpm > 0 ? Math.abs(steps.v) * 60000 / (stepsPerRevolution * rpm) : 0;
                // angle stocké sur l'élément : conservé au replay comme la rotation affichée
                const anim = $('#stepper28BYJ48_anim');
                const angle = (anim.data('angle') || 0) - steps.v * 360 / stepsPerRevolution; // pas > 0 = sens anti-horaire
                anim.data('angle', angle);
                $('#stepper28BYJ48_value').html(steps.v);
                anim.css({ transition: 'transform ' + duration + 'ms linear', transform: 'rotate(' + angle + 'deg)' });
                await Simulator.sleep_ms(duration);
            };
            const Susp_step = function (rt, _this, steps) {
                return rt.asyncToSuspension(step, [rt, _this, steps]);
            };
            rt.regAsyncFunc(Susp_step, step);
            rt.regFunc(Susp_step, Stepper_t, "step", [rt.intTypeLiteral], rt.voidTypeLiteral);
        }
    },
    "SoftwareSerial.h": {
        load: function (rt) {
            const SoftwareSerial_t = rt.newClass("SoftwareSerial", [
                {
                    type: rt.unsignedcharTypeLiteral,
                    name: "receivePin"
                }, {
                    type: rt.unsignedcharTypeLiteral,
                    name: "transmitPin"
                }, {
                    type: rt.boolTypeLiteral,
                    name: "inverse_logic"
                }, {
                    type: rt.arrayPointerType(rt.charTypeLiteral),
                    name: "serialType"
                }
            ], ["Print"]);

            const __init__ = function (rt, _this, receivePin, transmitPin, inverse_logic, serialType) {
                _this.v.members.receivePin.v = receivePin.v;
                _this.v.members.transmitPin.v = transmitPin.v;
                _this.v.members.inverse_logic.v = inverse_logic.v;
                _this.v.members.serialType.v = Simulator.getStringFromInterpretor(serialType);
                const pinRX = Simulator.getPinString(_this.v.members.receivePin.v, true);
                const pinTX = Simulator.getPinString(_this.v.members.transmitPin.v, true);
                const subtitle = 'UART - ' + pinRX + ' / ' + pinTX;
                if (_this.v.members.serialType.v.includes("HC05")) {
                    _this.v.members.moduleId = 'hc05';
                    $('#' + _this.v.members.moduleId).find(".subtitle-module").html(subtitle);
                }
                else if (_this.v.members.serialType.v.includes("HM10")) {
                    _this.v.members.moduleId = 'hm10';
                    $('#' + _this.v.members.moduleId).find(".subtitle-module").html(subtitle);
                }
                else if (_this.v.members.serialType.v.includes("blueToothSerial")) {
                    _this.v.members.moduleId = 'groveBT';
                    $('#' + _this.v.members.moduleId).find(".subtitle-module").html(subtitle);
                }
                else if (_this.v.members.serialType.v.includes('OpenLog')) {
                    $("#openlog_" + _this.v.members.receivePin.v).find(".subtitle-module").html(subtitle);
                }
                else if (_this.v.members.serialType.v.includes('mhz19')) {
                    const co2 = Simulator.getSliderValue('mhz19-co2');
                    const temp = Simulator.getSliderValue('mhz19-temp');
                    _this.v.members._rx_buffer = Simulator.Mosaic.grove.calculs.getMHZ19Data(co2, temp);
                    $('#mhz19-co2').find(".subtitle-module").html(subtitle);
                    $('#mhz19-temp').find(".subtitle-module").html(subtitle);
                }
            };
            rt.regFunc(__init__, SoftwareSerial_t, "__init__", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.boolTypeLiteral, rt.arrayPointerType(rt.charTypeLiteral)], rt.voidTypeLiteral);

            const component_write = function (buffer, members) {
                if (!buffer) return;
                if (members.serialType.v.includes('HC05') || members.serialType.v.includes('HM10') || members.serialType.v.includes('blueToothSerial')) {
                    BluetoothSimulator.sendBluetoothData(buffer);
                    const date = new Date();
                    var s = '';
                    if (date.getSeconds() < 10) {
                        s = "0" + date.getSeconds();
                    } else {
                        s = date.getSeconds();
                    }
                    const strClock = date.getHours() + ":" + date.getMinutes() + ":" + s;
                    InterfaceMonitor.writeConsole(strClock + " - Donnée envoyée par bluetooth : '" + buffer + "'\n");
                    Simulator.setAnimator(Simulator.getModuleByKey(members.moduleId), members.moduleId, 'write');
                }
                else if (members.serialType.v.includes('OpenLog')) {
                    const module = Simulator.pinList.find(module => module.pin == members.receivePin.v);
                    if (module) {
                        Simulator.setAnimator(Simulator.getModuleByKey('openlog'), module.id);
                    }
                }
            };

            const write = function (rt, _this, data) {
                let string = "";
                if (rt.isCharType(data.t)) {
                    string = String.fromCharCode(data.v);
                } else if (rt.isStringType(data)) {
                    string = rt.charArray_getJSString(data);
                } else if (rt.isStringClass(data)) {
                    rt.raiseException("no matching function for call to 'HardwareSerial::write(String)'");
                } else {
                    string = String(data.v);
                }
                const strLength = string.length;
                component_write(string, _this.v.members);
                return rt.val(rt.intTypeLiteral, strLength);
            }
            rt.regFunc(write, SoftwareSerial_t, "write", ['?'], rt.intTypeLiteral);

            const begin = function (rt, _this, speed) {
                const baud = rt.val(rt.doubleTypeLiteral, speed.v);
            };
            rt.regFunc(begin, SoftwareSerial_t, "begin", [rt.doubleTypeLiteral], rt.voidTypeLiteral);

            const _read = function (members, isForString) {
                if (members.serialType.v.includes('HC05') || members.serialType.v.includes('HM10') || members.serialType.v.includes('blueToothSerial')) {
                    return BluetoothSimulator.checkBluetoothData('read', members.moduleId, isForString);
                }
                else if (members.serialType.v.includes('mhz19')) {
                    return members._rx_buffer.shift();
                }
            };

            const read = function (rt, _this) {
                return rt.val(rt.intTypeLiteral, _read(_this.v.members, false));
            };
            rt.regFunc(read, SoftwareSerial_t, "read", [], rt.intTypeLiteral);

            const readString = function (rt, _this) {
                return rt.String_makeValueFromJSString(String(_read(_this.v.members, true)));
            };
            rt.regFunc(readString, SoftwareSerial_t, "readString", [], rt.String_t);

            const available = function (rt, _this) {
                if (_this.v.members.serialType.v.includes('HC05') || _this.v.members.serialType.v.includes('HM10') || _this.v.members.serialType.v.includes('blueToothSerial')) {
                    return rt.val(rt.intTypeLiteral, BluetoothSimulator.checkBluetoothData('available', _this.v.members.moduleId));
                } else if (_this.v.members.serialType.v.includes('mhz19')) {
                    if (_this.v.members._rx_buffer.length == 1) {
                        _this.v.members._rx_buffer = Simulator.Mosaic.grove.calculs.getMHZ19Data(Simulator.getSliderValue('mhz19-co2'), Simulator.getSliderValue('mhz19-temp'));
                        return rt.val(rt.intTypeLiteral, 0);
                    }
                    return rt.val(rt.intTypeLiteral, _this.v.members._rx_buffer.length - 1);
                }
                return rt.val(rt.intTypeLiteral, 0);
            };
            rt.regFunc(available, SoftwareSerial_t, "available", [], rt.intTypeLiteral);

            const listen = function (rt, _this) {
                return rt.val(rt.boolTypeLiteral, true);
            };
            rt.regFunc(listen, SoftwareSerial_t, "listen", [], rt.boolTypeLiteral);

            const flush = function (rt, _this) {
                if (_this.v.members.serialType.v.includes('HC05') || _this.v.members.serialType.v.includes('HM10') || _this.v.members.serialType.v.includes('blueToothSerial')) {
                    BluetoothSimulator.checkBluetoothData('flush', _this.v.members.moduleId);
                }
                else if (_this.v.members.serialType.v.includes('Serial')) {
                    Simulator.serialData = "";
                }
                return rt.val(rt.boolTypeLiteral, true);
            };
            rt.regFunc(flush, SoftwareSerial_t, "flush", [], rt.voidTypeLiteral);
        }
    },
    "rgb_lcd.h": {
        load: function (rt) {

            const rgb_lcd = rt.newClass("rgb_lcd", []);

            rt.regFunc(function (rt, _this, c, r) {
                $("#lcdGrove").find(".subtitle-module").html('I2C (0x3e)');
                _this.v.members.cursorCol = c.v;
                _this.v.members.cursorRow = r.v;
                _this.v.members.l0 = '';
                _this.v.members.l1 = '';
                _this.v.members.display = true;
            }, rgb_lcd, "begin", [rt.intTypeLiteral, rt.intTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x, y) {
                _this.v.members.cursorCol = x.v;
                _this.v.members.cursorRow = y.v;
            }, rgb_lcd, "setCursor", [rt.doubleTypeLiteral, rt.doubleTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, str) {
                const myString = Simulator.getStringFromInterpretor(str);
                const formatString = function (line, myString) {
                    let temp = line.replaceAll('&nbsp;', ' ');
                    if (temp.length < _this.v.members.cursorCol) {
                        temp += ' '.repeat(_this.v.members.cursorCol - temp.length);
                    }
                    line = temp.substr(0, _this.v.members.cursorCol) + myString;
                    if (temp.length > line.length) {
                        line += temp.substr(line.length, temp.length);
                    }
                    return line.substr(0, 15).replaceAll(' ', '&nbsp;');
                }
                if (_this.v.members.cursorRow == 0) {
                    _this.v.members.l0 = formatString(_this.v.members.l0, myString);
                } else {
                    _this.v.members.l1 = formatString(_this.v.members.l1, myString);
                }
                $('#lcdGrove_value').html(_this.v.members.l0 + "<br/>" + _this.v.members.l1)
            }, rgb_lcd, "print", ['?'], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                if (!_this.v.members.display) {
                    $('#lcdGrove_value').css("background-color", "rgb(255, 255, 255)");
                    $('#lcdGrove_value').css("outline", "9px solid rgb(180, 183, 218)");
                    $('#lcdGrove_value').css("border", "2px rgb(150, 150, 150) solid");
                    _this.v.members.display = true;
                }
            }, rgb_lcd, "display", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                if (_this.v.members.display) {
                    $('#lcdGrove_value').html('');
                    $('#lcdGrove_value').css("background-color", "rgb(160, 160, 160, 0.8)");
                    $('#lcdGrove_value').css("outline", "9px solid rgb(180, 183, 218, 0.5)");
                    _this.v.members.display = false;
                }
            }, rgb_lcd, "noDisplay", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x, y, z) {
                $('#lcdGrove_value').css("background-color", "rgb(" + x.v + "," + y.v + "," + z.v + ", 0.5)");
            }, rgb_lcd, "setRGB", [rt.doubleTypeLiteral, rt.doubleTypeLiteral, rt.doubleTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this.v.members.l0 = '';
                _this.v.members.l1 = '';
                $('#lcdGrove_value').html('');
            }, rgb_lcd, "clear", [], rt.voidTypeLiteral);
        }
    },
    "LiquidCrystal_I2C.h": {
        load: function (rt) {

            const LiquidCrystal_I2C_t = rt.newClass("LiquidCrystal_I2C", [{
                type: rt.unsignedcharTypeLiteral,
                name: 'addr'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'cols'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'rows'
            }]);

            rt.defVar("LCD_5x8DOTS", rt.unsignedcharTypeLiteral, rt.val(rt.unsignedcharTypeLiteral, 0));

            rt.regFunc(function (rt, _this, lcd_Addr, lcd_cols, lcd_rows) {
                $("#lcd").find(".subtitle-module").html('I2C (0x3f)');
                _this.v.members.addr.v = lcd_Addr.v;
                _this.v.members.cursorCol = lcd_cols.v;
                _this.v.members.cursorRow = lcd_rows.v;
                _this.v.members.l0 = '';
                _this.v.members.l1 = '';
            }, LiquidCrystal_I2C_t, "__init__", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, cols, rows, charsize) {
            }, LiquidCrystal_I2C_t, "begin", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this.v.members.display = true;
            }, LiquidCrystal_I2C_t, "init", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, LiquidCrystal_I2C_t, "backlight", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, state) {
            }, LiquidCrystal_I2C_t, "setBacklight", [rt.boolTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x, y) {
                _this.v.members.cursorCol = x.v;
                _this.v.members.cursorRow = y.v;
            }, LiquidCrystal_I2C_t, "setCursor", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, str) {
                const myString = Simulator.getStringFromInterpretor(str);
                const formatString = function (line, string) {
                    let temp = line.replaceAll('&nbsp;', ' ');
                    if (temp.length < _this.v.members.cursorCol) {
                        temp += ' '.repeat(_this.v.members.cursorCol - temp.length);
                    }
                    line = temp.substr(0, _this.v.members.cursorCol) + string;
                    if (temp.length > line.length) {
                        line += temp.substr(line.length, temp.length);
                    }
                    return line.substr(0, 15).replaceAll(' ', '&nbsp;');
                }
                if (_this.v.members.cursorRow == 0) {
                    _this.v.members.l0 = formatString(_this.v.members.l0, myString);
                } else {
                    _this.v.members.l1 = formatString(_this.v.members.l1, myString);
                }
                $('#lcd_value').html(_this.v.members.l0 + "<br/>" + _this.v.members.l1)
            }, LiquidCrystal_I2C_t, "print", ['?'], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                if (!_this.v.members.display) {
                    $('#lcd_value').css("background-color", "rgba(148, 116, 241, 0.8)");
                    $('#lcd_value').css("outline", "9px solid rgb(114, 211, 146)");
                    $('#lcd_value').css("border", "2px rgb(46, 46, 46) solid");
                    _this.v.members.display = true;
                }
            }, LiquidCrystal_I2C_t, "display", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                if (_this.v.members.display) {
                    $('#lcd_value').html('');
                    $('#lcd_value').css("background-color", "rgb(160, 160, 160, 0.8)");
                    $('#lcd_value').css("outline", "9px solid rgb(114, 211, 146, 0.5)");
                    _this.v.members.display = false;
                }
            }, LiquidCrystal_I2C_t, "noDisplay", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this.v.members.l0 = '';
                _this.v.members.l1 = '';
                $('#lcd_value').html('');
            }, LiquidCrystal_I2C_t, "clear", [], rt.voidTypeLiteral);
        }
    },
    "Adafruit_NeoPixel.h": {
        load: function (rt) {

            const Adafruit_NeoPixel_t = rt.newClass("Adafruit_NeoPixel", [{
                type: rt.unsignedintTypeLiteral,
                name: 'count'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'pin'
            }, {
                type: rt.intTypeLiteral,
                name: 'type'
            }]);

            rt.defVar("NEO_GRB", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0));
            rt.defVar("NEO_KHZ800", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 1));

            rt.regFunc(function (rt, _this, count, pin, type) {
                _this.v.members.count.v = count.v;
                _this.v.members.pin.v = pin.v;
                _this.v.members.type.v = type.v;
                _this.v.members.neoPx = [];
                let html = '<div class=row>';
                let led = _this.v.members.count.v;
                if (led > 70) {
                    led = 70;
                    UIManager.showErrorMessage('error-message', 'Le simulateur ne peut simuler plus de 70 LED.');
                }
                const pinStr = Simulator.getPinString(pin.v);
                for (var i = 0; i < parseInt(led); i++) {
                    _this.v.members.neoPx.push('#000000');
                    html += '<div class="neopixel-block neopixel-' + pinStr + '" style="background-color:' + _this.v.members.neoPx[i] + ';"></div>';
                }
                html += "</div>";
                $('#neopixel_' + pinStr + '_value').html(html);
            }, Adafruit_NeoPixel_t, "__init__", [rt.unsignedintTypeLiteral, rt.unsignedcharTypeLiteral, rt.intTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, Adafruit_NeoPixel_t, "begin", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, n, c) {
                _this.v.members.neoPx[n.v] = "rgb(" + c.v[0].v + "," + c.v[1].v + "," + c.v[2].v + ")";
            }, Adafruit_NeoPixel_t, "setPixelColor", [rt.unsignedintTypeLiteral, rt.arrayPointerType(rt.unsignedcharTypeLiteral)], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, r, g, b) {
                const rgb = [r, g, b];
                return rt.val(rt.arrayPointerType(rt.unsignedcharTypeLiteral), rgb);
            }, Adafruit_NeoPixel_t, "Color", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const pinStr = Simulator.getPinString(_this.v.members.pin.v);
                for (index in _this.v.members.neoPx) {
                    $(".neopixel-" + pinStr).eq(index).css("background-color", _this.v.members.neoPx[index]);
                }
            }, Adafruit_NeoPixel_t, "show", [], rt.voidTypeLiteral);
        }
    },
    "TM1637.h": {
        load: function (rt) {

            const TM1637_t = rt.newClass("TM1637", [{
                type: rt.unsignedcharTypeLiteral,
                name: 'clk'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'data'
            }]);

            const displayDigits = function (_this) {
                let str = '';
                for (var i = 0; i < 4; i++) {
                    str += _this.v.members.display[i];
                    if (i == 1 && _this.v.members.points) {
                        str += ':';
                        _this.v.members.points = false;
                    }
                }
                const mod = Simulator.getModuleByKey('tm1637');
                const pinStr = Simulator.getPinString(_this.v.members.clk.v);
                Simulator.setAnimator(mod, mod.id + '_' + pinStr, str);
            };

            rt.regFunc(function (rt, _this, clk, data) {
                _this.v.members.clk.v = clk.v;
                _this.v.members.data.v = data.v;
                _this.v.members.display = ['0', '0', '0', '0'];
                _this.v.members.points = false;
                const pinDCKI = Simulator.getPinString(_this.v.members.clk.v, true);
                const pinDI = Simulator.getPinString(_this.v.members.data.v, true)
                const subtitle = pinDCKI + ' / ' + pinDI;
                $("#tm1637_" + _this.v.members.clk.v).find(".subtitle-module").html(subtitle);
            }, TM1637_t, "__init__", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                rt.getFunc(TM1637_t, "clearDisplay", [])(rt, _this);
            }, TM1637_t, "init", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, brightness) {
                const pinStr = Simulator.getPinString(_this.v.members.clk.v);
                $('#tm1637_' + pinStr + '_value').css("color", "rgb(220, 53, 69, 1/" + brightness.v + ")")
            }, TM1637_t, "set", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, number) {
                let n = number.v
                if (n > 9999) {
                    n = 9999;
                    UIManager.showErrorMessage('error-message', 'Le nombre à afficher est supérieur à 9999.');
                }
                if (n < -999) {
                    UIManager.showErrorMessage('error-message', 'Le nombre à afficher est inférieur à -999.');
                    n = -999;
                }
                if (n < 9999 & n > -999) {
                    UIManager.resetMessage('error-message');
                }
                const mil = Math.trunc(n / 1000);
                const cent = Math.trunc((n - mil * 1000) / 100);
                const dix = Math.trunc((n - mil * 1000 - cent * 100) / 10);
                const unite = Math.trunc(n - mil * 1000 - cent * 100 - dix * 10);
                _this.v.members.display = [String(mil), String(cent), String(dix), String(unite)];
                if (n < 999) {
                    _this.v.members.display[0] = '0';
                    if (n < 99) {
                        _this.v.members.display[1] = '0';
                        if (n < 9) {
                            _this.v.members.display[2] = '0';
                        }
                    }
                }
                displayDigits(_this);
            }, TM1637_t, "displayNum", [rt.floatTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, state) {
                _this.v.members.points = state.v;
            }, TM1637_t, "point", [rt.boolTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, digits) {
                const myString = Simulator.getStringFromInterpretor(digits, true);
                for (var i = 0; i < 4; i++) {
                    _this.v.members.display[i] = myString[i];
                    if (_this.v.members.display[i] == '*') {
                        _this.v.members.display[i] = '°';
                    }
                }
                displayDigits(_this);
            }, TM1637_t, "display", ['?'], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this.v.members.display = ['0', '0', '0', '0'];
                displayDigits(_this);
            }, TM1637_t, "clearDisplay", [], rt.voidTypeLiteral);
        }
    },
    "Grove_LED_Bar.h": {
        load: function (rt) {

            const Grove_LED_Bar_t = rt.newClass("Grove_LED_Bar", [{
                type: rt.unsignedcharTypeLiteral,
                name: 'pinClock'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'pinData'
            }, {
                type: rt.boolTypeLiteral,
                name: 'greenToRed'
            }]);

            const ledBarReset = function (pinClock) {
                const pinCLK = Simulator.getPinString(pinClock, true);
                const pinId = /^D\d+$/.exec(pinCLK) ? pinClock : pinCLK;
                const ledBars = document.querySelectorAll(`#ledBar_${pinId} > div.module-body.body-output > div.ledBar-container > div.ledBar`);
                // Réinitialise toutes les barres
                ledBars.forEach((bar) => {
                    bar.style.backgroundColor = ''; // Réinitialise les barres non concernées
                });
            };

            /**
             * Colore les barres dans une direction donnée jusqu'à un indice spécifié.
             * @param {number} index - L'indice jusqu'auquel colorer les barres.
             * @param {string} direction - La direction 'greenToRed' : 0 ou 1.
             */
            const colorLedBarsUntil = function (pinClock, index, direction = 0) {
                const pinCLK = Simulator.getPinString(pinClock, true);
                const pinId = /^D\d+$/.exec(pinCLK) ? pinClock : pinCLK;
                const ledBars = document.querySelectorAll(`#ledBar_${pinId} > div.module-body.body-output > div.ledBar-container > div.ledBar`);

                // no LED bar module drawn (its mosaic regex is disabled in arduino/definitions.js): nothing to colour,
                // instead of one console error per loop turn
                if (ledBars.length === 0) return;
                // Vérifie que l'index est valide
                if (index < 0 || index > ledBars.length) {
                    console.error('Index hors des limites des barres.');
                    return;
                }

                ledBarReset(pinClock);

                if (!direction) {
                    // Mode Rouge -> Vert (de gauche à droite)
                    ledBars.forEach((bar, i) => {
                        if (i > index) {
                            return;
                        } else if (i === 0) {
                            bar.style.backgroundColor = 'red'; // Première barre rouge
                        } else if (i === 1) {
                            bar.style.backgroundColor = 'orange'; // Deuxième barre orange
                        } else {
                            bar.style.backgroundColor = 'green'; // Les autres barres vertes
                        }
                    });
                } else {
                    // Mode Vert -> Rouge (de droite à gauche)
                    const totalBars = ledBars.length;
                    index = index + 1;
                    for (let i = totalBars - index; i < totalBars; i++) {
                        if (i === 0) {
                            ledBars[i].style.backgroundColor = 'red'; // Barre rouge
                        } else if (i === 1) {
                            ledBars[i].style.backgroundColor = 'orange'; // Barre orange
                        } else {
                            ledBars[i].style.backgroundColor = 'green'; // Barres vertes
                        }
                    }
                }
            };

            /**
             * Colore uniquement une barre donnée selon la direction.
             * @param {number} index - L'indice de la barre à colorer.
             * @param {string} direction - La direction ('redToGreen' ou 'greenToRed').
             */
            const colorSingleLedBar = function (pinClock, index, direction = 0, state) {
                const pinCLK = Simulator.getPinString(pinClock, true);
                const pinId = /^D\d+$/.exec(pinCLK) ? pinClock : pinCLK;
                const ledBars = document.querySelectorAll(`#ledBar_${pinId} > div.module-body.body-output > div.ledBar-container > div.ledBar`);

                // no LED bar module drawn (its mosaic regex is disabled in arduino/definitions.js): nothing to colour,
                // instead of one console error per loop turn
                if (ledBars.length === 0) return;
                // Vérifie que l'index est valide
                if (index < 0 || index > ledBars.length) {
                    console.error('Index hors des limites des barres.');
                    return;
                }

                if (direction) {
                    const totalBars = ledBars.length;
                    index = totalBars - index;
                } else {
                    index = index - 1;
                }
                if (index < 0) index = 0;
                if (index > 9) index = 9;

                if (state === 0) {
                    ledBars[index].style.backgroundColor = ''
                    return;
                }

                // Colore la barre spécifiée en rouge, orange ou vert
                if (index === 0) {
                    ledBars[index].style.backgroundColor = 'red';
                } else if (index === 1) {
                    ledBars[index].style.backgroundColor = 'orange';
                } else {
                    ledBars[index].style.backgroundColor = 'green';
                }
            };

            rt.regFunc(function (rt, _this, pinClock, pinData, greenToRed) {
                _this.v.members.pinClock.v = pinClock.v;
                _this.v.members.pinData.v = pinData.v;
                _this.v.members.greenToRed.v = greenToRed.v;
                const pinCLK = Simulator.getPinString(_this.v.members.pinClock.v, true);
                const pinDATA = Simulator.getPinString(_this.v.members.pinData.v, true);
                const subtitle = pinCLK + ' / ' + pinDATA;
                const pinId = /^D\d+$/.exec(pinCLK) ? pinClock.v : pinCLK;
                $("#ledBar_" + pinId).find(".subtitle-module").html(subtitle);
                const htmlString = `
                <div class="ledBar-container">
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                    <div class="ledBar"></div>
                </div>`;
                const ledBarModule = document.querySelector(`#ledBar_${pinId} > div.module-body.body-output`);
                if (ledBarModule && ledBarModule.children.length < 2) ledBarModule.insertAdjacentHTML('afterbegin', htmlString);
            }, Grove_LED_Bar_t, "__init__", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.boolTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, Grove_LED_Bar_t, "begin", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, level) {
                const pinStr = Simulator.getPinString(_this.v.members.pinClock.v);
                const mod = Simulator.getModuleByKey('ledBar');
                Simulator.setAnimator(mod, mod.id + '_' + pinStr, level.v);
                const lebBarIndex = Math.round(level.v);
                if (lebBarIndex === 0) {
                    ledBarReset(_this.v.members.pinClock.v);
                } else if (lebBarIndex - 1 >= 0) {
                    colorLedBarsUntil(_this.v.members.pinClock.v, lebBarIndex - 1, _this.v.members.greenToRed.v);
                }
            }, Grove_LED_Bar_t, "setLevel", [rt.floatTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, greenToRed) {
                _this.v.members.greenToRed.v = greenToRed.v;
            }, Grove_LED_Bar_t, "setGreenToRed", [rt.boolTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, index, state) {
                colorSingleLedBar(_this.v.members.pinClock.v, index.v, _this.v.members.greenToRed.v, state.v);
            }, Grove_LED_Bar_t, "setLed", [rt.intTypeLiteral, rt.boolTypeLiteral], rt.voidTypeLiteral);
        }
    },
    "SeeedOLED.h": {
        load: function (rt) {

            const SeeedOled = rt.newClass("SeeedOled", []);

            rt.SeeedOled = {
                display: [],
                pos_x: 0,
                pos_y: 0
            };

            rt.regFunc(function (rt, _this, icon, x, y) {
                rt.SeeedOled.pos_x = x.v;
                rt.SeeedOled.pos_y = y.v;
                let iconArray = []
                for (var i = 0; i < icon.v.target.length; i++) {
                    iconArray.push(icon.v.target[i].v)
                }
                setChar(rt.SeeedOled.pos_x, rt.SeeedOled.pos_y, iconArray)
            }, "global", "SeeedOled_drawIcon", [rt.arrayPointerType(rt.unsignedcharTypeLiteral), rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            var convertToChar = function (c) {
                charArray = []
                for (let i = 0; i < 8; i++) {
                    charArray.push(("00000000" + c[i].toString(2)).substr(-8));
                }
                for (let i = 0; i < 3; i++) {
                    charArray = charArray.map((val, index) => charArray.map(row => row[index]).reverse())
                }
                return charArray;
            };
            var setChar = function (x, y, char) {
                let index = y * 128 + x;
                for (var i = 0; i < 8; i++) {
                    let line = convertToChar(char)[i];
                    for (var j = 0; j < 8; j++) {
                        if (rt.SeeedOled.display[index + j] != line[j]) {
                            rt.SeeedOled.display[index + j] = line[j];
                            $(".oled-block").eq(index + j).css("background-color", (rt.SeeedOled.display[index + j] == '1' ? "#caf9ff" : "#000000"));
                        }
                    }
                    index += 128;
                }
            };
            var sendData = function (data) {
                let strChar = ("00000000" + data.toString(2)).substr(-8).split('').reverse().join('');
                for (let i = 0; i < 8; i++) {
                    let index = (rt.SeeedOled.pos_y + i) * 128 + rt.SeeedOled.pos_x;
                    if (rt.SeeedOled.display[index] != strChar[i]) {
                        rt.SeeedOled.display[index] = strChar[i];
                        $(".oled-block").eq(index).css("background-color", (rt.SeeedOled.display[index] == '1' ? "#caf9ff" : "#000000"));
                    }
                }
            };

            rt.regFunc(function (rt, _this) {
                html = '';
                for (let y = 0; y < 65; y++) {
                    html += '<div class=row>';
                    for (let x = 0; x < 128; x++) {
                        let index = y * 128 + x;
                        rt.SeeedOled.display.push('0');
                        html += '<div class="oled-block" style="background-color:' + (rt.SeeedOled.display[index] == '1' ? "#00bfff" : "#000000") + ';"></div>';
                    }
                    html += "</div>";
                }
                $('#oled_value').html(html);
            }, SeeedOled, "init", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) { }, SeeedOled, "setPageMode", [], rt.voidTypeLiteral);
            rt.regFunc(function (rt, _this) { }, SeeedOled, "setNormalDisplay", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x, y) {
                rt.SeeedOled.pos_x = x.v;
                rt.SeeedOled.pos_y = y.v;
            }, SeeedOled, "setTextXY", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, str) {
                let myString = Simulator.getStringFromInterpretor(str);
                for (let i = 0; i < myString.length; i++) {
                    let x = 8 * (rt.SeeedOled.pos_y + i) + 1;
                    let y = 8 * rt.SeeedOled.pos_x + 1;
                    if (ALPHABET_8X8[myString[i]]) {
                        setChar(x, y, ALPHABET_8X8[myString[i]]);
                    }
                }
            }, SeeedOled, "putString", ['?'], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                for (let i = 0; i < rt.SeeedOled.display.length; i++) {
                    if (rt.SeeedOled.display[i] == "1") {
                        rt.SeeedOled.display[i] = "0";
                        $(".oled-block").eq(i).css("background-color", "#000000");
                    }
                }
            }, SeeedOled, "clearDisplay", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, command) {
                sendData(command.v);
            }, SeeedOled, "sendData", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, bitmap, size) {
                for (let i = 0; i < size.v; i++) {
                    rt.SeeedOled.pos_x = i - 128 * parseInt(i / 128);
                    rt.SeeedOled.pos_y = 8 * parseInt(i / 128);
                    if (bitmap.v.target[i].v != 0) {
                        sendData(bitmap.v.target[i].v);
                    }
                }
            }, SeeedOled, "drawBitmap", [rt.arrayPointerType(rt.unsignedcharTypeLiteral), rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);
        }
    },
    "Adafruit_SGP30.h": {
        load: function (rt) { }
    },
    "SHT31.h": {
        load: function (rt) { }
    },
    "Adafruit_BMP280_I2C.h": {
        load: function (rt) { }
    },
    "MutichannelGasSensor.h": {
        load: function (rt) { }
    },
    "SCD30.h": {
        load: function (rt) { }
    },
    "TH02_dev.h": {
        load: function (rt) {

            const TH02_dev = rt.newClass("TH02_dev", []);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.boolTypeLiteral, true);
            }, TH02_dev, "begin", [], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.doubleTypeLiteral, Simulator.getSliderValue('th02-temp'));
            }, TH02_dev, "ReadTemperature", [], rt.doubleTypeLiteral);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.doubleTypeLiteral, Simulator.getSliderValue('th02-hum'));
            }, TH02_dev, "ReadHumidity", [], rt.doubleTypeLiteral);
        }
    },
    "Adafruit_SI1145.h": {
        load: function (rt) { }
    },
    "Adafruit_TCS34725.h": {
        load: function (rt) { }
    },
    "paj7620.h": {
        load: function (rt) { }
    },
    "Seeed_HM330X.h": {

        load: function (rt) {

            const HM330X = rt.newClass("HM330X", []);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.boolTypeLiteral, false);
            }, HM330X, "init", [], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this, data) {
                switch (data.v) {
                    case 5:
                        return rt.val(rt.doubleTypeLiteral, Simulator.getSliderValue('hm330x', suffix = '_pm1'));
                    case 6:
                        return rt.val(rt.doubleTypeLiteral, Simulator.getSliderValue('hm330x', suffix = '_pm2_5'));
                    case 7:
                        return rt.val(rt.doubleTypeLiteral, Simulator.getSliderValue('hm330x', suffix = '_pm10'));
                }
            }, "global", "hm330x_measure", [rt.unsignedcharTypeLiteral], rt.doubleTypeLiteral);
        }
    },
    "DS1307.h": {
        load: function (rt) {
        }
    },
    "Air_Quality_Sensor.h": {
        load: function (rt) {

            const AirQualitySensor_t = rt.newClass("AirQualitySensor", [
                {
                    type: rt.intTypeLiteral,
                    name: 'FORCE_SIGNAL'
                }, {
                    type: rt.intTypeLiteral,
                    name: 'HIGH_POLLUTION'
                }, {
                    type: rt.intTypeLiteral,
                    name: 'LOW_POLLUTION'
                }, {
                    type: rt.intTypeLiteral,
                    name: 'FRESH_AIR'
                }, {
                    type: rt.unsignedcharTypeLiteral,
                    name: '_pin'
                }, {
                    type: rt.intTypeLiteral,
                    name: '_lastVoltage'
                }, {
                    type: rt.intTypeLiteral,
                    name: '_currentVoltage'
                }, {
                    type: rt.intTypeLiteral,
                    name: '_standardVoltage'
                }, {
                    type: rt.intTypeLiteral,
                    name: '_voltageSum'
                }, {
                    type: rt.intTypeLiteral,
                    name: '_volSumCount'
                }, {
                    type: rt.intTypeLiteral,
                    name: '_lastStdVolUpdated'
                }
            ]);

            const millis = function (rt, _this) {
                return rt.getFunc("global", "millis", [])(rt, _this).v;
            };

            const analogRead = function (members) {
                return Simulator.getSliderValue('airQuality_A' + (members._pin.v - 14));
            };

            rt.regFunc(function (rt, _this, pin) {
                _this.v.members._pin.v = pin.v;
                _this.v.members.FORCE_SIGNAL.v = 0;
                _this.v.members.HIGH_POLLUTION.v = 1;
                _this.v.members.LOW_POLLUTION.v = 2;
                _this.v.members.FRESH_AIR.v = 3;
                _this.v.members._voltageSum.v = 0;
                _this.v.members._volSumCount.v = 0;
            }, AirQualitySensor_t, "__init__", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const initVoltage = analogRead(_this.v.members);
                if (10 < initVoltage && initVoltage < 798) {
                    _this.v.members._currentVoltage.v = initVoltage;
                    _this.v.members._lastVoltage.v = initVoltage;
                    _this.v.members._standardVoltage.v = initVoltage;
                    _this.v.members._lastStdVolUpdated.v = millis(rt, _this);
                    return rt.val(rt.boolTypeLiteral, true);
                } else {
                    return rt.val(rt.boolTypeLiteral, false);
                }
            }, AirQualitySensor_t, "init", [], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this.v.members._lastVoltage.v = _this.v.members._currentVoltage.v;
                _this.v.members._currentVoltage.v = analogRead(_this.v.members);
                _this.v.members._voltageSum.v += _this.v.members._currentVoltage.v;
                _this.v.members._volSumCount.v += 1;
                updateStandardVoltage(rt, _this);
                const diff_lv = _this.v.members._currentVoltage.v - _this.v.members._lastVoltage.v;
                const _cv = _this.v.members._currentVoltage.v;
                const _diff_sv = _this.v.members._currentVoltage.v - _this.v.members._standardVoltage.v;
                if (diff_lv > 400 || _cv > 700) {
                    return rt.val(rt.intTypeLiteral, _this.v.members.FORCE_SIGNAL.v);
                } else if ((diff_lv > 400 && _cv < 700) || _diff_sv > 150) {
                    return rt.val(rt.intTypeLiteral, _this.v.members.HIGH_POLLUTION.v);
                } else if ((diff_lv > 200 && _cv < 700) || _diff_sv > 50) {
                    return rt.val(rt.intTypeLiteral, _this.v.members.LOW_POLLUTION.v);
                } else {
                    return rt.val(rt.intTypeLiteral, _this.v.members.FRESH_AIR.v);
                }
            }, AirQualitySensor_t, "slope", [], rt.intTypeLiteral);

            const updateStandardVoltage = function (rt, _this) {
                if (millis(rt, _this) - _this.v.members._lastStdVolUpdated.v > 500000) {
                    _this.v.members._standardVoltage.v = _this.v.members._voltageSum.v / _this.v.members._volSumCount.v;
                    _this.v.members._lastStdVolUpdated.v = millis(rt, _this);
                    _this.v.members._voltageSum.v = 0;
                    _this.v.members._volSumCount.v = 0;
                }
            };
            rt.regFunc(updateStandardVoltage, AirQualitySensor_t, "updateStandardVoltage", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                // TO DO: check if library do the same with sensor ...
                // return rt.val(rt.intTypeLiteral, _this.v.members._currentVoltage.v); from Air_Quality_Sensor.cpp
                return rt.val(rt.intTypeLiteral, analogRead(_this.v.members));
            }, AirQualitySensor_t, "getValue", [], rt.doubleTypeLiteral);

        }
    },
    "High_Temp.h": {
        load: function (rt) {

            const HighTemp = rt.newClass("HighTemp", [{
                type: rt.unsignedcharTypeLiteral,
                name: 'pinRoom'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'pinTemp'
            }]);

            rt.regFunc(function (rt, _this, pinRoom, pinTemp) {
                _this.v.members.pinTemp.v = pinTemp.v;
                _this.v.members.pinRoom.v = pinRoom.v;
            }, HighTemp, "__init__", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const pinName_room = 'A' + (_this.v.members.pinRoom.v - 100);
                const duty_room = Simulator.getSliderValue('highTemp-room_' + pinName_room);
                _this.v.members.roomTemp = Simulator.Mosaic.grove_analog.calculs.getRoomTemp(duty_room);
                return rt.val(rt.boolTypeLiteral, true);
            }, HighTemp, "begin", [], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const pinName_thmc = 'A' + (_this.v.members.pinTemp.v - 100);
                const duty_thmc = Simulator.getSliderValue('highTemp-thmc_' + pinName_thmc);
                const thmc = Simulator.Mosaic.grove_analog.calculs.getThmcTemp(duty_thmc, _this.v.members.roomTemp);
                return rt.val(rt.doubleTypeLiteral, thmc);
            }, HighTemp, "getThmc", [], rt.doubleTypeLiteral);
        }
    },
    "DHT.h": {
        load: function (rt) {

            const DHT = rt.newClass("DHT", [{
                type: rt.unsignedcharTypeLiteral,
                name: "pin"
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: "type"
            }]);

            rt.defVar("DHT11", rt.unsignedcharTypeLiteral, rt.val(rt.unsignedcharTypeLiteral, 0));
            rt.defVar("DHT22", rt.unsignedcharTypeLiteral, rt.val(rt.unsignedcharTypeLiteral, 1));

            rt.regFunc(function (rt, _this, pin, type) {
                _this.v.members.pin.v = pin.v;
                _this.v.members.type.v = type.v;
            }, DHT, "__init__", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.boolTypeLiteral, true);
            }, DHT, "begin", [], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const pinStr = Simulator.getPinString(_this.v.members.pin.v);
                const module = Simulator.pinList.find(module => module.pin == pinStr);
                if (module) {
                    return rt.val(rt.doubleTypeLiteral, $("#" + module.id.replace('-hum', '-temp') + '_slider').slider('option', 'value'));
                }
            }, DHT, "readTemperature", [], rt.doubleTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const pinStr = Simulator.getPinString(_this.v.members.pin.v);
                const module = Simulator.pinList.find(module => module.pin == pinStr);
                if (module) {
                    return rt.val(rt.doubleTypeLiteral, $("#" + module.id.replace('-temp', '-hum') + '_slider').slider('option', 'value'));
                }
            }, DHT, "readHumidity", [], rt.doubleTypeLiteral);
        }
    },
    "Adafruit_TCS34725.h": {
        load: function (rt) {

            const Adafruit_TCS34725 = rt.newClass("Adafruit_TCS34725", []);

            rt.regFunc(function (rt, _this) {
                $("#colorSensor").find(".subtitle-module").html('I2C (0x29)');
                return rt.val(rt.boolTypeLiteral, true);
            }, Adafruit_TCS34725, "begin", [], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this, pointer_r, pointer_g, pointer_b, pointer_clear) {
                const r = Simulator.getSliderValue('colorSensor', '_r');
                const g = Simulator.getSliderValue('colorSensor', '_g');
                const b = Simulator.getSliderValue('colorSensor', '_b');
                const args = rt.interp.currentNode.args;
                Simulator.setVariable(rt, args[0], rt.val(rt.unsignedcharTypeLiteral, r));
                Simulator.setVariable(rt, args[1], rt.val(rt.unsignedcharTypeLiteral, g));
                Simulator.setVariable(rt, args[2], rt.val(rt.unsignedcharTypeLiteral, b));
                Simulator.setVariable(rt, args[3], rt.val(rt.unsignedcharTypeLiteral, 1));
            }, Adafruit_TCS34725, "getRawData", [rt.normalPointerType(rt.unsignedcharTypeLiteral), rt.normalPointerType(rt.unsignedcharTypeLiteral), rt.normalPointerType(rt.unsignedcharTypeLiteral), rt.normalPointerType(rt.unsignedcharTypeLiteral)], rt.floatTypeLiteral);

            rt.regFunc(function (rt, _this, r, g, b) {
                return rt.val(rt.floatTypeLiteral, 0);
            }, Adafruit_TCS34725, "calculateColorTemperature", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.floatTypeLiteral);

            rt.regFunc(function (rt, _this, r, g, b) {
                return rt.val(rt.floatTypeLiteral, 0);
            }, Adafruit_TCS34725, "calculateLux", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.floatTypeLiteral);

            rt.regFunc(function (rt, _this, state) {

            }, Adafruit_TCS34725, "setInterrupt", [rt.boolTypeLiteral], rt.voidTypeLiteral);
        }
    },
    "Servo.h": {
        load: function (rt) {

            const Servo = rt.newClass("Servo", [{
                type: rt.unsignedcharTypeLiteral,
                name: "pin"
            }]);

            rt.regFunc(function (rt, _this, pin) {
                _this.v.members.pin.v = pin.v;
            }, Servo, "attach", [rt.intTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, angle) {
                if (angle.v > 180 || angle.v < 0) {
                    UIManager.showErrorMessage('error-message', 'L\'angle du servomoteur doit être compris entre 0 et 180');
                } else {
                    const analog_pins = { 14: 'A0', 15: 'A1', 16: 'A2', 17: 'A3', 18: 'A4', 19: 'A5' }
                    const module = Simulator.pinList.find(module => (module.pin == _this.v.members.pin.v || module.pin == analog_pins[_this.v.members.pin.v]));
                    if (module) {
                        if (/continuousServo/.test(module.id)) {
                            const mod = Simulator.getModuleByKey('continuousServo')
                            Simulator.setAnimator(mod, module.id, angle.v);
                        } else {
                            const mod = Simulator.getModuleByKey('servo')
                            Simulator.setAnimator(mod, module.id, angle.v);
                        }
                    }

                }
            }, Servo, "write", [rt.doubleTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const module = Simulator.pinList.find(module => module.pin === _this.v.members.pin.v);
                if (module) {
                    $('#' + module.id + '_value').html("0");
                    $('#' + module.id + '_anim').css('animation', 'rotation-forward 0s infinite linear');
                    $('#' + module.id + '_anim').css('transform', 'rotate(0deg)');
                }
            }, Servo, "detach", [], rt.voidTypeLiteral);

        }
    },
    "Ultrasonic.h": {
        load: function (rt) {

            const Ultrasonic_t = rt.newClass("Ultrasonic", [{
                type: rt.unsignedcharTypeLiteral,
                name: 'pin'
            }]);

            rt.regFunc(function (rt, _this, pin) {
                _this.v.members.pin.v = pin.v;
            }, Ultrasonic_t, "__init__", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const pinStr = Simulator.getPinString(_this.v.members.pin.v);
                const distance = $('#ultrasonic_' + pinStr + '_slider_d').slider('option', 'value') / 29 / 2;
                return rt.val(rt.longTypeLiteral, distance);
            }, Ultrasonic_t, "MeasureInCentimeters", [], rt.longTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const pinStr = Simulator.getPinString(_this.v.members.pin.v);
                const distance = $('#ultrasonic_' + pinStr + '_slider_d').slider('option', 'value') / 29 / 2;
                return rt.val(rt.longTypeLiteral, distance / 2.54);
            }, Ultrasonic_t, "MeasureInInches", [], rt.longTypeLiteral);
        }
    },
    "ChainableLED.h": {
        load: function (rt) {

            const ChainableLED_t = rt.newClass("ChainableLED", [{
                type: rt.unsignedcharTypeLiteral,
                name: 'clk'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'data'
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: 'n'
            }]);

            rt.regFunc(function (rt, _this, clk, data, n) {
                _this.v.members.clk.v = clk.v;
                _this.v.members.data.v = data.v;
                _this.v.members.n.v = n.v;
                const pinCIN = Simulator.getPinString(_this.v.members.clk.v, true);
                const pinDIN = Simulator.getPinString(_this.v.members.data.v, true);
                for (var i = 0; i < _this.v.members.n.v; i++) {
                    const subtitle = pinCIN + ' / ' + pinDIN + ' - LED ' + i;
                    $("#RGBLed_" + _this.v.members.data.v + '-' + i).find(".subtitle-module").html(subtitle);
                }
            }, ChainableLED_t, "__init__", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const mod = Simulator.getModuleByKey("RGBLed");
                Simulator.setAnimator(mod, 'RGBLed_' + _this.v.members.data.v + '-' + _this.v.members.n.v, [0, 0, 0]);
            }, ChainableLED_t, "init", [], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this, led, r, g, b) {
                const mod = Simulator.getModuleByKey("RGBLed");
                Simulator.setAnimator(mod, mod.id + '_' + _this.v.members.clk.v + '-' + led.v, [r.v, g.v, b.v]);
            }, ChainableLED_t, "setColorRGB", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);
        }
    },
    'SeeedGroveMP3.h': {
        load: function (rt) {
            const MP3Player = rt.newClass("SeeedGroveMP3", []);

            const addPlayerBtn = function (mod, btn) {
                const player_btn = document.getElementById("mp3_player_btn");
                if (!player_btn) {
                    const parentElement = document.querySelector("#" + mod.id + " > div.module-body.body-output > div.module-value");
                    const iconElement = document.createElement("i");
                    iconElement.id = "mp3_player_btn";
                    iconElement.className = "me-1 fa-solid " + btn;
                    const firstChild = parentElement.firstChild;
                    parentElement.insertBefore(iconElement, firstChild);
                } else {
                    const current_btn_class = player_btn.classList[player_btn.classList.length - 1];
                    player_btn.classList.remove(current_btn_class);
                    player_btn.classList.add(btn);
                }
            };

            rt.regFunc(function (rt, _this) {
                const mod = Simulator.getModuleByKey("groveMP3");
                $('#' + mod.id + '_value').text('PLAY')
                addPlayerBtn(mod, "fa-play");
            }, MP3Player, "init", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const mod = Simulator.getModuleByKey("groveMP3");
                const player_btn = document.getElementById("mp3_player_btn");
                if (player_btn.classList.contains('fa-play')) {
                    $('#' + mod.id + '_value').text('PAUSE');
                    addPlayerBtn(mod, "fa-pause");
                } else {
                    $('#' + mod.id + '_value').text('PLAY');
                    addPlayerBtn(mod, "fa-play");
                }
            }, MP3Player, "pause_or_play", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                const mod = Simulator.getModuleByKey("groveMP3");
                addPlayerBtn(mod, "fa-forward");
                $('#' + mod.id + '_value').text('NEXT')
                setTimeout(function () {
                    addPlayerBtn(mod, "fa-play");
                    $('#' + mod.id + '_value').text('PLAY')
                }, 1000);
            }, MP3Player, "next", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) { }, MP3Player, "volume", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) { }, MP3Player, "getVolume", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) { }, MP3Player, "getAllSong", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) { }, MP3Player, "playSDSong", ['?'], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) { }, MP3Player, "playSDDirectorySong", ['?'], rt.voidTypeLiteral);
        }
    },
    "OneWire.h": {
        load: function (rt) {

            const OneWire_t = rt.newClass("OneWire", [{
                type: rt.unsignedcharTypeLiteral,
                name: "pin"
            }]);

            rt.regFunc(function (rt, _this, pin) {
                _this.v.members.pin.v = pin.v;
            }, OneWire_t, "__init__", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, OneWire_t, "begin", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, OneWire_t, "reset", [], rt.unsignedcharTypeLiteral);

            rt.regFunc(function (rt, _this, v) {
            }, OneWire_t, "write_bit", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, OneWire_t, "read_bit", [], rt.unsignedcharTypeLiteral);

            rt.regFunc(function (rt, _this, v, power) {
            }, OneWire_t, "write", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, buf, count, power) {
            }, OneWire_t, "write_bytes", [rt.arrayPointerType(rt.unsignedcharTypeLiteral), rt.unsignedshortTypeLiteral, rt.boolTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, OneWire_t, "read", [], rt.unsignedcharTypeLiteral);

            rt.regFunc(function (rt, _this, buf, count) {
            }, OneWire_t, "read_bytes", [rt.arrayPointerType(rt.unsignedcharTypeLiteral), rt.unsignedshortTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, rom) {
            }, OneWire_t, "select", [rt.arrayPointerType(rt.unsignedcharTypeLiteral)], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, OneWire_t, "skip", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, OneWire_t, "depower", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
            }, OneWire_t, "reset_search", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, family_code) {
            }, OneWire_t, "target_search", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, newAddr, search_mode) {
            }, OneWire_t, "search", [rt.arrayPointerType(rt.unsignedcharTypeLiteral), rt.boolTypeLiteral], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this, addr, len) {
            }, OneWire_t, "crc8", [rt.arrayPointerType(rt.unsignedcharTypeLiteral), rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, pin) {
                const pinStr = Simulator.getPinString(pin.v)
                const temp = $('#ds18x20_' + pinStr + '_slider').slider('option', 'value')
                return rt.val(rt.floatTypeLiteral, temp);
            }, "global", "ds18b20_readTemperature", [rt.intTypeLiteral], rt.floatTypeLiteral);
        }
    },
    "ArduinoGraphics.h": {
        load: function (rt) {
            const Font_t = rt.newClass("Font", []);
            rt.defVar("Font_5x7", Font_t, rt.val(Font_t, ALPHABET_5X7));

            rt.defVar("SCROLL_LEFT", rt.unsignedintTypeLiteral, rt.val(rt.unsignedintTypeLiteral, 0));
            rt.defVar("SCROLL_RIGHT", rt.unsignedintTypeLiteral, rt.val(rt.unsignedintTypeLiteral, 1));

            const ArduinoGraphics_t = rt.newClass("ArduinoGraphics", [], ["Print"]);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.intTypeLiteral, _this.width || 0);
            }, ArduinoGraphics_t, "width", [], rt.intTypeLiteral);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.intTypeLiteral, _this.height || 0);
            }, ArduinoGraphics_t, "height", [], rt.intTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this._drawing = true;

                if (_this._beginDraw) {
                    _this._beginDraw();
                }
            }, ArduinoGraphics_t, "beginDraw", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this._drawing = false;

                if (_this._endDraw) {
                    _this._endDraw();
                }
            }, ArduinoGraphics_t, "endDraw", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, r, g, b) {
                _this.bg = { r: r.v, g: g.v, b: b.v };
            }, ArduinoGraphics_t, "background", [
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, luma) {
                _this.bg = { r: luma.v, g: luma.v, b: luma.v };
            }, ArduinoGraphics_t, "background", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, r, g, b) {
                _this.stroke = { r: r.v, g: g.v, b: b.v, on: (r.v || g.v || b.v) ? 1 : 0 };
            }, ArduinoGraphics_t, "stroke", [
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, value) {
                const c = value.v >>> 0;
                const r = (c >> 16) & 0xff;
                const g = (c >> 8) & 0xff;
                const b = c & 0xff;
                _this.stroke = { r, g, b, on: c ? 1 : 0 };
            }, ArduinoGraphics_t, "stroke", [rt.intTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this.stroke = { r: 0, g: 0, b: 0, on: 0 };
            }, ArduinoGraphics_t, "noStroke", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, r, g, b) {
                _this.fill = { r: r.v, g: g.v, b: b.v, on: (r.v || g.v || b.v) ? 1 : 0 };
            }, ArduinoGraphics_t, "fill", [
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, luma) {
                _this.fill = { r: luma.v, g: luma.v, b: luma.v, on: luma.v ? 1 : 0 };
            }, ArduinoGraphics_t, "fill", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                _this.fill = { r: 0, g: 0, b: 0, on: 0 };
            }, ArduinoGraphics_t, "noFill", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x, y) {
                const strokeOn = _this.stroke ? _this.stroke.on : 1;
                if (_this.setPixel) _this.setPixel(x.v, y.v, strokeOn);
            }, ArduinoGraphics_t, "point", [rt.intTypeLiteral, rt.intTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x1, y1, x2, y2) {
                let ax = x1.v;
                let ay = y1.v;
                const bx = x2.v;
                const by = y2.v;

                const dx = Math.abs(bx - ax);
                const sx = ax < bx ? 1 : -1;
                const dy = -Math.abs(by - ay);
                const sy = ay < by ? 1 : -1;
                let err = dx + dy;

                const strokeOn = _this.stroke ? _this.stroke.on : 1;

                while (true) {
                    if (_this.setPixel) _this.setPixel(ax, ay, strokeOn);
                    if (ax === bx && ay === by) break;

                    const e2 = 2 * err;
                    if (e2 >= dy) {
                        err += dy;
                        ax += sx;
                    }
                    if (e2 <= dx) {
                        err += dx;
                        ay += sy;
                    }
                }
            }, ArduinoGraphics_t, "line", [
                rt.intTypeLiteral,
                rt.intTypeLiteral,
                rt.intTypeLiteral,
                rt.intTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x, y, w, h) {
                const x0 = x.v;
                const y0 = y.v;
                const x1 = x0 + w.v - 1;
                const y1 = y0 + h.v - 1;

                const strokeOn = _this.stroke ? _this.stroke.on : 1;
                const fillOn = _this.fill ? _this.fill.on : 0;

                for (let px = x0; px <= x1; px++) {
                    for (let py = y0; py <= y1; py++) {
                        const border = px === x0 || px === x1 || py === y0 || py === y1;
                        const val = border ? strokeOn : fillOn;
                        if (_this.setPixel && val) _this.setPixel(px, py, val);
                    }
                }
            }, ArduinoGraphics_t, "rect", [
                rt.intTypeLiteral,
                rt.intTypeLiteral,
                rt.intTypeLiteral,
                rt.intTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, cx, cy, diam) {
                const strokeOn = _this.stroke ? _this.stroke.on : 1;
                let r = Math.floor(diam.v / 2);
                let x = 0;
                let y = r;
                let d = 3 - 2 * r;

                const plot8 = (px, py) => {
                    const points = [
                        [px, py], [-px, py], [px, -py], [-px, -py],
                        [py, px], [-py, px], [py, -px], [-py, -px]
                    ];

                    for (const [ox, oy] of points) {
                        if (_this.setPixel) _this.setPixel(cx.v + ox, cy.v + oy, strokeOn);
                    }
                };

                while (y >= x) {
                    plot8(x, y);
                    x++;

                    if (d > 0) {
                        y--;
                        d += 4 * (x - y) + 10;
                    } else {
                        d += 4 * x + 6;
                    }
                }
            }, ArduinoGraphics_t, "circle", [
                rt.intTypeLiteral,
                rt.intTypeLiteral,
                rt.intTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, font) {
                _this.font = font.v;
            }, ArduinoGraphics_t, "textFont", [Font_t], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, speed) {
                _this.scrollSpeed = speed.v;
            }, ArduinoGraphics_t, "textScrollSpeed", [rt.intTypeLiteral], rt.voidTypeLiteral);

            function beginTextColor32(rt, _this, x, y, color) {
                const c = color.v >>> 0;

                const r = (c >> 16) & 0xff;
                const g = (c >> 8) & 0xff;
                const b = c & 0xff;

                _this.textCursor = { x: x.v, y: y.v };
                _this.stroke = {
                    r,
                    g,
                    b,
                    on: c ? 1 : 0
                };
                _this.textBuffer = "";
            }

            rt.regFunc(beginTextColor32, ArduinoGraphics_t, "beginText", [
                rt.intTypeLiteral,
                rt.intTypeLiteral,
                rt.unsignedlongTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, x, y, r, g, b) {
                _this.textCursor = { x: x.v, y: y.v };
                _this.stroke = {
                    r: r.v,
                    g: g.v,
                    b: b.v,
                    on: (r.v || g.v || b.v) ? 1 : 0
                };
                _this.textBuffer = "";
            }, ArduinoGraphics_t, "beginText", [
                rt.intTypeLiteral,
                rt.intTypeLiteral,
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral,
                rt.unsignedcharTypeLiteral
            ], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, direction) {
                _this.textDirection = direction ? direction.v : 0;
                _this._drawing = false;
                if (_this.renderText) {
                    _this.renderText();
                }
            }, ArduinoGraphics_t, "endText", [rt.unsignedintTypeLiteral], rt.voidTypeLiteral);

            const graphicsWrite = function (rt, _this, data) {
                let string = "";

                if (rt.isCharType && rt.isCharType(data.t)) {
                    string = String.fromCharCode(data.v);
                } else if (rt.isStringType && rt.isStringType(data)) {
                    string = rt.charArray_getJSString(data);
                } else if (rt.isStringClass && rt.isStringClass(data)) {
                    string = rt.String_getJSString(data);
                } else if (data && data.v !== undefined) {
                    string = String.fromCharCode(data.v & 0xff);
                } else {
                    string = String(data);
                }

                string = string.replace(/[\r\n]/g, "");

                _this.textBuffer = (_this.textBuffer || "") + string;
                return rt.val(rt.intTypeLiteral, string.length);
            };

            rt.regFunc(graphicsWrite, ArduinoGraphics_t, "write", ["?"], rt.intTypeLiteral);
        }
    },

    // MLX90621 thermal camera (4 x 16 pixels): random frames drawn in the mosaic module "mlx90621"
    // (Simulator.Mosaic.grove.mlx90621, shared with the ESP32 simulator)
    "MLX90621.h": {
        load: function (rt) {
            const I = rt.intTypeLiteral, D = rt.doubleTypeLiteral, B = rt.boolTypeLiteral, V = rt.voidTypeLiteral;
            const camera = Simulator.Mosaic.grove.mlx90621;
            const MLX90621_t = rt.newClass("MLX90621", []);
            ['RATE_512HZ', 'RATE_256HZ', 'RATE_128HZ', 'RATE_64HZ', 'RATE_32HZ', 'RATE_16HZ', 'RATE_8HZ', 'RATE_4HZ',
                'RATE_2HZ', 'RATE_1HZ', 'RATE_0_5HZ'].forEach((name, i) => rt.defVar(name, I, rt.val(I, 15 - i)));
            ['RES_15bit', 'RES_16bit', 'RES_17bit', 'RES_18bit'].forEach((name, i) => rt.defVar(name, I, rt.val(I, i)));
            let frame = null;
            const measure = () => {
                frame = camera.randomFrame();
                camera.render(frame);
            };
            rt.regFunc(() => { }, MLX90621_t, "setRefreshRate", [I], V);
            rt.regFunc(() => { }, MLX90621_t, "setResolution", [I], V);
            rt.regFunc(() => { }, MLX90621_t, "setEmissivity", [D], V);
            rt.regFunc(() => { frame = null; camera.render([[0]]); }, MLX90621_t, "initialize", [], V);
            rt.regFunc(() => { measure(); }, MLX90621_t, "measure", [B], V);
            // Pixels by column, as the library: index = column * 4 + row
            rt.regFunc((rt, _this, index) => {
                if (!frame) measure();
                const col = Math.floor(index.v / camera.ROWS), row = index.v % camera.ROWS;
                return rt.val(D, frame[row] && frame[row][col] !== undefined ? frame[row][col] : 0);
            }, MLX90621_t, "getTemperature", [I], D);
        }
    },
    // Modulino (Arduino Plug and Make Kit): sensors read the mosaic sliders, outputs update the mosaic modules
    // (Simulator.Mosaic.specific.definitions, ids "modulino-...")
    "Modulino.h": {
        load: function (rt) {
            const B = rt.boolTypeLiteral, I = rt.intTypeLiteral, D = rt.doubleTypeLiteral, V = rt.voidTypeLiteral;
            const bool = (value) => rt.val(B, !!value);
            const double = (value) => rt.val(D, Number(value) || 0);
            const newModule = (name) => {
                const type = rt.newClass(name, []);
                rt.regFunc(() => bool(true), type, "begin", [], B);
                return type;
            };

            const ModulinoClass_t = rt.newClass("ModulinoClass", []);
            rt.regFunc(() => { }, ModulinoClass_t, "begin", [], V);
            rt.defVar("Modulino", ModulinoClass_t, { t: ModulinoClass_t, v: { members: {} }, left: false });

            // Buttons: A, B, C held with the mouse in the mosaic
            const Buttons_t = newModule("ModulinoButtons");
            rt.regFunc(() => bool(true), Buttons_t, "update", [], B);
            rt.regFunc((rt, _this, index) => bool(Simulator.getSliderValue('modulino-button' + 'ABC'.charAt(index.v))), Buttons_t, "isPressed", [I], B);
            rt.regFunc((rt, _this, a, b, c) => {
                $('#modulino-buttonsLeds_value').html(Simulator.Mosaic.specific.modulinoButtonsLeds([a.v, b.v, c.v]));
            }, Buttons_t, "setLeds", [B, B, B], V);

            // Buzzer
            const Buzzer_t = newModule("ModulinoBuzzer");
            const buzzerDisplay = (frequency) => {
                $('#modulino-buzzer_value').html(frequency ? frequency + ' Hz' : 'OFF');
                $('#modulino-buzzer_anim').css('opacity', frequency ? 1 : 0);
            };
            rt.regFunc(async (rt, _this, frequency, duration) => {
                buzzerDisplay(frequency.v);
                await Simulator.music.startAudio();
                await Simulator.music.pitch(frequency.v, duration.v);
                buzzerDisplay(0);
            }, Buzzer_t, "tone", [D, D], V);
            rt.regFunc(() => {
                Simulator.music.stop();
                buzzerDisplay(0);
            }, Buzzer_t, "noTone", [], V);

            // Pixels: 8 LEDs, the color is displayed on show()
            const Pixels_t = newModule("ModulinoPixels");
            const pixels = new Array(8).fill('#000000');
            const pixelsShow = () => {
                if (!$('#modulino-pixels_value .neopixel-block').length) {
                    $('#modulino-pixels_value').html('<div class="modulino-pixels">' + pixels.map(() => '<div class="modulino-pixel"></div>').join('') + '</div>');
                }
                pixels.forEach((color, i) => $('#modulino-pixels_value .modulino-pixel').eq(i).css({
                    'background-color': color,
                    'box-shadow': color === '#000000' ? '' : '0 0 8px ' + color
                }));
            };
            rt.regFunc((rt, _this, index, r, g, b, brightness) => {
                if (index.v < 0 || index.v > 7) return;
                // brightness 0-100 %: the color is darkened accordingly, a lit LED staying clearly visible
                const level = Math.max(0, Math.min(100, brightness.v)) / 100;
                const k = 0.7 + 0.3 * level;
                pixels[index.v] = (r.v || g.v || b.v) && level ? `rgb(${Math.round(r.v * k)}, ${Math.round(g.v * k)}, ${Math.round(b.v * k)})` : '#000000';
            }, Pixels_t, "set", [I, I, I, I, I], V);
            rt.regFunc(() => { pixels.fill('#000000'); }, Pixels_t, "clear", [], V);
            rt.regFunc((rt, _this, index) => { if (index.v >= 0 && index.v < 8) pixels[index.v] = '#000000'; }, Pixels_t, "clear", [I], V);
            rt.regFunc(() => pixelsShow(), Pixels_t, "show", [], V);

            // Knob: position slider + button held with the mouse
            const Knob_t = newModule("ModulinoKnob");
            rt.regFunc(() => rt.val(I, Math.round(Simulator.getSliderValue('modulino-knob'))), Knob_t, "get", [], I);
            rt.regFunc(() => bool(Simulator.getSliderValue('modulino-knobButton')), Knob_t, "isPressed", [], B);
            rt.regFunc((rt, _this, value) => { Simulator.setSliderValue('modulino-knob', value.v); }, Knob_t, "set", [I], V);

            // Distance (mm)
            const Distance_t = newModule("ModulinoDistance");
            rt.regFunc(() => bool(true), Distance_t, "available", [], B);
            rt.regFunc(() => double(Simulator.getSliderValue('modulino-distance')), Distance_t, "get", [], D);

            // Movement: acceleration (g) and rotation speed (°/s)
            const Movement_t = newModule("ModulinoMovement");
            rt.regFunc(() => rt.val(I, 1), Movement_t, "update", [], I);
            for (const axis of ['X', 'Y', 'Z']) {
                rt.regFunc(() => double(Simulator.getSliderValue('modulino-acceleration', '_' + axis.toLowerCase())), Movement_t, "get" + axis, [], D);
            }
            for (const axis of ['Roll', 'Pitch', 'Yaw']) {
                rt.regFunc(() => double(Simulator.getSliderValue('modulino-rotation', '_' + axis.toLowerCase())), Movement_t, "get" + axis, [], D);
            }

            // Thermo
            const Thermo_t = newModule("ModulinoThermo");
            rt.regFunc(() => double(Simulator.getSliderValue('modulino-temperature')), Thermo_t, "getTemperature", [], D);
            rt.regFunc(() => double(Simulator.getSliderValue('modulino-humidity')), Thermo_t, "getHumidity", [], D);
        }
    },
    "Arduino_LED_Matrix.h": {
        load: function (rt) {
            rt.include("ArduinoGraphics.h");

            const ArduinoLEDMatrix_t = rt.newClass("ArduinoLEDMatrix", [], ["ArduinoGraphics"]);

            // 13 columns on the UNO Q, 12 on the UNO R4 WiFi
            const COLS = INTERFACE_NAME === 'arduinoq' ? 13 : 12;
            const ROWS = 8;

            function createMatrix() {
                return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
            }

            function setLED(x, y, state) {
                const boardSvg = document.getElementById("board-viewer");
                if (!boardSvg) return;

                const doc = boardSvg.contentDocument;
                if (!doc) return;

                const led = doc.querySelector(`#led${y + 1}-${x + 1}_on`);
                if (!led) return;

                led.style.display = state ? "block" : "none";
            }

            function flushMatrix(matrix) {
                if (!matrix) return;

                for (let y = 0; y < ROWS; y++) {
                    for (let x = 0; x < COLS; x++) {
                        setLED(x, y, matrix[y][x]);
                    }
                }
            }

            function readUint32(rt, ptr, index) {
                if (!ptr || !ptr.v) return 0;

                const target = ptr.v.target;
                const position = ptr.v.position || 0;

                if (!target) return 0;

                const elem = target[position + index];
                return elem ? (elem.v >>> 0) : 0;
            }

            function ensureInitialized(_this) {
                _this.width = COLS;
                _this.height = ROWS;

                if (!_this.matrix) {
                    _this.matrix = createMatrix();
                }

                if (!_this.stroke) {
                    _this.stroke = { r: 1, g: 1, b: 1, on: 1 };
                }

                if (!_this.fill) {
                    _this.fill = { r: 0, g: 0, b: 0, on: 0 };
                }

                if (!_this.textBuffer) {
                    _this.textBuffer = "";
                }

                if (!_this.textCursor) {
                    _this.textCursor = { x: 0, y: 1 };
                }

                if (!_this.scrollSpeed) {
                    _this.scrollSpeed = 100;
                }

                _this.setPixel = function (x, y, val) {
                    if (!_this.matrix) _this.matrix = createMatrix();

                    if (x >= 0 && x < COLS && y >= 0 && y < ROWS) {
                        _this.matrix[y][x] = val ? 1 : 0;
                    }
                };

                _this.renderText = function () {
                    if (!_this.matrix) _this.matrix = createMatrix();

                    const text = _this.textBuffer || "";
                    const strokeOn = _this.stroke ? _this.stroke.on : 1;
                    const curY = (_this.textCursor ? _this.textCursor.y : 1) - 1;
                    const direction = _this.textDirection || 0;
                    const speed = _this.scrollSpeed || 100;
                    const font = _this.font || ALPHABET_5X7;

                    function clearInternal() {
                        for (let y = 0; y < ROWS; y++) {
                            _this.matrix[y].fill(0);
                        }
                    }

                    function drawTextAt(offsetX) {
                        clearInternal();

                        let px = offsetX;

                        for (let ci = 0; ci < text.length; ci++) {
                            const ch = text[ci];
                            const glyph = font[ch] || ALPHABET_5X7[ch];

                            if (!glyph) {
                                px += 6;
                                continue;
                            }

                            for (let col = 0; col < glyph.length; col++) {
                                const colBits = glyph[col];

                                for (let row = 0; row < 8; row++) {
                                    if (colBits & (1 << row)) {
                                        const dx = px + col;
                                        const dy = curY + row;

                                        if (dx >= 0 && dx < COLS && dy >= 0 && dy < ROWS) {
                                            _this.matrix[dy][dx] = strokeOn;
                                        }
                                    }
                                }
                            }

                            px += glyph.length + 1;
                        }

                        flushMatrix(_this.matrix);
                    }

                    let totalWidth = 0;

                    for (let ci = 0; ci < text.length; ci++) {
                        const ch = text[ci];
                        const glyph = font[ch] || ALPHABET_5X7[ch];
                        totalWidth += glyph ? glyph.length + 1 : 6;
                    }

                    if (Simulator.intervals['ledMatrixScroll']) {
                        clearInterval(Simulator.intervals['ledMatrixScroll']);
                        Simulator.intervals['ledMatrixScroll'] = null;
                    }

                    if (direction === 0) { // SCROLL_LEFT
                        let offset = COLS;

                        Simulator.intervals['ledMatrixScroll'] = setInterval(function () {
                            drawTextAt(offset);
                            offset--;

                            if (offset < -totalWidth) {
                                clearInterval(Simulator.intervals['ledMatrixScroll']);
                                Simulator.intervals['ledMatrixScroll'] = null;

                                clearInternal();
                                flushMatrix(_this.matrix);
                            }
                        }, speed);
                    } else {
                        drawTextAt(0);
                    }
                };

                _this._beginDraw = function () {
                    ensureInitialized(_this);
                };

                _this._endDraw = function () {
                    ensureInitialized(_this);
                    flushMatrix(_this.matrix);
                };
            }

            rt.regFunc(function (rt, _this) {
                ensureInitialized(_this);

                _this._drawing = false;

                for (let y = 0; y < ROWS; y++) {
                    _this.matrix[y].fill(0);
                }

                flushMatrix(_this.matrix);
            }, ArduinoLEDMatrix_t, "begin", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                ensureInitialized(_this);

                for (let y = 0; y < ROWS; y++) {
                    _this.matrix[y].fill(0);
                }

                if (!_this._drawing) {
                    flushMatrix(_this.matrix);
                }
            }, ArduinoLEDMatrix_t, "clear", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, frame) {
                ensureInitialized(_this);

                // as many 32-bit words as the matrix needs: 3 for 12x8 (UNO R4 WiFi), 4 for 13x8 (UNO Q)
                const words = Math.ceil(ROWS * COLS / 32);
                const bits = [];
                for (let w = 0; w < words; w++) {
                    const word = readUint32(rt, frame, w);
                    for (let i = 0; i < 32; i++) bits.push((word >>> (31 - i)) & 1);
                }

                for (let row = 0; row < ROWS; row++) {
                    for (let col = 0; col < COLS; col++) {
                        _this.matrix[row][col] = bits[row * COLS + col];
                    }
                }

                if (!_this._drawing) {
                    flushMatrix(_this.matrix);
                }
            }, ArduinoLEDMatrix_t, "loadFrame", [
                rt.arrayPointerType(rt.unsignedintTypeLiteral)
            ], rt.voidTypeLiteral);
        }
    },
    "WiFi.h": {
        load: function (rt) {

            const val = (value) => rt.val(rt.unsignedcharTypeLiteral, value);

            rt.include('IPAddress.h');
            rt.include('WiFiTypes.h');

            const WiFi_t = rt.newClass("WiFi", []);
            const IPAddress_t = { name: 'IPAddress', type: 'class' };

            rt.scope[0].variables["WiFi"] = {
                t: WiFi_t,
                v: {
                    members: {
                        _status: rt.readVar("WL_NO_MODULE")
                    }
                },
                left: false
            };

            rt.regFunc(function (rt, _this) {
                return _this.v.members._status;
            }, WiFi_t, "status", [], rt.intTypeLiteral);

            rt.regFunc(function (rt, _this) {
                return rt.String_makeValueFromJSString("2.0.0");
            }, WiFi_t, "firmwareVersion", [], rt.String_t);

            rt.regFunc(function (rt, _this, ssid, password) {
                _this.v.members._ssid = rt.String_makeValueFromJSString(Simulator.getStringFromInterpretor(ssid));
                _this.v.members._password = rt.String_makeValueFromJSString(Simulator.getStringFromInterpretor(password));
                _this.v.members._status = rt.readVar("WL_CONNECTED");
                _this.v.members._ip = rt.val(IPAddress_t, {
                    members: { a: val(192), b: val(168), c: val(1), d: val(10) }
                });
                return _this.v.members._status;
            }, WiFi_t, "begin", ["?"], rt.intTypeLiteral);

            rt.regFunc(function (rt, _this) {
                return _this.v.members._ssid;
            }, WiFi_t, "SSID", [], rt.String_t);

            rt.regFunc(function (rt, _this) {
                return _this.v.members._ip;
            }, WiFi_t, "localIP", [], IPAddress_t);

            rt.regFunc(function (rt, _this) {
                return rt.val(rt.longTypeLiteral, -50);
            }, WiFi_t, "RSSI", [], rt.longTypeLiteral);

            rt.readVar('WiFi').v.members._status = rt.readVar("WL_IDLE_STATUS");

            rt.regFunc(function (rt, _this, ip, dns) {
                _this.v.members._ip = ip;
            }, WiFi_t, "config", [IPAddress_t, IPAddress_t], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, ip, dns, gateway) {
                _this.v.members._ip = ip;
                _this.v.members._gateway = gateway;
            }, WiFi_t, "config", [IPAddress_t, IPAddress_t, IPAddress_t], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, ip, dns, gateway, subnet) {
                _this.v.members._ip = ip;
                _this.v.members._gateway = gateway;
                _this.v.members._subnet = subnet;
            }, WiFi_t, "config", [IPAddress_t, IPAddress_t, IPAddress_t, IPAddress_t], rt.voidTypeLiteral);
        }
    },
    "WiFiTypes.h": {
        load: function (rt) {

            rt.defVar("WL_NO_MODULE", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0xff));

            rt.defVar("WL_IDLE_STATUS", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x00));
            rt.defVar("WL_NO_SSID_AVAIL", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x01));
            rt.defVar("WL_SCAN_COMPLETED", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x02));

            rt.defVar("WL_CONNECTED", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x03));
            rt.defVar("WL_CONNECTION_FAILED", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x04));
            rt.defVar("WL_CONNECTION_LOST", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x05));
            rt.defVar("WL_DISCONNECTED", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x06));

            rt.defVar("WL_AP_LISTENING", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x07));
            rt.defVar("WL_AP_CONNECTED", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x08));
            rt.defVar("WL_AP_FAILED", rt.intTypeLiteral, rt.val(rt.intTypeLiteral, 0x09));
        }
    },
    "IPAddress.h": {
        load: function (rt) {

            const val = (value) => rt.val(rt.unsignedcharTypeLiteral, value);

            const IPAddress_t = rt.newClass("IPAddress", [{
                type: rt.unsignedcharTypeLiteral,
                name: "a",
                initialize(rt, _this) { return val(0) }
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: "b",
                initialize(rt, _this) { return val(0) }
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: "c",
                initialize(rt, _this) { return val(0) }
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: "d",
                initialize(rt, _this) { return val(0) }
            }]);

            rt.defVar("INADDR_NONE", IPAddress_t, rt.val(IPAddress_t, {
                members: { a: val(0), b: val(0), c: val(0), d: val(0) }
            }));

            rt.regFunc(function (rt, _this, a, b, c, d) {
                return {
                    t: IPAddress_t,
                    v: {
                        members: { a: val(a.v), b: val(b.v), c: val(c.v), d: val(d.v) }
                    },
                    left: false
                }
            }, "global", "IPAddress", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral], IPAddress_t);

            const toStringCPP = function (rt, _this) {
                const args = _this.v.members;
                return rt.String_makeValueFromJSString(`${args.a.v}.${args.b.v}.${args.c.v}.${args.d.v}`);
            };
            rt.regFunc(toStringCPP, IPAddress_t, "toStringCPP", [], rt.String_t);

            rt.regFunc(function (rt, _this, str) {
                const parts = rt.String_getJSString(str).split('.').map(v => parseInt(v));
                if (parts.length === 4 && parts.every(v => !isNaN(v))) {
                    _this.v.members.a = val(parts[0]);
                    _this.v.members.b = val(parts[1]);
                    _this.v.members.c = val(parts[2]);
                    _this.v.members.d = val(parts[3]);
                    return rt.val(rt.boolTypeLiteral, true);
                }
                return rt.val(rt.boolTypeLiteral, false);
            }, IPAddress_t, "fromString", [rt.String_t], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this, index) {
                switch (index.v) {
                    case 0: return _this.v.members.a;
                    case 1: return _this.v.members.b;
                    case 2: return _this.v.members.c;
                    case 3: return _this.v.members.d;
                    default: return rt.val(rt.unsignedcharTypeLiteral, 0);
                }
            }, IPAddress_t, "o([])", [rt.unsignedintTypeLiteral], rt.unsignedcharTypeLiteral);

            rt.regFunc(function (rt, _this, other) {
                const a = _this.v.members;
                const b = other.v.members;
                const isEqual = a.a.v === b.a.v && a.b.v === b.b.v && a.c.v === b.c.v && a.d.v === b.d.v;
                return rt.val(rt.boolTypeLiteral, isEqual);
            }, IPAddress_t, "o(==)", [IPAddress_t], rt.boolTypeLiteral);

        }
    },
    "WiFiServer.h": {
        load: function (rt) {

            // ip
            const IPAddress_t = { name: 'IPAddress', type: 'class' };
            // client
            const WiFiClient_t = { name: 'WiFiClient', type: 'class' };
            const WiFiClient = function () {
                return rt.getFunc("global", "WiFiClient", [])(rt, {});
            };
            // server
            const WiFiServer_t = rt.newClass("WiFiServer", [{
                type: rt.unsignedintTypeLiteral,
                name: "_port",
                initialize(rt, _this) { return rt.val(rt.unsignedintTypeLiteral, 0) }
            }]);

            rt.regFunc(function (rt, _this, port) {
                return {
                    t: WiFiServer_t,
                    v: {
                        members: { _port: rt.val(rt.unsignedintTypeLiteral, port.v) }
                    },
                    left: false
                }
            }, "global", "WiFiServer", [rt.unsignedintTypeLiteral], WiFiServer_t);

            rt.regFunc(function (rt, _this) {
                const ip = rt.readVar('WiFi').v.members._ip;
                const ipStr = rt.String_getJSString(rt.getFunc(IPAddress_t, "toStringCPP", [])(rt, ip));
                WifiSimulator.static_IP = ipStr;
                WifiSimulator.server.bind({ ip: ipStr, port: _this.v.members._port.v });
            }, WiFiServer_t, "begin", [], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                let clientSocket = WifiSimulator.server.getCurrentClient();
                if (!clientSocket) {
                    clientSocket = WifiSimulator.server.getNextClient();
                }
                const client = WiFiClient();
                if (clientSocket) {
                    WifiSimulator.server.setCurrentClientSocket(clientSocket);
                    if (clientSocket.addr[0] || clientSocket.hostname) {
                        client.v.members._connected.v = clientSocket.is_connected;
                        const ip = (i) => rt.val(rt.unsignedcharTypeLiteral, parseInt(clientSocket.addr[0].split('.')[i]));
                        client.v.members._ip.v.members = { a: ip(0), b: ip(1), c: ip(2), d: ip(3) };
                    }
                }
                return client;
            }, WiFiServer_t, "available", [], WiFiClient_t);
        }
    },
    "WiFiClient.h": {
        load: function (rt) {
            // ip
            const IPAddress_t = { name: 'IPAddress', type: 'class' };
            const IPAddress = function (a, b, c, d) {
                const ips = [rt.val(rt.unsignedcharTypeLiteral, a), rt.val(rt.unsignedcharTypeLiteral, b), rt.val(rt.unsignedcharTypeLiteral, c), rt.val(rt.unsignedcharTypeLiteral, d)];
                return rt.getFunc("global", "IPAddress", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral])(rt, {}, ...ips);
            };

            const WiFiClient_t = rt.newClass("WiFiClient", [{
                type: IPAddress_t,
                name: "_ip",
                initialize(rt, _this) { return IPAddress(0, 0, 0, 0) }
            }, {
                type: rt.boolTypeLiteral,
                name: "_connected",
                initialize(rt, _this) { return rt.val(rt.boolTypeLiteral, false) }
            }, {
                type: rt.unsignedlongTypeLiteral,
                name: "_timeout",
                initialize(rt, _this) { return rt.val(rt.unsignedlongTypeLiteral, 1000) }
            }, {
                type: rt.unsignedlongTypeLiteral,
                name: "_data",
                initialize(rt, _this) { return rt.String_makeValueFromJSString("") }
            }]);

            rt.regFunc(function (rt, _this) {
                return {
                    t: WiFiClient_t,
                    v: {
                        members: {
                            _ip: IPAddress(0, 0, 0, 0),
                            _connected: rt.val(rt.boolTypeLiteral, false),
                            _timeout: rt.val(rt.unsignedlongTypeLiteral, 1000),
                            _data: rt.String_makeValueFromJSString("")
                        }
                    },
                    left: false
                }
            }, "global", "WiFiClient", [], WiFiClient_t);

            rt.regFunc(function (rt, _this) {
                return _this.v.members._connected;
            }, WiFiClient_t, "connected", [], rt.boolTypeLiteral);


            const available = async function (rt, _this) {
                let data = rt.String_getJSString(_this.v.members._data);
                let timeout = 0;
                while (timeout < _this.v.members._timeout.v) {
                    if (Simulator.stop_flag) {
                        break;
                    }
                    const buffer = WifiSimulator.server.waitingCurrentClientData();
                    if (buffer) {
                        data += buffer;
                    }
                    timeout += 50;
                    await Simulator.sleep_ms(50);
                }
                _this.v.members._data = rt.String_makeValueFromJSString(data);
                return rt.val(rt.intTypeLiteral, data.length);
            };
            const Susp_available = function (rt, _this) {
                return rt.asyncToSuspension(available, [rt, _this]);
            };
            rt.regAsyncFunc(Susp_available, available);
            rt.regFunc(Susp_available, WiFiClient_t, "available", [], rt.intTypeLiteral);

            rt.regFunc(function (rt, _this, ms) {
                _this.v.members._timeout = ms;
            }, WiFiClient_t, "setTimeout", [rt.intTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this) {
                return _this.v.members._ip;
            }, WiFiClient_t, "remoteIP", [], IPAddress_t);

            rt.regFunc(function (rt, _this) {
                WifiSimulator.server.closeSocket();
                _this.v.members._connected.v = false;
            }, WiFiClient_t, "stop", [], rt.voidTypeLiteral);

            const readString = async function (rt, _this) {
                await available(rt, _this);
                const data = rt.String_getJSString(_this.v.members._data);
                _this.v.members._data = rt.String_makeValueFromJSString("");
                return rt.String_makeValueFromJSString(data);
            };

            const Susp_readString = function (rt, _this) {
                return rt.asyncToSuspension(readString, [rt, _this]);
            };
            rt.regAsyncFunc(Susp_readString, readString);
            rt.regFunc(Susp_readString, WiFiClient_t, "readString", [], rt.String_t);

            const _write = function (rt, buffer, n) {
                const data = rt.String_getJSString(buffer) + (n ? n : '');
                if (data.includes('<!DOCTYPE HTML>')) {
                    WifiSimulator.server.sendDataToCurrentClient(data, 'sentAll');
                } else {
                    WifiSimulator.server.sendDataToCurrentClient(data, 'sent');
                }
                return rt.val(rt.intTypeLiteral, data.length);
            };
            const print = (rt, _this, buffer) => _write(rt, buffer);
            rt.regFunc(print, WiFiClient_t, "print", [rt.String_t], rt.intTypeLiteral);
            rt.regFunc(print, WiFiClient_t, "print", [rt.arrayPointerType(rt.charTypeLiteral)], rt.intTypeLiteral);

            const println = (rt, _this, buffer) => _write(rt, buffer, '\n');
            rt.regFunc(println, WiFiClient_t, "println", [rt.String_t], rt.intTypeLiteral);
            rt.regFunc(print, WiFiClient_t, "println", [rt.arrayPointerType(rt.charTypeLiteral)], rt.intTypeLiteral);
        }
    },
    "WiFiS3.h": {
        load: function (rt) {
            rt.include('WiFi.h');
            rt.include('WiFiServer.h');
            rt.include('WiFiClient.h');
            rt.defVar("WIFI_FIRMWARE_LATEST_VERSION", rt.String_t, rt.String_makeValueFromJSString("0.5.2"));
        }
    },
    "Vittascience_Server.h": {
        load: function (rt) {

            rt.include("ArduinoJson.h") // TO DO (temp)

            const COMMANDS = {
                "CMD_RECEIVE_SIMPLE_DATA": rt.val(rt.unsignedcharTypeLiteral, 0),
                "CMD_RECEIVE_SIMPLE_IP": rt.val(rt.unsignedcharTypeLiteral, 1),
                "CMD_RECEIVE_OBJ_VALUE": rt.val(rt.unsignedcharTypeLiteral, 2),

                "CMD_SEND_SIMPLE_DATA": rt.val(rt.unsignedcharTypeLiteral, 3),
                "CMD_SEND_WEB_PAGE": rt.val(rt.unsignedcharTypeLiteral, 4),
                "CMD_SEND_VARIABLES": rt.val(rt.unsignedcharTypeLiteral, 5),

                "CMD_CLIENT_RECEIVER": rt.val(rt.unsignedcharTypeLiteral, 0),
                "CMD_CLIENT_TRANSMITTER": rt.val(rt.unsignedcharTypeLiteral, 1),

                "MAX_PARTS": rt.val(rt.unsignedcharTypeLiteral, 10)
            };
            for (const c in COMMANDS) {
                rt.defVar(c, COMMANDS[c].t, COMMANDS[c]);
            }

            const IPAddress_t = { name: 'IPAddress', type: 'class' };
            const Serial_println = function (rt, str) {
                const Serial = rt.readVar('Serial');
                return rt.getFunc(Serial.t, 'println', ['?'])(rt, Serial, rt.String_makeValueFromJSString(str));
            };

            // server
            const WiFiServer_t = { name: 'WiFiServer', type: 'class' };
            const WiFiServer = function (port) {
                return rt.getFunc("global", "WiFiServer", [rt.unsignedintTypeLiteral])(rt, {}, rt.val(rt.unsignedintTypeLiteral, port));
            };
            const server_do = function (rt, _this, action, args) {
                const types = args.map(arg => arg.t);
                return rt.getFunc(WiFiServer_t, action, types)(rt, _this.v.members.server, ...args);
            };

            // client
            const WiFiClient_t = { name: 'WiFiClient', type: 'class' };
            const WiFiClient = function () {
                return rt.getFunc("global", "WiFiClient", [])(rt, {});
            };
            const client_do = function (rt, _this, action, args) {
                const types = args.map(arg => arg.t);
                return rt.getFunc(WiFiClient_t, action, types)(rt, _this.v.members.client, ...args);
            };

            const StaticJsonDocument_t = { name: "StaticJsonDocument", type: "class" };
            const StaticJsonDocument = function (size) {
                return rt.getFunc("global", "StaticJsonDocument", [rt.intTypeLiteral])(rt, {}, rt.val(rt.intTypeLiteral, size));
            };

            const DynamicJsonDocument_t = { name: "DynamicJsonDocument", type: "class" };
            const DynamicJsonDocument = function (size) {
                return rt.getFunc("global", "DynamicJsonDocument", [rt.intTypeLiteral])(rt, {}, rt.val(rt.intTypeLiteral, size));
            };

            // Vittascience_Server constructor
            const Vittascience_Server_t = rt.newClass("Vittascience_Server", [{
                type: WiFiServer_t,
                name: "server",
                initialize(rt, _this) { return WiFiServer(0); }
            }, {
                type: WiFiClient_t,
                name: "client",
                initialize(rt, _this) { return WiFiClient(); }
            }, {
                type: rt.String_t,
                name: "client_ip",
                initialize(rt, _this) { return rt.String_makeValueFromJSString(""); }
            }, {
                type: rt.String_t,
                name: "client_data",
                initialize(rt, _this) { return rt.String_makeValueFromJSString(""); }
            }, {
                type: rt.boolTypeLiteral,
                name: "locked",
                initialize(rt, _this) { return rt.val(rt.boolTypeLiteral, false); }
            }, {
                type: rt.boolTypeLiteral,
                name: "with_vars",
                initialize(rt, _this) { return rt.val(rt.boolTypeLiteral, false); }
            }, {
                type: rt.String_t,
                name: "html_page",
                initialize(rt, _this) { return rt.String_makeValueFromJSString("", true); }
            }, {
                type: rt.arrayPointerType(rt.charTypeLiteral),
                name: "_js",
                initialize(rt, _this) { return rt.nullPointerValue; }
            }, {
                type: rt.arrayPointerType(rt.charTypeLiteral),
                name: "_css",
                initialize(rt, _this) { return rt.nullPointerValue; }
            }, {
                type: StaticJsonDocument_t,
                name: "web_data_DB",
                initialize(rt, _this) { return StaticJsonDocument(2048); }
            }, {
                type: DynamicJsonDocument_t,
                name: "_json_data_received",
                initialize(rt, _this) { return DynamicJsonDocument(0); }
            }]);

            rt.regFunc(function (rt, _this, port) {
                return {
                    t: Vittascience_Server_t,
                    v: {
                        members: {
                            server: WiFiServer(port.v),
                            client: WiFiClient(),
                            client_ip: rt.String_makeValueFromJSString(""),
                            client_data: rt.String_makeValueFromJSString(""),
                            locked: rt.val(rt.boolTypeLiteral, false),
                            with_vars: rt.val(rt.boolTypeLiteral, false),
                            html_page: rt.String_makeValueFromJSString(""),
                            _js: rt.nullPointerValue,
                            _css: rt.nullPointerValue,
                            web_data_DB: StaticJsonDocument(2048),
                            _json_data_received: DynamicJsonDocument(0)
                        }
                    },
                    left: false
                }
            }, "global", "Vittascience_Server", [rt.unsignedintTypeLiteral], Vittascience_Server_t);

            // members
            rt.regFunc(function (rt, _this) {
                server_do(rt, _this, 'begin', []);
                return rt.val(rt.boolTypeLiteral, true);
            }, Vittascience_Server_t, "start", [], rt.boolTypeLiteral);

            const _sendHTTPSocket = function (rt, _this, type, data) {
                const typeStr = Simulator.getStringFromInterpretor(mimeFromExt(rt, {}, type));
                client_do(rt, _this, 'println', [rt.String_makeValueFromJSString("HTTP/1.1 200 OK")]);
                client_do(rt, _this, 'print', [rt.String_makeValueFromJSString("Content-Type: ")]);
                client_do(rt, _this, 'println', [rt.String_makeValueFromJSString(typeStr)]);
                client_do(rt, _this, 'println', [rt.String_makeValueFromJSString("Connection: close")]);
                client_do(rt, _this, 'println', [rt.String_makeValueFromJSString("")]);
                client_do(rt, _this, 'print', [data]);
            };
            rt.regFunc(_sendHTTPSocket, Vittascience_Server_t, "_sendHTTPSocket", [rt.arrayPointerType(rt.charTypeLiteral), rt.String_t], rt.voidTypeLiteral);

            const client_data_split = (_this, str) => rt.String_getJSString(_this.v.members.client_data).split(str);

            const getClientData = async function (rt, _this, parameter) {
                await manageSocket(rt, _this, COMMANDS["CMD_RECEIVE_SIMPLE_DATA"]);
                if (parameter.v && rt.getFunc(rt.String_t, "length", [])(rt, _this.v.members.client_ip).v > 0) {
                    const parts = client_data_split(_this, "GET /");
                    const data = parts[1].split(" HTTP/1.1")[0];
                    return rt.String_makeValueFromJSString(data);
                }
                return _this.v.members.client_data;
            };
            const Susp_getClientData = function (rt, _this, parameter = rt.val(rt.boolTypeLiteral, false)) {
                return rt.asyncToSuspension(getClientData, [rt, _this, parameter]);
            };
            rt.regAsyncFunc(Susp_getClientData, getClientData);
            rt.regFunc(Susp_getClientData, Vittascience_Server_t, "getClientData", [rt.boolTypeLiteral], rt.String_t, [rt.boolTypeLiteral]);

            const getClientIP = async function (rt, _this) {
                if (rt.getFunc(rt.String_t, "length", [])(rt, _this.v.members.client_ip).v == 0) {
                    await manageSocket(rt, _this, COMMANDS["CMD_RECEIVE_SIMPLE_IP"]);
                }
                return _this.v.members.client_ip;
            };
            const Susp_getClientIP = function (rt, _this) {
                return rt.asyncToSuspension(getClientIP, [rt, _this]);
            };
            rt.regAsyncFunc(Susp_getClientIP, getClientIP);
            rt.regFunc(Susp_getClientIP, Vittascience_Server_t, "getClientIP", [], rt.String_t);

            const sendDataToClient = async function (rt, _this, data) {
                await manageSocket(rt, _this, COMMANDS["CMD_SEND_SIMPLE_DATA"], data);
            };
            const Susp_sendDataToClient = function (rt, _this, data) {
                return rt.asyncToSuspension(sendDataToClient, [rt, _this, data]);
            };
            rt.regAsyncFunc(Susp_sendDataToClient, sendDataToClient);
            rt.regFunc(Susp_sendDataToClient, Vittascience_Server_t, "sendDataToClient", [rt.String_t], rt.voidTypeLiteral);

            const closeClient = function (rt, _this, force = rt.val(rt.boolTypeLiteral, false)) {
                if (client_do(rt, _this, 'connected', []).v && (_this.v.members.locked.v || force.v)) {
                    client_do(rt, _this, 'stop', []);
                    _this.v.members.locked.v = false;
                    Serial_println(rt, "Client: " + rt.String_getJSString(_this.v.members.client_ip) + " closed.");
                    _this.v.members.client_ip = rt.String_makeValueFromJSString("");
                }
            }
            rt.regFunc(closeClient, Vittascience_Server_t, "closeClient", [rt.boolTypeLiteral], rt.voidTypeLiteral, [rt.boolTypeLiteral]);

            const manageSocket = async function (rt, _this, cmd, data = rt.String_makeValueFromJSString("")) {

                while (!client_do(rt, _this, 'connected', []).v) {
                    if (Simulator.stop_flag) {
                        break;
                    }
                    _this.v.members.client = server_do(rt, _this, 'available', []);
                    if (_this.v.members.client.v && client_do(rt, _this, 'connected', []).v) {
                        client_do(rt, _this, 'setTimeout', [rt.val(rt.intTypeLiteral, 100)]);
                        const ip = client_do(rt, _this, 'remoteIP', []);
                        _this.v.members.client_ip = rt.getFunc(IPAddress_t, "toStringCPP", [])(rt, ip);
                        Serial_println(rt, "New client connection: " + rt.String_getJSString(_this.v.members.client_ip));
                    }
                    await Simulator.sleep_ms(100);
                }

                if (_this.v.members.client.v && client_do(rt, _this, 'connected', []).v) {

                    if (cmd == COMMANDS["CMD_RECEIVE_SIMPLE_DATA"])
                        Serial_println(rt, "Command requested: CMD_RECEIVE_SIMPLE_DATA");
                    else if (cmd == COMMANDS["CMD_RECEIVE_SIMPLE_IP"])
                        Serial_println(rt, "Command requested: CMD_RECEIVE_SIMPLE_IP");
                    else if (cmd == COMMANDS["CMD_RECEIVE_OBJ_VALUE"])
                        Serial_println(rt, "Command requested: CMD_RECEIVE_OBJ_VALUE");

                    else if (cmd == COMMANDS["CMD_SEND_SIMPLE_DATA"])
                        Serial_println(rt, "Command requested: CMD_SEND_SIMPLE_DATA");
                    else if (cmd == COMMANDS["CMD_SEND_WEB_PAGE"])
                        Serial_println(rt, "Command requested: CMD_SEND_WEB_PAGE");
                    else if (cmd == COMMANDS["CMD_SEND_VARIABLES"])
                        Serial_println(rt, "Command requested: CMD_SEND_VARIABLES");

                    if (cmd == COMMANDS["CMD_RECEIVE_SIMPLE_IP"]) {
                        return;
                    }

                    const available = rt.getFunc(WiFiClient_t, 'available', []);
                    if ((await rt.getAsyncFunc(available)(rt, _this.v.members.client)).v) {
                        const readString = rt.getFunc(WiFiClient_t, 'readString', []);
                        _this.v.members.client_data = await rt.getAsyncFunc(readString)(rt, _this.v.members.client);
                        const len = rt.getFunc(rt.String_t, "length", [])(rt, _this.v.members.client_data).v;
                        Serial_println(rt, "Data received length: " + len);
                    }

                    if (rt.getFunc(rt.String_t, "length", [])(rt, _this.v.members.client_data).v > 0) {

                        const client_data_indexOf = (str) => rt.String_getJSString(_this.v.members.client_data).indexOf(str);
                        if (client_data_indexOf("GET / HTTP/") >= 0 || client_data_indexOf("GET /favicon.ico HTTP/") >= 0) {

                            if (!_this.v.members.locked.v && cmd == COMMANDS["CMD_SEND_WEB_PAGE"]) {
                                _this.v.members.locked.v = true;
                                const css = rt.String_makeValueFromJSString(Simulator.getStringFromInterpretor(_this.v.members._css));
                                const js = rt.String_makeValueFromJSString(Simulator.getStringFromInterpretor(_this.v.members._js));
                                addCodeIntoHtml(rt, _this, css, rt.charArray_makeFromJSString("css"));
                                addCodeIntoHtml(rt, _this, js, rt.charArray_makeFromJSString("js"));

                                if (_this.v.members.with_vars.v) {
                                    const ipStr = rt.String_getJSString(_this.v.members.client_ip);
                                    const jsStr = "requestVariablesFromServer('" + ipStr + "');\n";
                                    const requestVars = rt.String_makeValueFromJSString(jsStr);
                                    addCodeIntoHtml(rt, _this, requestVars, rt.charArray_makeFromJSString("js"));
                                }
                                _sendHTTPSocket(rt, _this, rt.charArray_makeFromJSString("html"), _this.v.members.html_page);
                            }

                            else if (!_this.v.members.locked.v && cmd == COMMANDS["CMD_SEND_SIMPLE_DATA"] && Simulator.getStringFromInterpretor(data).length > 0) {
                                _this.v.members.locked.v = true;
                                client_do(rt, _this, 'print', [data]);
                            }
                        }

                        else if (client_data_indexOf("GET /requestVariables&") < 0 && client_data_indexOf("GET /") >= 0 && client_data_indexOf(" HTTP/") >= 0) {

                            if (!_this.v.members.locked.v && cmd == COMMANDS["CMD_RECEIVE_OBJ_VALUE"]) {
                                let parts = client_data_split(_this, " HTTP");
                                if (parts[0].length > 0 && parts[0].indexOf("=") >= 0) {
                                    parts = parts[0].split("GET /");
                                    parts = parts[1].split("=");
                                    const id = parts[0];
                                    if (id.length > 0) {
                                        _this.v.members.locked.v = true;
                                        _updateDBclientData(rt, _this, rt.String_makeValueFromJSString(id), rt.String_makeValueFromJSString(parts[1]));
                                        _sendHTTPSocket(rt, _this, rt.charArray_makeFromJSString("text"), rt.String_makeValueFromJSString("OK\n"));
                                    }
                                }
                            }
                        }

                        else if (!_this.v.members.locked.v && client_data_indexOf("GET /requestVariables&") >= 0 && cmd == COMMANDS["CMD_SEND_VARIABLES"]) {
                            let parts = client_data_split(_this, " HTTP");
                            const strRequest = parts[0];
                            parts = strRequest.split("&ip=");
                            const requestIp = parts[1];
                            if (rt.String_getJSString(_this.v.members.client_ip) == requestIp) {
                                _this.v.members.locked.v = true;
                                _sendHTTPSocket(rt, _this, rt.charArray_makeFromJSString("json"), data);
                            }
                        }

                        else if (client_data_indexOf("GET / HTTP/") < 0 && client_data_indexOf("GET /favicon.ico HTTP/") < 0 && client_data_indexOf("GET /requestVariables&") < 0) {
                            if (!_this.v.members.locked.v && (cmd == COMMANDS["CMD_SEND_SIMPLE_DATA"] || cmd == COMMANDS["CMD_RECEIVE_SIMPLE_DATA"])) {

                                const isJson = client_data_indexOf('{') >= 0 && client_data_indexOf('}') >= 0 && client_data_indexOf(':') >= 0;
                                const jsonData = _JSON_parse(rt, _this, _this.v.members.client_data);
                                if (isJson && jsonData.v) {                                    
                                    const _json_data_received = _this.v.members._json_data_received.v.members._json;
                                    if (_json_data_received["cmd"] == COMMANDS["CMD_CLIENT_RECEIVER"]) {
                                        _this.v.members.client_data = rt.String_makeValueFromJSString("");
                                        if (cmd == COMMANDS["CMD_SEND_SIMPLE_DATA"] && Simulator.getStringFromInterpretor(data).length > 0) {
                                            _this.v.members.locked.v = true;
                                            client_do(rt, _this, 'print', [data]);
                                        }
                                    } else if (_json_data_received["cmd"] == COMMANDS["CMD_CLIENT_TRANSMITTER"]) {
                                        _this.v.members.client_data = rt.String_makeValueFromJSString(_json_data_received["data"]);
                                        client_do(rt, _this, 'print', [rt.String_makeValueFromJSString("OK\n")]);
                                    }
                                    delete _this.v.members._json_data_received;
                                    _this.v.members._json_data_received = DynamicJsonDocument(0);
                                };
                            }
                        }
                    }
                }
            };

            const Susp_manageSocket = function (rt, _this, cmd, data) {
                return rt.asyncToSuspension(manageSocket, [rt, _this, cmd, data]);
            };
            rt.regAsyncFunc(Susp_manageSocket, manageSocket);
            rt.regFunc(Susp_manageSocket, Vittascience_Server_t, "manageSocket", [rt.unsignedcharTypeLiteral, rt.String_t], rt.voidTypeLiteral, [rt.String_t]);

            const sendHtmlPage = async function (rt, _this, wvs) {
                _this.v.members.with_vars = wvs;
                await manageSocket(rt, _this, COMMANDS["CMD_SEND_WEB_PAGE"]);
            };
            const Susp_sendHtmlPage = function (rt, _this, wvs) {
                return rt.asyncToSuspension(sendHtmlPage, [rt, _this, wvs]);
            };
            rt.regAsyncFunc(Susp_sendHtmlPage, sendHtmlPage);
            rt.regFunc(Susp_sendHtmlPage, Vittascience_Server_t, "sendHtmlPage", [rt.boolTypeLiteral], rt.intTypeLiteral);

            const addCodeIntoHtml = function (rt, _this, script_code, type) {
                const page = rt.String_getJSString(_this.v.members.html_page);
                const html_page_indexOf = (str) => page.indexOf(str);
                const html_replace = (match, str) => {
                    _this.v.members.html_page = rt.String_makeValueFromJSString(page.replace(match, str));
                }
                script_code = rt.String_getJSString(script_code)
                if (rt.charArray_getJSString(type) == "js") {
                    if (html_page_indexOf("<script>") >= 0) {
                        html_replace("</script>", script_code + "\n</script>");
                    } else {
                        html_replace("</body>", "<script>\n" + script_code + "\n</script>\n</body>");
                    }
                } else if (rt.charArray_getJSString(type) == "css") {
                    if (html_page_indexOf("<style>") >= 0) {
                        html_replace("</style>", script_code + "\n</style>");
                    } else {
                        html_replace("</head>", "<style>\n" + script_code + "\n</style>\n</head>");
                    }
                } else {
                    Serial_println(rt, "Type of data '" + rt.charArray_getJSString(type) + "' is not valid. Only 'js' or 'css'.");
                }
            };
            rt.regFunc(addCodeIntoHtml, Vittascience_Server_t, "addCodeIntoHtml", [rt.String_t, rt.arrayPointerType(rt.charTypeLiteral)], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, code) {
                _this.v.members._js = code;
            }, Vittascience_Server_t, "setJSFile", [rt.arrayPointerType(rt.charTypeLiteral)], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, code) {
                _this.v.members._css = code;
            }, Vittascience_Server_t, "setCSSFile", [rt.arrayPointerType(rt.charTypeLiteral)], rt.voidTypeLiteral);

            const _updateDBclientData = function (rt, _this, id, value) {
                const client_ip = rt.String_getJSString(_this.v.members.client_ip);
                const key = rt.String_getJSString(id);
                if (!_this.v.members.web_data_DB.v.members._json[client_ip]) {
                    _this.v.members.web_data_DB.v.members._json[client_ip] = {};
                }
                _this.v.members.web_data_DB.v.members._json[client_ip][key] = rt.String_getJSString(value);
            };
            rt.regFunc(_updateDBclientData, Vittascience_Server_t, "_updateDBclientData", [rt.String_t, rt.String_t], rt.voidTypeLiteral);

            const getValueById = async function (rt, _this, id, defaultValue) {
                await manageSocket(rt, _this, COMMANDS["CMD_RECEIVE_OBJ_VALUE"]);
                if (rt.getFunc(rt.String_t, "length", [])(rt, _this.v.members.client_ip).v > 0) {
                    const client_ip = rt.String_getJSString(_this.v.members.client_ip);
                    const key = rt.String_getJSString(id);
                    if (!_this.v.members.web_data_DB.v.members._json[client_ip]) {
                        _this.v.members.web_data_DB.v.members._json[client_ip] = {};
                    }
                    if (!(key in _this.v.members.web_data_DB.v.members._json[client_ip])) {
                        _updateDBclientData(rt, _this, id, rt.String_makeValueFromJSString(String(defaultValue.v)));
                    }
                    return rt.String_makeValueFromJSString(_this.v.members.web_data_DB.v.members._json[client_ip][key]);
                }
                return rt.String_makeValueFromJSString("");
            };

            const Susp_getValueById = function (rt, _this, id, defaultValue = rt.val(rt.intTypeLiteral, 0)) {
                return rt.asyncToSuspension(getValueById, [rt, _this, id, defaultValue]);
            };
            rt.regAsyncFunc(Susp_getValueById, getValueById);
            rt.regFunc(Susp_getValueById, Vittascience_Server_t, "getValueById", [rt.String_t, rt.intTypeLiteral], rt.String_t, [rt.intTypeLiteral]);

            const sendVariables = async function (rt, _this, vars) {
                const json = JSON.stringify(vars.v.members._json || {});
                const data = rt.String_makeValueFromJSString(json);
                await manageSocket(rt, _this, COMMANDS["CMD_SEND_VARIABLES"], data);
            };

            const Susp_sendVariables = function (rt, _this, vars) {
                return rt.asyncToSuspension(sendVariables, [rt, _this, vars]);
            };
            rt.regAsyncFunc(Susp_sendVariables, sendVariables);
            rt.regFunc(Susp_sendVariables, Vittascience_Server_t, "sendVariables", [StaticJsonDocument_t], rt.voidTypeLiteral);

            const mimeFromExt = function (rt, _this, ext) {
                const pchar = rt.arrayPointerType(rt.charTypeLiteral);
                const strcmp = (type) => rt.getFunc("global", "strcmp", [pchar, pchar])(rt, {}, ext, rt.charArray_makeFromJSString(type)).v;
                if (!rt.charArray_getJSString(ext))
                    return rt.charArray_makeFromJSString("text/plain; charset=utf-8");
                if (!strcmp("html"))
                    return rt.charArray_makeFromJSString("text/html; charset=utf-8");
                if (!strcmp("css"))
                    return rt.charArray_makeFromJSString("text/css; charset=utf-8");
                if (!strcmp("js"))
                    return rt.charArray_makeFromJSString("application/javascript; charset=utf-8");
                if (!strcmp("json"))
                    return rt.charArray_makeFromJSString("application/json; charset=utf-8");
                return rt.charArray_makeFromJSString("text/plain; charset=utf-8");
            };
            rt.regFunc(mimeFromExt, "global", "mimeFromExt", [rt.arrayPointerType(rt.charTypeLiteral)], rt.arrayPointerType(rt.charTypeLiteral));

            const _JSON_parse = function (rt, _this, data) {
                const str = rt.String_getJSString(data);
                let len = str.length + 64;

                for (let i = 0; i < 3; i++) {
                    _this.v.members._json_data_received = DynamicJsonDocument(len);
                    try {
                        _this.v.members._json_data_received.v.members._json = JSON.parse(str);
                        _this.v.members._json_data_received.v.members._overflowed = false;
                        return rt.val(rt.boolTypeLiteral, true);
                    } catch (e) {
                        // Dans la simulation, on ne distingue pas vraiment NoMemory.
                        // JSON invalide => échec direct.
                        _this.v.members._json_data_received = DynamicJsonDocument(0);
                        return rt.val(rt.boolTypeLiteral, false);
                    }
                    len = len * 2;
                }

                _this.v.members._json_data_received = DynamicJsonDocument(0);
                return rt.val(rt.boolTypeLiteral, false);
            };

            rt.regFunc(_JSON_parse, Vittascience_Server_t, "_JSON_parse", [rt.String_t], rt.boolTypeLiteral);
        }
    },
    "WebPageScripts.h": {
        load: function (rt) {
            let js = "", css = "";
            if (Blockly && Blockly.Arduino) {
                js = Blockly.Arduino.convertObjectInLists(Blockly.Arduino.jsCodes_).join('\n');
                css = Blockly.Arduino.convertObjectInLists(Blockly.Arduino.cssStyles_).join('\n');
            }
            rt.defVar("web_page_js", rt.arrayPointerType(rt.charTypeLiteral), rt.charArray_makeFromJSString(js));
            rt.defVar("web_page_css", rt.arrayPointerType(rt.charTypeLiteral), rt.charArray_makeFromJSString(css));
        }
    },
    "ArduinoJson.h": {
        load: function (rt) {

            const writeOutput = function (output, str) {
                const buffer = rt.charArray_makeFromJSString(str);
                try {
                    return rt.getFunc(output.t, "print", [rt.arrayPointerType(rt.charTypeLiteral)])(rt, output, buffer);
                } catch (e) {
                    return rt.getFunc(output.t, "print", ['?'])(rt, output, buffer);
                }
            };

            const serializeJson = function (rt, _this, doc, output) {
                const str = JSON.stringify(doc.v.members._json ?? {});
                return writeOutput(output, str);
            };

            const serializeJsonPretty = function (rt, _this, doc, output) {
                const str = JSON.stringify(doc.v.members._json ?? {}, null, 2);
                return writeOutput(output, str);
            };

            const deserializeJson = function (rt, _this, doc, input) {
                try {
                    const str = Simulator.getStringFromInterpretor(input);
                    doc.v.members._json = JSON.parse(str);
                    doc.v.members._overflowed = false;
                    return rt.val(rt.intTypeLiteral, 0); // OK
                } catch (e) {
                    doc.v.members._json = {};
                    doc.v.members._overflowed = false;
                    return rt.val(rt.intTypeLiteral, 1); // erreur
                }
            };

            const overflowed = function (rt, _this) {
                return rt.val(rt.boolTypeLiteral, _this.v.members._overflowed ? 1 : 0);
            };

            /**  Declare type StaticJsonDocument_t */

            const StaticJsonDocument_t = rt.newClass("StaticJsonDocument", [
                {
                    type: rt.intTypeLiteral,
                    name: "_capacity",
                    initialize(rt) {
                        return rt.val(rt.intTypeLiteral, 0);
                    }
                }
            ]);

            rt.regFunc(function (rt, _this, capacity) {
                return {
                    t: StaticJsonDocument_t,
                    v: {
                        members: {
                            _capacity: rt.val(rt.intTypeLiteral, capacity.v),
                            _json: {},
                            _overflowed: false
                        }
                    },
                    left: false
                };
            }, "global", "StaticJsonDocument", [rt.intTypeLiteral], StaticJsonDocument_t);

            // serializeJson(doc, output)
            rt.regFunc(serializeJson, "global", "serializeJson", [StaticJsonDocument_t, '?'], rt.intTypeLiteral);
            // serializeJsonPretty(doc, output)
            rt.regFunc(serializeJsonPretty, "global", "serializeJsonPretty", [StaticJsonDocument_t, '?'], rt.intTypeLiteral);
            // deserializeJson(doc, input)
            rt.regFunc(deserializeJson, "global", "deserializeJson", [StaticJsonDocument_t, '?'], rt.intTypeLiteral);
            rt.regFunc(overflowed, StaticJsonDocument_t, "overflowed", [], rt.boolTypeLiteral);

            /**  Declare type DynamicJsonDocument_t */

            const DynamicJsonDocument_t = rt.newClass("DynamicJsonDocument", [
                {
                    type: rt.intTypeLiteral,
                    name: "_capacity",
                    initialize(rt) {
                        return rt.val(rt.intTypeLiteral, 0);
                    }
                }
            ]);

            rt.regFunc(function (rt, _this, capacity) {
                return {
                    t: DynamicJsonDocument_t,
                    v: {
                        members: {
                            _capacity: rt.val(rt.intTypeLiteral, capacity.v),
                            _json: {},
                            _overflowed: false
                        }
                    },
                    left: false
                };
            }, "global", "DynamicJsonDocument", [rt.intTypeLiteral], DynamicJsonDocument_t);

            // serializeJson(doc, output)
            rt.regFunc(serializeJson, "global", "serializeJson", [DynamicJsonDocument_t, '?'], rt.intTypeLiteral);
            // serializeJsonPretty(doc, output)
            rt.regFunc(serializeJsonPretty, "global", "serializeJsonPretty", [DynamicJsonDocument_t, '?'], rt.intTypeLiteral);
            // deserializeJson(doc, input)
            rt.regFunc(deserializeJson, "global", "deserializeJson", [DynamicJsonDocument_t, '?'], rt.intTypeLiteral);
            rt.regFunc(overflowed, DynamicJsonDocument_t, "overflowed", [], rt.boolTypeLiteral);

            /**  Declare type JsonObject_t */

            const JsonObject_t = rt.newClass("JsonObject", []);

            const makeJsonObject = function (target) {
                return {
                    t: JsonObject_t,
                    v: {
                        members: {
                            _json: target || {}
                        }
                    },
                    left: false
                };
            };

            rt.regFunc(function (rt, _this) {
                return makeJsonObject();
            }, "global", "JsonObject", [], JsonObject_t);

            rt.regFunc(function (rt, _this, doc, key) {
                const k = rt.charArray_getJSString(key);
                if (!doc.v.members._json[k]) {
                    doc.v.members._json[k] = {};
                }
                return makeJsonObject(doc.v.members._json[k]);
            }, "global", "jsonGetObject", [StaticJsonDocument_t, rt.arrayPointerType(rt.charTypeLiteral)], JsonObject_t);

            rt.regFunc(function (rt, _this, doc, key, value) {
                const k = rt.charArray_getJSString(key);
                let v;
                if (rt.isStringType(value)) {
                    v = Simulator.getStringFromInterpretor(value);
                } else {
                    v = value.v;
                }
                doc.v.members._json[k] = v;
            }, "global", "jsonObjectSet", [JsonObject_t, rt.arrayPointerType(rt.charTypeLiteral), '?'], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, doc, key) {
                const k = rt.charArray_getJSString(key);
                return rt.String_makeValueFromJSString(String(doc.v.members._json[k] ?? ""));
            }, "global", "jsonGetString", [JsonObject_t, rt.arrayPointerType(rt.charTypeLiteral)], rt.String_t);

            rt.regFunc(function (rt, _this, doc, key) {
                const k = rt.charArray_getJSString(key);
                return rt.val(rt.intTypeLiteral, parseInt(doc.v.members._json[k] ?? 0));
            }, "global", "jsonGetInt", [JsonObject_t, rt.arrayPointerType(rt.charTypeLiteral)], rt.intTypeLiteral);

        }
    },
    "U8g2lib.h": {
        load: function (rt) {

            const u8g2_font_6x10_tf = {
                ' ': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '!': [0x00, 0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04, 0x00, 0x00],
                '"': [0x00, 0x0a, 0x0a, 0x0a, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '#': [0x00, 0x0a, 0x0a, 0x1f, 0x0a, 0x1f, 0x0a, 0x0a, 0x00, 0x00],
                '$': [0x00, 0x04, 0x0e, 0x05, 0x0e, 0x14, 0x0e, 0x04, 0x00, 0x00],
                '%': [0x00, 0x12, 0x15, 0x0a, 0x04, 0x0a, 0x15, 0x09, 0x00, 0x00],
                '&': [0x00, 0x02, 0x05, 0x05, 0x02, 0x15, 0x09, 0x16, 0x00, 0x00],
                '\'': [0x00, 0x04, 0x04, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '(': [0x00, 0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08, 0x00, 0x00],
                ')': [0x00, 0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02, 0x00, 0x00],
                '*': [0x00, 0x00, 0x11, 0x0a, 0x1f, 0x0a, 0x11, 0x00, 0x00, 0x00],
                '+': [0x00, 0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00, 0x00, 0x00],
                ',': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x0c, 0x04, 0x02, 0x00],
                '-': [0x00, 0x00, 0x00, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x00, 0x00],
                '.': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x04, 0x0e, 0x04, 0x00],
                '/': [0x00, 0x10, 0x10, 0x08, 0x04, 0x02, 0x01, 0x01, 0x00, 0x00],
                '0': [0x00, 0x04, 0x0a, 0x11, 0x11, 0x11, 0x0a, 0x04, 0x00, 0x00],
                '1': [0x00, 0x04, 0x06, 0x05, 0x04, 0x04, 0x04, 0x1f, 0x00, 0x00],
                '2': [0x00, 0x0e, 0x11, 0x10, 0x0c, 0x02, 0x01, 0x1f, 0x00, 0x00],
                '3': [0x00, 0x1f, 0x10, 0x08, 0x0c, 0x10, 0x11, 0x0e, 0x00, 0x00],
                '4': [0x00, 0x08, 0x0c, 0x0a, 0x09, 0x1f, 0x08, 0x08, 0x00, 0x00],
                '5': [0x00, 0x1f, 0x01, 0x0d, 0x13, 0x10, 0x11, 0x0e, 0x00, 0x00],
                '6': [0x00, 0x0c, 0x02, 0x01, 0x0d, 0x13, 0x11, 0x0e, 0x00, 0x00],
                '7': [0x00, 0x1f, 0x10, 0x08, 0x08, 0x04, 0x02, 0x02, 0x00, 0x00],
                '8': [0x00, 0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '9': [0x00, 0x0e, 0x11, 0x19, 0x16, 0x10, 0x08, 0x06, 0x00, 0x00],
                ':': [0x00, 0x00, 0x04, 0x0e, 0x04, 0x00, 0x04, 0x0e, 0x04, 0x00],
                ';': [0x00, 0x00, 0x04, 0x0e, 0x04, 0x00, 0x0c, 0x04, 0x02, 0x00],
                '<': [0x00, 0x10, 0x08, 0x04, 0x02, 0x04, 0x08, 0x10, 0x00, 0x00],
                '=': [0x00, 0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00, 0x00, 0x00],
                '>': [0x00, 0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02, 0x00, 0x00],
                '?': [0x00, 0x0e, 0x11, 0x08, 0x04, 0x04, 0x00, 0x04, 0x00, 0x00],
                '@': [0x00, 0x0e, 0x11, 0x19, 0x15, 0x0d, 0x01, 0x0e, 0x00, 0x00],
                'A': [0x00, 0x04, 0x0a, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x00, 0x00],
                'B': [0x00, 0x0f, 0x12, 0x12, 0x0e, 0x12, 0x12, 0x0f, 0x00, 0x00],
                'C': [0x00, 0x0e, 0x11, 0x01, 0x01, 0x01, 0x11, 0x0e, 0x00, 0x00],
                'D': [0x00, 0x0f, 0x12, 0x12, 0x12, 0x12, 0x12, 0x0f, 0x00, 0x00],
                'E': [0x00, 0x1f, 0x01, 0x01, 0x0f, 0x01, 0x01, 0x1f, 0x00, 0x00],
                'F': [0x00, 0x1f, 0x01, 0x01, 0x0f, 0x01, 0x01, 0x01, 0x00, 0x00],
                'G': [0x00, 0x0e, 0x11, 0x01, 0x01, 0x19, 0x11, 0x0e, 0x00, 0x00],
                'H': [0x00, 0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11, 0x00, 0x00],
                'I': [0x00, 0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                'J': [0x00, 0x1c, 0x08, 0x08, 0x08, 0x08, 0x09, 0x06, 0x00, 0x00],
                'K': [0x00, 0x11, 0x09, 0x05, 0x03, 0x05, 0x09, 0x11, 0x00, 0x00],
                'L': [0x00, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x1f, 0x00, 0x00],
                'M': [0x00, 0x11, 0x11, 0x1b, 0x15, 0x11, 0x11, 0x11, 0x00, 0x00],
                'N': [0x00, 0x11, 0x11, 0x13, 0x15, 0x19, 0x11, 0x11, 0x00, 0x00],
                'O': [0x00, 0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                'P': [0x00, 0x0f, 0x11, 0x11, 0x0f, 0x01, 0x01, 0x01, 0x00, 0x00],
                'Q': [0x00, 0x0e, 0x11, 0x11, 0x11, 0x11, 0x15, 0x0e, 0x10, 0x00],
                'R': [0x00, 0x0f, 0x11, 0x11, 0x0f, 0x05, 0x09, 0x11, 0x00, 0x00],
                'S': [0x00, 0x0e, 0x11, 0x01, 0x0e, 0x10, 0x11, 0x0e, 0x00, 0x00],
                'T': [0x00, 0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x00],
                'U': [0x00, 0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                'V': [0x00, 0x11, 0x11, 0x11, 0x0a, 0x0a, 0x0a, 0x04, 0x00, 0x00],
                'W': [0x00, 0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11, 0x00, 0x00],
                'X': [0x00, 0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11, 0x00, 0x00],
                'Y': [0x00, 0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04, 0x00, 0x00],
                'Z': [0x00, 0x1f, 0x10, 0x08, 0x04, 0x02, 0x01, 0x1f, 0x00, 0x00],
                '[': [0x00, 0x0e, 0x02, 0x02, 0x02, 0x02, 0x02, 0x0e, 0x00, 0x00],
                '\\': [0x00, 0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10, 0x00, 0x00],
                ']': [0x00, 0x0e, 0x08, 0x08, 0x08, 0x08, 0x08, 0x0e, 0x00, 0x00],
                '^': [0x00, 0x04, 0x0a, 0x11, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '_': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f, 0x00],
                '`': [0x04, 0x08, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                'a': [0x00, 0x00, 0x00, 0x0e, 0x10, 0x1e, 0x11, 0x1e, 0x00, 0x00],
                'b': [0x00, 0x01, 0x01, 0x0d, 0x13, 0x11, 0x13, 0x0d, 0x00, 0x00],
                'c': [0x00, 0x00, 0x00, 0x0e, 0x11, 0x01, 0x11, 0x0e, 0x00, 0x00],
                'd': [0x00, 0x10, 0x10, 0x16, 0x19, 0x11, 0x19, 0x16, 0x00, 0x00],
                'e': [0x00, 0x00, 0x00, 0x0e, 0x11, 0x1f, 0x01, 0x0e, 0x00, 0x00],
                'f': [0x00, 0x0c, 0x12, 0x02, 0x0f, 0x02, 0x02, 0x02, 0x00, 0x00],
                'g': [0x00, 0x00, 0x00, 0x1e, 0x11, 0x11, 0x1e, 0x10, 0x11, 0x0e],
                'h': [0x00, 0x01, 0x01, 0x0d, 0x13, 0x11, 0x11, 0x11, 0x00, 0x00],
                'i': [0x00, 0x04, 0x00, 0x06, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                'j': [0x00, 0x10, 0x00, 0x18, 0x10, 0x10, 0x10, 0x12, 0x12, 0x0c],
                'k': [0x00, 0x01, 0x01, 0x11, 0x09, 0x07, 0x09, 0x11, 0x00, 0x00],
                'l': [0x00, 0x06, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                'm': [0x00, 0x00, 0x00, 0x0b, 0x15, 0x15, 0x15, 0x11, 0x00, 0x00],
                'n': [0x00, 0x00, 0x00, 0x0d, 0x13, 0x11, 0x11, 0x11, 0x00, 0x00],
                'o': [0x00, 0x00, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                'p': [0x00, 0x00, 0x00, 0x0d, 0x13, 0x11, 0x13, 0x0d, 0x01, 0x01],
                'q': [0x00, 0x00, 0x00, 0x16, 0x19, 0x11, 0x19, 0x16, 0x10, 0x10],
                'r': [0x00, 0x00, 0x00, 0x0d, 0x13, 0x01, 0x01, 0x01, 0x00, 0x00],
                's': [0x00, 0x00, 0x00, 0x0e, 0x01, 0x0e, 0x10, 0x0f, 0x00, 0x00],
                't': [0x00, 0x02, 0x02, 0x0f, 0x02, 0x02, 0x12, 0x0c, 0x00, 0x00],
                'u': [0x00, 0x00, 0x00, 0x11, 0x11, 0x11, 0x19, 0x16, 0x00, 0x00],
                'v': [0x00, 0x00, 0x00, 0x11, 0x11, 0x0a, 0x0a, 0x04, 0x00, 0x00],
                'w': [0x00, 0x00, 0x00, 0x11, 0x11, 0x15, 0x15, 0x0a, 0x00, 0x00],
                'x': [0x00, 0x00, 0x00, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x00, 0x00],
                'y': [0x00, 0x00, 0x00, 0x11, 0x11, 0x19, 0x16, 0x10, 0x11, 0x0e],
                'z': [0x00, 0x00, 0x00, 0x1f, 0x08, 0x04, 0x02, 0x1f, 0x00, 0x00],
                '{': [0x00, 0x18, 0x04, 0x08, 0x06, 0x08, 0x04, 0x18, 0x00, 0x00],
                '|': [0x00, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x00],
                '}': [0x00, 0x06, 0x08, 0x04, 0x18, 0x04, 0x08, 0x06, 0x00, 0x00],
                '~': [0x00, 0x12, 0x15, 0x09, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00a0': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00a1': [0x00, 0x04, 0x00, 0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x00],
                '\u00a2': [0x00, 0x00, 0x04, 0x1e, 0x05, 0x05, 0x05, 0x1e, 0x04, 0x00],
                '\u00a3': [0x00, 0x0c, 0x12, 0x02, 0x07, 0x02, 0x12, 0x0d, 0x00, 0x00],
                '\u00a4': [0x00, 0x00, 0x00, 0x11, 0x0e, 0x0a, 0x0e, 0x11, 0x00, 0x00],
                '\u00a5': [0x00, 0x11, 0x11, 0x0a, 0x04, 0x1f, 0x04, 0x04, 0x04, 0x00],
                '\u00a6': [0x00, 0x04, 0x04, 0x04, 0x00, 0x04, 0x04, 0x04, 0x00, 0x00],
                '\u00a7': [0x00, 0x0e, 0x01, 0x07, 0x09, 0x12, 0x1c, 0x10, 0x0e, 0x00],
                '\u00a8': [0x0a, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00a9': [0x00, 0x0e, 0x11, 0x15, 0x13, 0x15, 0x11, 0x0e, 0x00, 0x00],
                '\u00aa': [0x00, 0x1c, 0x12, 0x1a, 0x14, 0x00, 0x1e, 0x00, 0x00, 0x00],
                '\u00ab': [0x00, 0x00, 0x00, 0x24, 0x12, 0x09, 0x12, 0x24, 0x00, 0x00],
                '\u00ac': [0x00, 0x00, 0x00, 0x00, 0x1e, 0x10, 0x00, 0x00, 0x00, 0x00],
                '\u00ad': [0x00, 0x00, 0x00, 0x00, 0x1e, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00ae': [0x00, 0x0e, 0x11, 0x17, 0x13, 0x13, 0x11, 0x0e, 0x00, 0x00],
                '\u00af': [0x1f, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00b0': [0x00, 0x04, 0x0a, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00b1': [0x00, 0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x1f, 0x00, 0x00],
                '\u00b2': [0x0c, 0x12, 0x08, 0x04, 0x1e, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00b3': [0x0e, 0x10, 0x0c, 0x10, 0x0e, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00b4': [0x08, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00b5': [0x00, 0x00, 0x00, 0x11, 0x11, 0x11, 0x13, 0x0d, 0x01, 0x00],
                '\u00b6': [0x00, 0x1e, 0x17, 0x17, 0x16, 0x14, 0x14, 0x14, 0x00, 0x00],
                '\u00b7': [0x00, 0x00, 0x00, 0x00, 0x04, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00b8': [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x08, 0x04],
                '\u00b9': [0x04, 0x06, 0x04, 0x04, 0x0e, 0x00, 0x00, 0x00, 0x00, 0x00],
                '\u00ba': [0x00, 0x0c, 0x12, 0x12, 0x0c, 0x00, 0x1e, 0x00, 0x00, 0x00],
                '\u00bb': [0x00, 0x00, 0x00, 0x09, 0x12, 0x24, 0x12, 0x09, 0x00, 0x00],
                '\u00bc': [0x02, 0x03, 0x02, 0x02, 0x27, 0x30, 0x28, 0x3c, 0x20, 0x00],
                '\u00bd': [0x02, 0x03, 0x02, 0x02, 0x17, 0x28, 0x20, 0x10, 0x38, 0x00],
                '\u00be': [0x03, 0x04, 0x02, 0x04, 0x13, 0x18, 0x14, 0x1e, 0x10, 0x00],
                '\u00bf': [0x00, 0x04, 0x00, 0x04, 0x04, 0x02, 0x11, 0x0e, 0x00, 0x00],
                '\u00c0': [0x02, 0x04, 0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x00, 0x00],
                '\u00c1': [0x08, 0x04, 0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x00, 0x00],
                '\u00c2': [0x04, 0x0a, 0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x00, 0x00],
                '\u00c3': [0x12, 0x0d, 0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x00, 0x00],
                '\u00c4': [0x0a, 0x00, 0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x00, 0x00],
                '\u00c5': [0x04, 0x0a, 0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x00, 0x00],
                '\u00c6': [0x00, 0x3c, 0x0a, 0x09, 0x39, 0x0f, 0x09, 0x39, 0x00, 0x00],
                '\u00c7': [0x00, 0x0e, 0x11, 0x01, 0x01, 0x01, 0x11, 0x0e, 0x04, 0x02],
                '\u00c8': [0x02, 0x1f, 0x01, 0x01, 0x0f, 0x01, 0x01, 0x1f, 0x00, 0x00],
                '\u00c9': [0x08, 0x1f, 0x01, 0x01, 0x0f, 0x01, 0x01, 0x1f, 0x00, 0x00],
                '\u00ca': [0x04, 0x1f, 0x01, 0x01, 0x0f, 0x01, 0x01, 0x1f, 0x00, 0x00],
                '\u00cb': [0x0a, 0x1f, 0x01, 0x01, 0x0f, 0x01, 0x01, 0x1f, 0x00, 0x00],
                '\u00cc': [0x02, 0x04, 0x0e, 0x04, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00cd': [0x08, 0x04, 0x0e, 0x04, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00ce': [0x04, 0x0a, 0x0e, 0x04, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00cf': [0x0a, 0x00, 0x0e, 0x04, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00d0': [0x00, 0x0f, 0x12, 0x12, 0x17, 0x12, 0x12, 0x0f, 0x00, 0x00],
                '\u00d1': [0x14, 0x0a, 0x11, 0x13, 0x15, 0x19, 0x11, 0x11, 0x00, 0x00],
                '\u00d2': [0x02, 0x04, 0x0e, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00d3': [0x08, 0x04, 0x0e, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00d4': [0x04, 0x0a, 0x0e, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00d5': [0x14, 0x0a, 0x0e, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00d6': [0x0a, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00d7': [0x00, 0x00, 0x00, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x00, 0x00],
                '\u00d8': [0x00, 0x0e, 0x19, 0x19, 0x15, 0x13, 0x13, 0x0e, 0x00, 0x00],
                '\u00d9': [0x02, 0x04, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00da': [0x08, 0x04, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00db': [0x04, 0x0a, 0x00, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00dc': [0x0a, 0x00, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00dd': [0x08, 0x04, 0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x00, 0x00],
                '\u00de': [0x00, 0x01, 0x0f, 0x11, 0x0f, 0x01, 0x01, 0x01, 0x00, 0x00],
                '\u00df': [0x00, 0x0e, 0x11, 0x09, 0x05, 0x09, 0x11, 0x0d, 0x00, 0x00],
                '\u00e0': [0x02, 0x04, 0x00, 0x0e, 0x10, 0x1e, 0x11, 0x1e, 0x00, 0x00],
                '\u00e1': [0x08, 0x04, 0x00, 0x0e, 0x10, 0x1e, 0x11, 0x1e, 0x00, 0x00],
                '\u00e2': [0x04, 0x0a, 0x00, 0x0e, 0x10, 0x1e, 0x11, 0x1e, 0x00, 0x00],
                '\u00e3': [0x14, 0x0a, 0x00, 0x0e, 0x10, 0x1e, 0x11, 0x1e, 0x00, 0x00],
                '\u00e4': [0x00, 0x0a, 0x00, 0x0e, 0x10, 0x1e, 0x11, 0x1e, 0x00, 0x00],
                '\u00e5': [0x04, 0x0a, 0x04, 0x0e, 0x10, 0x1e, 0x11, 0x1e, 0x00, 0x00],
                '\u00e6': [0x00, 0x00, 0x00, 0x1e, 0x28, 0x3e, 0x09, 0x3e, 0x00, 0x00],
                '\u00e7': [0x00, 0x00, 0x00, 0x0e, 0x11, 0x01, 0x11, 0x0e, 0x04, 0x02],
                '\u00e8': [0x02, 0x04, 0x00, 0x0e, 0x11, 0x1f, 0x01, 0x0e, 0x00, 0x00],
                '\u00e9': [0x08, 0x04, 0x00, 0x0e, 0x11, 0x1f, 0x01, 0x0e, 0x00, 0x00],
                '\u00ea': [0x04, 0x0a, 0x00, 0x0e, 0x11, 0x1f, 0x01, 0x0e, 0x00, 0x00],
                '\u00eb': [0x00, 0x0a, 0x00, 0x0e, 0x11, 0x1f, 0x01, 0x0e, 0x00, 0x00],
                '\u00ec': [0x02, 0x04, 0x00, 0x06, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00ed': [0x04, 0x02, 0x00, 0x06, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00ee': [0x04, 0x0a, 0x00, 0x06, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00ef': [0x00, 0x0a, 0x00, 0x06, 0x04, 0x04, 0x04, 0x0e, 0x00, 0x00],
                '\u00f0': [0x00, 0x03, 0x0c, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00f1': [0x14, 0x0a, 0x00, 0x0d, 0x13, 0x11, 0x11, 0x11, 0x00, 0x00],
                '\u00f2': [0x02, 0x04, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00f3': [0x08, 0x04, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00f4': [0x04, 0x0a, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00f5': [0x14, 0x0a, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00f6': [0x00, 0x0a, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00, 0x00],
                '\u00f7': [0x00, 0x00, 0x04, 0x00, 0x1f, 0x00, 0x04, 0x00, 0x00, 0x00],
                '\u00f8': [0x00, 0x00, 0x00, 0x1e, 0x19, 0x15, 0x13, 0x0f, 0x00, 0x00],
                '\u00f9': [0x02, 0x04, 0x00, 0x11, 0x11, 0x11, 0x19, 0x16, 0x00, 0x00],
                '\u00fa': [0x08, 0x04, 0x00, 0x11, 0x11, 0x11, 0x19, 0x16, 0x00, 0x00],
                '\u00fb': [0x04, 0x0a, 0x00, 0x11, 0x11, 0x11, 0x19, 0x16, 0x00, 0x00],
                '\u00fc': [0x00, 0x0a, 0x00, 0x11, 0x11, 0x11, 0x19, 0x16, 0x00, 0x00],
                '\u00fd': [0x00, 0x08, 0x04, 0x11, 0x11, 0x19, 0x16, 0x10, 0x11, 0x0e],
                '\u00fe': [0x00, 0x00, 0x01, 0x0f, 0x11, 0x11, 0x11, 0x0f, 0x01, 0x01],
                '\u00ff': [0x00, 0x0a, 0x00, 0x11, 0x11, 0x19, 0x16, 0x10, 0x11, 0x0e],
            };

            const SCREEN_WIDTH = 128;
            const SCREEN_HEIGHT = 64;

            const default_args = [{
                type: rt.boolTypeLiteral,
                name: "_rotation",
                initialize(rt, _this) { return rt.va(rt.boolTypeLiteral, true) }
            }, {
                type: rt.unsignedcharTypeLiteral,
                name: "_reset",
                initialize(rt, _this) { return rt.val(rt.unsignedcharTypeLiteral, 255) }
            }]
            // , {
            //     type: rt.unsignedcharTypeLiteral,
            //     name: "_clock",
            //     initialize(rt, _this) { return rt.val(rt.unsignedcharTypeLiteral, 255) }
            // }, {
            //     type: rt.unsignedcharTypeLiteral,
            //     name: "_data",
            //     initialize(rt, _this) { return rt.val(rt.unsignedcharTypeLiteral, 255) }
            // }];
            const U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t = rt.newClass("U8G2_SSD1306_128X64_NONAME_2_HW_I2C", default_args);
            const U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t = rt.newClass("U8G2_SSD1315_128X64_NONAME_2_HW_I2C", default_args);
            const U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t = rt.newClass("U8G2_SSD1306_128X64_NONAME_F_HW_I2C", default_args);
            const U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t = rt.newClass("U8G2_SSD1315_128X64_NONAME_F_HW_I2C", default_args);

            const defineConstructor = function (u8g2_Type, module) {
                return function (rt, _this, rotation, reset) {
                    return {
                        t: u8g2_Type,
                        v: {
                            members: {
                                bus_clock: rt.val(rt.unsignedlongTypeLiteral, 100000),
                                font: rt.String_makeValueFromJSString(""),
                                _rotation: rotation,
                                _reset: reset,
                                _clock: rt.val(rt.unsignedcharTypeLiteral, 255),
                                _data: rt.val(rt.unsignedcharTypeLiteral, 255),
                                __display: [],
                                __startedPage: false,
                                __module: module
                            }
                        },
                        left: false
                    }
                };
            }
            const u8g2_args = [rt.boolTypeLiteral, rt.unsignedcharTypeLiteral];
            rt.regFunc(defineConstructor(U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "ssd1306"), "global", "U8G2_SSD1306_128X64_NONAME_2_HW_I2C", u8g2_args, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t);
            rt.regFunc(defineConstructor(U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "ssd1315"), "global", "U8G2_SSD1315_128X64_NONAME_2_HW_I2C", u8g2_args, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t);
            rt.regFunc(defineConstructor(U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "ssd1306"), "global", "U8G2_SSD1306_128X64_NONAME_F_HW_I2C", u8g2_args, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t);
            rt.regFunc(defineConstructor(U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "ssd1315"), "global", "U8G2_SSD1315_128X64_NONAME_F_HW_I2C", u8g2_args, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t);

            rt.defVar("u8g2_font_6x10_tf", rt.String_t, rt.String_makeValueFromJSString("u8g2_font_6x10_tf"));
            rt.defVar("U8G2_R0", rt.boolTypeLiteral, rt.val(rt.boolTypeLiteral, true));
            rt.defVar("U8X8_PIN_NONE", rt.unsignedcharTypeLiteral, rt.val(rt.unsignedcharTypeLiteral, 255));

            const begin = function (rt, _this) {
                _this.v.members.__display = [];
                let html = '';
                for (var y = 0; y < SCREEN_HEIGHT; y++) {
                    html += '<div class=row>';
                    for (var x = 0; x < SCREEN_WIDTH; x++) {
                        _this.v.members.__display.push(0);
                        html += '<div class="oled-block""></div>';
                    }
                    html += "</div>";
                }
                $('#oled_value').html(html);
                _this.v.members.__oled_dom = Array.from(document.querySelectorAll("#oled .oled-block"));
                return rt.val(rt.boolTypeLiteral, 1);
            };
            rt.regFunc(begin, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "begin", [], rt.boolTypeLiteral);
            rt.regFunc(begin, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "begin", [], rt.boolTypeLiteral);
            rt.regFunc(begin, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "begin", [], rt.boolTypeLiteral);
            rt.regFunc(begin, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "begin", [], rt.boolTypeLiteral);

            const setBusClock = function (rt, _this, clock_speed) {
                _this.v.members.bus_clock = rt.val(rt.unsignedlongTypeLiteral, clock_speed.v);
            };
            rt.regFunc(setBusClock, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "setBusClock", [rt.unsignedlongTypeLiteral], rt.voidTypeLiteral);
            rt.regFunc(setBusClock, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "setBusClock", [rt.unsignedlongTypeLiteral], rt.voidTypeLiteral);
            rt.regFunc(setBusClock, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "setBusClock", [rt.unsignedlongTypeLiteral], rt.voidTypeLiteral);
            rt.regFunc(setBusClock, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "setBusClock", [rt.unsignedlongTypeLiteral], rt.voidTypeLiteral);

            const setFont = function (rt, _this, font) {
                _this.v.members.font = font;
            };
            rt.regFunc(setFont, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "setFont", [rt.String_t], rt.voidTypeLiteral);
            rt.regFunc(setFont, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "setFont", [rt.String_t], rt.voidTypeLiteral);
            rt.regFunc(setFont, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "setFont", [rt.String_t], rt.voidTypeLiteral);
            rt.regFunc(setFont, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "setFont", [rt.String_t], rt.voidTypeLiteral);

            const firstPage = function (rt, _this) {
                _this.v.members.__startedPage = true;
                clearDisplay(rt, _this);
                return rt.val(rt.boolTypeLiteral, 1);
            };
            rt.regFunc(firstPage, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "firstPage", [], rt.boolTypeLiteral);
            rt.regFunc(firstPage, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "firstPage", [], rt.boolTypeLiteral);
            rt.regFunc(firstPage, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "firstPage", [], rt.boolTypeLiteral);
            rt.regFunc(firstPage, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "firstPage", [], rt.boolTypeLiteral);

            const nextPage = function (rt, _this) {
                if (_this.v.members.__startedPage) {
                    _this.v.members.__startedPage = false;
                    sendBuffer(rt, _this);
                    return rt.val(rt.boolTypeLiteral, 1);
                } else {
                    return rt.val(rt.boolTypeLiteral, 0);
                }
            };
            rt.regFunc(nextPage, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "nextPage", [], rt.boolTypeLiteral);
            rt.regFunc(nextPage, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "nextPage", [], rt.boolTypeLiteral);
            rt.regFunc(nextPage, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "nextPage", [], rt.boolTypeLiteral);
            rt.regFunc(nextPage, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "nextPage", [], rt.boolTypeLiteral);

            const setArray = function (_this, x, y, w, h, arr) {
                for (let i = 0; i < h; i++) {
                    const py = y + i;
                    if (py < 0 || py >= SCREEN_HEIGHT) continue;
                    const line = arr[i].toString(2).padStart(w, '0').slice(-w).split('').reverse().join('');
                    for (let j = 0; j < w; j++) {
                        const px = x + j;
                        if (px < 0 || px >= SCREEN_WIDTH) continue;
                        const index = py * SCREEN_WIDTH + px;
                        _this.v.members.__display[index] = parseInt(line[j], 10);
                    }
                }
            };
            const drawStr = function (rt, _this, x, y, text) {
                const str = rt.charArray_getJSString(text);
                for (let i = 0; i < str.length; i++) {
                    const x_pos = x.v + i * 6;
                    const y_pos = y.v;
                    const char = u8g2_font_6x10_tf[str[i]];
                    if (!char) continue;
                    if (x_pos >= SCREEN_WIDTH) break;
                    setArray(_this, x_pos, y_pos - 8, 6, 10, char);
                }
            };
            const drawStr_args = [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.arrayPointerType(rt.charTypeLiteral)];
            rt.regFunc(drawStr, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "drawStr", drawStr_args, rt.voidTypeLiteral);
            rt.regFunc(drawStr, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "drawStr", drawStr_args, rt.voidTypeLiteral);
            rt.regFunc(drawStr, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "drawStr", drawStr_args, rt.voidTypeLiteral);
            rt.regFunc(drawStr, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "drawStr", drawStr_args, rt.voidTypeLiteral);

            const sendBuffer = function (rt, _this) {
                const display = _this.v.members.__display;
                for (let i = 0; i < display.length; i++) {
                    if ((_this.v.members.__oled_dom[i].style.backgroundColor === "" ? 0 : 1) !== display[i]) {

                        const color = _this.v.members.__module == 'ssd1306' ? "#eaeaea" : (i > 15 * SCREEN_WIDTH ? "#19c5ec" : "#f7ee47");
                        if (_this.v.members.__module == 'ssd1315' && i >= 15 * SCREEN_WIDTH && i < 16 * SCREEN_WIDTH) continue;
                        _this.v.members.__oled_dom[i].style.backgroundColor = display[i] ? color : "";
                    }
                }
            };
            rt.regFunc(sendBuffer, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "sendBuffer", [], rt.voidTypeLiteral);
            rt.regFunc(sendBuffer, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "sendBuffer", [], rt.voidTypeLiteral);
            rt.regFunc(sendBuffer, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "sendBuffer", [], rt.voidTypeLiteral);
            rt.regFunc(sendBuffer, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "sendBuffer", [], rt.voidTypeLiteral);

            const clearDisplay = function (rt, _this) {
                _this.v.members.__display.fill(0);
                sendBuffer(rt, _this);
            };
            rt.regFunc(clearDisplay, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "clearDisplay", [], rt.voidTypeLiteral);
            rt.regFunc(clearDisplay, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "clearDisplay", [], rt.voidTypeLiteral);
            rt.regFunc(clearDisplay, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "clearDisplay", [], rt.voidTypeLiteral);
            rt.regFunc(clearDisplay, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "clearDisplay", [], rt.voidTypeLiteral);

            const drawBitMap = function (_this, x, y, w, h, arr) {
                const bytesPerRow = Math.ceil(w / 8);
                for (let i = 0; i < h; i++) {
                    const py = y + i;
                    if (py < 0 || py >= SCREEN_HEIGHT) continue;
                    for (let j = 0; j < w; j++) {
                        const px = x + j;
                        if (px < 0 || px >= SCREEN_WIDTH) continue;
                        const byteIndex = i * bytesPerRow + (j >> 3);
                        const bitIndex = j & 7; // LSB-first
                        const bit = (arr[byteIndex] >> bitIndex) & 0x01;
                        const index = py * SCREEN_WIDTH + px;
                        _this.v.members.__display[index] = bit;
                    }
                }
            };
            const drawXBMP = function (rt, _this, x, y, w, h, data) {
                const dataArray = data.v.target.map(obj => obj.v);
                drawBitMap(_this, x.v, y.v, w.v, h.v, dataArray);
            };
            const drawXBMP_args = [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.arrayPointerType(rt.unsignedcharTypeLiteral)];
            rt.regFunc(drawXBMP, U8G2_SSD1306_128X64_NONAME_2_HW_I2C_t, "drawXBMP", drawXBMP_args, rt.voidTypeLiteral);
            rt.regFunc(drawXBMP, U8G2_SSD1315_128X64_NONAME_2_HW_I2C_t, "drawXBMP", drawXBMP_args, rt.voidTypeLiteral);
            rt.regFunc(drawXBMP, U8G2_SSD1306_128X64_NONAME_F_HW_I2C_t, "drawXBMP", drawXBMP_args, rt.voidTypeLiteral);
            rt.regFunc(drawXBMP, U8G2_SSD1315_128X64_NONAME_F_HW_I2C_t, "drawXBMP", drawXBMP_args, rt.voidTypeLiteral);
        }
    },

    // Optical IR Barrier library (Arduino UNO Timer2 -> JSCPP simulation runtime)
    "IrBarrier.h": {
        load: function (rt) {
            Simulator.Mosaic.irBarrierInterrupts = {};
            Simulator.Mosaic.irBarrierLastValues = {};

            rt.regFunc(function (rt, _this, pin) {
                const pinStr = Simulator.getPinString(pin.v);
                const comp = Simulator.pinList.find((c) => c.pin == pinStr && c.id.startsWith('ir-barrier-emitter'));
                if (comp) {
                    const mod = Simulator.getModuleByKey('ir-barrier-emitter');
                    if (mod) Simulator.setAnimator(mod, comp.id, 1);
                }
            }, "global", "irBarrier_startEmitter", [rt.unsignedcharTypeLiteral], rt.voidTypeLiteral);

            rt.regFunc(function (rt, _this, pin) {
                const pinStr = Simulator.getPinString(pin.v);
                const sliderVal = Simulator.getPinSliderValue(pinStr);
                return rt.val(rt.boolTypeLiteral, sliderVal === undefined ? true : Boolean(sliderVal));
            }, "global", "irBarrier_isLost", [rt.unsignedcharTypeLiteral], rt.boolTypeLiteral);

            rt.regFunc(function (rt, _this, pin, mode, cb) {
                const pinStr = Simulator.getPinString(pin.v);
                const handlers = Simulator.Mosaic.irBarrierInterrupts[pinStr] || (Simulator.Mosaic.irBarrierInterrupts[pinStr] = {});
                const entry = { rt: rt, _this: _this, ret: cb };
                if (mode.v === 0) handlers.lost = entry;
                else if (mode.v === 1) handlers.restored = entry;
                else if (mode.v === 2) handlers.change = entry;
            }, "global", "irBarrier_attachCallback", [rt.unsignedcharTypeLiteral, rt.unsignedcharTypeLiteral, rt.functionType(rt.voidTypeLiteral, [])], rt.voidTypeLiteral);
        }
    },
    "Adafruit_I2CDevice.h": {
        load: function (rt) { }
    },
    "SD.h": {
        init: function (rt, className, defineGlobal) {
            const B = rt.boolTypeLiteral, UC = rt.unsignedcharTypeLiteral, UI = rt.unsignedintTypeLiteral, V = rt.voidTypeLiteral;
            rt.defVar("FILE_READ", UC, rt.val(UC, 0));
            rt.defVar("FILE_WRITE", UC, rt.val(UC, 1));
            rt.data = rt.data || {};
            rt.data.sdCsPin = "10";

            const findSdModule = () => typeof Simulator !== "undefined" && Array.isArray(Simulator.pinList)
                ? ["adafruitDatalog_", "sdSpi_", "openlog_"]
                    .map((prefix) => Simulator.pinList.find((m) => m.id === prefix + rt.data.sdCsPin))
                    .find(Boolean) || null
                : null;

            const animateSdVisual = () => {
                const modComp = findSdModule();
                const modDef = modComp && typeof Simulator !== "undefined" && Simulator.getModuleByKey(modComp.id.split("_")[0]);
                if (modDef) Simulator.setAnimator(modDef, modComp.id);
            };

            const File_t = rt.newClass("File", [{ type: B, name: "_isOpen", initialize(rt) { return rt.val(B, false); } }]);
            const makeFile = (open) => ({ t: File_t, v: { members: { _isOpen: rt.val(B, !!open) } }, left: false });
            rt.regFunc(() => makeFile(false), "global", "File", [], File_t);
            rt.regFunc((rt, _this) => rt.val(B, !!_this.v.members._isOpen.v), File_t, "o(bool)", [], B);
            rt.regFunc((rt, _this) => rt.val(B, !_this.v.members._isOpen.v), File_t, "o(!)", [], B);
            ["print", "println", "write"].forEach((m) => rt.regFunc(() => { animateSdVisual(); return rt.val(UI, 1); }, File_t, m, ['?'], UI));
            rt.regFunc(() => { }, File_t, "flush", [], V);
            rt.regFunc((rt, _this) => { _this.v.members._isOpen.v = false; }, File_t, "close", [], V);

            const SD_t = rt.newClass(className, []);
            rt.regFunc((rt, _this, csPin) => {
                if (csPin && typeof Simulator !== "undefined" && Simulator.getPinString) {
                    rt.data.sdCsPin = Simulator.getPinString(csPin.v);
                    const modComp = findSdModule();
                    if (modComp && typeof $ !== "undefined") $("#" + modComp.id).find(".subtitle-module").html("SPI - " + Simulator.getPinString(csPin.v, true));
                }
                return rt.val(B, true);
            }, SD_t, "begin", ['?'], B);
            rt.regFunc(() => makeFile(true), SD_t, "open", ['?'], File_t);
            if (defineGlobal) rt.defVar("SD", SD_t, { t: SD_t, v: { members: {} }, left: false });
        },
        load: function (rt) {
            this.init(rt, "SDClass", true);
        }
    },
    "SdFat.h": {
        load: function (rt) {
            LIBRARIES_H["SD.h"].init(rt, "SdFat", false);
        }
    },
    "RTClib.h": {
        load: function (rt) {
            const B = rt.boolTypeLiteral, UC = rt.unsignedcharTypeLiteral, UI = rt.unsignedintTypeLiteral, V = rt.voidTypeLiteral;
            const DateTime_t = rt.newClass("DateTime", [
                { type: UI, name: "_y", initialize(rt) { return rt.val(UI, 2000); } },
                { type: UC, name: "_m", initialize(rt) { return rt.val(UC, 1); } },
                { type: UC, name: "_d", initialize(rt) { return rt.val(UC, 1); } },
                { type: UC, name: "_hh", initialize(rt) { return rt.val(UC, 0); } },
                { type: UC, name: "_mm", initialize(rt) { return rt.val(UC, 0); } },
                { type: UC, name: "_ss", initialize(rt) { return rt.val(UC, 0); } }
            ]);
            const makeNow = () => {
                const d = new Date();
                return {
                    t: DateTime_t,
                    v: { members: { _y: rt.val(UI, d.getFullYear()), _m: rt.val(UC, d.getMonth() + 1), _d: rt.val(UC, d.getDate()), _hh: rt.val(UC, d.getHours()), _mm: rt.val(UC, d.getMinutes()), _ss: rt.val(UC, d.getSeconds()) } },
                    left: false
                };
            };
            rt.regFunc(makeNow, "global", "DateTime", ['?'], DateTime_t);
            [["year", "_y", UI], ["month", "_m", UC], ["day", "_d", UC], ["hour", "_hh", UC], ["minute", "_mm", UC], ["second", "_ss", UC]]
                .forEach(([fn, mem, t]) => rt.regFunc((rt, _this) => _this.v.members[mem], DateTime_t, fn, [], t));

            ["RTC_PCF8523", "RTC_DS1307"].forEach((name) => {
                const Rtc_t = rt.newClass(name, []);
                [["begin", B, true], ["initialized", B, true], ["lostPower", B, false], ["isrunning", B, true]]
                    .forEach(([fn, t, v]) => rt.regFunc(() => rt.val(t, v), Rtc_t, fn, ['?'], t));
                rt.regFunc(() => { }, Rtc_t, "start", [], V);
                rt.regFunc(() => { }, Rtc_t, "adjust", [DateTime_t], V);
                rt.regFunc(makeNow, Rtc_t, "now", [], DateTime_t);
            });
        }
    }

};