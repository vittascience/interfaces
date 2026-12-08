/**
 * @fileoverview Spanish translation file for interfaces Toolbox. (ES)
 */

Blockly.MESSAGES = {
    title: 'Código',
    blocks: 'Bloques',
    linkTooltip: 'Guarda y enlaza los bloques',
    runTooltip: 'Ejecutar el programa definido por los bloques en el área de trabajo',
    badCode: 'Error de programa:\n%1',
    timeout: 'Se han superado las iteraciones máximas de ejecución',
    trashTooltip: 'Descartar todos los bloques',
    httpRequestError: 'Hubo un problema con la solicitud',
    linkAlert: 'Comparte tus bloques con este enlace:\n\n%1',
    hashError: 'Lo sentimos, \'%1\' no se corresponde con ningún programa guardado',
    xmlError: 'No se ha podido cargar el archivo guardado. ¿Quizás fue creado con una versión diferente de Blockly?',
    badXml: 'Error al parsear el XML:\n%1\nSeleccione \'OK\' para abandonar sus cambios o \'Cancelar\' para seguir editando el XML.',
    search: 'Buscar...',
    setLevel: 'Ordenar por nivel',
    textVariable: 'text',
    listVariable: 'list',
    hello: '¡Hola!',
    comment: 'Esta parte de código sirve para ...',
    data1: 'Data1',
    data2: 'Data2',
    setText: 'Establecer un texto :',
    setNumber: 'Establecer un número :',
    radioMessage: '¡Soy el mensaje de radio!',
    cyberpiEventName: "nombre_del_evento",
    cyberpiMessageName: "nombre_del_mensaje",
    cyberpiMessageValue: "valor",
    // For Esp32/Pico/Galaxia/M5Stack
    webPage_title: "Servidor web",
    buttonName: 'nombre_del_botón',
    htmlAddText: 'Añadir texto...',
    htmlGaugeTitle: 'Temperatura (°C)',
    htmlLinkText: 'Texto del enlace...',
    htmlFormattedText: 'Texto con formato ...',
    llmQuestion: 'Cuenta un chiste corto',
    llmPersonality: 'Eres un asistente amable que responde en una frase.',
    sliderName: 'nombre_del_variador',
    switchName: 'nombre_del_interruptor',
    textInputName: 'nombre_del_campo',
    topicName: 'nombre_del_canal',
    base64Image: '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',
    // For M5Stack
    m5title: 'Título',
    m5text: 'Texto',
    // For CyberPi
    hello_cyberpi: 'Bienvenido a CyberPi !',
    label: 'etiqueta',
    // For Python
    modelPath: 'https://vittascience.com/ia/model/644237cc1072c/',
    modelSoundPath: 'https://vittascience.com/ia/model/64413850632bb/',
    modelPosturePath: 'https://vittascience.com/ia/model/66043c5502768/'
};

// Toolbox basic category names.
Blockly.Msg['CATEGORY_LOGIC'] = 'Lógica';
Blockly.Msg['CATEGORY_LOOPS'] = 'Bucles';
Blockly.Msg['CATEGORY_MATH'] = 'Matemáticas';
Blockly.Msg['CATEGORY_TEXT'] = 'Texto';
Blockly.Msg['CATEGORY_VARIABLES'] = 'Variables';
Blockly.Msg['CATEGORY_LISTS'] = 'Listas';
Blockly.Msg['CATEGORY_PROCEDURES'] = 'Funciones';
Blockly.Msg['CATEGORY_EXCEPTION'] = 'Excepciones';
Blockly.Msg['CATEGORY_COLOUR'] = 'Color';
Blockly.Msg['CATEGORY_DICTIONARIES'] = 'Diccionarios';
// Toolbox hardware category names.
Blockly.Msg['CATEGORY_DISPLAY'] = 'Visualización';
Blockly.Msg['CATEGORY_IO'] = 'Entradas/Salidas';
Blockly.Msg['CATEGORY_COMMUNICATION'] = 'Comunicación';
Blockly.Msg['CATEGORY_NETWORK'] = 'Red';
Blockly.Msg['CATEGORY_SENSORS'] = 'Sensores';
Blockly.Msg['CATEGORY_ACTUATORS'] = 'Actuadores';
Blockly.Msg['CATEGORY_ROBOTS'] = 'Robots';
Blockly.Msg['CATEGORY_ROBOT'] = 'Robot';
Blockly.Msg['CATEGORY_VITTAIA'] = 'IA';
Blockly.Msg['CATEGORY_TIME'] = 'Tiempo';
// Toolbox scratch mode
Blockly.Msg['CATEGORY_APPEARANCE'] = 'Apariencia';
Blockly.Msg['CATEGORY_SOUND'] = 'Sonido';
Blockly.Msg['CATEGORY_CONTROL'] = 'Control';
Blockly.Msg['CATEGORY_OPERATORS'] = 'Operadores';
Blockly.Msg['CATEGORY_EVENTS'] = 'Eventos';
// Specific categories
Blockly.Msg['CATEGORY_MOVEMENT'] = 'Movimiento';
Blockly.Msg['CATEGORY_UTILITY'] = 'Utilidad';
Blockly.Msg['CATEGORY_GAME'] = 'Juego';
Blockly.Msg['CATEGORY_TOOL'] = 'Herramientas';
Blockly.Msg['CATEGORY_PROCESS'] = 'Proceso';
Blockly.Msg['CATEGORY_VISION'] = 'Visión';
Blockly.Msg['CATEGORY_VOICE_INTERACTIONS'] = 'Voz';
Blockly.Msg['CATEGORY_CAMERA'] = 'Cámara';
Blockly.Msg['CATEGORY_TURTLE'] = 'Tortuga';
Blockly.Msg['CATEGORY_GRAPHICS'] = 'Gráficos';
Blockly.Msg['CATEGORY_NUMPY'] = 'Numpy';
Blockly.Msg['CATEGORY_ACTIONS'] = 'Acciones';
Blockly.Msg['CATEGORY_SCREEN'] = 'Pantalla';
Blockly.Msg['CATEGORY_DRONE'] = 'Dron';
Blockly.Msg['CATEGORY_DRONES'] = 'Drones';
Blockly.Msg['CATEGORY_MUSIC'] = 'Música';
Blockly.Msg['CATEGORY_MCORE'] = 'mCore';
Blockly.Msg['CATEGORY_BACKPACK'] = 'Mochila';
Blockly.Msg['CATEGORY_BASIC'] = 'Básico';
Blockly.Msg['CATEGORY_STYLE'] = 'Estilo';

// Web categories
Blockly.Msg['CATEGORY_HTML'] = 'HTML';
Blockly.Msg['CATEGORY_JAVASCRIPT'] = 'Javascript';
// HTML subcategories
Blockly.Msg['HTML_CATEGORY_STRUCTURE'] = 'Estructura';
Blockly.Msg['HTML_CATEGORY_ATTRIBUTES'] = 'Atributos';
Blockly.Msg['HTML_CATEGORY_TEXTS'] = 'Textos';
Blockly.Msg['HTML_CATEGORY_TABLES'] = 'Tablas';
Blockly.Msg['HTML_CATEGORY_LISTS'] = 'Listas';
Blockly.Msg['HTML_CATEGORY_FORMS'] = 'Formularios';
Blockly.Msg['HTML_CATEGORY_MEDIAS'] = 'Medios';
// CSS subcategories
Blockly.Msg['CSS_CATEGORY_STRUCTURE'] = 'Estructura';
Blockly.Msg['CSS_CATEGORY_TEXTS'] = 'Textos';
Blockly.Msg['CSS_CATEGORY_DISPLAY'] = 'Visualización';
Blockly.Msg['CSS_CATEGORY_DIMENSIONS'] = 'Dimensiones';
Blockly.Msg['CSS_CATEGORY_COLORS'] = 'Colores';
Blockly.Msg['CSS_CATEGORY_BACKGROUNDS'] = 'Fondos';
Blockly.Msg['CSS_CATEGORY_BORDERS'] = 'Bordes';
Blockly.Msg['CSS_CATEGORY_MISCELLANOUS'] = 'Varios';
Blockly.Msg['CSS_CATEGORY_TRANSITIONS'] = 'Transiciones';
// Javascript subcategories
Blockly.Msg['JS_CATEGORY_LOGIC'] = 'Lógica';
Blockly.Msg['JS_CATEGORY_LOOPS'] = 'Bucles';
Blockly.Msg['JS_CATEGORY_MATH'] = 'Matemáticas';
Blockly.Msg['JS_CATEGORY_TEXTS'] = 'Textos';
Blockly.Msg['JS_CATEGORY_LISTS'] = 'Listas';
Blockly.Msg['JS_CATEGORY_COLORS'] = 'Colores';
Blockly.Msg['JS_CATEGORY_DOM'] = 'DOM';
Blockly.Msg['JS_CATEGORY_VARIABLES'] = 'Variables';
Blockly.Msg['JS_CATEGORY_FUNCTIONS'] = 'Funciones';
Blockly.Msg['JS_CATEGORY_ADVANCEDJS'] = 'JS avanzado';

// Toolbox hardware subcategories
// DISPLAY
Blockly.Msg['SUBCATEGORY_DISPLAY'] = 'Visualización';
Blockly.Msg['SUBCATEGORY_DISPLAYS_LCD'] = 'Pantalla LCD';
Blockly.Msg['SUBCATEGORY_DISPLAYS_OLED'] = 'Pantalla OLED';
Blockly.Msg['SUBCATEGORY_LED'] = 'LED';
Blockly.Msg['SUBCATEGORY_NEOPIXEL'] = 'Neopixel';
Blockly.Msg['SUBCATEGORY_DISPLAYS_LED_MATRIX'] = 'Matriz de LED';
Blockly.Msg['SUBCATEGORY_DISPLAYS_RGB_LED_MATRIX'] = 'Matriz de LED RGB';
Blockly.Msg['SUBCATEGORY_SCREENS'] = 'Pantallas';
// Short names of subcategories (the name of their category is not repeated)
Blockly.Msg['SUBCATEGORY_SHORT_DISTANCE_MOVEMENT'] = 'Distancia y movimiento';
Blockly.Msg['SUBCATEGORY_SHORT_SOUND_LIGHT'] = 'Sonido y luz';
Blockly.Msg['SUBCATEGORY_SHORT_WEATHER'] = 'Meteorología';
Blockly.Msg['SUBCATEGORY_SHORT_GAS'] = 'Gas';
Blockly.Msg['SUBCATEGORY_SHORT_HEALTH'] = 'Salud';
Blockly.Msg['SUBCATEGORY_SHORT_OTHER'] = 'Otros';
Blockly.Msg['SUBCATEGORY_SHORT_BLUETOOTH'] = 'Bluetooth';
Blockly.Msg['SUBCATEGORY_SHORT_DATA_LOGGING'] = 'Registro';
Blockly.Msg['SUBCATEGORY_SHORT_INFRARED'] = 'Infrarrojo';
Blockly.Msg['SUBCATEGORY_SHORT_WIRELESS'] = 'Inalámbrico';
Blockly.Msg['SUBCATEGORY_SHORT_TRACKING'] = 'Localización';
Blockly.Msg['SUBCATEGORY_SHORT_PYTHON_CODE'] = 'Código Python';
Blockly.Msg['SUBCATEGORY_SHORT_KITRONIK_ENV'] = 'Kitronik ambiente';
Blockly.Msg['SUBCATEGORY_SHORT_MICRODRIVER'] = 'DFRobot micro:Driver';
Blockly.Msg['SUBCATEGORY_SHORT_TELLO_BASICS'] = 'Básicos';
Blockly.Msg['SUBCATEGORY_SHORT_TELLO_COMMANDS'] = 'Comandos';
Blockly.Msg['SUBCATEGORY_SHORT_TELLO_DATA'] = 'Datos';
Blockly.Msg['SUBCATEGORY_SHORT_LOCAL_AI'] = 'IA local';
Blockly.Msg['SUBCATEGORY_SHORT_QR_CODES'] = 'Códigos QR';
Blockly.Msg['SUBCATEGORY_SHORT_KEYWORD'] = 'Palabra clave';
Blockly.Msg['SUBCATEGORY_SHORT_OBJECTS'] = 'Objetos';
Blockly.Msg['SUBCATEGORY_SHORT_BUILTIN_MATRIX'] = 'Matriz integrada';
Blockly.Msg['SUBCATEGORY_SHORT_MINI_MOTOR_I2C'] = 'Controlador I2C mini';
Blockly.Msg['SUBCATEGORY_SHORT_MOTOR_I2C'] = 'Driver de motor I2C';
Blockly.Msg['SUBCATEGORY_SHORT_MOTOR_SHIELD'] = 'Shield de motor';
Blockly.Msg['SUBCATEGORY_SHORT_ROUNDING'] = 'Redondeo';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_BUTTONS'] = 'Botones';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_BUZZER'] = 'Zumbador';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_PIXELS'] = 'Píxeles';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_KNOB'] = 'Perilla';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_DISTANCE'] = 'Distancia';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_MOVEMENT'] = 'Movimiento';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_THERMO'] = 'Termo';
Blockly.Msg['SUBCATEGORY_SHORT_STEPPER'] = 'Motor paso a paso';
Blockly.Msg['SUBCATEGORY_SHORT_RTC'] = 'Reloj (RTC)';
Blockly.Msg['SUBCATEGORY_SHORT_LED_RGB'] = 'LED RGB';
Blockly.Msg['SUBCATEGORY_SHORT_MOTORS'] = 'Motores';
Blockly.Msg['SUBCATEGORY_SHORT_OLED'] = 'Pantalla OLED';
Blockly.Msg['SUBCATEGORY_SHORT_SENSORS'] = 'Sensores';
Blockly.Msg['SUBCATEGORY_SHORT_CLIENT_SERVER'] = 'Cliente y servidor';
Blockly.Msg['SUBCATEGORY_SHORT_SHAPES'] = 'Formas';
Blockly.Msg['TOOLBOX_OPEN_MBOT_INTERFACE'] = 'Abrir la interfaz mBot';
Blockly.Msg['MUSIC_CARIBBEAN_PIRATES'] = 'Piratas del Caribe';
Blockly.Msg['BRICKS_LLM_TOOL_DESCRIPTION'] = 'enciende la luz del salón';
Blockly.Msg['TOOLBOX_MBOT_MOVED_MESSAGE'] = "Para programar el robot mBot, cambia a la nueva interfaz de mBot en la sección 'Programar'";
// Subcategories of Math, Text, Lists and Dictionaries
Blockly.Msg["TOOLBOX_LABEL_CREATE"] = "Crear";
Blockly.Msg["TOOLBOX_LABEL_SEARCH"] = "Buscar";
Blockly.Msg["TOOLBOX_LABEL_TRANSFORM"] = "Transformar";
Blockly.Msg["TOOLBOX_LABEL_READ"] = "Leer";
Blockly.Msg["TOOLBOX_LABEL_MODIFY"] = "Modificar";
Blockly.Msg["TOOLBOX_LABEL_CALCULATIONS"] = "Cálculos";
Blockly.Msg["TOOLBOX_LABEL_ROUNDING"] = "Redondeo y límites";
Blockly.Msg["TOOLBOX_LABEL_RANDOM"] = "Azar";
Blockly.Msg["TOOLBOX_LABEL_COMPUTER"] = "Ordenador";
Blockly.Msg["TOOLBOX_LABEL_BOARD"] = "Placa";
Blockly.Msg['SUBCATEGORY_CHAINABLE_LED_RGB'] = 'LED RGB encadenable';
// IO
Blockly.Msg['SUBCATEGORY_IO'] = 'Entradas/Salidas';
Blockly.Msg['SUBCATEGORY_TIME'] = 'Tiempo';
Blockly.Msg['SUBCATEGORY_EXTERNAL_INPUTS'] = 'Entradas externas';
Blockly.Msg['SUBCATEGORY_PINS'] = 'Pines';
Blockly.Msg['SUBCATEGORY_EVENTS'] = 'Eventos';
// COMMUNICATION
Blockly.Msg['SUBCATEGORY_COMMUNICATION'] = 'Comunicación';
Blockly.Msg['SUBCATEGORY_SERIAL_CONNECTION'] = 'Conexión serie';
Blockly.Msg['SUBCATEGORY_GPS'] = 'GPS';
Blockly.Msg['SUBCATEGORY_NFC'] = 'NFC';
Blockly.Msg['SUBCATEGORY_LORA'] = 'LoRa';
Blockly.Msg['SUBCATEGORY_DATA_LOGGING'] = 'Registro de datos';
Blockly.Msg['SUBCATEGORY_INTEGRATED_BT'] = 'Bluetooth integrado';
Blockly.Msg['SUBCATEGORY_EXTERNAL_BLUETOOTH'] = 'Módulos Bluetooth externos';
Blockly.Msg['SUBCATEGORY_TRACKING_MODULES'] = 'Módulos de seguimiento';
Blockly.Msg['SUBCATEGORY_UART'] = 'UART';
Blockly.Msg['SUBCATEGORY_WIRELESS_COMMUNICATION'] = 'Comunicación inalámbrica';
Blockly.Msg['SUBCATEGORY_IR_COMMUNICATION'] = 'Comunicación por infrarrojos';
Blockly.Msg['SUBCATEGORY_INTEGRATED_RADIO'] = 'Radio integrada';
// NETWORK
Blockly.Msg['SUBCATEGORY_WIFI'] = 'WiFi';
Blockly.Msg['SUBCATEGORY_SERVER'] = 'Servidor';
Blockly.Msg['SUBCATEGORY_CLIENT'] = 'Cliente';
Blockly.Msg['SUBCATEGORY_WEB_PAGE'] = 'Crear página web';
Blockly.Msg['SUBCATEGORY_DATA_WEB_PAGE'] = 'Datos de la página web';
Blockly.Msg['SUBCATEGORY_HTTP'] = 'HTTP';
Blockly.Msg['SUBCATEGORY_UMAIL'] = 'Correo';
Blockly.Msg['SUBCATEGORY_MQTT'] = 'MQTT';
// SENSORS
Blockly.Msg['SUBCATEGORY_SENSORS'] = 'Sensores';
Blockly.Msg['SUBCATEGORY_SENSORS_GAS'] = 'Sensores de gas';
Blockly.Msg['SUBCATEGORY_SENSORS_CLIMATE'] = 'Sensores meteorológicos';
Blockly.Msg['SUBCATEGORY_SENSORS_SOUNDLIGHT'] = 'Sensores de sonido y luz';
Blockly.Msg['SUBCATEGORY_SENSORS_DISTANCEMOVEMENT'] = 'Sensores de distancia y movimiento';
Blockly.Msg['SUBCATEGORY_SENSORS_HEALTH'] = 'Sensores de salud';
Blockly.Msg['SUBCATEGORY_SENSORS_OTHER'] = 'Otros sensores';
// ACTUATORS
Blockly.Msg['SUBCATEGORY_ACTUATORS'] = 'Actuadores';
Blockly.Msg['SUBCATEGORY_MOTORS'] = 'Motores';
Blockly.Msg['SUBCATEGORY_FREE_MOVEMENTS'] = 'Movimientos libres';
Blockly.Msg['SUBCATEGORY_MOVE_BY_SQUARES'] = 'Movimiento por casillas';
Blockly.Msg['SUBCATEGORY_MUSIC'] = 'Música';
Blockly.Msg['SUBCATEGORY_AUDIO'] = 'Audio';
Blockly.Msg['SUBCATEGORY_MOSFET'] = 'MOSFET';
Blockly.Msg['SUBCATEGORY_RELAY_MOSFET'] = 'Relés y MOSFET';
Blockly.Msg['SUBCATEGORY_ACTUATORS_OTHER'] = 'Otros actuadores';
Blockly.Msg['SUBCATEGORY_TB6612FNG_MOTOR_DRIVER'] = 'Controlador de motor TB6612FNG';
// ROBOTS
Blockly.Msg['SUBCATEGORY_SERVOMOTORS'] = 'Servomotores';
Blockly.Msg['SUBCATEGORY_DETECTION'] = 'Detección';
Blockly.Msg['SUBCATEGORY_CAMERA'] = 'Cámara';
Blockly.Msg['SUBCATEGORY_KITRONIK'] = 'Kitronik';
// IA
Blockly.Msg['SUBCATEGORY_CAMERAS'] = 'Cámaras';
Blockly.Msg['SUBCATEGORY_SENSOR_DATA'] = 'Datos del sensor';
Blockly.Msg['SUBCATEGORY_VITTAIA_SENSOR_DATA'] = 'IA Datos del sensor';
Blockly.Msg['SUBCATEGORY_VITTAIA_IMAGE'] = 'IA Imagen';
Blockly.Msg['SUBCATEGORY_VITTAIA_POSTURE'] = 'IA Postura';
Blockly.Msg['SUBCATEGORY_VITTAIA_SOUND'] = 'IA Sonido';
Blockly.Msg['SUBCATEGORY_VITTAIA_TEXT'] = 'IA Texto';
// OTHERS
Blockly.Msg['SUBCATEGORY_LOGIC'] = Blockly.Msg['CATEGORY_LOGIC'];
Blockly.Msg['SUBCATEGORY_LOOPS'] = Blockly.Msg['CATEGORY_LOOPS'];
Blockly.Msg['SUBCATEGORY_ENCRYPTION'] = 'Cifrado';
Blockly.Msg['SUBCATEGORY_CONSOLE'] = 'Consola';
Blockly.Msg['SUBCATEGORY_BUTTON'] = 'Botón';
Blockly.Msg['SUBCATEGORY_INFRARED'] = 'Infrarrojo';
Blockly.Msg['SUBCATEGORY_MICROPHONE'] = 'Micrófono';
Blockly.Msg['SUBCATEGORY_COMPUTER'] = 'Ordenador';

// Arduino
Blockly.Msg['SUBCATEGORY_BUILTIN_LED_MATRIX'] = 'Matriz de LED integrada';
Blockly.Msg['SUBCATEGORY_I2C_MOTOR_DRIVER'] = 'Controlador de motor I2C';
Blockly.Msg['SUBCATEGORY_MINI_I2C_MOTOR_DRIVER'] = 'Mini controlador de motor I2C';
Blockly.Msg['SUBCATEGORY_ARDUINO_SHILED_MOTOR'] = 'Shield de motor Arduino';

// BBC micro:bit
Blockly.Msg['SUBCATEGORY_MICROBIT'] = 'micro:bit';
Blockly.Msg['SUBCATEGORY_GAMES'] = 'Juegos';
Blockly.Msg['SUBCATEGORY_EXEC'] = 'Ejecutar código Python';
Blockly.Msg['SUBCATEGORY_MICROBIT_LOG'] = 'Registro micro:bit';
Blockly.Msg['SUBCATEGORY_ENVIRO_BIT'] = 'Enviro:bit';
Blockly.Msg['SUBCATEGORY_WEATHER_BIT'] = 'Weather:bit';
Blockly.Msg['SUBCATEGORY_KITRONIK_ENVIRONMENTAL'] = 'Shield medioambiental Kitronik';
Blockly.Msg['SUBCATEGORY_SPEECH'] = 'Speech';
Blockly.Msg['SUBCATEGORY_MAQUEEN'] = 'Maqueen Lite';
Blockly.Msg['SUBCATEGORY_MAQUEEN_PLUS'] = 'Maqueen Plus';
Blockly.Msg['SUBCATEGORY_LIDAR'] = 'LiDAR';
Blockly.Msg['SUBCATEGORY_LINE_FINDER'] = 'Seguidor de línea';
Blockly.Msg['SUBCATEGORY_CONTROL'] = 'Control';
Blockly.Msg['SUBCATEGORY_CUTEBOT'] = 'Cutebot';
Blockly.Msg['SUBCATEGORY_CUTEBOT_PRO'] = 'Cutebot Pro';
Blockly.Msg['SUBCATEGORY_MOVING'] = 'Movimiento';
Blockly.Msg['SUBCATEGORY_RGB_LED'] = 'LED RGB';
Blockly.Msg['SUBCATEGORY_PID'] = 'PID';
Blockly.Msg['SUBCATEGORY_REMOTE_CONTROL'] = 'Mando a distancia por infrarrojos';
Blockly.Msg['SUBCATEGORY_MOTOR_PORT'] = 'Puerto de motor (M)';
Blockly.Msg['SUBCATEGORY_KITROBOT'] = 'Kitro:bot v2';
Blockly.Msg['SUBCATEGORY_CODO'] = 'Codok';
Blockly.Msg['SUBCATEGORY_OOBYBOT'] = 'Oobybot';
Blockly.Msg['SUBCATEGORY_BUGGY'] = 'Buggy';
Blockly.Msg['SUBCATEGORY_BITBOT'] = 'Bit:Bot';
Blockly.Msg['SUBCATEGORY_BITCAR'] = 'BitCar';
Blockly.Msg['SUBCATEGORY_GAMEPAD'] = 'Gamepad';
Blockly.Msg['SUBCATEGORY_TELLO'] = 'Tello - Comando básico';
Blockly.Msg['SUBCATEGORY_TELLO_SEND_COMMAND'] = 'Tello - Enviar comando';
Blockly.Msg['SUBCATEGORY_TELLO_READ'] = 'Tello - Recibir datos';
Blockly.Msg['SUBCATEGORY_HUSKYLENS'] = 'HuskyLens';
Blockly.Msg['SUBCATEGORY_ZIP_HALO'] = 'Kitronik ZIP Halo HD';
Blockly.Msg['SUBCATEGORY_SUPERBIT_BASIC'] = 'Superbit - Básico';
Blockly.Msg['SUBCATEGORY_SUPERBIT_SENSORS'] = 'Yahboom - Sensores';

// Python
Blockly.Msg['SUBCATEGORY_MATPLOTLIB'] = 'Matplotlib';
Blockly.Msg['SUBCATEGORY_ARRAYS_MATRIX'] = 'Arrays y matrices';
Blockly.Msg['SUBCATEGORY_OPERATIONS'] = 'Operaciones';

// WB55 - L476
Blockly.Msg['SUBCATEGORY_ALPHABOT_SENSORS'] = 'Alphabot - Sensores';
Blockly.Msg['SUBCATEGORY_ALPHABOT_MOTORS'] = 'Alphabot - Motores';
Blockly.Msg['SUBCATEGORY_ALPHABOT_OLED'] = 'Alphabot - Pantalla OLED';
Blockly.Msg['SUBCATEGORY_ALPHABOT_COMMANDS'] = 'Alphabot - Controles';
Blockly.Msg['SUBCATEGORY_ALPHABOT_LED_RGB'] = 'Alphabot - LED RGB';
Blockly.Msg['SUBCATEGORY_RTC'] = 'Reloj en tiempo real (Módulo integrado)';
Blockly.Msg['SUBCATEGORY_EXPANSION_IKS01A3'] = 'Placa de expansión IKS01A3';
// L476
Blockly.Msg['SUBCATEGORY_L476'] = 'L476';
Blockly.Msg['SUBCATEGORY_DONUTBOT_SENSORS'] = 'Donutbot - Sensores';
Blockly.Msg['SUBCATEGORY_DONUTBOT_MOTORS'] = 'Donutbot - Motores';
Blockly.Msg['SUBCATEGORY_DONUTBOT_LED_RGB'] = 'Donutbot - LED RGB';
Blockly.Msg['SUBCATEGORY_DONUTBOT_IO'] = 'Donutbot - Entradas/Salidas';
Blockly.Msg['SUBCATEGORY_DONUTBOT_COMMUNICATION'] = 'Donutbot - Comunicación';
// WB55
Blockly.Msg['SUBCATEGORY_WB55'] = 'WB55';
Blockly.Msg['SUBCATEGORY_STEAMI'] = 'STeaMi';
Blockly.Msg['SUBCATEGORY_BLUETOOTH_BLE'] = 'Bluetooth (Módulo BLE integrado)';

// Nao
Blockly.Msg['SUBCATEGORY_ANIMATED_SPEECH'] = 'Discurso animado';
Blockly.Msg['SUBCATEGORY_ASR'] = 'Reconocimiento de voz';
Blockly.Msg['SUBCATEGORY_CAPITAL_CITY'] = 'Capitales y países';
Blockly.Msg['SUBCATEGORY_STORY_TELLING'] = 'Narración interactiva';
Blockly.Msg['SUBCATEGORY_MENTAL_CALCULATION'] = 'Cálculo mental';

// Nyrio
Blockly.Msg['SUBCATEGORY_MOVEMENT_JOINTS'] = 'Articulaciones';
Blockly.Msg['SUBCATEGORY_MOVEMENT_POSE'] = 'Posicionamiento';
Blockly.Msg['SUBCATEGORY_TOOL'] = 'Herramientas';
Blockly.Msg['SUBCATEGORY_DISPLAY_LED_RING'] = 'Anillo LED';
Blockly.Msg['SUBCATEGORY_ACTUATORS_CONVEYOR'] = 'Cinta transportadora';
Blockly.Msg['SUBCATEGORY_SENSOR_IR_CONVEYOR'] = 'Sensor IR (cinta transportadora)';
Blockly.Msg['SUBCATEGORY_UTILITIES'] = 'Utilidades';

// Pico
Blockly.Msg['SUBCATEGORY_PICO_LED'] = 'Raspberry Pi Pico';

// Buddy
Blockly.Msg['SUBCATEGORY_OBJECT_DETECTION'] = 'Detección de objetos';
Blockly.Msg['SUBCATEGORY_MOTION_DETECTION'] = 'Detección de movimiento';
Blockly.Msg['SUBCATEGORY_PERSON_TRACKING'] = 'Seguimiento de personas';
Blockly.Msg['SUBCATEGORY_VISION'] = 'Visión';
Blockly.Msg['SUBCATEGORY_FACE'] = 'Rostro';
Blockly.Msg['SUBCATEGORY_DISTANCE'] = 'Distancia';
Blockly.Msg['SUBCATEGORY_TOUCH'] = 'Sensor táctil';
Blockly.Msg['SUBCATEGORY_BATTERY'] = 'Batería';
Blockly.Msg['SUBCATEGORY_MOTION_SENSOR'] = 'Sensor de movimiento';
Blockly.Msg['SUBCATEGORY_COLOR'] = 'Color';
Blockly.Msg['SUBCATEGORY_HEAD_MOVEMENTS'] = 'Movimientos de la cabeza';
Blockly.Msg['SUBCATEGORY_WHEELS'] = 'Ruedas';
Blockly.Msg['SUBCATEGORY_TALK'] = 'Hablar';
Blockly.Msg['SUBCATEGORY_VOLUME'] = 'Volumen de sonido';
Blockly.Msg['SUBCATEGORY_SPEECH_RATE'] = 'Velocidad del habla';
Blockly.Msg['SUBCATEGORY_PITCH'] = 'Tono de voz';

// ESP32
Blockly.Msg['SUBCATEGORY_ESP32'] = 'ESP32';
Blockly.Msg['SUBCATEGORY_ESP32_CAM'] = 'Cámara ESP32';
Blockly.Msg["SUBCATEGORY_ILO"] = "Ilo";
Blockly.Msg['SUBCATEGORY_ALVIK'] = 'Alvik';
Blockly.Msg['SUBCATEGORY_ALVIK_MOTORS'] = 'Alvik - Motores';
Blockly.Msg['SUBCATEGORY_ALVIK_LEDS'] = 'Alvik - LEDs';
Blockly.Msg['SUBCATEGORY_ALVIK_SENSORS'] = 'Alvik - Sensores';

// Thymio
Blockly.Msg['SUBCATEGORY_THYMIO'] = 'Thymio';
Blockly.Msg['SUBCATEGORY_SOUND'] = 'Sonido';
Blockly.Msg['SUBCATEGORY_SOUNDS'] = 'Sonidos';

// Cyberpi
Blockly.Msg['SUBCATEGORY_CYBERPI'] = 'CyberPi';
Blockly.Msg['SUBCATEGORY_TEXT'] = 'Texto';
Blockly.Msg['SUBCATEGORY_CHART'] = 'Gráfico';
Blockly.Msg['SUBCATEGORY_BUTTONS'] = 'Botones';
Blockly.Msg['SUBCATEGORY_ENCODER_MOTORS'] = 'Motores con codificador';
Blockly.Msg['SUBCATEGORY_MOTORS_M1_M2'] = 'Motores M1 y M2';
Blockly.Msg['SUBCATEGORY_ULTRASONIC_SENSORS'] = 'Sensores ultrasónicos';
Blockly.Msg['SUBCATEGORY_QUAD_RGB_SENSORS'] = 'Sensores RGB cuádruples';

// Eliobot
Blockly.Msg['SUBCATEGORY_ELIOBOT'] = 'Eliobot';
Blockly.Msg['SUBCATEGORY_BUILTIN_LED'] = 'LED integrada';
Blockly.Msg['SUBCATEGORY_EYES'] = 'Ojos';
Blockly.Msg['SUBCATEGORY_LINE_SENSORS'] = 'Sensores de línea';
Blockly.Msg['SUBCATEGORY_BUZZER'] = 'Zumbador';
Blockly.Msg['SUBCATEGORY_IR_REMOTE'] = 'Control remoto IR';
Blockly.Msg['SUBCATEGORY_POTENTIOMETER'] = 'Potenciómetro';

// Galaxia
Blockly.Msg['SUBCATEGORY_GALAXIA'] = 'Galaxia';
Blockly.Msg['SUBCATEGORY_GALAXIA_DISPLAY'] = 'Galaxia - Pantalla';
Blockly.Msg['SUBCATEGORY_GALAXIA_RGB_LED'] = 'Galaxia - LED RGB';
Blockly.Msg['SUBCATEGORY_GALAXIA_GRAPHICS'] = 'Galaxia - Gráficos';
Blockly.Msg['SUBCATEGORY_GALAXIA_A_B'] = 'Galaxia - Botones A y B';
Blockly.Msg['SUBCATEGORY_GALAXIA_TOUCH_BUTTONS'] = 'Galaxia - Botones táctiles';
Blockly.Msg['SUBCATEGORY_INFRARED_COMMUNICATION'] = 'Comunicación por infrarrojos';
Blockly.Msg['SUBCATEGORY_GALAXIA_LOG'] = 'Galaxia - Registro';

// M5Stack
Blockly.Msg['SUBCATEGORY_M5STACK'] = 'M5Stack';
Blockly.Msg['SUBCATEGORY_SETTINGS'] = 'Ajustes';
Blockly.Msg['SUBCATEGORY_DRAW_TITLE'] = 'Draw - Título';
Blockly.Msg['SUBCATEGORY_DRAW_LABEL'] = 'Draw - Texto';
Blockly.Msg['SUBCATEGORY_DRAW_RECT'] = 'Draw - Rectángulo';
Blockly.Msg['SUBCATEGORY_DRAW_CIRCLE'] = 'Draw - Círculo';
Blockly.Msg['SUBCATEGORY_DRAW_TRIANGLE'] = 'Draw - Triángulo';
Blockly.Msg['SUBCATEGORY_DRAW_LINE'] = 'Draw - Línea';
Blockly.Msg['SUBCATEGORY_GRAPHICS'] = 'Gráficos';

// Raspberry Pi
Blockly.Msg['SUBCATEGORY_SENSEHAT_JOYSTICK'] = 'Sense HAT - Joystick';
Blockly.Msg['SUBCATEGORY_SENSEHAT_SENSORS'] = 'Sense HAT - Sensores';
Blockly.Msg['SUBCATEGORY_SENSEHAT_MATRIX'] = 'Sense HAT - Matriz de LED';
Blockly.Msg['MESSAGE_ROBOTS_USB_CAMERA'] = 'Para programar la cámara USB, los bloques están disponibles en la categoría \'Sensores\'.';

// Galaxia CP
Blockly.Msg['SUBCATEGORY_GALAXIA_TIME'] = 'Galaxia - Tiempo';
Blockly.Msg['SUBCATEGORY_GALAXIA_PINS'] = 'Galaxia - Pines P0, P1 y P2';
Blockly.Msg['SUBCATEGORY_MORPION'] = 'Tres en raya';
Blockly.Msg['SUBCATEGORY_WEB_SERVER'] = 'Servidor web';

// Codey & Rocky
Blockly.Msg['SUBCATEGORY_OTHER'] = 'Otros';
Blockly.Msg['SUBCATEGORY_MOTION'] = 'Movimiento';

// mBot
Blockly.Msg['SUBCATEGORY_MCORE_LED'] = 'mCore - LED azul';
Blockly.Msg['SUBCATEGORY_MCORE_RGB_LED'] = 'mCore - LED RGB';
Blockly.Msg['SUBCATEGORY_MCORE_SENSORS'] = 'mCore - Sensores';
Blockly.Msg['SUBCATEGORY_MCORE_BUZZER'] = 'mCore - Zumbador';
Blockly.Msg['SUBCATEGORY_MCORE_INFRARED'] = 'mCore - Infrarrojos';
Blockly.Msg['SUBCATEGORY_LED_MATRIX'] = 'Matriz de LED';
Blockly.Msg['SUBCATEGORY_4DIGITS_DISPLAY'] = 'Pantalla de 7 segmentos';
Blockly.Msg['SUBCATEGORY_MBOT_MOTORS'] = 'Motores';
Blockly.Msg['SUBCATEGORY_SERVOMOTOR'] = 'Servomotor';
Blockly.Msg['SUBCATEGORY_MINI_FAN'] = 'Mini ventilador';

// Arduino Q
Blockly.Msg['CATEGORY_BRIDGES'] = 'Puentes';
Blockly.Msg['CATEGORY_IA_CAMERAS'] = 'Cámaras IA';
Blockly.Msg["JS_CATEGORY_SOCKET"] = "Conexión";
Blockly.Msg['CATEGORY_BRICKS'] = 'Ladrillos';
Blockly.Msg['SUBCATEGORY_RFID'] = 'Módulo RFID';
Blockly.Msg['SUBCATEGORY_VOICE_RECOGNITION'] = 'Reconocimiento de voz';
Blockly.Msg['SUBCATEGORY_ULN2004_STEPPER_DRIVER'] = 'Controlador de motor paso a paso ULN2004';
