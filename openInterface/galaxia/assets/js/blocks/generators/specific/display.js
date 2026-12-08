/**
 * @fileoverview Display generators for Thingz - Galaxia.
 */

// Galaxia - Screen

Blockly.Python.display_galaxia_screen_set_text = function (block) {
    const text = Blockly.Python.valueToCode(block, "TEXT", Blockly.Python.ORDER_NONE) || "''";
    if (Blockly.Constants.Utils.isInputTextBlock(block, "TEXT")) {
        return "print(" + text + ")" + NEWLINE;
    } else {
        return "print(str(" + text + "))" + NEWLINE;
    }
};

Blockly.Python.display_galaxia_screen_set_text_value = function (block) {
    const text = Blockly.Python.valueToCode(block, "TEXT", Blockly.Python.ORDER_NONE) || "''";
    const value = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE);
    if (Blockly.Constants.Utils.isInputTextBlock(block, "TEXT")) {
        return "print(" + text + ")\nprint(str(" + value + "))" + NEWLINE;
    } else {
        return "print(str(" + text + "))\nprint(str(" + value + "))" + NEWLINE;
    }
};

Blockly.Python.display_galaxia_screen_clear = function () {
    Blockly.Python.addFunction('display_clear', FUNCTIONS_GALAXIA.DEF_GALAXIA_SCREEN_CLEAR);
    return "display_clear()" + NEWLINE;
};

// Galaxia - RGB LED

Blockly.Python.display_galaxia_led_set_colors_rgb = function (block) {
    const red = Blockly.Python.valueToCode(block, "RED", Blockly.Python.ORDER_NONE) || 0;
    const green = Blockly.Python.valueToCode(block, "GREEN", Blockly.Python.ORDER_NONE) || 0;
    const blue = Blockly.Python.valueToCode(block, "BLUE", Blockly.Python.ORDER_NONE) || 0;
    return "led.set_colors(" + red + ", " + green + ", " + blue + ")" + NEWLINE;
};

Blockly.Python.display_galaxia_led_set_colors_palette = function (block) {
    const color = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "";
    if (color) {
        return "led.set_colors" + color + NEWLINE;
    }
    return "led.set_colors(0, 0, 0)" + NEWLINE;
};

Blockly.Python.display_galaxia_led_set_color = function (block) {
    const color = block.getFieldValue("COLOR");
    const value = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE) || 0;
    switch (color) {
        case 'RED':
            return "led.set_red(" + value + ")" + NEWLINE;
        case 'GREEN':
            return "led.set_green(" + value + ")" + NEWLINE;
        case 'BLUE':
            return "led.set_blue(" + value + ")" + NEWLINE;
    }
};

Blockly.Python.display_galaxia_led_get_color = function (block) {
    const color = block.getFieldValue("COLOR");
    switch (color) {
        case 'RED':
            return ["led.get_red()", Blockly.Python.ORDER_ATOMIC];
        case 'GREEN':
            return ["led.get_green()", Blockly.Python.ORDER_ATOMIC];
        case 'BLUE':
            return ["led.get_blue()", Blockly.Python.ORDER_ATOMIC];
    }
};

// Galaxia - Graphics

Blockly.Python.display_galaxia_set_mode = function (block) {
    const mode = block.getFieldValue("MODE");
    return "display." + mode + "()" + NEWLINE;
};

Blockly.Python.display_galaxia_plot_add_point = function (block) {
    const point = Blockly.Python.valueToCode(block, "POINT", Blockly.Python.ORDER_NONE) || 0;
    return "display.plot.add_point(" + point + ")" + NEWLINE;
};

Blockly.Python.display_galaxia_plot_set_y_scale = function (block) {
    const min = Blockly.Python.valueToCode(block, "MIN", Blockly.Python.ORDER_NONE) || 0;
    const max = Blockly.Python.valueToCode(block, "MAX", Blockly.Python.ORDER_NONE) || 100;
    return "display.plot.set_y_scale(" + min + "," + max + ")" + NEWLINE;
};

Blockly.Python.display_galaxia_animate_function = function (block) {
    const callbackName = "on_display_animate_cb";
    const branchCode = Blockly.Python.statementToCode(block, "DO");
    const result = Blockly.Python.valueToCode(block, "POINT", Blockly.Python.ORDER_NONE) || 50;
    const interval = Blockly.Python.valueToCode(block, "INTERVAL", Blockly.Python.ORDER_NONE) || 1;
    const globalVar = Blockly.Python.getUsedGlobalVarInBlock(block, branchCode);
    const defEvent = "def " + callbackName + "():" + NEWLINE + globalVar + branchCode + Blockly.Python.INDENT + "return " + result + NEWLINE;
    const callEvent = "display.plot.set_animate_function(" + callbackName + ", " + interval * 1000 + ")";
    Blockly.Python.codeFunctions_["%" + callbackName] = defEvent;
    Blockly.Python.userOnStart_["%" + callbackName] = callEvent;
    return "";
};

Blockly.Python.display_galaxia_raw_print = function (block) {
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || 0;
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || 0;
    const text = Blockly.Python.valueToCode(block, "TEXT", Blockly.Python.ORDER_NONE) || "''";
    return `display.raw.print(${x}, ${y}, ${text})` + NEWLINE;
}

Blockly.Python.display_galaxia_raw_text = function (block) {
    const text = Blockly.Python.valueToCode(block, "TEXT", Blockly.Python.ORDER_NONE) || "''";
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || 0;
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || 0;
    const color = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0,0,0)";
    const colorValue = color.replace("(", "").replace(")", "").split(",");
    const hexColor = Blockly.utils.colour.rgbToHex(colorValue[0], colorValue[1], colorValue[2]);
    const hexLiteral = "0x" + hexColor.replace("#", "").replace("'", "");
    return `text = display.raw.Text(${x}, ${y}, ${text}, ${hexLiteral})` + NEWLINE + 'text.show(True)' + NEWLINE;
}

Blockly.Python.display_galaxia_raw_rect = function (block) {
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || 0;
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || 0;
    const w = Blockly.Python.valueToCode(block, "W", Blockly.Python.ORDER_NONE) || 0;
    const h = Blockly.Python.valueToCode(block, "H", Blockly.Python.ORDER_NONE) || 0;
    const color = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0,0,0)";
    const colorValue = color.replace("(", "").replace(")", "").split(",");
    const hexColor = Blockly.utils.colour.rgbToHex(colorValue[0], colorValue[1], colorValue[2]);
    const hexLiteral = "0x" + hexColor.replace("#", "").replace("'", "");
    return `rect = display.raw.Rect(${x}, ${y}, ${w}, ${h}, ${hexLiteral})` + NEWLINE + 'rect.show(True)' + NEWLINE;
};

Blockly.Python.display_galaxia_raw_print_img = function (block) {
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || 0;
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || 0;
    const img = Blockly.Python.valueToCode(block, "IMAGE", Blockly.Python.ORDER_NONE) || "''";
    return `display.raw.show()${NEWLINE}display.raw.print_bmp(${x}, ${y}, ${img})${NEWLINE}`;
};

Blockly.Python.display_galaxia_raw_print_custom_img = function (block) {
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || 0;
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || 0;
    const img = block.getFieldValue("IMAGE");
    return `display.raw.show()${NEWLINE}display.raw.print_bmp(${x}, ${y}, "${img}")${NEWLINE}`;
};

// LCD

Blockly.Python.display_lcdSetText = function (block) {
    const txt = Blockly.Python.valueToCode(block, "TEXT", Blockly.Python.ORDER_NONE) || "''";
    const line = block.getFieldValue("LINE");
    const position = block.getFieldValue("POS");
    const addr = block.getFieldValue("ADDR") || "0x3e";
    if (addr == "0x3f" || addr == "0x27") {
        Blockly.Python.addImport('esp32_lcd_i2c8574', IMPORT_ESP32_LCD_I2C8574);
        Blockly.Python.addInit('lcd8574', "lcd8574 = I2cLcd(I2C(scl=Pin(13), sda=Pin(14)), i2c_addr=" + addr + ")");
        if (Blockly.Constants.Utils.isInputTextBlock(block, "TEXT")) {
            return "lcd8574.move_to(" + position + ", " + line + ")" + NEWLINE + "lcd8574.write(" + txt + ")" + NEWLINE;
        } else {
            return "lcd8574.move_to(" + position + ", " + line + ")" + NEWLINE + "lcd8574.write(str(" + txt + "))" + NEWLINE;
        }
    } else {
        Blockly.Python.addImport('esp32_lcd_i2c', IMPORT_ESP32_LCD1602);
        Blockly.Python.addInit('lcd', "lcd = LCD1602(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
        if (Blockly.Constants.Utils.isInputTextBlock(block, "TEXT")) {
            return "lcd.setCursor(" + position + ", " + line + ")" + NEWLINE + "lcd.writeTxt(" + txt + ")" + NEWLINE;
        } else {
            return "lcd.setCursor(" + position + ", " + line + ")" + NEWLINE + "lcd.writeTxt(str(" + txt + "))" + NEWLINE;
        }
    }
};

Blockly.Python.display_lcdClear = function (block) {
    const addr = block.getFieldValue("ADDR") || "0x3e";
    if (addr == "0x3f" || addr == "0x27") {
        Blockly.Python.addImport('esp32_lcd_i2c8574', IMPORT_ESP32_LCD_I2C8574);
        Blockly.Python.addInit('lcd8574', "lcd8574 = I2cLcd(I2C(scl=Pin(13), sda=Pin(14)), i2c_addr=" + addr + ")");
        return "lcd8574.clear()" + NEWLINE;
    } else {
        Blockly.Python.addImport('esp32_lcd_i2c', IMPORT_ESP32_LCD1602);
        Blockly.Python.addInit('lcd', "lcd = LCD1602(i2c=I2C(scl=Pin(13), sda=Pin(14)))");
        return "lcd.clear()" + NEWLINE;
    }
};

// OLED

Blockly.Python.display_addOledText = function (block) {
    const str = Blockly.Python.valueToCode(block, "TEXT", Blockly.Python.ORDER_NONE) || "''";
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || "0";
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || "0";
    Blockly.Python.addImport('ssd1306', IMPORT_ESP32_SSD1306_I2C);
    Blockly.Python.addInit('oled', "oled = SSD1306_I2C(128, 64, I2C(scl=Pin(13), sda=Pin(14)))");
    if (Blockly.Constants.Utils.isInputTextBlock(block, "TEXT")) {
        return "oled.text(" + str + ", " + x + ", " + y + ")" + NEWLINE + "oled.show()" + NEWLINE;
    } else {
        return "oled.text(str(" + str + "), " + x + ", " + y + ")" + NEWLINE + "oled.show()" + NEWLINE;
    }
};

Blockly.Python.display_setOledPixel = function (block) {
    const state = Blockly.Python.valueToCode(block, "STATE", Blockly.Python.ORDER_NONE) || "0";
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || "0";
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || "0";
    Blockly.Python.addImport('ssd1306', IMPORT_ESP32_SSD1306_I2C);
    Blockly.Python.addInit('oled', "oled = SSD1306_I2C(128, 64, I2C(scl=Pin(13), sda=Pin(14)))");
    return "oled.pixel(" + x + ", " + y + ", " + state + ")" + NEWLINE + "oled.show()" + NEWLINE;
};

Blockly.Python.display_drawOledLine = function (block) {
    const xa = Blockly.Python.valueToCode(block, "XA", Blockly.Python.ORDER_NONE) || "0";
    const ya = Blockly.Python.valueToCode(block, "YA", Blockly.Python.ORDER_NONE) || "0";
    const xb = Blockly.Python.valueToCode(block, "XB", Blockly.Python.ORDER_NONE) || "0";
    const yb = Blockly.Python.valueToCode(block, "YB", Blockly.Python.ORDER_NONE) || "0";
    Blockly.Python.addImport('ssd1306', IMPORT_ESP32_SSD1306_I2C);
    Blockly.Python.addInit('oled', "oled = SSD1306_I2C(128, 64, I2C(scl=Pin(13), sda=Pin(14)))");
    return "oled.line(" + xa + ", " + ya + ", " + xb + ", " + yb + ", 1)" + NEWLINE + "oled.show()" + NEWLINE;
};

Blockly.Python.display_showOledIcon = function (block) {
    Blockly.Python.addImport('ssd1306', IMPORT_ESP32_SSD1306_I2C);
    Blockly.Python.addInit('oled', "oled = SSD1306_I2C(128, 64, I2C(scl=Pin(13), sda=Pin(14)))");
    const i = block.getFieldValue("ICON");
    const x = Blockly.Python.valueToCode(block, "X", Blockly.Python.ORDER_NONE) || "0";
    const y = Blockly.Python.valueToCode(block, "Y", Blockly.Python.ORDER_NONE) || "0";
    return "oled.blit(oled.STAMP_" + i + ", " + x + ", " + y + ")" + NEWLINE + "oled.show()" + NEWLINE;
};


Blockly.Python.display_clearOledScreen = function () {
    Blockly.Python.addImport('ssd1306', IMPORT_ESP32_SSD1306_I2C);
    Blockly.Python.addInit('oled', "oled = SSD1306_I2C(128, 64, I2C(scl=Pin(13), sda=Pin(14)))");
    return "oled.fill(0)" + NEWLINE + "oled.show()" + NEWLINE;
};

Blockly.Python.display_setOledBackground = function (block) {
    const color = block.getFieldValue("BACKGROUND");
    Blockly.Python.addImport('ssd1306', IMPORT_ESP32_SSD1306_I2C);
    Blockly.Python.addInit('oled', "oled = SSD1306_I2C(128, 64, I2C(scl=Pin(13), sda=Pin(14)))");
    return "oled.invert(" + color + ")" + NEWLINE;
};

// LED modules

Blockly.Python.display_setGroveSocketLed = function (block) {
    const pinName = Blockly.Python.Generators.digital_write(block.getFieldValue("PIN"), 'LED Module');
    const state = Blockly.Python.valueToCode(block, "STATE", Blockly.Python.ORDER_NONE) || "0";
    Blockly.Python.addFunction('writeDigital', FUNCTIONS_GALAXIA.DEF_WRITE_DIGITAL);
    return "writeDigital(" + pinName + ", " + state + ")" + NEWLINE;
};

Blockly.Python.display_setLEDintensity = function (block) {
    const pin = block.getFieldValue("PIN");
    const value = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE) || "0";
    const pinName = Blockly.Python.Generators.pwm(pin, 'LED Module');
    Blockly.Python.addFunction('writePWM', FUNCTIONS_GALAXIA.DEF_WRITE_WPM);
    return "writePWM(" + pinName + ", " + value + "*1023/100)" + NEWLINE;
};

/**
 * This is not a block generator, it's util function used in all neopixel blocks.
 * Add neopixel init code.
 * @param {int} numPin
 * @param {int} ledCount
 */
Blockly.Python.DISPLAY_NEOPIXEL_INIT_GENERATOR = function (block, pin, ledCount) {
    const numPin = pin.substr(1);
    Blockly.Python.addInit('neopixel_' + pin, "# Neopixel on " + pin);
    Blockly.Python.addInit(pin, pin + " = Pin(" + pin.replace('p', '') + ", Pin.OUT)");
    Blockly.Python.addImport('neopixel', IMPORT_NEOPIXEL);
    // the "all LEDs" and rainbow blocks use the constant
    Blockly.Python.addConstant('led_count_' + numPin, NEOPIXEL_LED_COUNT + numPin + " = " + ledCount);
    Blockly.Python.addInit('neopixel_' + numPin, "np_" + numPin + " = " + "neopixel." + "NeoPixel(" + pin + ", " + NEOPIXEL_LED_COUNT + numPin + ")");
    block.workspace.getVariableMap().createVariable(NEOPIXEL_LED_COUNT + numPin);
};

/**
 * This is not a block generator, it's util function used in all neopixel blocks.
 * Check if neopixel is already defined on given pin.
 * @return {bool} alreadyDefined
 */
Blockly.Python.neopixel_checkDefinedBlock = function (block, pin) {
    const definedBlocks = block.workspace.getBlocksByType('display_defineNeopixel');
    let alreadyDefined = false;
    for (block in definedBlocks) {
        const fieldDropdownPin = definedBlocks[block].getField('PIN');
        const selectedOption = fieldDropdownPin.getValue();
        if (selectedOption == pin && !definedBlocks[block].hasDisabledReason(Blockly.constants.MANUALLY_DISABLED)) {
            alreadyDefined = true;
        }
    }
    return alreadyDefined;
};

Blockly.Python.display_defineNeopixel = function (block) {
    const ledCount = block.getFieldValue("N");
    const pin = block.getFieldValue("PIN");
    Blockly.Python.DISPLAY_NEOPIXEL_INIT_GENERATOR(block, pin, ledCount);
    return "";
};

Blockly.Python.display_controlNeopixelLed = function (block) {
    let pin = block.getFieldValue("PIN");
    var led = Blockly.Python.valueToCode(block, "LED", Blockly.Python.ORDER_NONE) || "0";
    var r = Blockly.Python.valueToCode(block, "R", Blockly.Python.ORDER_NONE) || "0";
    var g = Blockly.Python.valueToCode(block, "G", Blockly.Python.ORDER_NONE) || "0";
    var b = Blockly.Python.valueToCode(block, "B", Blockly.Python.ORDER_NONE) || "0";
    if (!Blockly.Python.neopixel_checkDefinedBlock(block, pin)) {
        Blockly.Python.DISPLAY_NEOPIXEL_INIT_GENERATOR(block, pin, "30");
    }
    return "np_" + pin.substr(1) + "[" + led + "] = (" + r + ", " + g + ", " + b + ")" + NEWLINE + "np_" + pin.substr(1) + ".write()" + NEWLINE;
};

Blockly.Python.display_controlColorNeopixelLed = function (block) {
    let pin = block.getFieldValue("PIN");
    let ledIndex = Blockly.Python.valueToCode(block, "LED", Blockly.Python.ORDER_NONE) || "0";
    let colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0,0,0)";
    Blockly.Python.DISPLAY_NEOPIXEL_INIT_GENERATOR(block, pin, "30");
    return "np_" + pin.substr(1) + "[" + ledIndex + "] = " + colour + NEWLINE + "np_" + pin.substr(1) + ".write()" + NEWLINE;
};

Blockly.Python.display_neopixel_controlAllLedRGB = function (block) {
    let pin = block.getFieldValue("PIN");
    var r = Blockly.Python.valueToCode(block, "R", Blockly.Python.ORDER_NONE) || "0";
    var g = Blockly.Python.valueToCode(block, "G", Blockly.Python.ORDER_NONE) || "0";
    var b = Blockly.Python.valueToCode(block, "B", Blockly.Python.ORDER_NONE) || "0";
    if (!Blockly.Python.neopixel_checkDefinedBlock(block, pin)) {
        Blockly.Python.DISPLAY_NEOPIXEL_INIT_GENERATOR(block, pin, "30");
    }
    Blockly.Python.addFunction('neopixel_showAllLed', FUNCTIONS_GALAXIA.DEF_NEOPIXEL_SHOW_ALL_LED);
    return "neopixel_showAllLed(np_" + pin.substr(1) + ", " + NEOPIXEL_LED_COUNT + pin.substr(1) + ", " + r + ", " + g + ", " + b + ")" + NEWLINE;
};

Blockly.Python.display_neopixel_controlAllLedPalette = function (block) {
    let pin = block.getFieldValue("PIN");
    let colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0,0,0)";
    let colourList = colour.match(/([0-9]{1,3})/g);
    if (!Blockly.Python.neopixel_checkDefinedBlock(block, pin)) {
        Blockly.Python.DISPLAY_NEOPIXEL_INIT_GENERATOR(block, pin, "30");
    }
    Blockly.Python.addFunction('neopixel_showAllLed', FUNCTIONS_GALAXIA.DEF_NEOPIXEL_SHOW_ALL_LED);
    return "neopixel_showAllLed(np_" + pin.substr(1) + ", " + NEOPIXEL_LED_COUNT + pin.substr(1) + ", " + colourList[0] + ", " + colourList[1] + ", " + colourList[2] + ")" + NEWLINE;
};

Blockly.Python.display_rainbowNeopixel = function (block) {
    let pin = block.getFieldValue("PIN");
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addFunction('neopixel_showAllLed', FUNCTIONS_GALAXIA.DEF_NEOPIXEL_SHOW_ALL_LED);
    if (!Blockly.Python.neopixel_checkDefinedBlock(block, pin)) {
        Blockly.Python.DISPLAY_NEOPIXEL_INIT_GENERATOR(block, pin, "30");
    }
    Blockly.Python.addFunction('neopixel_rainbow', FUNCTIONS_GALAXIA.DEF_NEOPIXEL_RAINBOW);
    return "neopixel_rainbow(np_" + pin.substr(1) + ", " + NEOPIXEL_LED_COUNT + pin.substr(1) + ")" + NEWLINE;
};

Blockly.Python.display_setNumberGrove4Digit = function (block) {
    const pinName_CLK = Blockly.Python.Generators.digital_write(block.getFieldValue("CLK"));
    const pinName_DIO = Blockly.Python.Generators.digital_write(block.getFieldValue("DIO"));
    const n = Blockly.Python.valueToCode(block, "N", Blockly.Python.ORDER_NONE) || "0";
    const displayOption = block.getFieldValue("SHOW");
    const objName = "tm1637_" + pinName_CLK;
    Blockly.Python.addImport('esp32_tm1637', IMPORT_ESP32_TM1637);
    Blockly.Python.addInit(objName + '_codeFlag', '# 4 Digit Display CLK/DIO on ' + pinName_CLK + '/' + pinName_DIO);
    Blockly.Python.addInit(objName, objName + " = TM1637(clk=" + pinName_CLK + ", dio=" + pinName_DIO + ")");
    switch (displayOption) {
        case "NUM":
            return objName + ".number(int(" + n + "))" + NEWLINE;
        case "TEMP":
            return objName + ".temperature(int(" + n + "))" + NEWLINE;
        default:
            throw Error("Unhandled display option: " + displayOption);
    }
};

Blockly.Python.display_setClockGrove4Digit = function (block) {
    let date = new Date();
    const pinName_CLK = Blockly.Python.Generators.digital_write(block.getFieldValue("CLK"));
    const pinName_DIO = Blockly.Python.Generators.digital_write(block.getFieldValue("DIO"));
    const objName = "tm1637_" + pinName_CLK;
    Blockly.Python.addImport('esp32_tm1637', IMPORT_ESP32_TM1637);
    Blockly.Python.addImport('utime', IMPORT_UTIME);
    Blockly.Python.addConstant('chronometer', "t0 = utime.ticks_ms()");
    block.workspace.getVariableMap().createVariable('t0');
    Blockly.Python.addConstant('time_read',
        "#Warning, the clock is recovered by browser when the board is flashed." + NEWLINE +
        "#If the board is powered off, time will not flow." + NEWLINE +
        "MIN_START = " + date.getMinutes() + NEWLINE +
        "HOUR_START = " + date.getHours());
    Blockly.Python.addFunction('getCurrentTime', FUNCTIONS_GALAXIA.DEF_GET_CURRENT_TIME);
    Blockly.Python.addInit(objName + '_codeFlag', '# 4 Digit Display CLK/DIO on ' + pinName_CLK + '/' + pinName_DIO);
    Blockly.Python.addInit(objName, objName + " = TM1637(clk=" + pinName_CLK + ", dio=" + pinName_DIO + ")");
    return objName + ".clock(getCurrentTime())" + NEWLINE;
};

Blockly.Python.display_setLevelLedBar = function (block) {
    const pinName_DI = Blockly.Python.Generators.digital_write(block.getFieldValue("DI"));
    const pinName_DCKI = Blockly.Python.Generators.digital_write(block.getFieldValue("DCKI"));
    const objName = 'ledBar_' + pinName_DI;
    Blockly.Python.addImport('esp32_my9221', IMPORT_ESP32_MY9221);
    Blockly.Python.addInit(objName + '_codeFlag', '# LED Bar DI/DCKI on ' + pinName_DI + '/' + pinName_DCKI);
    Blockly.Python.addInit(objName, objName + " = MY9221(" + pinName_DI + ", " + pinName_DCKI + ")");
    const level = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_NONE) || "0";
    return objName + ".level(" + level + ")" + NEWLINE;
};

Blockly.Python.display_my9221_reverse = function (block) {
    const pinName_DI = Blockly.Python.Generators.digital_write(block.getFieldValue("DI"));
    const pinName_DCKI = Blockly.Python.Generators.digital_write(block.getFieldValue("DCKI"));
    const objName = 'ledBar_' + pinName_DI;
    Blockly.Python.addImport('esp32_my9221', IMPORT_ESP32_MY9221);
    Blockly.Python.addInit(objName + '_codeFlag', '# LED Bar DI/DCKI on ' + pinName_DI + '/' + pinName_DCKI);
    Blockly.Python.addInit(objName, objName + " = MY9221(" + pinName_DI + ", " + pinName_DCKI + ")");
    const state = Blockly.Python.valueToCode(block, "STATE", Blockly.Python.ORDER_NONE) || "0";
    return objName + ".reverse(" + state + ")" + NEWLINE;
};

// CONTROL VARIABLE COLOR LED
Blockly.Python.display_setVariableColorLED = function (block) {
    const pin = block.getFieldValue("PIN");
    const pinName = Blockly.Python.Generators.pwm(pin, 'Variable Color LED');
    let value = Blockly.Python.valueToCode(block, "VALUE", Blockly.Python.ORDER_ATOMIC) || "0";
    Blockly.Python.addFunction('writePWM', FUNCTIONS_GALAXIA.DEF_WRITE_WPM);
    return "writePWM(" + pinName + ", 1023*(1-" + value + "/100))" + NEWLINE;
};

Blockly.Python.display_defineChainableRGBLed = function (block) {
    const ledCount = block.getFieldValue("N") || "3";
    const pinDIN = block.getFieldValue("DIN");
    const pinCIN = block.getFieldValue("CIN");
    const pinDIN_NAME = Blockly.Python.Generators.digital_write(pinDIN, 'Chainable LED DIN');
    const pinCIN_NAME = Blockly.Python.Generators.digital_write(pinCIN, 'Chainable LED CIN');
    const objName = 'chainable_led_' + pinCIN.replace('p', '');
    Blockly.Python.addImport('esp32_chainableLED', IMPORT_ESP32_P9813);
    Blockly.Python.addConstant(objName, CHAINABLE_LED_COUNT + '_' + pinCIN.replace('p', '') + " = " + ledCount);
    Blockly.Python.addInit(objName, "chainable_led_" + pinCIN.replace('p', '') + " = " + "P9813(" + pinCIN_NAME + ", " + pinDIN_NAME + ", " + CHAINABLE_LED_COUNT + "_" + pinCIN.replace('p', '') + ")");
    return "";
};

/**
 * This is not a block generator, it's util function used in all chainable LED blocks.
 * Check if chainable LED is already defined on given pin.
 * @return {bool} alreadyDefined
 */
Blockly.Python.chainableLED_checkDefinedBlock = function (block, pin) {
    const definedBlocks = block.workspace.getBlocksByType('display_defineChainableRGBLed');
    let alreadyDefined = false;
    for (block in definedBlocks) {
        const fieldDropdownPin = definedBlocks[block].getField('CIN');
        const selectedOption = fieldDropdownPin.getValue();
        if (selectedOption == pin && !definedBlocks[block].hasDisabledReason(Blockly.constants.MANUALLY_DISABLED)) {
            alreadyDefined = true;
        }
    }
    return alreadyDefined;
};

Blockly.Python.display_setColorChainableRGBLed = function (block) {
    const LED = Blockly.Python.valueToCode(block, "LED", Blockly.Python.ORDER_ATOMIC) || "0";
    const objName = "chainable_led_" + block.getFieldValue("CIN").replace('p', '');
    const red = Blockly.Python.valueToCode(block, "R", Blockly.Python.ORDER_ATOMIC);
    const green = Blockly.Python.valueToCode(block, "G", Blockly.Python.ORDER_ATOMIC);
    const blue = Blockly.Python.valueToCode(block, "B", Blockly.Python.ORDER_ATOMIC);
    if (!Blockly.Python.chainableLED_checkDefinedBlock(block, block.getFieldValue("CIN"))) {
        Blockly.Python.display_defineChainableRGBLed(block);
    }
    return objName + '[' + LED + '] = (' + red + ', ' + green + ', ' + blue + ')' + NEWLINE
        + objName + '.write()' + NEWLINE;
};

Blockly.Python.display_setPaletteColorChainableRGBLed = function (block) {
    const led = Blockly.Python.valueToCode(block, "LED", Blockly.Python.ORDER_ATOMIC) || "0";
    const colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0, 0, 0)";
    const objName = "chainable_led_" + block.getFieldValue("CIN").replace('p', '');
    if (!Blockly.Python.chainableLED_checkDefinedBlock(block, block.getFieldValue("CIN"))) {
        Blockly.Python.display_defineChainableRGBLed(block);
    }
    return objName + '[' + led + '] = ' + colour + NEWLINE + objName + '.write()' + NEWLINE;
};

Blockly.Python.display_setColorAllChainableRGBLed = function (block) {
    const objName = "chainable_led_" + block.getFieldValue("CIN").replace('p', '');
    const red = Blockly.Python.valueToCode(block, "R", Blockly.Python.ORDER_ATOMIC);
    const green = Blockly.Python.valueToCode(block, "G", Blockly.Python.ORDER_ATOMIC);
    const blue = Blockly.Python.valueToCode(block, "B", Blockly.Python.ORDER_ATOMIC);
    if (!Blockly.Python.chainableLED_checkDefinedBlock(block, block.getFieldValue("CIN"))) {
        Blockly.Python.display_defineChainableRGBLed(block);
    }
    return objName + '.fill((' + red + ', ' + green + ', ' + blue + '))' + NEWLINE
        + objName + '.write()' + NEWLINE;
};

Blockly.Python.display_setPaletteAllChainableRGBLed = function (block) {
    const objName = "chainable_led_" + block.getFieldValue("CIN").replace('p', '');
    const colour = Blockly.Python.valueToCode(block, "COLOR", Blockly.Python.ORDER_NONE) || "(0, 0, 0)";
    if (!Blockly.Python.chainableLED_checkDefinedBlock(block, block.getFieldValue("CIN"))) {
        Blockly.Python.display_defineChainableRGBLed(block);
    }
    return objName + '.fill(' + colour + ')' + NEWLINE
        + objName + '.write()' + NEWLINE;
};

Blockly.Python.display_resetAllChainableRGBLed = function (block) {
    const objName = "chainable_led_" + block.getFieldValue("CIN").replace('p', '');
    if (!Blockly.Python.chainableLED_checkDefinedBlock(block, block.getFieldValue("CIN"))) {
        Blockly.Python.display_defineChainableRGBLed(block);
    }
    return objName + '.reset()' + NEWLINE;
};