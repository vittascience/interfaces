/**
* @fileoverview Communication blocks for STeaMi.
*/

Blockly.defineBlocksWithJsonArray([ // BEGIN JSON EXTRACT
    {
        "type": "communication_steami_withOpen",
        "message0": "%{BKY_COMMUNICATION_STEAMI_WITH_OPEN_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_WITH_OPEN_TOOLTIP}",
        "args0": [
            {
                "type": "input_value",
                "name": "PATH"
            },
            {
                "type": "input_value",
                "name": "MODE"
            },
            {
                "type": "field_variable",
                "name": "VAR",
                "variable": "%{BKY_COMMUNICATION_STEAMI_WITH_OPEN_FILE}"
            }
        ],
        "message1": "%1",
        "args1": [
            {
                "type": "input_statement",
                "name": "DO"
            }
        ],
        "style": "communication_blocks",
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_fileWrite",
        "message0": "%{BKY_COMMUNICATION_STEAMI_FILE_WRITE_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_FILE_WRITE_TOOLTIP}",
        "args0": [
            {
                "type": "field_variable",
                "name": "VAR",
                "variable": "%{BKY_COMMUNICATION_STEAMI_WITH_OPEN_FILE}"
            },
            {
                "type": "input_value",
                "name": "TEXT"
            }
        ],
        "style": "communication_blocks",
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    // Legacy log blocks: not in the toolbox, kept so that saved projects still load.
    {
        "type": "communication_log_setLabel",
        "message0": "%{BKY_COMMUNICATION_LOG_SETLABEL_TITLE}",
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "tooltip": "%{BKY_COMMUNICATION_LOG_SETLABEL_TOOLTIP}",
        "style": "communication_blocks",
        "extensions": [
            "block_init_helpurl",
            "block_buttons_plus_minus",
            "communication_log_init_extension"
        ],
        "mutator": "communication_log_setLabel_mutator"
    },
    {
        "type": "communication_log_addData",
        "message0": "%{BKY_COMMUNICATION_LOG_ADDDATA_TITLE}",
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "tooltip": "%{BKY_COMMUNICATION_LOG_ADDDATA_TOOLTIP}",
        "style": "communication_blocks",
        "extensions": [
            "block_init_helpurl",
            "block_buttons_plus_minus",
            "communication_log_init_extension"
        ],
        "mutator": "communication_log_addData_mutator"
    },
    {
        "type": "communication_log_deleteLogs",
        "message0": "%{BKY_COMMUNICATION_LOG_DELETE_TITLE}",
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null,
        "style": "communication_blocks",
        "tooltip": "%{BKY_COMMUNICATION_LOG_DELETE_TOOLTIP}",
        "extensions": [
            "block_init_helpurl"
        ]
    },

    {
        "type": "communication_steami_usb_name",
        "message0": "%{BKY_COMMUNICATION_STEAMI_USB_NAME_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_USB_NAME_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            },
            {
                "type": "input_value",
                "name": "EXT",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_usb_nameOk",
        "message0": "%{BKY_COMMUNICATION_STEAMI_USB_NAME_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_USB_NAME_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            },
            {
                "type": "input_value",
                "name": "EXT",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },
    {
        "type": "communication_steami_usb_write",
        "message0": "%{BKY_COMMUNICATION_STEAMI_USB_WRITE_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_USB_WRITE_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "TEXT"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_usb_clear",
        "message0": "%{BKY_COMMUNICATION_STEAMI_USB_CLEAR_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_USB_CLEAR_TOOLTIP}",
        "style": "communication_blocks",
        "previousStatement": null,
        "nextStatement": null
    },

    {
        "type": "communication_steami_usb_clearOk",
        "message0": "%{BKY_COMMUNICATION_STEAMI_USB_CLEAROK_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_USB_CLEAROK_TOOLTIP}",
        "style": "communication_blocks",
        "output": "Boolean"
    },
    {
        "type": "communication_steami_usb_isEmpty",
        "message0": "%{BKY_COMMUNICATION_STEAMI_USB_ISEMPTY_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_USB_ISEMPTY_TOOLTIP}",
        "style": "communication_blocks",
        "output": "Boolean"
    },
    // Bluetooth between boards: steami.Radio (micropython-steami-lib v0.64.0).
    {
        "type": "communication_steami_radio_advertise",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_ADVERTISE_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_ADVERTISE_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            },
            {
                "type": "input_value",
                "name": "VALUE"
            },
            {
                "type": "field_dropdown",
                "name": "SIZE",
                "options": [
                    ["%{BKY_COMMUNICATION_STEAMI_RADIO_SIZE_2}", "2"],
                    ["%{BKY_COMMUNICATION_STEAMI_RADIO_SIZE_1}", "1"]
                ]
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_interval",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_INTERVAL_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_INTERVAL_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "MS",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_stopAdvertising",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_STOPADVERTISING_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_STOPADVERTISING_TOOLTIP}",
        "style": "communication_blocks",
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_listen",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_LISTEN_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_LISTEN_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "field_dropdown",
                "name": "STATE",
                "options": [
                    ["%{BKY_COMMUNICATION_STEAMI_RADIO_LISTEN_START}", "START"],
                    ["%{BKY_COMMUNICATION_STEAMI_RADIO_LISTEN_STOP}", "STOP"]
                ]
            }
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_scan",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_SCAN_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_SCAN_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "MS",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_received",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_RECEIVED_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_RECEIVED_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": "Boolean"
    },
    {
        "type": "communication_steami_radio_value",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_VALUE_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_VALUE_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": null
    },
    {
        "type": "communication_steami_radio_rssi",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_RSSI_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_RSSI_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": "Number"
    },
    {
        "type": "communication_steami_radio_devices",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_DEVICES_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_DEVICES_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "PREFIX",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": "Array"
    },
    {
        "type": "communication_steami_radio_name",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_NAME_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_NAME_TOOLTIP}",
        "style": "communication_blocks",
        "output": "String"
    },
    // Radio messages between boards (steami.Radio send, send_value, receive), shaped like the micro:bit radio blocks.
    {
        "type": "communication_steami_radio_config",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_CONFIG_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_CONFIG_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "GROUP",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_sendString",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_SENDSTRING_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_SENDSTRING_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "STR",
                "check": "String"
            }
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_sendNumber",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_SENDNUMBER_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_SENDNUMBER_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "N",
                "check": ["Number", "Boolean"]
            }
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_sendValue",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_SENDVALUE_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_SENDVALUE_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "NAME",
                "check": "String"
            },
            {
                "type": "input_value",
                "name": "VALUE"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_onStringReceived",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_ONSTRINGRECEIVED_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_ONSTRINGRECEIVED_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "field_variable",
                "name": "VAR",
                "variable": "stringData"
            }
        ],
        "message1": "%1",
        "args1": [
            {
                "type": "input_statement",
                "name": "DO"
            }
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_onNumberReceived",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_ONNUMBERRECEIVED_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_ONNUMBERRECEIVED_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "field_variable",
                "name": "VAR",
                "variable": "numberData"
            }
        ],
        "message1": "%1",
        "args1": [
            {
                "type": "input_statement",
                "name": "DO"
            }
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_onValueReceived",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_ONVALUERECEIVED_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_ONVALUERECEIVED_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "field_variable",
                "name": "VAR_NAME",
                "variable": "name"
            },
            {
                "type": "field_variable",
                "name": "VAR_VALUE",
                "variable": "value"
            }
        ],
        "message1": "%1",
        "args1": [
            {
                "type": "input_statement",
                "name": "DO"
            }
        ],
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_radio_showActivity",
        "message0": "%{BKY_COMMUNICATION_STEAMI_RADIO_SHOWACTIVITY_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_RADIO_SHOWACTIVITY_TOOLTIP}",
        "style": "communication_blocks",
        "previousStatement": null,
        "nextStatement": null
    },
    // Standard Bluetooth thermometer (Environmental Sensing, Temperature), read by a phone.
    {
        "type": "communication_steami_thermometer",
        "message0": "%{BKY_COMMUNICATION_STEAMI_THERMOMETER_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_THERMOMETER_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "TEMPERATURE",
                "check": "Number"
            }
        ],
        "inputsInline": true,
        "previousStatement": null,
        "nextStatement": null
    },
    {
        "type": "communication_steami_keyFromText",
        "message0": "%{BKY_COMMUNICATION_STEAMI_KEYFROMTEXT_TITLE}",
        "tooltip": "%{BKY_COMMUNICATION_STEAMI_KEYFROMTEXT_TOOLTIP}",
        "style": "communication_blocks",
        "args0": [
            {
                "type": "input_value",
                "name": "TEXT",
                "check": "String"
            }
        ],
        "inputsInline": true,
        "output": "Array"
    }
]); // END JSON EXTRACT (Do not delete this comment.)

Blockly.Constants.Communication ??= Object.create(null);

/**
 * Performs final setup of 'communication_log_setLabel' block.
 * @this {Blockly.Block}
 */
Blockly.Constants.Communication.COMMUNICATION_LOG_INIT_EXTENSION = function () {
    this.itemCount_ = 1;
    this.updateShape_();
};

Blockly.Extensions.register('communication_log_init_extension',
    Blockly.Constants.Communication.COMMUNICATION_LOG_INIT_EXTENSION);

/**
 * Mixin for mutator functions in the 'communication_log_setLabel_mutator' extension.
 * @mixin
 * @augments Blockly.Block
 * @package
 */
Blockly.Constants.Communication.COMMUNICATION_LOG_SETLABEL_MUTATOR_MIXIN = {
    /**
      * Create XML to represent number of text inputs.
      * @return {!Element} XML storage element.
      * @this {Blockly.Block}
      */
    mutationToDom: function () {
        var container = Blockly.utils.xml.createElement('mutation');
        container.setAttribute('items', this.itemCount_);
        return container;
    },
    /**
     * Parse XML to restore the text inputs.
     * @param {!Element} xmlElement XML storage element.
     * @this {Blockly.Block}
     */
    domToMutation: function (xmlElement) {
        this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
        this.updateShape_();
    },
    /**
     * Store pointers to any connected child blocks.
     * @param {!Blockly.Block} containerBlock Root block in mutator.
     * @this {Blockly.Block}
     */
    saveConnections: function (containerBlock) {
        var itemBlock = containerBlock.getInputTargetBlock('STACK');
        var i = 0;
        while (itemBlock) {
            var input = this.getInput('ADD' + i);
            itemBlock.valueConnection_ = input && input.connection.targetConnection;
            i++;
            itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
        }
    },
    storeValueConnections_: function () {
        this.valueConnections_ = [];
        for (var i = 0; i < this.itemCount_; i++) {
            this.valueConnections_.push(this.getInput('ADD' + i).connection.targetConnection);
        }
    },
    restoreValueConnections_: function () {
        for (var i = 0; i < this.itemCount_; i++) {
            this.valueConnections_[i]?.reconnect(this, 'ADD' + i);
        }
    },
    addItem_: function () {
        this.storeValueConnections_();
        var update = function () {
            this.itemCount_++;
        };
        this.update_(update);
        // Add text block
        if (this.itemCount_ > 1) {
            const dataBlockName = "text";
            if (Blockly.Blocks[dataBlockName]) {
                const newBlock = Blockly.utils.xml.createElement('block');
                newBlock.setAttribute('type', dataBlockName);
                if (newBlock) {
                    const id = Blockly.utils.idGenerator.genUid();
                    newBlock.setAttribute('id', id);
                    Blockly.Xml.domToBlock(newBlock, this.workspace);
                    const block = this.workspace.getBlockById(id);
                    block.setFieldValue("Label" + this.itemCount_, "TEXT");
                    this.valueConnections_.push(block.outputConnection);
                }
            }
        }
        this.restoreValueConnections_();
    },
    removeItem_: function () {
        this.storeValueConnections_();
        var update = function () {
            this.itemCount_--;
        };
        this.update_(update);
        this.restoreValueConnections_();
    },
    update_: function (update) {
        return Blockly.Constants.Utils.UPDATE_BLOCK_MUTATOR_MIXIN(this, update);
    },
    /**
     * Modify this block to have the correct number of inputs.
     * @private
     * @this {Blockly.Block}
     */
    updateShape_: function () {
        var that = this;

        var remove = function () {
            that.removeItem_();
        };

        var add = function () {
            that.addItem_();
        };

        // Remove all inputs
        if (this.getInput('TOP')) {
            this.removeInput('TOP');
        }

        var i = 0;
        while (this.getInput('ADD' + i)) {
            this.removeInput('ADD' + i);
            i++;
        }

        // Ajouter d'abord les labels
        if (this.itemCount_ > 0) {
            for (var i = 0; i < this.itemCount_; i++) {
                this.appendValueInput('ADD' + i);
            }

            // Puis les boutons
            var top = this.appendDummyInput('TOP');

            top.appendField(
                new Blockly.FieldImage(
                    this.ADD_IMAGE_DATAURI,
                    this.buttonSize,
                    this.buttonSize,
                    "*",
                    add,
                    false
                )
            );

            if (this.itemCount_ > 1) {
                top.appendField(
                    new Blockly.FieldImage(
                        this.REMOVE_IMAGE_DATAURI,
                        this.buttonSize,
                        this.buttonSize,
                        "*",
                        remove,
                        false
                    )
                );
            }
        }

        /* Switch to vertical list when the list is too long */
        var showHorizontalList = this.itemCount_ <= 2;

        this.setInputsInline(showHorizontalList);
        this.setOutputShape(
            showHorizontalList
                ? Blockly.OUTPUT_SHAPE_ROUND
                : Blockly.OUTPUT_SHAPE_SQUARE
        );
    }
};

Blockly.Extensions.registerMutator('communication_log_setLabel_mutator',
    Blockly.Constants.Communication.COMMUNICATION_LOG_SETLABEL_MUTATOR_MIXIN);

/**
 * Mixin for mutator functions in the 'communication_log_addData_mutator' extension.
 * @mixin
 * @augments Blockly.Block
 * @package
 */
Blockly.Constants.Communication.COMMUNICATION_LOG_ADDDATA_MUTATOR_MIXIN = {
    /**
     * Create XML to represent number of text inputs.
     * @return {!Element} XML storage element.
     * @this {Blockly.Block}
     */
    mutationToDom: function () {
        var container = Blockly.utils.xml.createElement('mutation');
        container.setAttribute('items', this.itemCount_);
        return container;
    },
    /**
     * Parse XML to restore the text inputs.
     * @param {!Element} xmlElement XML storage element.
     * @this {Blockly.Block}
     */
    domToMutation: function (xmlElement) {
        this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
        this.updateShape_();
    },
    /**
     * Store pointers to any connected child blocks.
     * @param {!Blockly.Block} containerBlock Root block in mutator.
     * @this {Blockly.Block}
     */
    saveConnections: function (containerBlock) {
        var itemBlock = containerBlock.getInputTargetBlock('STACK');
        var i = 0;
        while (itemBlock) {
            var input = this.getInput('ADD' + i);
            itemBlock.valueConnection_ = input && input.connection.targetConnection;
            i++;
            itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
        }
    },
    storeValueConnections_: function () {
        this.valueConnections_ = [];
        for (var i = 0; i < this.itemCount_; i++) {
            this.valueConnections_.push(this.getInput('ADD' + i).connection.targetConnection);
        }
    },
    restoreValueConnections_: function () {
        for (var i = 0; i < this.itemCount_; i++) {
            this.valueConnections_[i]?.reconnect(this, 'ADD' + i);
        }
    },
    addItem_: function () {
        this.storeValueConnections_();
        var update = function () {
            this.itemCount_++;
        };
        this.update_(update);
        // Add text block
        if (this.itemCount_ > 1) {
            const dataBlockName = "text";
            if (Blockly.Blocks[dataBlockName]) {
                const newBlock = Blockly.utils.xml.createElement('block');
                newBlock.setAttribute('type', dataBlockName);
                if (newBlock) {
                    const id = Blockly.utils.idGenerator.genUid();
                    newBlock.setAttribute('id', id);
                    Blockly.Xml.domToBlock(newBlock, this.workspace);
                    const block = this.workspace.getBlockById(id);
                    block.setFieldValue("Data" + this.itemCount_, "TEXT");
                    this.valueConnections_.push(block.outputConnection);
                }
            }
        }
        this.restoreValueConnections_();
    },
    removeItem_: function () {
        this.storeValueConnections_();
        var update = function () {
            this.itemCount_--;
        };
        this.update_(update);
        this.restoreValueConnections_();
    },
    update_: function (update) {
        return Blockly.Constants.Utils.UPDATE_BLOCK_MUTATOR_MIXIN(this, update);
    },
    /**
     * Modify this block to have the correct number of inputs.
     * @private
     * @this {Blockly.Block}
     */
    updateShape_: function () {
        var that = this;

        var remove = function () {
            that.removeItem_();
        };

        var add = function () {
            that.addItem_();
        };

        // Remove all inputs
        if (this.getInput('TOP')) {
            this.removeInput('TOP');
        }

        var i = 0;
        while (this.getInput('ADD' + i)) {
            this.removeInput('ADD' + i);
            i++;
        }

        // Ajouter d'abord les labels
        if (this.itemCount_ > 0) {
            for (var i = 0; i < this.itemCount_; i++) {
                this.appendValueInput('ADD' + i);
            }

            // Puis les boutons
            var top = this.appendDummyInput('TOP');

            top.appendField(
                new Blockly.FieldImage(
                    this.ADD_IMAGE_DATAURI,
                    this.buttonSize,
                    this.buttonSize,
                    "*",
                    add,
                    false
                )
            );

            if (this.itemCount_ > 1) {
                top.appendField(
                    new Blockly.FieldImage(
                        this.REMOVE_IMAGE_DATAURI,
                        this.buttonSize,
                        this.buttonSize,
                        "*",
                        remove,
                        false
                    )
                );
            }
        }

        /* Switch to vertical list when the list is too long */
        var showHorizontalList = this.itemCount_ <= 2;

        this.setInputsInline(showHorizontalList);
        this.setOutputShape(
            showHorizontalList
                ? Blockly.OUTPUT_SHAPE_ROUND
                : Blockly.OUTPUT_SHAPE_SQUARE
        );
    }
};

Blockly.Extensions.registerMutator('communication_log_addData_mutator',
    Blockly.Constants.Communication.COMMUNICATION_LOG_ADDDATA_MUTATOR_MIXIN);
