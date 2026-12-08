// You can modify functions but don't refactoring strings writing format, it is used if python code has to be changed
// Spaces and indents are very important in python code/***** INPUT/OUTPUT CATEGORY ****/
const FUNCTIONS_STEAMI = {

/****** INPUTS/OUTPUTS CATEGORY ******/

DEF_MCP23009E_INIT_BUTTONS: `
def initSteamiButtons():
  buttons = [MCP23009_BTN_UP, MCP23009_BTN_DOWN, MCP23009_BTN_LEFT, MCP23009_BTN_RIGHT]
  print("Configuration des boutons...")
  for btn_pin in buttons:
      mcp.setup(btn_pin, MCP23009_DIR_INPUT, pullup=MCP23009_PULLUP)
  print("Configuration terminée")`,

DEF_MCP23009E_READ_BUTTON: `
def readSteamiButton(button):
  if button == "UP_BUTTON":
    btn_pin = MCP23009_BTN_UP
  elif button == "DOWN_BUTTON":
    btn_pin = MCP23009_BTN_DOWN
  elif button == "LEFT_BUTTON":
    btn_pin = MCP23009_BTN_LEFT
  elif button == "RIGHT_BUTTON":
    btn_pin = MCP23009_BTN_RIGHT
  return mcp.get_level(btn_pin)`,

DEF_LOG_ERASE: `
def log_erase():
  flash.clear_flash()
  utime.sleep_ms(500)
  print("Flash erased.")`,

/****** ROBOTS CATEGORY ******/

DEF_DONUTBOT_LINE_FOLLOWING:
`def donutbot_line_following():
  D = donutbot_get_line('right')
  C = donutbot_get_line('center')
  G = donutbot_get_line('left')
  if C and not D and not G:
    donutbot_move_forward(1050)
  if G:
    donutbot_rot_trigo(700)
  if D:
    donutbot_rot_clock(700)`

};