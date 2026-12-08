// You can modify functions but don't refactoring strings writing format, it is used if python code has to be changed
// Spaces and indents are very important in python code/***** INPUT/OUTPUT CATEGORY ****/
const FUNCTIONS_ESP32 = {
DEF_PIN_ADC:
`def pinADC(pinNumber, db=ADC.ATTN_11DB, bit=ADC.WIDTH_10BIT):
  pin = ADC(Pin(pinNumber))
  pin.atten(db)
  pin.width(bit)
  return pin`,

DEF_GET_ANALOG_MEAN:
`def getAnalogMean(pin, n = 32):
  sum = 0
  for i in range(32):
    sum += pin.read()
  return sum >> 5`,

/******** COMMUNICATION CATEGORY */

DEF_SERIAL_READMESSAGE:
`def serial_readMessage(n = 32):
  buf = sys.stdin.read(1)
  for i in range(n-1):
    if not poll.poll(0):
      break
    buf += sys.stdin.read(1)
  return buf`,

DEF_RFID_READ_TAG_UID:
`def rfid_readTagUID(uart):
  cardID = 0
  if uart.any():
    utime.sleep_ms(50)
    rfid_data = bytes([])
    while uart.any() > 0:
      rfid_data += uart.read()
    # frame: 0x02 + 10 hex chars (2 version + 8 card ID) + 2 hex chars checksum + 0x03
    idx = rfid_data.find(bytes([2]))
    if idx != -1 and len(rfid_data) >= idx + 14 and rfid_data[idx + 13] == 3:
      try:
        cks = 0
        for i in range(idx + 1, idx + 11, 2):
          cks ^= int(rfid_data[i:i + 2], 16)
        if cks == int(rfid_data[idx + 11:idx + 13], 16):
          cardID = int(rfid_data[idx + 3:idx + 11], 16)
      except ValueError:
        pass
  return cardID`,

  DEF_RC522_READ_TAG_UID:
`def rc522_readTagUid(rdr):
  (stat, tag_type) = rdr.request(rdr.REQIDL)
  if stat == rdr.OK:
    (stat, uid) = rdr.anticoll()
    if stat == rdr.OK:
    	return "".join(f"{i:02X}" for i in uid)`,

// Grove GPS _ read NMEA
DEF_GPS_READ_NMEA:
`def gps_readNMEA(uart, wait = False):
  global gpsInfos

  def extract_frames():
    global gpsInfos
    valid_frames = []
    if not uart.any(): return valid_frames

    data = uart.read()
    if not data: return valid_frames

    try: chunk = data.decode()
    except UnicodeError:
      try: chunk = data.decode('utf-8', 'ignore')
      except:
        return valid_frames

    gpsInfos['buffer'] += chunk
    lines = gpsInfos['buffer'].split("\\r\\n")
    gpsInfos['buffer'] = lines.pop()

    frames = [x for x in lines if x.startswith("$")]

    for f in frames:
      n = f.count(',')
      kind = f[3:6]
      if kind == "GGA" and n == 14: valid_frames.append(f)
      elif kind == "GSA" and n == 17: valid_frames.append(f)
      elif kind == "RMC" and n in [11, 12]: valid_frames.append(f)
      elif kind == "VTG" and n in [8, 9]: valid_frames.append(f)
      elif kind == "GSV": valid_frames.append(f)
    return valid_frames

  def read():
    global gpsInfos
    frames = extract_frames()
    if frames:
      print("[GPS_INFO] Lecture de la trame NMEA valide.\\n")
      gpsInfos['nmea'] = frames

  if wait:
    gpsInfos['nmea'] = None
    while gpsInfos['nmea'] is None:
      read()
      utime.sleep_ms(100)
  else:
    read()

  return gpsInfos['nmea']`,

// Gove GPS _ read info
DEF_GPS_GET_GGA_INFORMATIONS:
`def gps_GGA_getInformation(uart, info = None):
  global gpsInfos
  frame = ['type', 'clock', 'latitude', 'latDir', 'longitude', 'lonDir', 'positionType', 'satellite', 'precision', 'altitude', 'altUnit']
  gpsNMEA = gps_readNMEA(uart)
  if gpsNMEA is None:
    gpsNMEA = gpsInfos['nmea']
  if gpsNMEA is not None:
    for f in gpsInfos['nmea']:
      if f.find("$GNGGA") == 0 or f.find("$GPGGA") == 0:
        gpsNMEA = f
        break
      else:
        gpsNMEA = None
    if gpsNMEA is not None:
      nmeaArray = gpsNMEA.split(',')
      for i in frame:
        data = nmeaArray[frame.index(i)]
        if i is 'clock':
          try:
            date = float(data)
            h = int(date / 10000)
            m = int((date - h*10000) / 100)
            s = int(date - h*10000 - m*100)
            gpsInfos[i] = (h, m, s)
          except: pass
        elif i is 'latitude' or i is 'longitude':
          try:
            pos = float(data)
            base = int(pos/100)
            side = 1
            if (i is 'latitude' and nmeaArray[frame.index(i) + 1] is 'S') or (i is 'longitude' and nmeaArray[frame.index(i) + 1] is 'W'):
              side = -1
            gpsInfos[i] = side*float("%03.5f"%(base + (pos - base*100)/60))
          except: pass
        elif i is 'positionType' or i is 'satellite':
          try: gpsInfos[i] = int(data)
          except: pass
        elif i is 'precision' or i is 'altitude':
          try: gpsInfos[i] = float(data)
          except: pass
        else:
          gpsInfos[i] = data
  if info is None:
    return gpsInfos
  try:
    return gpsInfos[info]
  except:
    return None`,

DEF_SD_CARD_WRITE_FILE:
`def SDCard_writeFile(data, filename = "", mode = 'w', extension = 'txt', date = False, sd = False):
  if not isinstance(data, (bytearray, bytes, str)):
    data = str(data)
  if extension in ['jpeg', 'jpg', 'png']:
    mode = 'wb'
  if mode == 'wb' and not isinstance(data, (bytes, bytearray)):
    print("[Storage_INFO] Data not available to store.")
    return
  else:
    if date:
      try:
        rtc.datetime()
      except:
        rtc = RTC()
      filename += '_' + str(utime.time())
    else:
      fs = os.listdir()
      if (filename + '.' + extension) in fs:
        mode = 'a'
      else:
        mode = 'w'
    filename += '.' + extension
    with open(('/sd/' if sd else '') + filename, mode) as file:
      file.write(data if mode == 'wb' else str(data))
    print("[Storage_INFO] File '" + filename + "' in " + ("SD card." if sd else "ESP32 filestorage."))`,

/****** ACTUATORS CATEGORY ******/

// Servomoteur _ set angle
DEF_SERVO_SET_ANGLE:
`def setServoAngle(pin, angle):
  if (angle >= 0 and angle <= 180):
    pin.duty(int(0.025*${PWM_MAX_DUTY} + (angle*0.1*${PWM_MAX_DUTY})/180))
  else:
    raise ValueError("Servomotor angle have to be set between 0 and 180")`,

// Continuous servomoteur _ set speed
DEF_SERVO_SET_SPEED:
`def setServoSpeed(pin, direction, speed):
  if (speed >= 0 and speed <= 100):
    GAP = 14
    if direction == 1:
      speedAngle = 90*(1+speed/100) - GAP
      pin.duty(int(speedAngle))
    elif direction == -1:
      speedAngle = 90*(1-speed/100) - GAP
      if speedAngle < 0: speedAngle = 1
      pin.duty(int(speedAngle))
    else:
      raise ValueError("continuous servomotor has no direction: '" + str(direction) + "'")
  else:
    raise ValueError("continuous servomotor speed is out of range: '" + str(speed) + "'")`,

// MDD3A _ set motor speed
DEF_MDD3A_SET_MOTOR_SPEED:
`def setMdd3aMotorSpeed(pinA, pinB, direction, speed):
  duty = int(max(0, min(100, speed)) * ${PWM_MAX_DUTY} / 100)
  if direction == 1:
    pinB.duty(0)
    pinA.duty(duty)
  else:
    pinA.duty(0)
    pinB.duty(duty)`,

// Motor driver _ set motor speed
DEF_MOTOR_DRIVER_SET_SPEED:
`def setMotorDriverSpeed(pinA, pinB, direction, speed):
  duty = int(max(0, min(100, speed)) * ${PWM_MAX_DUTY} / 100)
  if duty == 0:
    pinA.duty(0)
    pinB.duty(0)
  elif direction == 1:
    pinB.duty(0)
    pinA.duty(duty)
  else:
    pinA.duty(0)
    pinB.duty(duty)`,

// Buzzer module _ play music
DEF_BUZZER_PITCH:
`def pitch (pin, noteFrequency, noteDuration, silence_ms = 10):
  if noteFrequency is not 0:
    microsecondsPerWave = 1e6 / noteFrequency
    millisecondsPerCycle = 1000 / (microsecondsPerWave * 2)
    loopTime = noteDuration * millisecondsPerCycle
    for x in range(loopTime):
      pin.on()
      utime.sleep_us(int(microsecondsPerWave))
      pin.off()
      utime.sleep_us(int(microsecondsPerWave))
  else:
    utime.sleep_ms(noteDuration)
  utime.sleep_ms(silence_ms)`,

// Buzzer module _ play notes
DEF_BUZZER_PLAY_NOTES:
`def buzzer_playNotes (pin, notes, bpm = 120, ticks = 4):
  NOTE_FREQUENCIES = {
    'c': 16.352,
    'c#': 17.324, 'db': 17.324,
    'd': 18.354,
    'd#': 19.445, 'eb': 19.445,
    'e': 20.602,
    'f': 21.827,
    'f#': 23.125, 'gb': 23.125,
    'g': 24.500,
    'g#': 25.957, 'ab': 25.957,
    'a': 27.500,
    'a#': 29.135, 'bb': 29.135,
    'b': 30.868,
    'r': 0
  }
  for i in range(len(notes)):
    timeout = 60000 / bpm / ticks
    pin.off()
    n = notes[i].lower()
    data = n.split(':')
    note = 'r'
    octave = 4
    if len(data[0]) > 0:
      lastChar = data[0][-1]
      try:
        octave = int(lastChar)
        note = data[0].replace(lastChar, '')
      except:
        note = data[0]
    noteTicks = 1
    if len(data) > 1: noteTicks = int(data[1])
    n = {
      'note': note,
      'octave': octave,
      'ticks': noteTicks
    }
    n['f'] = NOTE_FREQUENCIES[n['note']]
    for o in range(n['octave']):
      n['f'] = n['f'] * 2
    pitch(pin, n['f'], timeout*n['ticks'])`,

// Buzzer module _ play pirates of carribean
DEF_BUZZER_CARRIBEAN_PIRATES:
`def BuzzerCarribeanPirates(pin):
  NOTES_1 = [330, 392, 440, 440, 0, 440, 494, 523, 523, 0, 523, 587, 494, 494, 0, 440, 392, 440, 0]
  DURATIONS_1 = [125, 125, 250, 125, 125, 125, 125, 250, 125, 125, 125, 125, 250, 125, 125, 125, 125, 375, 125]
  NOTES_2 = [330, 392, 440, 440, 0, 440, 523, 587, 587, 0, 587, 659, 698, 698, 0, 659, 587, 659, 440, 0, 440, 494, 523, 523, 0, 587, 659, 440, 0, 440, 523, 494, 494, 0, 523, 440, 494, 0]
  DURATIONS_2 = [125, 125, 250, 125, 125, 125, 125, 250, 125, 125, 125, 125, 250, 125, 125, 125, 125, 125, 250, 125, 125, 125, 250, 125, 125, 250, 125, 250, 125, 125, 125, 250, 125, 125, 125, 125, 375, 375]
  for j in range(2):
    for i in range(len(NOTES_1)):
      pitch(pin, NOTES_1[i], DURATIONS_1[i])
  for k in range(len(NOTES_2)):
    pitch(pin, NOTES_2[k], DURATIONS_2[k])`,

// Buzzer module _ play gamme
DEF_BUZZER_GAMME:
`def BuzzerGamme(pin): 
  NOTES = [261.63, 293.66, 329.54, 349.23, 392, 440, 493.88, 523.25] 
  for i in range(len(NOTES)): 
    pitch(pin, NOTES[i], 250, 50)`,

// Buzzer module _ play Star Wars
DEF_BUZZER_STAR_WARS:
`def BuzzerStarWars(pin): 
  NOTES = [293.66, 293.66, 293.66, 392.0, 622.25, 554.37, 523.25, 454, 932.32, 622.25, 554.37, 523.25, 454, 932.32, 622.25, 554.37, 523.25, 554.37, 454] 
  DURATIONS = [180, 180, 180, 800, 800, 180, 180, 180, 800, 400, 180, 180, 180, 800, 400, 180, 180, 180, 1000] 
  SILENCE_DELAYS = [40, 40, 40, 100, 100, 40, 40, 40, 100, 50, 40, 40, 40, 100, 50, 40, 40, 40, 100] 
  for i in range(len(NOTES)): 
    pitch(pin, NOTES[i], DURATIONS[i], SILENCE_DELAYS[i])`,

// Buzzer module _ play R2D2
DEF_BUZZER_R2D2:
`def BuzzerR2D2(pin): 
  R2D2_NOTES = [3520, 3135.96, 2637.02, 2093, 2349.32, 3951.07, 2793.83, 4186.01, 3520, 3135.96, 2637.02, 2093, 2349.32, 3951.07, 2793.83, 4186.01] 
  for i in range(len(R2D2_NOTES)): 
    pitch(pin, R2D2_NOTES[i], 80, 20)`,

/****** DISPLAY CATEGORY ******/

// NEOPX module _ show all led   
DEF_NEOPIXEL_SHOW_ALL_LED:
`def neopixel_showAllLed(neoPx, ledCount, R, G, B):
  for i in range(ledCount): 
    neoPx[i] = (R, G, B) 
  neoPx.write()`,

// Neopixel _ RAINBOW
DEF_NEOPIXEL_RAINBOW:
`def neopixel_rainbow(neoPx, ledCount): 
  R = 255 
  G = 50 
  B = 50 
  for G in range(50, 256, 5):
    neopixel_showAllLed(neoPx, ledCount, R, G, B)
    utime.sleep_ms(5)
  for R in range(255, 49, -5): 
    neopixel_showAllLed(neoPx, ledCount, R, G, B)
    utime.sleep_ms(5)
  for B in range(50, 256, 5): 
    neopixel_showAllLed(neoPx, ledCount, R, G, B)
    utime.sleep_ms(5)
  for G in range(255, 49, -5): 
    neopixel_showAllLed(neoPx, ledCount, R, G, B)
    utime.sleep_ms(5)
  for R in range(50, 256, 5): 
    neopixel_showAllLed(neoPx, ledCount, R, G, B)
    utime.sleep_ms(5)
  for B in range(255, 49, -5): 
    neopixel_showAllLed(neoPx, ledCount, R, G, B)
    utime.sleep_ms(5)`,

DEF_GET_CURRENT_TIME:
`def getCurrentTime():
  mn=0
  h=0
  min0 = (utime.ticks_diff(utime.ticks_ms(), t0))/1000/60
  h0 = min0/60
  last_mins = MIN_START + int(min0) - (int(h0)*60)
  if last_mins > 59:
    mn = last_mins-60
    h = HOUR_START + int(h0) + 1
  else:
    mn = last_mins
    h = HOUR_START + int(h0)
  return h,mn`,

/****** SENSORS CATEGORY ******/

// ESP32-CAM _ DISPLAY_RESOLUTIONS
CONSTANT_ESP32_CAM_DISPLAY_RESOLUTIONS:
`DISPLAY_RESOLUTIONS = [
  ('96X96', [96, 96]), ('QQVGA', [160, 120]), ('128x128', [128, 128]), ('QCIF', [176, 144]), ('HQVGA', [240, 176]),
  ('240X240', [240, 240]), ('QVGA', [320, 240]), ('320x320', [320, 320]), ('CIF', [400, 296]), ('HVGA', [480, 320]),
  ('VGA', [640, 480]), ('SVGA', [800, 600]), ('XGA', [1024, 768]), ('HD', [1280, 720]), ('SXGA', [1280, 1024]),
  ('UXGA', [1600, 1200]), ('FHD', [1920, 1080]), ('P_HD', [720, 1280]), ('P_3MP', [864, 1536]), ('QXGA', [2048, 1536]),
  ('QHD', [2560, 1440]), ('WQXGA', [2560, 1600]), ('P_FHD', [1080, 1920]), ('SQXGA', [2560, 2048])
]`,

// ESP32-CAM _ initialize
DEF_ESP32_CAM_INITIALIZE:
`def ESP32CAM_initialize(size):
  global cam
  if cam is not None: 
    return
  print("Initialize ESP32 Camera ...")
  utime.sleep_ms(500)
  try:
    cam = Camera()
    utime.sleep_ms(1000)
    if 'JPEG' in dir(PixelFormat):
      cam.reconfigure(pixel_format=PixelFormat.JPEG)
      utime.sleep_ms(200)
    cam.reconfigure(frame_size=size)
    utime.sleep_ms(200)
    print("Camera ready.")
  except OSError as e:
    print('Unable to initialize ESP32 Camera:', e)
    try:
      print("Trying fallback QVGA...")
      cam = Camera()
      utime.sleep_ms(300)
      cam.reconfigure(frame_size=6)  # QVGA 320x240
      utime.sleep_ms(200)
      print("Camera ready (fallback QVGA).")
    except OSError as e2:
      print('Camera failed completely:', e2)
      reset()
  try:
    cam.set_vflip(cam_vflip)
    cam.set_hmirror(cam_hmirror)
  except NameError:
    # orientation block not used: some boards (e.g. AI Thinker) give an upside-down image by default
    print("[ESP32-CAM] Image upside down? Use the block '[ESP32-CAM] flip image' at startup.")
  except AttributeError:
    print('Image orientation is not supported by this camera firmware')`,

DEF_ESP32_CAM_SET_ORIENTATION:
`def ESP32CAM_setOrientation(vflip, hmirror):
  global cam_vflip, cam_hmirror
  cam_vflip = vflip
  cam_hmirror = hmirror
  if cam is not None:
    try:
      cam.set_vflip(vflip)
      cam.set_hmirror(hmirror)
    except AttributeError:
      print('Image orientation is not supported by this camera firmware')`,

DEF_ESP32_CAM_CAPTURE:
`def ESP32CAM_capture(base64 = True):
  try:
    ESP32CAM_initialize(CAM_FRAMESIZE)
  except:
    ESP32CAM_initialize(DISPLAY_RESOLUTIONS.index([i for i in DISPLAY_RESOLUTIONS if 'VGA' in i][0]))
  # The driver keeps a frame in its buffer: the first capture returns an old image, drop it.
  try:
    if cam.capture() is not None:
      cam.free_buffer()
  except Exception:
    pass
  for i in range(3):
    try:
      data = bytes(cam.capture())
      cam.free_buffer()
      if data:
        if base64:
          return binascii.b2a_base64(data)
        else:
          return data
    except Exception as e:
      print(e)
    utime.sleep_ms(100)
  print("[ESP32-CAM] Unable to capture. The camera may need more light or was not initialized.")`,

INIT_OS_MOUNT:
`try:
  os.mount(sd, '/sd')
except OSError as e:
  print("OSError: " + str(e))
  reset()`,

// Grove O2 sensor _ read O2 concentration
DEF_O2SENSOR_READ:
`def readO2(pin, volt=False, Vref=3.3):
  somme = getAnalogMean(pin)
  return somme*(Vref/${READ_ANALOG_MAX_VALUE}.0) if volt else somme*(Vref/${READ_ANALOG_MAX_VALUE}.0)*0.21/2.0*100`,

// Grove Temperature _ read
DEF_GROVE_GET_TEMP:
`def getGroveTemperature(pin, unit='celsius'):
  R = ${READ_ANALOG_MAX_VALUE}.0/(pin.read()+1e-3) - 1
  t = 1/(math.log(R)/4250+1/298.15) - 273.15 # celsius
  if unit == 'fahrenheit':
    t = t * 9/5 + 32
  elif unit == 'kelvin':
    t += 273.15
  return round(t, 2)`,

// Grove High temperature sensor _ thermocouple table
DEF_GROVE_HIGHTEMP_THMC_TABLE: 
`Var_VtoT_K = [[0, 2.5173462e1, -1.1662878, -1.0833638, -8.9773540/1e1, -3.7342377/1e1, -8.6632643/1e2, -1.0450598/1e2, -5.1920577/1e4],
              [0, 2.508355e1, 7.860106/1e2, -2.503131/1e1, 8.315270/1e2, -1.228034/1e2, 9.804036/1e4, -4.413030/1e5, 1.057734/1e6, -1.052755/1e8],
              [-1.318058e2, 4.830222e1, -1.646031, 5.464731/1e2, -9.650715/1e4, 8.802193/1e6, -3.110810/1e8]]`,

// Grove High temperature sensor _ thermocouple table use
DEF_GROVE_HIGHTEMP_KVTOT:
`def K_VtoT(mV):
  i = 0
  value = 0
  if mV >= -6.478 and mV < 0 :
    value = Var_VtoT_K[0][8]
    for i in range(8, 0, -1):
      value = mV * value + Var_VtoT_K[0][i-1]
  elif mV >= 0 and mV < 20.644 :
    value = Var_VtoT_K[1][9]
    for i in range(9, 0, -1):
      value = mV * value + Var_VtoT_K[1][i-1]
  elif mV >= 20.644 and mV <= 54.900 :
    value = Var_VtoT_K[2][6]
    for i in range(6, 0, -1):
      value = mV * value + Var_VtoT_K[2][i-1]
  return value`,
              
// Grove High temperature sensor _ get room temperature
DEF_GROVE_HIGHTEMP_GET_ROOM_TEMP:
`def getRoomTemp(pinA1):
  a = getAnalogMean(pinA1)*50/33
  res = (${READ_ANALOG_MAX_VALUE}-a) * 10000/a
  return 1/(math.log(res/10000)/3975.0+1/298.15) - 273.15`,

// Grove High temperature sensor _ get thermocouple temperature
DEF_GROVE_HIGHTEMP_GET_THMC_TEMP:
`def getThmcTemp(pinA0, tempRoom):
  vout = getAnalogMean(pinA0)/${READ_ANALOG_MAX_VALUE} * 5 * 1000
  vol  = (vout-350) / 54.16
  return K_VtoT(vol) + tempRoom`,

// Grove UV sensor _ get UV sensor
DEF_GROVE_GET_UV_INDEX:
`def getUVindex(pin, n=15):
  somme = 0
  for i in range(n):
    somme += pin.read()
    utime.sleep_ms(2)                                    
  return (somme/n/4.3*1000 - 83) / 21`,

// Grove Ultrasonic sensor _ get data
DEF_GROVE_ULTRASONIC:
`def grove_getUltrasonicData(pinNumber, data='distance', timeout_us=30000):
  trig = Pin(pinNumber, Pin.OUT)
  trig.off()
  utime.sleep_us(2)               
  trig.on()
  utime.sleep_us(10)
  trig.off()
  echo = Pin(pinNumber, Pin.IN)
  duration = time_pulse_us(echo, 1, timeout_us)/1e6 # t_echo in seconds
  if duration > 0:
    if data == 'distance':
      #sound speed, round-trip/2, get in cm
      return 343 * duration/2 * 100
    elif data == 'duration':
      return duration
    else:
      raise ValueError("Data option '" + data + "' is not valid")
  else:
    return -1`,

// Grove Ultrasonic sensor _ get data
DEF_HCSR04_ULTRASONIC:
`def hcsr04_getUltrasonicData(trig, echo, data='distance', timeout_us=30000):
  trig.off()
  utime.sleep_us(2)               
  trig.on()
  utime.sleep_us(10)
  trig.off()
  echo.value()
  duration = time_pulse_us(echo, 1, timeout_us)/1e6 # t_echo in seconds
  if duration > 0:
    if data == 'distance':
      #sound speed, round-trip/2, get in cm
      return 343 * duration/2 * 100
    elif data == 'duration':
      return duration
    else:
      raise ValueError("Data option '" + data + "' is not valid")
  else:
    return -1`,

// DHT - Get data
DEF_DHT_GET_MEASURE: 
`def dht_getMeasure(sensor, data, unit='celsius'):
  sensor.measure()
  utime.sleep(1)
  if data is 't':
    t = sensor.temperature()
    if unit == 'fahrenheit':
      t = t*9/5 + 32
    elif unit == 'kelvin':
      t += 273.15
    return t
  elif data is 'h':
    return sensor.humidity()
  else:
    raise ValueError("dht_getMeasure() has not option \'" + data + "\'")`,

DEF_SCD30_READ:
`def scd30_read(dataSelect):
  global t_scd
  global scd30_data
  t_scd = utime.ticks_ms() - t_scd
  if t_scd > 1000:
    data = scd30.read_measurement()
    if not math.isnan(data[0]):
      scd30_data = data
  return scd30_data[dataSelect]`,

DEF_SCD30_CALIBRATE:
`def scd30_calibrateSensor(co2ppm):
  print("[SCD30_INFO] Go outside, and wait for 2 minutes. You can reset the board to restart program and redo calibration.")
  print("[SCD30_INFO] Start sensor calibration...")
  for i in range(60):
    scd30.read_measurement()
    utime.sleep_ms(2000)
  scd30.set_forced_recalibration(co2ppm)
  print("[SCD30_INFO] End of calibration forced to " + str(co2ppm) + " ppm.")`,

DEF_DS18B20_MEASURE:
`def ds18b20_measure(ds, roms, index = 0):
  t = []
  ds.convert_temp()
  utime.sleep_ms(200)
  for rom in roms: 
    t.append(round(ds.read_temp(rom), 2))
  if index == 'all':
    return t
  else:
    return t[index]`,

DEF_IR_RX_CALLBACK:
`def callback(data, addr, ctrl):
  global value_remote
  value_remote = hex(data)`,

// Builtin RGB LED for Arduino Nano ESP32
DEF_SET_BUILTIN_RGB:
`def set_builtin_rgb(r, g, b):
  rgb_led_r.duty((255 - max(0, min(255, int(r)))) * 1023 // 255)
  rgb_led_g.duty((255 - max(0, min(255, int(g)))) * 1023 // 255)
  rgb_led_b.duty((255 - max(0, min(255, int(b)))) * 1023 // 255)`,

};
