Blockly.Python.Generators = Object.create(null);

Blockly.Python.Generators.digital_read = function (pin, codeFlag) {
  const pins = Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()];
  pin = pin || pins[0][1];
  const pinName = pins.find(p => p[1] == pin)[0].toLowerCase().split(' ')[0];
  Blockly.Python.addImport('machine', IMPORT_MACHINE);
  if (codeFlag) {
    Blockly.Python.addInit(codeFlag.trim() + '_' + pin, "# " + codeFlag + " on " + pin);
  }
  Blockly.Python.addInit(pin + '_IN', pinName + " = machine.Pin(" + pin.replace('p', '') + ", machine.Pin.IN)");
  return pinName;
};

Blockly.Python.Generators.analog_read = function (pin, codeFlag) {
  const pins = Blockly.Constants.Pins.analog_read[Blockly.Constants.getSelectedBoard()];
  pin = pin || pins[0][1];
  const pinName = pins.find(p => p[1] == pin)[0].toLowerCase().split(' ')[0];
  Blockly.Python.addImport('machine', IMPORT_MACHINE);
  Blockly.Python.addFunction('pinADC', FUNCTIONS_CYBERPY.DEF_PIN_ADC);
  if (codeFlag) {
    Blockly.Python.addPowerOn(codeFlag.trim() + '_' + pin, "# " + codeFlag + " on " + pin);
  }
  Blockly.Python.addPowerOn(pin + '_ADC', pinName + " = pinADC(" + pin.replace('p', '') + ")");
  return pinName;
};

Blockly.Python.Generators.digital_write = function (pin, codeFlag) {
  const pins = Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()];
  pin = pin || pins[0][1];
  const pinName = pins.find(p => p[1] == pin)[0].toLowerCase().split(' ')[0];
  Blockly.Python.addImport('machine', IMPORT_MACHINE);
  if (codeFlag) {
    Blockly.Python.addInit(codeFlag.trim() + '_' + pin, "# " + codeFlag + " on " + pin);
  }
  Blockly.Python.addInit(pin + '_OUT', pinName + " = machine.Pin(" + pin.replace('p', '') + ", machine.Pin.OUT)");
  return pinName;
};

Blockly.Python.Generators.pwm = function (pin, codeFlag, freq = 50) {
  const pins = Blockly.Constants.Pins.PWM[Blockly.Constants.getSelectedBoard()];
  pin = pin || pins[0][1];
  const pinName = pins.find(p => p[1] == pin)[0].toLowerCase().split(' ')[0];
  Blockly.Python.addImport('machine', IMPORT_MACHINE);
  if (codeFlag) {
    Blockly.Python.addInit(codeFlag.trim() + '_' + pin, "# " + codeFlag + " on " + pin);
  }
  Blockly.Python.addInit(pin + '_OUT', pinName + " = machine.PWM(machine.Pin(" + pin.replace('p', '') + "), freq=" + freq + ", duty=0)");
  return pinName;
};
/**
 * Prefix of the functions of the extension board selected in the block: mBot2 shield or Pocket Shield.
 * @param {Blockly.Block} block with a SHIELD field (cyberpi_shield extension)
 * @return {string} 'mbot2.' or 'cyberpi.pocket.'
 */
Blockly.Python.Generators.shield = function (block) {
  if (block.getFieldValue('SHIELD') == 'pocket') {
    Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
    return 'cyberpi.pocket.';
  }
  Blockly.Python.addImport('mbot2', IMPORT_MBOT2);
  return 'mbot2.';
};

/**
 * Code of a block from a template: {NAME} gets the value of the field or of the input NAME of the block.
 * A variable field gives the name of the variable, a colour input gives the three r, g, b arguments.
 * @param {Blockly.Block} block
 * @param {string} template ex: "cyberpi.button.is_press({INDEX})"
 * @return {string|Array} code of a statement, or [code, order] of a value block
 */
Blockly.Python.Generators.template = function (block, template) {
  Blockly.Python.addImport('cyberpi', IMPORT_CYBERPI);
  const code = template.replace(/\{(\w+)\}/g, (match, name) => {
    const field = block.getField(name);
    if (field instanceof Blockly.FieldVariable) return Blockly.Python.nameDB_.getName(field.getValue(), Blockly.VARIABLE_CATEGORY_NAME);
    if (field) return block.getFieldValue(name);
    const value = Blockly.Python.valueToCode(block, name, Blockly.Python.ORDER_NONE) || "0";
    // colour: its components (fixed colour) or the variable unpacked (it was ignored, black)
    if (block.getInput(name).connection.getCheck()?.includes('Colour')) return Blockly.Python.cyberpiColourArgs(value);
    return value;
  });
  return block.outputConnection ? [code, Blockly.Python.ORDER_FUNCTION_CALL] : code + NEWLINE;
};
