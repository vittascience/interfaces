/**
 * @fileoverview Communication blocks for Arduino.
 */
Blockly.defineBlocksWithJsonArray([ // BEGIN JSON EXTRACT

  // BLOCK COM SERIAL WRITE 
  {
    "type": "communication_serialBegin",
    "message0": "%{BKY_COMMUNICATION_SERIAL_BEGIN_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "SPEED",
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_SERIAL_BEGIN_TOOLTIP}",
    "extensions": [
      "block_init_helpurl"
    ]
  },
  {
    "type": "communication_serialWrite_simple",
    "message0": "%{BKY_COMMUNICATION_SERIAL_WRITE_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "TEXT"
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_SERIAL_WRITE_TOOLTIP}",
    "extensions": [
      "block_init_helpurl"
    ]
  },
  {
    "type": "communication_serialWrite",
    "message0": "%{BKY_COMMUNICATION_SERIAL_WRITE_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "TEXT"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_SERIAL_WRITE_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "block_buttons_plus_minus",
      "communication_serialWrite_init_extension"
    ],
    "mutator": "communication_serialWrite_mutator"
  },

  // BLOCK NUMBER SERIAL WRITE
  {
    "type": "communication_NumberSerialWrite",
    "message0": "%{BKY_COMMUNICATION_SERIAL_WRITE_NUMBER_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "NUMBER",
      "check": ["Number", "Short Number", "Large Number", "Uint8_t", "Uint16_t", "Uint32_t"]
    }, {
      "type": "field_grid_dropdown",
      "name": "TYPE",
      "options": [
        ["HEX", "HEX"],
        ["DEC", "DEC"]
      ]
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_SERIAL_WRITE_NUMBER_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "number_serial_write_on_change"
    ]
  },

  // BLOCK COM SERIAL ON DATA AVAILABLE | READ 
  {
    "type": "communication_onSerialDataReceived",
    "message0": "%{BKY_COMMUNICATION_SERIAL_ONDATARECEIVED_TITLE}",
    "args0": [{
      "type": "field_variable",
      "name": "VAR",
      "variable": "serialData"
    }],
    "message1": "%1",
    "args1": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_SERIAL_ONDATARECEIVED_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter"
    ]
  },

  // BLOCK GRAPH SERIAL WRITE
  {
    "type": "communication_graphSerialWrite",
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_WRITEGRAPH_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "block_buttons_plus_minus",
      "communication_graphSerialWrite_init_extension"
    ],
    "mutator": "communication_graphSerialWrite_mutator"
  },

  // BLOCK GRAPH DATA FORMAT
  {
    "type": "communication_graphSerialWrite_datasFormat",
    "message0": "%{BKY_COMMUNICATION_PRINT_DATAS_TITLE}",
    "args0": [{
      "type": "field_input",
      "name": "NAME"
    }, {
      "type": "input_value",
      "name": "DATA",
      "check": Blockly.Constants.Types.DECIMAL.compatibleTypes_.concat(
        Blockly.Constants.Types.BOOLEAN.compatibleTypes_
      )
    }],
    "output": "Number",
    "inputsInline": true,
    "extensions": [
      "block_init_helpurl",
      "block_init_color"
    ],
    "tooltip": "%{BKY_COMMUNICATION_PRINT_DATAS_TOOLTIP}"
  },

  // PLAY COMPUTER NOTE
  {
    "type": "communication_playComputerMusic",
    "message0": "%{BKY_COMMUNICATION_COMPUTER_PLAYNOTE_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "NOTE",
      "options": [
        ["%{BKY_NOTE_C}", "261.63"],
        ["%{BKY_NOTE_C_SHARP}", "277.18"],
        ["%{BKY_NOTE_D}", "293.66"],
        ["%{BKY_NOTE_D_SHARP}", "311.13"],
        ["%{BKY_NOTE_E}", "329.63"],
        ["%{BKY_NOTE_F}", "349.23"],
        ["%{BKY_NOTE_F_SHARP}", "369.99"],
        ["%{BKY_NOTE_G}", "392.0"],
        ["%{BKY_NOTE_G_SHARP}", "415.3"],
        ["%{BKY_NOTE_A}", "440.0"],
        ["%{BKY_NOTE_A_SHARP}", "466.16"],
        ["%{BKY_NOTE_B}", "493.88"]
      ]
    }],
    "nextStatement": null,
    "previousStatement": null,
    "tooltip": "%{BKY_COMMUNICATION_COMPUTER_PLAYNOTE_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "block_init_color"
    ]
  },

  // PLAY COMPUTER FREQUENCY
  {
    "type": "communication_playComputerFrequency",
    "message0": "%{BKY_COMMUNICATION_COMPUTER_SETFREQUENCY_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "FREQUENCY",
      "check": Blockly.Constants.Types.DECIMAL.compatibleTypes_
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "tooltip": "%{BKY_COMMUNICATION_COMPUTER_SETFREQUENCY_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "block_init_color"
    ]
  },

  // STOP COMPUTER MUSIC
  {
    "type": "communication_stopComputerMusic",
    "message0": "%{BKY_COMMUNICATION_COMPUTER_STOPMUSIC_TITLE}",
    "nextStatement": null,
    "previousStatement": null,
    "tooltip": "%{BKY_COMMUNICATION_COMPUTER_STOPMUSIC_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "block_init_color"
    ]
  },

  // BLOCK WRITE ON OPENLOG SD CARD
  {
    "type": "communication_writeOpenLogSd",
    "message0": "%{BKY_COMMUNICATION_OPENLOG_WRITE_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "BAUD",
      "options": [
        ["9600", "9600"],
        ["57600", "57600"],
        ["115200", "115200"],
        ["4800", "4800"]
      ]
    }],
    "message1": "%{BKY_COMMUNICATION_OPENLOG_WRITE_TITLE_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "message2": "%{BKY_COMMUNICATION_OPENLOG_WRITE_TITLE_DATA}",
    "args2": [{
      "type": "input_value",
      "name": "DATA",
      "check": ["String"]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_OPENLOG_WRITE_TOOLTIP}",
    "extensions": [
      "pins_management_global",
      "pins_management_rxtx",
    ]
  },

  // WRITE DATA SD CARD JSON
  {
    "type": "communication_SDWriteDataSPI",
    "message0": "%{BKY_COMMUNICATION_SDSPI_WRITE_TITLE}",
    "args0": [{
      "type": "input_dummy"
    }, {
      "type": "field_grid_dropdown",
      "name": "CS",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "input_dummy"
    }, {
      "type": "input_value",
      "name": "DATA",
      "check": ["String"]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_SDSPI_WRITE_TOOLTIP}",
    "extensions": [
      "pins_management_global",
    ]
  },

  // ADAFRUIT DATALOGGER WRITE DATA CSV JSON
  {
    "type": "communication_adafruitDatalogger_writeData",
    "message0": "%{BKY_COMMUNICATION_ADAFRUIT_DATALOGGER_WRITEDATA_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "RTC_CHIP",
      "options": [
        ["%{BKY_COMMUNICATION_ADAFRUIT_DATALOGGER_RTC_PCF8523}", "PCF8523"],
        ["%{BKY_COMMUNICATION_ADAFRUIT_DATALOGGER_RTC_DS1307}", "DS1307"]
      ]
    }],
    "message1": "%{BKY_COMMUNICATION_ADAFRUIT_DATALOGGER_WRITEDATA_PIN_FILE}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "CS",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_input",
      "name": "FILENAME",
      "text": "DATA.CSV"
    }],
    "message2": "%{BKY_COMMUNICATION_ADAFRUIT_DATALOGGER_WRITEDATA_DATA}",
    "args2": [{
      "type": "input_value",
      "name": "DATA",
      "check": ["String"]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_ADAFRUIT_DATALOGGER_WRITEDATA_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "communication_adafruitDatalogger_conflict_warning"
    ]
  },

  // GROVE SERIAL BLUETOOTH _ SET AT COMMAND
  {
    "type": "communication_groveSerialBluetooth_setATCommand",
    "message0": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_SET_AT_COMMAND_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "COMMAND",
      "options": [
        ["AT+NAME", "AT+NAME"],
        ["AT+PIN", "AT+PIN"],
        ["AT+ROLE", "AT+ROLE"],
        ["AT+BAUD", "AT+BAUD"]
      ]
    }, {
      "type": "input_value",
      "name": "VALUE",
      "check": "String"
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_SET_AT_COMMAND_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper",
      "groveBT_tooltips"
    ]
  },

  // GROVE SERIAL BLUETOOTH _ GET AT COMMAND
  {
    "type": "communication_groveSerialBluetooth_getATCommand",
    "message0": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_GET_AT_COMMAND_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "COMMAND",
      "options": [
        ["AT+HELP", "AT+HELP?"],
        ["AT+NAME", "AT+NAME?"],
        ["AT+PIN", "AT+PIN?"],
        ["AT+BAUD", "AT+BAUD?"],
        ["AT+ROLE", "AT+ROLE?"],
        ["AT+VERSION", "AT+VERSION?"],
        ["AT+TEMP", "AT+TEMP?"],
        ["AT+ADDR", "AT+ADDR?"],
        ["AT+UART", "AT+UART?"],
        ["AT+CHK", "AT+CHK?"],
        ["AT+STOP", "AT+STOP?"],
        ["AT+RADD", "AT+RADD?"]
      ]
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "output": "String",
    "inputsInline": true,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_GET_AT_COMMAND_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // GROVE SERIAL BLUETOOTH _ SEND DATA JSON
  {
    "type": "communication_sendSerialBluetoothData",
    "message0": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_SENDDATA_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "TEXT",
      "check": ["String", "Number", "Decimal", "Boolean"]
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_SENDDATA_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx"
    ]
  },

  //BLOCK ON BLUETOOTH DATA RECEIVED
  {
    "type": "communication_onSerialBluetoothDataReceived",
    "message0": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_ONDATARECEIVED_TITLE}",
    "args0": [{
      "type": "field_variable",
      "name": "VAR",
      "variable": "bluetoothData"
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "message2": "%{BKY_COMMUNICATION_THEN}",
    "message3": "%1",
    "args3": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVE_BLUETOOTH_ONDATARECEIVED_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter",
      "pins_management_global",
      "pins_management_rxtx"
    ]
  },

  // HC05 BLUETOOTH _ GET AT COMMAND
  {
    "type": "communication_hc05_getATCommand",
    "message0": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_GET_AT_COMMAND_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "COMMAND",
      "options": [
        ["AT+HELP", "AT+HELP"],
        ["AT+NAME", "AT+NAME?"],
        ["AT+PSWD", "AT+PSWD?"],
        ["AT+ADDR", "AT+ADDR?"],
        ["AT+ROLE", "AT+ROLE?"],
        ["AT+CMODE", "AT+CMODE?"],
        ["AT+VERSION", "AT+VERSION?"],
        ["AT+UART", "AT+UART?"]
      ]
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "output": "String",
    "inputsInline": true,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_GET_AT_COMMAND_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // HC05 BLUETOOTH _ SET AT COMMAND
  {
    "type": "communication_hc05_setATCommand",
    "message0": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_SET_AT_COMMAND_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "COMMAND",
      "options": [
        ["AT+NAME", "AT+NAME"],
        ["AT+PSWD", "AT+PSWD"],
        ["AT+ROLE", "AT+ROLE"],
        ["AT+UART", "AT+UART"],
        ["AT+CMODE", "AT+CMODE"]
      ]
    }, {
      "type": "input_value",
      "name": "VALUE",
      "check": "String"
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_SET_AT_COMMAND_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // HC05 BLUETOOTH - CHANGE BAUDRATE TRANSMISSION
  {
    "type": "communication_hc05_changeBaudrateTransmission",
    "message0": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_CHANGEBAUDRATE_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "BAUD",
      "check": "Number"
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_CHANGEBAUDRATE_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "bt_tooltip_helper"
    ]
  },

  // HC05 BLUETOOTH _ SEND DATA JSON
  {
    "type": "communication_hc05_sendBluetoothData",
    "message0": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_SENDDATA_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "TEXT",
      "check": ["String", "Number", "Decimal", "Boolean"]
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_SENDDATA_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // HC05 BLUETOOTH _ ON DATA RECEIVED
  {
    "type": "communication_hc05_onBluetoothDataReceived",
    "message0": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_ONDATARECEIVED_TITLE}",
    "args0": [{
      "type": "field_variable",
      "name": "VAR",
      "variable": "HC05Data"
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "message2": "%{BKY_COMMUNICATION_THEN}",
    "message3": "%1",
    "args3": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HC05_BLUETOOTH_ONDATARECEIVED_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // HM10 BLUETOOTH _ SET AT COMMAND
  {
    "type": "communication_hm10_setATCommand",
    "message0": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_SET_AT_COMMAND_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "COMMAND",
      "options": [
        ["AT+NAME", "AT+NAME"],
        ["AT+PIN", "AT+PIN"],
        ["AT+ROLE", "AT+ROLE"],
        ["AT+BAUD", "AT+BAUD"]
      ]
    }, {
      "type": "input_value",
      "name": "VALUE",
      "check": "String"
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_SET_AT_COMMAND_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper",
      "groveBT_tooltips"
    ]
  },

  // HM10 BLUETOOTH _ GET AT COMMAND
  {
    "type": "communication_hm10_getATCommand",
    "message0": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_GET_AT_COMMAND_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "COMMAND",
      "options": [
        ["AT+HELP", "AT+HELP"],
        ["AT+NAME", "AT+NAME"],
        ["AT+PIN", "AT+PIN"],
        ["AT+BAUD", "AT+BAUD"],
        ["AT+ROLE", "AT+ROLE"],
        ["AT+VERSION", "AT+VERSION"],
        ["AT+ADDR", "AT+ADDR"],
        ["AT+UUID", "AT+UUID"],
        ["AT+CHAR", "AT+CHAR"],
        ["AT+PARI", "AT+PARI"],
        ["AT+STOP", "AT+STOP"],
        ["AT+PWRM", "AT+PWRM"],
        ["AT+POWE", "AT+POWE"]
      ]
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "output": "String",
    "inputsInline": true,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_GET_AT_COMMAND_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // HM10 SERIAL BLUETOOTH _ SEND DATA JSON
  {
    "type": "communication_hm10_sendBluetoothData",
    "message0": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_SENDDATA_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "TEXT",
      "check": ["String", "Number", "Decimal", "Boolean"]
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_SENDDATA_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // HM10 SERIAL BLUETOOTH _ ON DATA RECEIVED
  {
    "type": "communication_hm10_onBluetoothDataReceived",
    "message0": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_ONDATARECEIVED_TITLE}",
    "args0": [{
      "type": "field_variable",
      "name": "VAR",
      "variable": "HM10Data"
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "message2": "%{BKY_COMMUNICATION_THEN}",
    "message3": "%1",
    "args3": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_HM10_BLUETOOTH_ONDATARECEIVED_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter",
      "pins_management_global",
      "pins_management_rxtx",
      "bt_tooltip_helper"
    ]
  },

  // nRF24L01 RADIO MODULE _ SEND RADIO DATA JSON
  {
    "type": "communication_sendRadioNRF24Data",
    "message0": "%{BKY_COMMUNICATION_RADIONRF24_SENDDATA_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "ADDRESS",
      "options": [
        ["1", "1"],
        ["2", "2"],
        ["3", "3"],
        ["4", "4"]
      ]
    }, {
      "type": "input_value",
      "name": "CANAL",
      "check": Blockly.Constants.Types.NUMBER.compatibleTypes_
    }, {
      "type": "field_grid_dropdown",
      "name": "CE",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "CSN",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "input_value",
      "name": "DATA",
      "check": ["String", "Number", "Decimal", "Boolean"]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_RADIONRF24_SENDDATA_TOOLTIP}",
    "helpUrl": "https://vittascience.com/tutorial/19",
    "extensions": [
      "pins_management_global"
    ]
  },

  //nRF24L01 RADIO MODULE _ GET RADIO DATA JSON
  {
    "type": "communication_onRadioNRF24_dataReceived",
    "message0": "%{BKY_COMMUNICATION_RADIONRF24_DATARECEIVER_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "ADDRESS",
      "options": [
        ["1", "1"],
        ["2", "2"],
        ["3", "3"],
        ["4", "4"]
      ]
    }, {
      "type": "input_value",
      "name": "CANAL",
      "check": Blockly.Constants.Types.NUMBER.compatibleTypes_
    }, {
      "type": "field_grid_dropdown",
      "name": "CE",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "CSN",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_variable",
      "name": "VAR",
      "variable": "radioNRFData"
    }],
    "message1": "%1",
    "args1": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "inputsInline": false,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_RADIONRF24_DATARECEIVER_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter",
      "pins_management_global"
    ]
  },

  // GROVE 433MHZ RF MODULE _ TRANSMITTER JSON
  {
    "type": "communication_sendRadio433mhzData",
    "message0": "%{BKY_COMMUNICATION_GROVE_433MHZ_TRANSMITTER}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "input_value",
      "name": "DATA",
      "check": ["String", "Number", "Decimal", "Boolean"]
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVE_433MHZ_TRANSMITTER_TOOLTIP}",
    "helpUrl": "https://vittascience.com/tutorial/19",
    "extensions": [
      "pins_management_global"
    ]
  },

  // GROVE 433MHZ RF MODULE _ RECEIVER JSON
  {
    "type": "communication_onRadio433mhzDataReceived",
    "message0": "%{BKY_COMMUNICATION_GROVE_433MHZ_RECEIVER}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_variable",
      "name": "VAR",
      "variable": "simpleRFmessage"
    }],
    "message1": "%1",
    "args1": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVE_433MHZ_RECEIVER_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter",
      "pins_management_global"
    ]
  },

  // GROVE IR EMITTER _ SEND NEC COMMAND
  {
    "type": "communication_ir_sendNECCommand",
    "message0": "%{BKY_COMMUNICATION_IR_SENDNECCOMMAND_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "CMD",
      "check": "Number"
    }, {
      "type": "input_value",
      "name": "ADDR",
      "check": "Number"
    }, {
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_IR_SENDNECCOMMAND_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "block_buttons_plus_minus",
      "communication_ir_sendNECCommand_extension"
    ],
    "mutator": "communication_ir_sendNECCommand_mutator"
  },

  // GROVE IR EMITTER _ SEND FRAME
  {
    "type": "communication_ir_sendFrame",
    "message0": "%{BKY_COMMUNICATION_IR_SENDFRAME_TITLE}",
    "args0": [{
      "type": "input_value",
      "name": "FRAME",
      "check": "Array"
    }, {
      "type": "field_grid_dropdown",
      "name": "FREQ",
      "options": [
        ["38", "38"],
        ["36", "36"],
        ["40", "36"],
        ["56", "56"]
      ]
    }, {
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_IR_SENDFRAME_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global"
    ]
  },

  // IR RECEIVER _ ON IR MSG RECEIVED
  {
    "type": "communication_onIRDataReceived",
    "message0": "%{BKY_COMMUNICATION_IRRECEIVER_ONDATARECEIVED_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_variable",
      "name": "VAR",
      "variable": "IRdata"
    }],
    "message1": "%1",
    "args1": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_IRRECEIVER_ONDATARECEIVED_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter",
      "pins_management_global"
    ]
  },

  // IR RECEIVER _ GET FRAME PARAM
  {
    "type": "communication_ir_getProtocoleParam",
    "message0": "%{BKY_COMMUNICATION_IR_GET_PROTOCOL_PARAM_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "PARAM",
      "options": [
        ["%{BKY_IR_RECEIVER_CMD}", "CMD"],
        ["%{BKY_IR_RECEIVER_ADDR}", "ADDR"]
      ]
    }],
    "output": "Uint16_t",
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_IR_GET_PROTOCOL_PARAM_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global"
    ]
  },

  // REMOTE CONTROL MODULE _ ON IR COMMAND RECEIVED
  {
    "type": "communication_onRemoteCommandReceived",
    "message0": "%{BKY_COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_TITLE}",
    "args0": [{
      "type": "input_dummy",
      "name": "IF0"
    }],
    "message1": "%1",
    "args1": [{
      "type": "input_statement",
      "name": "DO0"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "block_buttons_plus_minus",
      "communication_onRemoteCommandReceived_init"
    ],
    "mutator": "communication_onRemoteCommandReceived_mutator",
  },

  // REMOTE CONTROL MODULE _ ON IR COMMAND RECEIVED - C AR MP3 GRAY REMOTE
  {
    "type": "communication_onRemoteCommandReceived_car_mp3_gray",
    "message0": "%{BKY_COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_CAR_MP3_GRAY_TITLE}",
    "args0": [{
      "type": "input_dummy",
      "name": "IF0"
    }],
    "message1": "%1",
    "args1": [{
      "type": "input_statement",
      "name": "DO0"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_CAR_MP3_GRAY_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "block_buttons_plus_minus",
      "communication_onRemoteCommandReceived_init"
    ],
    "mutator": "communication_onRemoteCommandReceived_mutator",
  },

  // GROVE IR OPTICAL BARRIER (ARDUINO UNO) _ ENABLE EMITTER
  {
    "type": "communication_ir_barrier_enableEmitter",
    "message0": "%{BKY_COMMUNICATION_IR_BARRIER_ENABLE_EMITTER_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.ir_barrier[Blockly.Constants.getSelectedBoard()]
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_IR_BARRIER_ENABLE_EMITTER_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global"
    ]
  },

  // GROVE IR OPTICAL BARRIER (ARDUINO UNO) _ IS SIGNAL LOST
  {
    "type": "communication_ir_barrier_isSignalLost",
    "message0": "%{BKY_COMMUNICATION_IR_BARRIER_IS_SIGNAL_LOST_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.ir_barrier[Blockly.Constants.getSelectedBoard()]
    }],
    "output": "Boolean",
    "inputsInline": true,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_IR_BARRIER_IS_SIGNAL_LOST_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global"
    ]
  },

  // GROVE IR OPTICAL BARRIER (ARDUINO UNO) _ ON SIGNAL EVENT (STANDALONE INTERRUPT)
  {
    "type": "communication_ir_barrier_onSignalEvent",
    "message0": "%{BKY_COMMUNICATION_IR_BARRIER_ON_SIGNAL_EVENT_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "EVENT",
      "options": [
        ["%{BKY_COMMUNICATION_IR_BARRIER_EVENT_LOST}", "LOST"],
        ["%{BKY_COMMUNICATION_IR_BARRIER_EVENT_RESTORED}", "RESTORED"],
        ["%{BKY_COMMUNICATION_IR_BARRIER_EVENT_CHANGE}", "CHANGE"]
      ]
    }, {
      "type": "field_grid_dropdown",
      "name": "PIN",
      "options": Blockly.Constants.Pins.ir_barrier[Blockly.Constants.getSelectedBoard()]
    }],
    "message1": "%1",
    "args1": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "inputsInline": true,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_IR_BARRIER_ON_SIGNAL_EVENT_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global"
    ]
  },

  // GROVE GPS MODULE _ ON GPS DATA AVAILABLE
  {
    "type": "communication_onGPSDataReceived",
    "message0": "%{BKY_COMMUNICATION_GPS_ONDATARECEIVED_TITLE}",
    "args0": [{
      "type": "field_variable",
      "name": "VAR",
      "variable": "gpsData"
    }],
    "message1": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args1": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "message2": "%{BKY_COMMUNICATION_THEN}",
    "message3": "%1",
    "args3": [{
      "type": "input_statement",
      "name": "DO"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GPS_ONDATARECEIVED_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "field_variable_type_getter",
      "pins_management_global",
      "pins_management_rxtx"
    ]
  },

  // GROVE RFID READER _ GET CARD ID (hexadecimal string or decimal number)
  {
    "type": "communication_rfid_getCardID",
    "message0": "%{BKY_COMMUNICATION_RFID_GETSTRINGCARDID_TITLE}",
    "message1": "%1",
    "args1": [{
      "type": "field_dropdown",
      "name": "FORMAT",
      "options": [
        ["HEX", "HEX"],
        ["DEC", "DEC"]
      ]
    }],
    "message2": "%{BKY_COMMUNICATION_RX_TX_PINS}",
    "args2": [{
      "type": "field_grid_dropdown",
      "name": "RX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }, {
      "type": "field_grid_dropdown",
      "name": "TX",
      "options": Blockly.Constants.Pins.digital[Blockly.Constants.getSelectedBoard()]
    }],
    "inputsInline": true,
    "output": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_RFID_GETSTRINGCARDID_TOOLTIP}",
    "extensions": [
      "block_init_helpurl",
      "pins_management_global",
      "pins_management_rxtx"
    ]
  },

  // GROVE RTC SET DAY
  {
    "type": "communication_clockRTC_setDate",
    "message0": "%{BKY_COMMUNICATION_GROVERTC_SETDATE_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "MODULE",
      "options": [
        ["%{BKY_COMMUNICATION_RTC_MODULE_DS1307}", "DS1307"],
        ["%{BKY_COMMUNICATION_RTC_MODULE_PCF85063TP}", "PCF85063TP"]
      ]
    }, {
      "type": "field_dropdown",
      "name": "DAY",
      "options": [
        ["%{BKY_DAY_MONDAY}", "MON"],
        ["%{BKY_DAY_TUESDAY}", "TUE"],
        ["%{BKY_DAY_WEDNESDAY}", "WED"],
        ["%{BKY_DAY_THURSDAY}", "THU"],
        ["%{BKY_DAY_FRIDAY}", "FRI"],
        ["%{BKY_DAY_SATURDAY}", "SAT"],
        ["%{BKY_DAY_SUNDAY}", "SUN"]
      ]
    }, {
      "type": "field_date",
      "name": "DATE",
      "date": "2021-07-06"
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVERTC_SETDATE_TOOLTIP}",
    "extensions": [
      "block_init_helpurl"
    ]
  },

  // GROVE RTC SET HOUR
  {
    "type": "communication_clockRTC_setHour",
    "message0": "%{BKY_COMMUNICATION_GROVERTC_SETHOUR_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "MODULE",
      "options": [
        ["%{BKY_COMMUNICATION_RTC_MODULE_DS1307}", "DS1307"],
        ["%{BKY_COMMUNICATION_RTC_MODULE_PCF85063TP}", "PCF85063TP"]
      ]
    }, {
      "type": "input_value",
      "name": "HOUR",
      "check": Blockly.Constants.Types.DECIMAL.compatibleTypes_
    }, {
      "type": "input_value",
      "name": "MIN",
      "check": Blockly.Constants.Types.DECIMAL.compatibleTypes_
    }, {
      "type": "input_value",
      "name": "SEC",
      "check": Blockly.Constants.Types.DECIMAL.compatibleTypes_
    }],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVERTC_SETHOUR_TOOLTIP}",
    "extensions": [
      "block_init_helpurl"
    ]
  },

  // GROVE RTC READ
  {
    "type": "communication_clockRTC_readTime",
    "message0": "%{BKY_COMMUNICATION_GROVERTC_READTIME_TITLE}",
    "args0": [{
      "type": "field_grid_dropdown",
      "name": "MODULE",
      "options": [
        ["%{BKY_COMMUNICATION_RTC_MODULE_DS1307}", "DS1307"],
        ["%{BKY_COMMUNICATION_RTC_MODULE_PCF85063TP}", "PCF85063TP"]
      ]
    }, {
      "type": "field_grid_dropdown",
      "name": "DATA",
      "options": [
        ["%{BKY_CLOCK_MONTH_DAY}", "0"],
        ["%{BKY_CLOCK_MONTH}", "1"],
        ["%{BKY_CLOCK_YEAR}", "2"],
        ["%{BKY_CLOCK_HOUR}", "3"],
        ["%{BKY_CLOCK_MINUTE}", "4"],
        ["%{BKY_CLOCK_SECOND}", "5"],
        ["%{BKY_CLOCK_WEEK_DAY}", "6"]
      ]
    }],
    "output": "Number",
    "inputsInline": true,
    "style": "communication_blocks",
    "tooltip": "%{BKY_COMMUNICATION_GROVERTC_READTIME_TOOLTIP}",
    "extensions": [
      "block_init_helpurl"
    ]
  }

]); // END JSON EXTRACT (Do not delete this comment.)

Blockly.Constants.Communication = Object.create(null);

/**
 * Performs final setup of HC05 & HM10 blocks by define tooltip.
 * @this {Blockly.Block}
 */
Blockly.Constants.Communication.BT_INIT_EXTENSION = function () {
  const tooltip = this.getTooltip();
  const board = Blockly.Constants.getSelectedBoard();
  switch (board) {
    case BOARD_ARDUINO_UNO_R4_WIFI:
      this.setTooltip(tooltip + NEWLINE + Blockly.Msg['COMMUNICATION_BLUETOOTH_HELPER_R4']);
      break;
    default:
  }
};

Blockly.Extensions.register('bt_tooltip_helper',
  Blockly.Constants.Communication.BT_INIT_EXTENSION);

/**
 * Performs final setup of grove MP3 blocks by define tooltip.
 * @this {Blockly.Block}
 */
Blockly.Constants.Communication.GROVE_BLUETOOTH_TOOLTIP_EXTENSION = function () {
    const tooltip = this.getTooltip().split('[AT+BAUD]:')[0];
    this.setTooltip(() => {
      switch (this.getFieldValue('COMMAND')) {
        case 'AT+BAUD':
          return tooltip + Blockly.Msg['COMMUNICATION_GROVE_BLUETOOTH_ATBAUD_HELPER'] +
`1200: 1
2400: 2
4800: 3
9600: 4
19200: 5
38400: 6
57600: 7
115200: 8
230400: 9`;
        default:
          return tooltip;
      }
    });
};

Blockly.Extensions.register('groveBT_tooltips',
    Blockly.Constants.Communication.GROVE_BLUETOOTH_TOOLTIP_EXTENSION);

/**
* Performs final setup of 'network_client_sendData' block.
* @this {Blockly.Block}
*/
Blockly.Constants.Communication.COMMUNICATION_IR_SEND_NEC_INIT_EXTENSION = function () {
  this.option_ = false;
  this.update_(this.updateField_);
};

Blockly.Extensions.register("communication_ir_sendNECCommand_extension",
  Blockly.Constants.Communication.COMMUNICATION_IR_SEND_NEC_INIT_EXTENSION);

/**
 * Mixin for mutator functions in the 'network_client_sendData' extension.
 * @mixin
 * @augments Blockly.Block
 * @package
 */
Blockly.Constants.Communication.COMMUNICATION_IR_SEND_NEC_MUTATOR_MIXIN =
  Blockly.Constants.Utils.addOptionMutatorMixin('repeat', 'COMMUNICATION_IR_SEND_NEC_REPEAT', 'input', 1);

Blockly.Extensions.registerMutator('communication_ir_sendNECCommand_mutator',
  Blockly.Constants.Communication.COMMUNICATION_IR_SEND_NEC_MUTATOR_MIXIN);

/**
 * Trunc whenever float number is number input in blocks 'communication_NumberSerialWrite'
 * @mixin
 * @augments Blockly.Block
 * @package
 * @readonly
 */
Blockly.Constants.Communication.COMMUNICATION_NUMBER_SERIAL_WRITE_ON_CHANGE_MIXIN = {
  /**
   * Called whenever anything on the workspace changes.
   * Prevent mismatched types.
   * @this {Blockly.Block} logic_ternary
   */
  onchange: function () {
    const target = this.getInputTargetBlock('NUMBER');
    if (!target) return;

    if (target.type === 'math_number') {
      const field = target.getField('NUM');
      if (!field) return;

      const value = Number(field.getValue());
      const truncated = Math.trunc(value);

      if (value !== truncated) {
        field.setValue(truncated);
      }
    }
  }
};

Blockly.Extensions.registerMixin('number_serial_write_on_change',
  Blockly.Constants.Communication.COMMUNICATION_NUMBER_SERIAL_WRITE_ON_CHANGE_MIXIN);

/**
 * Remote control typed Basic black.
 * @this {Array<Array<string>>}
 */
Blockly.Constants.Communication.NEC_BASIC_BLACK_REMOTE_BUTTONS = [
  ["%{BKY_REMOTE_NEC_BUTTON}" + "1", "1"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "2", "2"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "3", "3"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "4", "4"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "5", "5"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "6", "6"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "7", "7"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "8", "8"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "9", "9"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "0 (10+)", "0"],
  ["%{BKY_REMOTE_NEC_BUTTON_UP} (PREV)", "up"],
  ["%{BKY_REMOTE_NEC_BUTTON_DOWN} (NEXT)", "down"],
  ["%{BKY_REMOTE_NEC_BUTTON_LEFT} (CH-)", "left"],
  ["%{BKY_REMOTE_NEC_BUTTON_RIGHT} (CH+)", "right"],
  ["ENTER/SAVE", "ENTER/SAVE"],
  ["%{BKY_REMOTE_NEC_BUTTON_BACK}", "back"],
  ["VOL-", "VOL-"],
  ["VOL+", "VOL+"],
  ["PLAY/PAUSE", "PLAY/PAUSE"],
  ["SETUP", "SETUP"],
  ["STOP/MODE", "STOP/MODE"]
];

/**
 * Remote control typed C ar mp3 gray.
 * @this {Array<Array<string>>}
 */
Blockly.Constants.Communication.NEC_CAR_MP3_REMOTE_BUTTONS = [
  ["%{BKY_REMOTE_NEC_BUTTON}" + "1", "1"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "2", "2"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "3", "3"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "4", "4"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "5", "5"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "6", "6"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "7", "7"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "8", "8"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "9", "9"],
  ["%{BKY_REMOTE_NEC_BUTTON}" + "0", "0"],
  ["CH-", "CH-"],
  ["CH", "CH"],
  ["CH+", "CH+"],
  ["PREV", "PREV"],
  ["NEXT", "NEXT"],
  ["PLAY/PAUSE", "PLAY/PAUSE"],
  ["VOL-", "VOL-"],
  ["VOL+", "VOL+"],
  ["EQ", "EQ"],
  ["100+", "100+"],
  ["200+", "200+"]
];

/**
* Performs final setup of 'communication_onRemoteCommandReceived' blocks 
* @this {Blockly.Block}
*/
Blockly.Constants.Communication.COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_INIT_EXTENSION = function () {
  this.elseifCount_ = 0;
  this.elseCount_ = 0;
  this.dropdownFieldsValue = new Array();
  if (this.type.includes("_onRemoteCommandReceived_car_mp3_gray")) {
    this.remoteButtonDropdown = Blockly.Constants.Communication.NEC_CAR_MP3_REMOTE_BUTTONS;
    this.thenHeadTitle = 'COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_CAR_MP3_GRAY_DETECTED_THEN';
  } else {
    this.remoteButtonDropdown = Blockly.Constants.Communication.NEC_BASIC_BLACK_REMOTE_BUTTONS;
    this.thenHeadTitle = 'COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_BLACK_NEC_DETECTED_THEN';
  }
  this.getInput('IF0')
    .appendField(new Blockly.FieldDropdown(this.remoteButtonDropdown), 'COMMAND0')
    .appendField(Blockly.Msg[this.thenHeadTitle]);
  this.update_(this.updateShape_);
};

Blockly.Extensions.register("communication_onRemoteCommandReceived_init",
  Blockly.Constants.Communication.COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_INIT_EXTENSION);

/**
 * Mixin for mutator functions in the 'communication_onRemoteCommandReceived_mutator' extension.
 * @mixin
 * @augments Blockly.Block
 * @package
 */
Blockly.Constants.Communication.COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_MUTATOR_MIXIN = {
  /**
   * Create XML to represent the number of else-if and else inputs.
   * @return {Element} XML storage element.
   * @this Blockly.Block
   */
  mutationToDom: function () {
    if (!this.elseifCount_ && !this.elseCount_) {
      return null;
    }
    var container = Blockly.utils.xml.createElement('mutation');
    if (this.elseifCount_) {
      container.setAttribute('elseif', this.elseifCount_);
    }
    if (this.elseCount_) {
      container.setAttribute('else', 1);
    }
    return container;
  },
  /**
   * Parse XML to restore the else-if and else inputs.
   * @param {!Element} xmlElement XML storage element.
   * @this Blockly.Block
   */
  domToMutation: function (xmlElement) {
    if (!xmlElement) return;
    this.elseifCount_ = parseInt(xmlElement.getAttribute('elseif'), 10) || 0;
    this.elseCount_ = parseInt(xmlElement.getAttribute('else'), 10) || 0;
    this.rebuildShape_();
  },
  // Store pointers to any connected child blocks.
  storeConnections_: function (arg) {
    if (!arg) arg = 0;
    this.statementConnections_ = [null];
    this.elseStatementConnection_ = null;
    for (var i = 1; i <= this.elseifCount_; i++) {
      if (arg != i) {
        this.statementConnections_.push(this.getInput('DO' + i)
          .connection.targetConnection);
      }
    }
    if (this.getInput('ELSE')) {
      this.elseStatementConnection_ = this.getInput('ELSE')
        .connection.targetConnection;
    }
  },
  // Restore pointers to any connected child blocks.
  restoreConnections_: function () {
    for (var i = 1; i <= this.elseifCount_; i++) {
      this.statementConnections_[i]?.reconnect(this, 'DO' + i);
    }
    if (this.getInput('ELSE')) {
      this.elseStatementConnection_?.reconnect(this, 'ELSE');
    }
  },
  addElse_: function () {
    this.storeConnections_();
    var update = function () {
      this.elseCount_++;
    };
    this.update_(update);
    this.restoreConnections_();
  },
  removeElse_: function () {
    this.storeConnections_();
    var update = function () {
      this.elseCount_--;
    };
    this.update_(update);
    this.restoreConnections_();
  },
  addElseIf_: function () {
    this.storeConnections_();
    var update = function () {
      this.elseifCount_++;
    };
    this.update_(update);
    this.restoreConnections_();
  },
  removeElseIf_: function (arg) {
    this.storeConnections_(arg);
    var update = function () {
      this.elseifCount_--;
    };
    this.update_(update);
    this.restoreConnections_();
  },
  update_: function (update) {
    return Blockly.Constants.Utils.UPDATE_BLOCK_MUTATOR_MIXIN(this, update);
  },
  /**
   * Modify this block to have the correct number of inputs.
   * @this Blockly.Block
   * @private
   */
  updateShape_: function () {
    this.saveDropdownFields_();
    // Delete everything.
    if (this.getInput('ELSE')) {
      this.removeInput('ELSE');
      this.removeInput('ELSETITLE');
      this.removeInput('ELSEBUTTONS');
    }
    var i = 1;
    while (this.getInput('ELSEIF' + i)) {
      this.removeInput('ELSEIF' + i);
      this.removeInput('IFTITLE' + i);
      this.removeInput('IFBUTTONS' + i);
      this.removeInput('DO' + i);
      i++;
    }
    var that = this;
    // Rebuild block.
    for (var i = 1; i <= this.elseifCount_; i++) {
      var removeElseIf = function (arg) {
        return function () {
          that.removeElseIf_(arg);
        };
      }(i);
      this.appendDummyInput('ELSEIF' + i)
        .appendField(Blockly.Msg.CONTROLS_IF_MSG_ELSEIF)
        .appendField(new Blockly.FieldDropdown(this.remoteButtonDropdown), 'COMMAND' + i)
        .appendField(Blockly.Msg.COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_RECEIVED_THEN);
      this.appendDummyInput('IFTITLE' + i)
      this.appendDummyInput('IFBUTTONS' + i)
        .appendField(
          new Blockly.FieldImage(this.REMOVE_IMAGE_DATAURI, this.buttonSize,
            this.buttonSize, Blockly.Msg.ARIA_LABEL_REMOVE_ELSE_IF, removeElseIf, false))
        .setAlign(Blockly.inputs.Align.RIGHT);
      this.appendStatementInput('DO' + i)
    }
    if (this.elseCount_) {
      this.appendDummyInput('ELSETITLE')
        .appendField(Blockly.Msg.CONTROLS_IF_MSG_ELSE);
      this.appendDummyInput('ELSEBUTTONS')
        .setAlign(Blockly.inputs.Align.RIGHT)
        .appendField(
          new Blockly.FieldImage(this.REMOVE_IMAGE_DATAURI, this.buttonSize,
            this.buttonSize, (Blockly.Msg.ARIA_LABEL_REMOVE_ELSE || Blockly.Msg.ARIA_LABEL_REMOVE_INPUT), that.removeElse_.bind(that), false));
      this.appendStatementInput('ELSE')
    }
    if (this.getInput('ADDBUTTON')) this.removeInput('ADDBUTTON');
    var that = this;
    var addElseIf = function () {
      return function () {
        if (that.elseCount_ == 0) {
          that.addElse_();
        } else {
          if (!that.elseifCount_) that.elseifCount_ = 0;
          that.addElseIf_();
        }
      };
    }();
    this.appendDummyInput('ADDBUTTON')
      .appendField(
        new Blockly.FieldImage(this.ADD_IMAGE_DATAURI, this.buttonSize,
          this.buttonSize, (this.elseCount_ ? Blockly.Msg.ARIA_LABEL_ADD_ELSE_IF : (Blockly.Msg.ARIA_LABEL_ADD_ELSE || Blockly.Msg.ARIA_LABEL_ADD_ELSE_IF)), addElseIf, false));
    this.restoreDropdownFields_();
  },
  /**
   * Reconstructs the block with all child blocks attached.
   */
  rebuildShape_: function () {
    var statementConnections = [null];
    var elseStatementConnection = null;
    if (this.getInput('ELSE')) {
      elseStatementConnection = this.getInput('ELSE')
        .connection.targetConnection;
    }
    var i = 1;
    while (this.getInput('ELSEIF' + i)) {
      var inputDo = this.getInput('DO' + i);
      statementConnections.push(inputDo.connection.targetConnection);
      i++;
    }
    this.updateShape_();
    this.reconnectChildBlocks_(statementConnections,
      elseStatementConnection);
  },
  /**
   * Reconnects child blocks.
   * @param {!Array<?Blockly.RenderedConnection>} statementConnections List of
   * statement connections for do input.
   * @param {?Blockly.RenderedConnection} elseStatementConnection Statement
   * connection for else input.
   */
  reconnectChildBlocks_: function (statementConnections,
    elseStatementConnection) {
    for (var i = 1; i <= this.elseifCount_; i++) {
      statementConnections[i]?.reconnect(this, 'DO' + i);
    }
    elseStatementConnection?.reconnect(this, 'ELSE');
  },
  saveDropdownFields_: function () {
    this.dropdownFieldsValue = new Array();
    for (var i = 1; i <= this.elseifCount_ - 1; i++) {
      this.dropdownFieldsValue.push(this.getFieldValue('COMMAND' + i))
    }
  },
  restoreDropdownFields_: function () {
    for (var i = 1; i <= this.elseifCount_ - 1; i++) {
      if (this.dropdownFieldsValue[i - 1] !== null) {
        this.getField('COMMAND' + i).setValue(this.dropdownFieldsValue[i - 1]);
      }
    }
  }
};

Blockly.Extensions.registerMutator("communication_onRemoteCommandReceived_mutator",
  Blockly.Constants.Communication.COMMUNICATION_REMOTECONTROL_ONCOMMANDRECEIVED_MUTATOR_MIXIN);


/**
 * Performs final setup of 'communication_groveSerialBluetooth_setATCommand' block.
 * @this {Blockly.Block}
 */
Blockly.Constants.Communication.COMMUNICATION_GROVE_SERIAL_BT_SET_AT_COMMAND_INIT_EXTENSION = function () {
    this.option_ = false;
    this.update_(this.updateField_);
};

Blockly.Extensions.register("communication_groveSerialBluetooth_setATCommand_extension",
    Blockly.Constants.Communication.COMMUNICATION_GROVE_SERIAL_BT_SET_AT_COMMAND_INIT_EXTENSION);

/**
 * Mixin for mutator functions in the 'communication_groveSerialBluetooth_setATCommand' extension.
 * @mixin
 * @augments Blockly.Block
 * @package
 */
Blockly.Constants.Communication.COMMUNICATION_GROVE_SERIAL_BT_SET_AT_COMMAND_MUTATOR_MIXIN =
    Blockly.Constants.Utils.addOptionMutatorMixin('baudrate', 'COMMUNICATION_GROVE_SERIAL_BT_SET_AT_COMMAND_BAUDRATE', 'dropdown', );

Blockly.Extensions.registerMutator('communication_groveSerialBluetooth_setATCommand_mutator',
    Blockly.Constants.Communication.COMMUNICATION_GROVE_SERIAL_BT_SET_AT_COMMAND_MUTATOR_MIXIN);

/**
 * Validates FAT 8.3 filenames expected by Arduino SD.h (optional subfolders + 8.3 leaf).
 * @param {string} raw
 * @return {boolean}
 */
Blockly.Constants.Communication.isValidSd83Filename_ = function (raw) {
    const cleaned = String(raw || '').trim().replace(/^"(.*)"$/, '$1').trim();
    if (!cleaned) {
        return true;
    }
    const segments = cleaned.replace(/^\/+/, '').split('/');
    if (segments.length === 0 || segments.some(function (seg) { return !seg; })) {
        return false;
    }
    return segments.every(function (seg, idx) {
        if (idx < segments.length - 1) {
            return /^[A-Za-z0-9_~$-]{1,8}$/.test(seg);
        }
        return /^[A-Za-z0-9_~$-]{1,8}(\.[A-Za-z0-9_~$-]{1,3})?$/.test(seg);
    });
};

/**
 * Checks SD.h vs SdFat.h conflict and 8.3 filename validity on Adafruit Datalogger write block.
 * @mixin
 * @package
 */
Blockly.Constants.Communication.ADAFRUIT_DATALOGGER_CONFLICT_MIXIN = {
    onchange: function () {
        if (!this.workspace || this.isInFlyout || typeof this.workspace.getAllBlocks !== 'function') {
            return;
        }
        const wrapMsg = function (msg) {
            return Blockly.utils?.string?.wrap ? Blockly.utils.string.wrap(msg, 60) : msg;
        };
        const blocks = this.workspace.getAllBlocks(false);
        const hasSdFatBlock = blocks.some(function (block) {
            const enabled = typeof block.isEnabled === 'function' ? block.isEnabled() : !block.disabled;
            return block.type === 'communication_SDWriteDataSPI' && enabled;
        });
        this.setWarningText(
            hasSdFatBlock
                ? wrapMsg(Blockly.Msg['COMMUNICATION_ADAFRUIT_DATALOGGER_SD_CONFLICT_WARNING']
                    || 'Conflict between SD.h (Adafruit Datalogger) and SdFat.h (SD SPI module) in the same project.')
                : null,
            'sdLibraryConflict'
        );

        const valid83 = Blockly.Constants.Communication.isValidSd83Filename_(this.getFieldValue('FILENAME'));
        this.setWarningText(
            !valid83
                ? wrapMsg(Blockly.Msg['COMMUNICATION_ADAFRUIT_DATALOGGER_FILENAME_83_WARNING']
                    || 'Invalid 8.3 filename: max 8 chars + . + 3 chars extension, no spaces (e.g. DATA.CSV).')
                : null,
            'invalidFilename83'
        );
    }
};

Blockly.Extensions.registerMixin('communication_adafruitDatalogger_conflict_warning',
    Blockly.Constants.Communication.ADAFRUIT_DATALOGGER_CONFLICT_MIXIN);
