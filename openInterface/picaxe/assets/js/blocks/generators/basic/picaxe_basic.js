/**
 * @fileoverview PICAXE BASIC generators for the blocks of the shared logic, loops, math, variables and procedures.
 * PICAXE BASIC: no parentheses in let/if, expressions are evaluated from left to right.
 */

// PICAXE BASIC: reuses the Blockly.Python generator object (shared code expects it), only the output changes.
// keywords taken from the tokens of the official compilers (picaxe08m2..picaxe28x2): a variable named like one of them is a syntax error
Blockly.Python.addReservedWords('a,b,c,d,abs,adcconfig,and,andnot,asm,atan,backward,bcdtoascii,bcdtobin,bintoascii,bintobcd,bit,booti2c,branch,button,byte,calibadc,calibadc10,calibfreq,case,clear,clearbit,compsetup,const,cos,count,daclevel,dacsetup,data,dcd,debug,dec,dig,dirs,dirsa,dirsb,dirsc,dirsd,disablebod,disabletime,disconnect,do,downto,doze,eeprom,else,elseif,enablebod,enabletime,end,endif,endselect,exit,flags,for,forward,fvrsetup,get,gosub,goto,halt,hibernate,high,hintsetup,hpwm,hpwmduty,hserin,hserout,hspiin,hspiout,i2cread,i2cslave,i2cwrite,if,inc,infrain,infrain2,infraout,input,inputtype,inv,irin,irout,is,kbin,keyin,keyled,let,lookdown,lookup,loop,low,main,max,min,nand,nap,ncd,next,nob,nor,not,off,on,or,ornot,output,outpins,owin,owout,pause,pauseus,peek,peeksfr,pins,pinsa,pinsb,pinsc,pinsd,play,poke,pokesfr,pop,popram,pot,ptr,pullup,pulsin,pulsout,push,pushram,put,pwm,pwmdiv16,pwmdiv4,pwmdiv64,pwmduty,pwmout,random,read,readadc,readadc10,readdac,readdac10,readfirmware,readinternaltemp,readmem,readoutputs,readowclk,readowsn,readportc,readrevision,readsilicon,readtable,readtemp,readtemp12,reconnect,reset,resetowclk,restart,resume,return,rev,reverse,rfin,rfout,run,select,serin,serout,serrxd,sertxd,servo,servopos,set,setbit,setfreq,setint,setintflags,settimer,setupi2c,setupserial,setupspi,setuptimer,shiftin,shiftout,sin,sleep,slot,sound,sqr,srlatch,srreset,srset,step,stop,suspend,swap,switch,symbol,table,tablecopy,then,time,timer,tmr3setup,to,toggle,togglebit,touch,touch16,tune,ultra,until,wait,while,word,write,writemem,xor,xornot'
  + ',' + [...Array(56).keys()].map(i => 'b' + i) + ',' + [...Array(28).keys()].map(i => 'w' + i)
  // other names refused as symbols by the official compilers 08M2, 14M2, 20M2, 20X2 and 28X2 (system variables, constants)
  + ',ptrh,rem,bit0,bit1,bit2,bit3,bit4,bit5,bit6,bit7,bit8,bit9,bit10,bit11,bit12,bit13,bit14,bit15,bit16,bit17,bit18,bit19,bit20,bit21,bit22,bit23,bit24,bit25,bit26,bit27,bit28,bit29,bit30,bit31,flag0,flag1,flag2,flag3,flag4,flag5,flag6,flag7,hint0flag,hint1flag,hint2flag,hintflag,compflag,hserinflag,hserflag,hi2cflag,toflag,bptr0,bptr1,bptr2,bptr3,bptr4,bptr5,bptr6,bptr7,ptr0,ptr1,ptr2,ptr3,ptr4,ptr5,ptr6,ptr7,ptr8,ptr9,ptr10,ptr11,ptr12,ptr13,ptr14,ptr15,port_wb,port_wc,port_wa,port_wd,s_w0,s_w1,s_w2,s_w3,s_w4,s_w5,s_w6,s_w7,adcsetup2,timer3,compvalue,hserptr,hserinptr,hi2clast,timer1,adcsetup,outpinsb,outpinsc,outpinsa,outpinsd,bptr,ptrl,k31,k250,k500,m16,em16,em20,em32,em40,em64,mdefault,t4800,t2400,t1200,t9600,n4800,n2400,n1200,n9600,i2cslow,i2cfast,uni_read,uni_crrd,uni_write,uni_wren,uni_wrdi,uni_rdsr,uni_wrsr,uni_eral,uni_setal,t2400_4,t1200_4,t600_4,t4800_4,n2400_4,n1200_4,n600_4,n4800_4,t4800_8,t2400_8,t1200_8,t9600_8,n4800_8,n2400_8,n1200_8,n9600_8,t9600_16,t4800_16,t2400_16,t19200_16,n9600_16,n4800_16,n2400_16,n19200_16,t19200_32,t9600_32,t4800_32,t38400_32,n19200_32,n9600_32,n4800_32,n38400_32,t38400_64,t19200_64,t9600_64,t76800_64,n38400_64,n19200_64,n9600_64,n76800_64,b300_4,b600_4,b1200_4,b2400_4,b4800_4,b9600_4,b14400_4,b19200_4,b28800_4,b38400_4,b57600_4,b76800_4,b115200_4,b300_8,b600_8,b1200_8,b2400_8,b4800_8,b9600_8,b14400_8,b19200_8,b28800_8,b38400_8,b57600_8,b76800_8,b115200_8,b300_16,b600_16,b1200_16,b2400_16,b4800_16,b9600_16,b14400_16,b19200_16,b28800_16,b38400_16,b57600_16,b76800_16,b115200_16,b300_32,b600_32,b1200_32,b2400_32,b4800_32,b9600_32,b14400_32,b19200_32,b28800_32,b38400_32,b57600_32,b76800_32,b115200_32,b300_64,b600_64,b1200_64,b2400_64,b4800_64,b9600_64,b14400_64,b19200_64,b28800_64,b38400_64,b57600_64,b76800_64,b115200_64,b300_20,b600_20,b1200_20,b2400_20,b4800_20,b9600_20,b14400_20,b19200_20,b28800_20,b38400_20,b57600_20,b76800_20,b115200_20,b300_40,b600_40,b1200_40,b2400_40,b4800_40,b9600_40,b14400_40,b19200_40,b28800_40,b38400_40,b57600_40,b76800_40,b115200_40,b50_4,b50_8,b31250_4,b31250_8,b31250_16,b31250_20,b31250_32,b31250_40,b31250_64,b10400_4,b10400_8,b10400_16,b10400_20,b10400_32,b10400_40,b10400_64,t1s_4,t1s_8,t1s_16,msbpre,lsbpre,msbpost,lsbpost,msbpre_l,lsbpre_l,msbpost_l,lsbpost_l,msbpre_h,lsbpre_h,msbpost_h,lsbpost_h,lsbfirst,msbfirst,lsbfirst_l,msbfirst_l,lsbfirst_h,msbfirst_h,ownoreset,owresetfirst,owresetbefore,owresetafter,owresetboth,ownoreset_bit,owresetfirst_bit,owresetafter_bit,owresetboth_bit,spislow,spimedium,spifast,spimode00,spimode01,spimode10,spimode11,spimode00e,spimode01e,spimode10e,spimode11e,i2cslow4,i2cfast4,i2cslow_4,i2cfast_4,i2cslow8,i2cfast8,i2cslow_8,i2cfast_8,i2cslow16,i2cfast16,i2cslow_16,i2cfast_16,i2cslow20,i2cfast20,i2cslow_20,i2cfast_20,i2cslow32,i2cfast32,i2cslow_32,i2cfast_32,i2cslow40,i2cfast40,i2cslow_40,i2cfast_40,i2cslow64,i2cfast64,i2cslow_64,i2cfast_64,i2cbyte,i2cword,fvr1024,fvr2048,fvr4096,pwmsingle,pwmhalf,pwmfull_f,pwmfull_r,pwmhhhh,pwmlhlh,pwmhlhl,pwmllll,cls,tab,readi2c,writei2c,uniin,serrcv,uniout,portc,trisc,xnor,outpin0,outpin1,outpin2,outpin3,outpin4,outpin5,outpin6,outpin7,pin0,pin1,pin2,pin3,pin4,pin5,pin6,pin7,input0,input1,input2,input3,input4,input5,input6,input7,output0,output1,output2,output3,output4,output5,output6,output7,dir0,dir1,dir2,dir3,dir4,dir5,dir6,dir7,infra,task,k62,k125,m32,t600,n600,it_raw_l,it_raw_h,it_5v0,it_4v5,it_4v0,it_3v5,it_3v3,it_3v0,start4,start5,start6,start7,keyvalue,lf,speed_off_time,speed_on_time,m64');

const pythonInit = Blockly.Python.init;
Blockly.Python.init = function (workspace) {
  pythonInit.call(this, workspace);
  Blockly.Python.picaxeSymbols_ = Object.create(null);
  // PICAXE BASIC is case-insensitive: "Count" clashes with the count command, "Toto" with "toto"
  const nameDB = Blockly.Python.nameDB_;
  if (!nameDB.picaxeCaseless_) {
    [nameDB.reservedWords, nameDB.dbReverse].forEach(set => {
      const has = set.has.bind(set), add = set.add.bind(set);
      set.has = (word) => has(String(word).toLowerCase());
      set.add = (word) => add(String(word).toLowerCase());
    });
    nameDB.picaxeCaseless_ = true;
  }
};

// every user variable is a word register: w0..w13 on M2, w0..w27 on X2 (PICAXE_BOARD.words)
Blockly.Python.picaxeVar = function (name) {
  const symbols = Blockly.Python.picaxeSymbols_;
  if (!(name in symbols)) symbols[name] = 'w' + Object.keys(symbols).length;
  return name;
};

Blockly.Python.finish = function (code) {
  const symbols = Object.entries(Blockly.Python.picaxeSymbols_).map(([n, r]) => `symbol ${n} = ${r}`);
  const tooMany = symbols.length > PICAXE_BOARD.words ? "' " + Blockly.Msg['PICAXE_ERROR_TOO_MANY_VARIABLES'].replace('%1', PICAXE_BOARD.words).replace('%2', PICAXE_BOARD.chip) : '';
  const out = [`#picaxe ${PICAXE_BOARD.chip}`, tooMany, ...symbols, ...Object.values(Blockly.Python.userOnStart_), code, 'end', ...Object.values(Blockly.Python.userFunctions_)];
  Blockly.Python.nameDB_.reset();
  return out.filter(Boolean).join('\n').replace(/\n\n+/g, '\n') + '\n';
};

Blockly.Python.quote_ = (s) => '"' + s.replace(/"/g, "'") + '"';

// scrub_ (python/init.js) prefixes the comments with '# ' but '#' starts a directive in PICAXE BASIC
const prefixLines = Blockly.Python.prefixLines;
Blockly.Python.prefixLines = function (text, prefix) { return prefixLines.call(this, text, prefix === '# ' ? "' " : prefix); };

// the warning is set by the generator (the generator runs on each change of the workspace)
const picaxeWarn = (block, isInvalid, key) => block.setWarningText(isInvalid ? Blockly.Msg[key] : null);

// inputs of a command (pause, sertxd, servo, sound, for...): a number or a variable only, "pause x * 10" is a syntax error
const picaxeWarnInputs = (block, names, allowed = []) => {
  const isInvalid = names.some(name => {
    const child = block.getInputTargetBlock(name);
    return child && !['math_number', 'variables_get', ...allowed].includes(child.type);
  });
  picaxeWarn(block, isInvalid, 'PICAXE_WARNING_INPUT');
};

// empty condition: a valid condition that is always false (a pin is 0 or 1) with a warning, "0 = 1" is a syntax error
const PICAXE_FALSE = 'pinC.0 = 2';
const picaxeCondition = (block, name) => {
  const condition = Blockly.Python.valueToCode(block, name, Blockly.Python.ORDER_NONE);
  if (!condition) picaxeWarn(block, true, 'PICAXE_WARNING_EMPTY_CONDITION');
  return condition || PICAXE_FALSE;
};

// logic
Blockly.Python.controls_if = function (block) {
  let n = 0;
  let code = '';
  picaxeWarn(block, false);
  do {
    const condition = picaxeCondition(block, 'IF' + n);
    code += (n == 0 ? 'if ' : 'elseif ') + condition + ' then' + NEWLINE + Blockly.Python.statementToCode(block, 'DO' + n);
    ++n;
  } while (block.getInput('IF' + n));
  if (block.getInput('ELSE')) {
    code += 'else' + NEWLINE + Blockly.Python.statementToCode(block, 'ELSE');
  }
  return code + 'endif' + NEWLINE;
};

Blockly.Python.logic_compare = function (block) {
  const OPERATORS = { 'EQ': '=', 'NEQ': '<>', 'LT': '<', 'LTE': '<=', 'GT': '>', 'GTE': '>=' };
  let argument0 = Blockly.Python.valueToCode(block, 'A', Blockly.Python.ORDER_NONE) || '0';
  let argument1 = Blockly.Python.valueToCode(block, 'B', Blockly.Python.ORDER_NONE) || '0';
  let operator = OPERATORS[block.getFieldValue('OP')];
  // only a number, a variable or an input in a comparison: no calculation
  const isInvalid = ['A', 'B'].some(name => {
    const child = block.getInputTargetBlock(name);
    return child && !['math_number', 'variables_get', 'io_picaxe_digital_read'].includes(child.type);
  });
  // the left side must be a variable or an input ("if 5 < x" is a syntax error): x > 5
  const isNumber = text => /^\d+$/.test(text);
  if (isNumber(argument0) && !isNumber(argument1)) {
    [argument0, argument1] = [argument1, argument0];
    operator = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }[operator] || operator;
  }
  const isConstant = isNumber(argument0) && isNumber(argument1);
  picaxeWarn(block, isInvalid || isConstant, isInvalid ? 'PICAXE_WARNING_COMPARE' : 'PICAXE_WARNING_COMPARE_NUMBERS');
  return [argument0 + ' ' + operator + ' ' + argument1, Blockly.Python.ORDER_NONE];
};

Blockly.Python.logic_operation = function (block) {
  const operator = block.getFieldValue('OP') == 'AND' ? 'and' : 'or';
  picaxeWarn(block, false);
  const argument0 = picaxeCondition(block, 'A');
  const argument1 = picaxeCondition(block, 'B');
  return [argument0 + ' ' + operator + ' ' + argument1, Blockly.Python.ORDER_NONE];
};

// loops
Blockly.Python.controls_repeat = function (block) {
  const repeats = Blockly.Python.valueToCode(block, 'TIMES', Blockly.Python.ORDER_NONE) || '0';
  picaxeWarnInputs(block, ['TIMES']);
  const branch = Blockly.Python.statementToCode(block, 'DO');
  // the end of a PICAXE for loop is tested at "next": "for i = 1 to 0" runs once
  if (repeats === '0') return '';
  const v = Blockly.Python.picaxeVar(Blockly.Python.nameDB_.getDistinctName('count', Blockly.VARIABLE_CATEGORY_NAME));
  const loop = 'for ' + v + ' = 1 to ' + repeats + NEWLINE + branch + 'next ' + v + NEWLINE;
  if (/^\d+$/.test(repeats)) return loop;
  return 'if ' + repeats + ' > 0 then' + NEWLINE + Blockly.Python.prefixLines(loop, Blockly.Python.INDENT) + 'endif' + NEWLINE;
};

Blockly.Python.controls_whileUntil = function (block) {
  picaxeWarn(block, false);
  const condition = picaxeCondition(block, 'BOOL');
  return 'do ' + (block.getFieldValue('MODE') == 'UNTIL' ? 'until ' : 'while ') + condition + NEWLINE
    + Blockly.Python.statementToCode(block, 'DO') + 'loop' + NEWLINE;
};

Blockly.Python.controls_for = function (block) {
  const v = Blockly.Python.picaxeVar(Blockly.Python.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME));
  const from = Blockly.Python.valueToCode(block, 'FROM', Blockly.Python.ORDER_NONE) || '0';
  const to = Blockly.Python.valueToCode(block, 'TO', Blockly.Python.ORDER_NONE) || '0';
  let by = Blockly.Python.valueToCode(block, 'BY', Blockly.Python.ORDER_NONE) || '1';
  picaxeWarnInputs(block, ['FROM', 'TO', 'BY']);
  // counting down (like the other interfaces): negative step
  if (/^\d+$/.test(from) && /^\d+$/.test(to) && Number(from) > Number(to) && /^\d+$/.test(by)) by = '-' + by;
  return 'for ' + v + ' = ' + from + ' to ' + to + (by === '1' ? '' : ' step ' + by) + NEWLINE
    + Blockly.Python.statementToCode(block, 'DO') + 'next ' + v + NEWLINE;
};

// math: a word is an integer from 0 to 65535
Blockly.Python.math_number = function (block) {
  const value = Number(block.getFieldValue('NUM'));
  picaxeWarn(block, !Number.isInteger(value) || value < 0 || value > 65535, 'PICAXE_WARNING_NUMBER');
  return [String(Math.min(Math.max(Math.trunc(value) || 0, 0), 65535)), Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.math_arithmetic = function (block) {
  const OPERATORS = { 'ADD': ' + ', 'MINUS': ' - ', 'MULTIPLY': ' * ', 'DIVIDE': ' / ', 'POWER': ' ** ' };
  const argument0 = Blockly.Python.valueToCode(block, 'A', Blockly.Python.ORDER_NONE) || '0';
  const argument1 = Blockly.Python.valueToCode(block, 'B', Blockly.Python.ORDER_NONE) || '0';
  // no parentheses and no precedence (left to right): "a * (b + c)" would be read "(a * b) + c"
  const right = block.getInputTargetBlock('B');
  if (block.getFieldValue('OP') === 'POWER') {
    picaxeWarn(block, true, 'PICAXE_WARNING_POWER');
  } else {
    picaxeWarn(block, right && right.type === 'math_arithmetic', 'PICAXE_WARNING_RIGHT');
  }
  return [argument0 + OPERATORS[block.getFieldValue('OP')] + argument1, Blockly.Python.ORDER_NONE];
};

// variables
Blockly.Python.variables_get = function (block) {
  const name = Blockly.Python.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return [Blockly.Python.picaxeVar(name), Blockly.Python.ORDER_ATOMIC];
};

Blockly.Python.variables_set = function (block) {
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || '0';
  const name = Blockly.Python.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  // a text or a condition (comparison, on/off sensor) is not a word value (the flyout proposes a text shadow)
  const child = block.getInputTargetBlock('VALUE');
  const isCondition = !!child?.outputConnection?.getCheck()?.includes('Boolean');
  picaxeWarn(block, child?.type === 'text' || isCondition, isCondition ? 'PICAXE_WARNING_CONDITION' : 'PICAXE_WARNING_TEXT');
  return 'let ' + Blockly.Python.picaxeVar(name) + ' = ' + value + NEWLINE;
};

// numbers are clamped to 0..65535: a negative delta is not possible (a word wraps around)
Blockly.Python.variables_increment = function (block) {
  const delta = Blockly.Python.valueToCode(block, 'DELTA', Blockly.Python.ORDER_NONE) || '1';
  const name = Blockly.Python.picaxeVar(Blockly.Python.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME));
  return 'let ' + name + ' = ' + name + ' + ' + delta + NEWLINE;
};

// procedures: subroutines without argument nor return value, after "end"
Blockly.Python.procedures_defnoreturn = function (block) {
  const name = Blockly.Python.nameDB_.getName(block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME);
  picaxeWarn(block, block.arguments_ && block.arguments_.length, 'PICAXE_WARNING_ARGS');
  const branch = Blockly.Python.statementToCode(block, 'STACK');
  Blockly.Python.userFunctions_['%' + name] = Blockly.Python.scrub_(block, name + ':' + NEWLINE + branch + Blockly.Python.INDENT + 'return' + NEWLINE);
  return null;
};
Blockly.Python.procedures_defreturn = Blockly.Python.procedures_defnoreturn;

Blockly.Python.procedures_callnoreturn = function (block) {
  return 'gosub ' + Blockly.Python.nameDB_.getName(block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME) + NEWLINE;
};
