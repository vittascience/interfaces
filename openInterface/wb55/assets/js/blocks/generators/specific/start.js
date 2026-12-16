/**
 * @fileoverview Start generators for STM32.
 */

// The STeaMi generated code does not need machine: its blocks import what they use.
function addMachineImportUnlessSteami() {
    if (INTERFACE_NAME !== 'steami') Blockly.Python.addImport('machine', IMPORT_MACHINE);
}

Blockly.Python.on_start = function (block) {
    addMachineImportUnlessSteami();
    var statementStack = Blockly.Python.statementToCode(block, "DO");
    statementStack = statementStack.substr(Blockly.Python.INDENT.length).replaceAll('\n' + Blockly.Python.INDENT, '\n');
    Blockly.Python.userOnStart_.setup = statementStack;
    return ""; // DO NOT CHANGE
};

Blockly.Python.forever = function (block) {
    addMachineImportUnlessSteami();
    var statements = Blockly.Python.statementToCode(block, "DO");
    statements = Blockly.Python.addLoopTrap(statements, block) || Blockly.Python.PASS;
    return 'while True:' + NEWLINE + statements;
};

Blockly.Python.scratch_on_start = function () {
    addMachineImportUnlessSteami();
    return ""; // DO NOT CHANGE
};

Blockly.Python.scratch_forever = function (block) {
    addMachineImportUnlessSteami();
    var statements = Blockly.Python.statementToCode(block, "DO");
    statements = Blockly.Python.addLoopTrap(statements, block) || Blockly.Python.PASS;
    let n = NEWLINE;
    const prevBlock = block.previousConnection.targetBlock();
    if (prevBlock !== null && prevBlock.type === 'scratch_on_start') {
        n = "";
    }
    return n + 'while True:' + NEWLINE + statements;
};