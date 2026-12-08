/**
 * @fileoverview French translation file for interfaces Toolbox. (FR)
 */

Blockly.MESSAGES = {
    title: 'Code',
    blocks: 'Blocs',
    linkTooltip: 'Sauvegarder et lier aux blocs.',
    runTooltip: 'Lancer le programme défini par les blocs dans l’espace de travail.',
    badCode: 'Erreur du programme :\n%1',
    timeout: 'Nombre maximum d’itérations d’exécution dépassé.',
    trashTooltip: 'Jeter tous les blocs.',
    httpRequestError: 'Il y a eu un problème avec la demande.',
    linkAlert: 'Partagez vos blocs grâce à ce lien:\n\n%1',
    hashError: 'Désolé, \'%1\' ne correspond à aucun programme sauvegardé.',
    xmlError: 'Impossible de charger le fichier de sauvegarde.  Peut être a t-il été créé avec une autre version de Blockly?',
    badXml: 'Erreur d’analyse du XML :\n%1\n\nSélectionner \'OK\' pour abandonner vos modifications ou \'Annuler\' pour continuer à modifier le XML.',
    search: 'Rechercher...',
    setLevel: 'Trier par niveau',
    textVariable: 'texte',
    listVariable: 'liste',
    hello: 'Bonjour !',
    comment: 'Cette partie du code sert à ...',
    data1: 'Donnée1',
    data2: 'Donnée2',
    setText: 'Entrer un texte :',
    setNumber: 'Entrer un nombre :',
    radioMessage: 'Je suis le message radio !',
    cyberpiEventName: "nom_de_l_evenement",
    cyberpiMessageName: "nom_du_message",
    cyberpiMessageValue: "valeur",
    // For Esp32/Pico/Galaxia/M5Stack
    webPage_title: "Serveur web",
    buttonName: 'nom_du_bouton',
    htmlAddText: 'Ajouter du texte...',
    htmlGaugeTitle: 'Température (°C)',
    htmlLinkText: 'Texte du lien...',
    htmlFormattedText: 'Texte formaté ...',
    llmQuestion: 'Raconte une blague courte',
    llmPersonality: 'Tu es un assistant sympathique qui répond en une phrase.',
    sliderName: 'nom_du_variateur',
    switchName: 'nom_du_switch',
    textInputName: 'nom_du_champ',
    topicName: 'nom_du_canal',
    base64Image: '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',
    // For M5Stack
    m5title: 'Titre',
    m5text: 'Texte',
    // For CyberPi
    hello_cyberpi: 'Bienvenue sur CyberPi !',
    label: 'label',
    // For Python
    modelPath: 'https://vittascience.com/ia/model/644237cc1072c/',
    modelSoundPath: 'https://vittascience.com/ia/model/64413850632bb/',
    modelPosturePath: 'https://vittascience.com/ia/model/66043c5502768/'
};

// Toolbox basic category names.
Blockly.Msg['CATEGORY_LOGIC'] = 'Logique';
Blockly.Msg['CATEGORY_LOOPS'] = 'Boucles';
Blockly.Msg['CATEGORY_MATH'] = 'Math';
Blockly.Msg['CATEGORY_TEXT'] = 'Texte';
Blockly.Msg['CATEGORY_VARIABLES'] = 'Variables';
Blockly.Msg['CATEGORY_LISTS'] = 'Listes';
Blockly.Msg['CATEGORY_PROCEDURES'] = 'Fonctions';
Blockly.Msg['CATEGORY_EXCEPTION'] = 'Exceptions';
Blockly.Msg['CATEGORY_COLOUR'] = 'Couleur';
Blockly.Msg['CATEGORY_DICTIONARIES'] = 'Dictionnaires';
// Toolbox hardware category names.
Blockly.Msg['CATEGORY_DISPLAY'] = 'Affichage';
Blockly.Msg['CATEGORY_IO'] = 'Entrées/Sorties';
Blockly.Msg['CATEGORY_COMMUNICATION'] = 'Communication';
Blockly.Msg['CATEGORY_NETWORK'] = 'Réseau';
Blockly.Msg['CATEGORY_SENSORS'] = 'Capteurs';
Blockly.Msg['CATEGORY_ACTUATORS'] = 'Actionneurs';
Blockly.Msg['CATEGORY_ROBOTS'] = 'Robots';
Blockly.Msg['CATEGORY_ROBOT'] = 'Robot';
Blockly.Msg['CATEGORY_VITTAIA'] = 'IA';
Blockly.Msg['CATEGORY_TIME'] = 'Temps';
// Toolbox scratch mode
Blockly.Msg['CATEGORY_APPEARANCE'] = 'Apparence';
Blockly.Msg['CATEGORY_SOUND'] = 'Son';
Blockly.Msg['CATEGORY_CONTROL'] = 'Contrôle';
Blockly.Msg['CATEGORY_OPERATORS'] = 'Opérateurs';
Blockly.Msg['CATEGORY_EVENTS'] = 'Événements';
// Specific categories
Blockly.Msg['CATEGORY_MOVEMENT'] = 'Mouvement';
Blockly.Msg['CATEGORY_UTILITY'] = 'Utilitaire';
Blockly.Msg['CATEGORY_GAME'] = 'Jeu';
Blockly.Msg['CATEGORY_TOOL'] = 'Outils';
Blockly.Msg['CATEGORY_PROCESS'] = 'Processus';
Blockly.Msg['CATEGORY_VISION'] = 'Vision';
Blockly.Msg['CATEGORY_VOICE_INTERACTIONS'] = 'Voix';
Blockly.Msg['CATEGORY_CAMERA'] = 'Caméra';
Blockly.Msg['CATEGORY_TURTLE'] = 'Turtle';
Blockly.Msg['CATEGORY_GRAPHICS'] = 'Graphiques';
Blockly.Msg['CATEGORY_NUMPY'] = 'Numpy';
Blockly.Msg['CATEGORY_ACTIONS'] = 'Actions';
Blockly.Msg['CATEGORY_SCREEN'] = 'Écran';
Blockly.Msg['CATEGORY_DRONE'] = 'Drone';
Blockly.Msg['CATEGORY_DRONES'] = 'Drones';
Blockly.Msg['CATEGORY_MUSIC'] = 'Musique';
Blockly.Msg['CATEGORY_MCORE'] = 'mCore';
Blockly.Msg['CATEGORY_BACKPACK'] = 'Sac à dos';
Blockly.Msg['CATEGORY_BASIC'] = 'Base';
Blockly.Msg['CATEGORY_STYLE'] = 'Style';

// Web categories
Blockly.Msg['CATEGORY_HTML'] = 'HTML';
Blockly.Msg['CATEGORY_JAVASCRIPT'] = 'Javascript';
// HTML subcategories
Blockly.Msg["HTML_CATEGORY_STRUCTURE"] = "Structure";
Blockly.Msg["HTML_CATEGORY_ATTRIBUTES"] = "Attributs";
Blockly.Msg["HTML_CATEGORY_TEXTS"] = "Textes";
Blockly.Msg["HTML_CATEGORY_TABLES"] = "Tableaux";
Blockly.Msg["HTML_CATEGORY_LISTS"] = "Listes";
Blockly.Msg["HTML_CATEGORY_FORMS"] = "Formulaires";
Blockly.Msg["HTML_CATEGORY_MEDIAS"] = "Medias";
// CSS subcategories
Blockly.Msg["CSS_CATEGORY_STRUCTURE"] = "Structure";
Blockly.Msg["CSS_CATEGORY_TEXTS"] = "Textes";
Blockly.Msg["CSS_CATEGORY_DISPLAY"] = "Affichage";
Blockly.Msg["CSS_CATEGORY_DIMENSIONS"] = "Dimensions";
Blockly.Msg["CSS_CATEGORY_COLORS"] = "Couleurs";
Blockly.Msg["CSS_CATEGORY_BACKGROUNDS"] = "Arrière-plans";
Blockly.Msg["CSS_CATEGORY_BORDERS"] = "Bordures";
Blockly.Msg["CSS_CATEGORY_MISCELLANOUS"] = "Divers";
Blockly.Msg["CSS_CATEGORY_TRANSITIONS"] = "Transitions";
// Javascript subcategories
Blockly.Msg["JS_CATEGORY_LOGIC"] = "Logique";
Blockly.Msg["JS_CATEGORY_LOOPS"] = "Boucles";
Blockly.Msg["JS_CATEGORY_MATH"] = "Math";
Blockly.Msg["JS_CATEGORY_TEXTS"] = "Textes";
Blockly.Msg["JS_CATEGORY_LISTS"] = "Listes";
Blockly.Msg["JS_CATEGORY_COLORS"] = "Couleurs";
Blockly.Msg["JS_CATEGORY_DOM"] = "DOM";
Blockly.Msg["JS_CATEGORY_SOCKET"] = "Socket";
Blockly.Msg["JS_CATEGORY_VARIABLES"] = "Variables";
Blockly.Msg["JS_CATEGORY_FUNCTIONS"] = "Fonctions";
Blockly.Msg["JS_CATEGORY_ADVANCEDJS"] = "JS avancé";

// Toolbox hardware subcategories
// DISPLAY
Blockly.Msg['SUBCATEGORY_DISPLAY'] = 'Affichage';
Blockly.Msg['SUBCATEGORY_DISPLAYS_LCD'] = 'Écran LCD';
Blockly.Msg['SUBCATEGORY_DISPLAYS_OLED'] = 'Écran OLED';
Blockly.Msg['SUBCATEGORY_LED'] = 'LED';
Blockly.Msg['SUBCATEGORY_NEOPIXEL'] = 'Neopixel';
Blockly.Msg['SUBCATEGORY_DISPLAYS_LED_MATRIX'] = 'Matrice LED';
Blockly.Msg['SUBCATEGORY_DISPLAYS_RGB_LED_MATRIX'] = 'Matrice LED RGB';
Blockly.Msg['SUBCATEGORY_SCREENS'] = 'Écrans';
// Short names of subcategories (the name of their category is not repeated)
Blockly.Msg['SUBCATEGORY_SHORT_DISTANCE_MOVEMENT'] = 'Distance et mouvement';
Blockly.Msg['SUBCATEGORY_SHORT_SOUND_LIGHT'] = 'Son et lumière';
Blockly.Msg['SUBCATEGORY_SHORT_WEATHER'] = 'Météo';
Blockly.Msg['SUBCATEGORY_SHORT_GAS'] = 'Gaz';
Blockly.Msg['SUBCATEGORY_SHORT_HEALTH'] = 'Santé';
Blockly.Msg['SUBCATEGORY_SHORT_OTHER'] = 'Autres';
Blockly.Msg['SUBCATEGORY_SHORT_BLUETOOTH'] = 'Bluetooth';
Blockly.Msg['SUBCATEGORY_SHORT_DATA_LOGGING'] = 'Enregistrement';
Blockly.Msg['SUBCATEGORY_SHORT_INFRARED'] = 'Infrarouge';
Blockly.Msg['SUBCATEGORY_SHORT_WIRELESS'] = 'Sans-fil';
Blockly.Msg['SUBCATEGORY_SHORT_TRACKING'] = 'Repérage';
Blockly.Msg['SUBCATEGORY_SHORT_PYTHON_CODE'] = 'Code Python';
Blockly.Msg['SUBCATEGORY_SHORT_KITRONIK_ENV'] = 'Kitronik environnement';
Blockly.Msg['SUBCATEGORY_SHORT_MICRODRIVER'] = 'DFRobot micro:Driver';
Blockly.Msg['SUBCATEGORY_SHORT_TELLO_BASICS'] = 'Bases';
Blockly.Msg['SUBCATEGORY_SHORT_TELLO_COMMANDS'] = 'Commandes';
Blockly.Msg['SUBCATEGORY_SHORT_TELLO_DATA'] = 'Données';
Blockly.Msg['SUBCATEGORY_SHORT_LOCAL_AI'] = 'IA locale';
Blockly.Msg['SUBCATEGORY_SHORT_QR_CODES'] = 'QR codes';
Blockly.Msg['SUBCATEGORY_SHORT_KEYWORD'] = 'Mot-clé';
Blockly.Msg['SUBCATEGORY_SHORT_OBJECTS'] = 'Objets';
Blockly.Msg['SUBCATEGORY_SHORT_BUILTIN_MATRIX'] = 'Matrice intégrée';
Blockly.Msg['SUBCATEGORY_SHORT_MINI_MOTOR_I2C'] = 'Mini driver I2C';
Blockly.Msg['SUBCATEGORY_SHORT_MOTOR_I2C'] = 'Driver moteur I2C';
Blockly.Msg['SUBCATEGORY_SHORT_MOTOR_SHIELD'] = 'Shield moteur';
Blockly.Msg['SUBCATEGORY_SHORT_ROUNDING'] = 'Arrondis';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_BUTTONS'] = 'Boutons';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_BUZZER'] = 'Buzzer';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_PIXELS'] = 'Pixels';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_KNOB'] = 'Bouton rotatif';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_DISTANCE'] = 'Distance';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_MOVEMENT'] = 'Mouvement';
Blockly.Msg['SUBCATEGORY_SHORT_MODULINO_THERMO'] = 'Thermo';
Blockly.Msg['SUBCATEGORY_SHORT_STEPPER'] = 'Moteur pas à pas';
Blockly.Msg['SUBCATEGORY_SHORT_RTC'] = 'Horloge (RTC)';
Blockly.Msg['SUBCATEGORY_SHORT_LED_RGB'] = 'LED RGB';
Blockly.Msg['SUBCATEGORY_SHORT_MOTORS'] = 'Moteurs';
Blockly.Msg['SUBCATEGORY_SHORT_OLED'] = 'Écran OLED';
Blockly.Msg['SUBCATEGORY_SHORT_SENSORS'] = 'Capteurs';
Blockly.Msg['SUBCATEGORY_SHORT_CLIENT_SERVER'] = 'Client et serveur';
Blockly.Msg['SUBCATEGORY_SHORT_SHAPES'] = 'Formes';
Blockly.Msg['TOOLBOX_OPEN_MBOT_INTERFACE'] = "Ouvrir l'interface mBot";
Blockly.Msg['MUSIC_CARIBBEAN_PIRATES'] = 'Pirates des Caraïbes';
Blockly.Msg['BRICKS_LLM_TOOL_DESCRIPTION'] = 'allume la lumière du salon';
Blockly.Msg['TOOLBOX_MBOT_MOVED_MESSAGE'] = "Pour programmer le robot mBot, veuillez passer sur la nouvelle interface pour mBot dans la rubrique 'Programmer'";
// Subcategories of Math, Text, Lists and Dictionaries
Blockly.Msg["TOOLBOX_LABEL_CREATE"] = "Créer";
Blockly.Msg["TOOLBOX_LABEL_SEARCH"] = "Chercher";
Blockly.Msg["TOOLBOX_LABEL_TRANSFORM"] = "Transformer";
Blockly.Msg["TOOLBOX_LABEL_READ"] = "Lire";
Blockly.Msg["TOOLBOX_LABEL_MODIFY"] = "Modifier";
Blockly.Msg["TOOLBOX_LABEL_CALCULATIONS"] = "Calculs";
Blockly.Msg["TOOLBOX_LABEL_ROUNDING"] = "Arrondis et limites";
Blockly.Msg["TOOLBOX_LABEL_RANDOM"] = "Aléatoire";
Blockly.Msg["TOOLBOX_LABEL_COMPUTER"] = "Ordinateur";
Blockly.Msg["TOOLBOX_LABEL_BOARD"] = "Carte";
Blockly.Msg['SUBCATEGORY_CHAINABLE_LED_RGB'] = 'Chainable LED RGB';
// IO
Blockly.Msg['SUBCATEGORY_IO'] = 'Entrées/Sorties';
Blockly.Msg['SUBCATEGORY_TIME'] = 'Temps';
Blockly.Msg['SUBCATEGORY_EXTERNAL_INPUTS'] = 'Entrées externes';
Blockly.Msg['SUBCATEGORY_PINS'] = 'Broches';
Blockly.Msg['SUBCATEGORY_EVENTS'] = 'Événements';
// COMMUNICATION
Blockly.Msg['SUBCATEGORY_COMMUNICATION'] = 'Communication';
Blockly.Msg['SUBCATEGORY_SERIAL_CONNECTION'] = 'Connexion série';
Blockly.Msg['SUBCATEGORY_GPS'] = 'GPS';
Blockly.Msg['SUBCATEGORY_NFC'] = 'NFC';
Blockly.Msg['SUBCATEGORY_LORA'] = 'LoRa';
Blockly.Msg['SUBCATEGORY_DATA_LOGGING'] = 'Enregistrement de données';
Blockly.Msg['SUBCATEGORY_INTEGRATED_BT'] = 'Bluetooth intégré';
Blockly.Msg['SUBCATEGORY_EXTERNAL_BLUETOOTH'] = 'Modules Bluetooth externes';
Blockly.Msg['SUBCATEGORY_TRACKING_MODULES'] = 'Modules de repérage';
Blockly.Msg['SUBCATEGORY_UART'] = 'UART';
Blockly.Msg['SUBCATEGORY_WIRELESS_COMMUNICATION'] = 'Communication sans-fil';
Blockly.Msg['SUBCATEGORY_IR_COMMUNICATION'] = 'Communication infrarouge';
Blockly.Msg['SUBCATEGORY_INTEGRATED_RADIO'] = 'Radio intégrée';
// NETWORK
Blockly.Msg['SUBCATEGORY_WIFI'] = 'WiFi';
Blockly.Msg['SUBCATEGORY_SERVER'] = 'Serveur';
Blockly.Msg['SUBCATEGORY_CLIENT'] = 'Client';
Blockly.Msg['SUBCATEGORY_WEB_PAGE'] = 'Créer une page web';
Blockly.Msg['SUBCATEGORY_DATA_WEB_PAGE'] = 'Données page web';
Blockly.Msg['SUBCATEGORY_HTTP'] = 'HTTP';
Blockly.Msg['SUBCATEGORY_UMAIL'] = 'Mail';
Blockly.Msg['SUBCATEGORY_MQTT'] = 'MQTT';
// SENSORS
Blockly.Msg['SUBCATEGORY_SENSORS'] = 'Capteurs';
Blockly.Msg['SUBCATEGORY_SENSORS_GAS'] = 'Capteurs de gaz';
Blockly.Msg['SUBCATEGORY_SENSORS_CLIMATE'] = 'Capteurs météorologiques';
Blockly.Msg['SUBCATEGORY_SENSORS_SOUNDLIGHT'] = 'Capteurs de son et lumière';
Blockly.Msg['SUBCATEGORY_SENSORS_DISTANCEMOVEMENT'] = 'Capteurs de distance et mouvement';
Blockly.Msg['SUBCATEGORY_SENSORS_HEALTH'] = 'Capteurs de santé';
Blockly.Msg['SUBCATEGORY_SENSORS_OTHER'] = 'Autres capteurs';
// ACTUATORS
Blockly.Msg['SUBCATEGORY_ACTUATORS'] = 'Actionneurs';
Blockly.Msg['SUBCATEGORY_MOTORS'] = 'Moteurs';
Blockly.Msg['SUBCATEGORY_FREE_MOVEMENTS'] = 'Mouvements libres';
Blockly.Msg['SUBCATEGORY_MOVE_BY_SQUARES'] = 'Déplacement par cases';
Blockly.Msg['SUBCATEGORY_MUSIC'] = 'Musique';
Blockly.Msg['SUBCATEGORY_AUDIO'] = 'Audio';
Blockly.Msg['SUBCATEGORY_MOSFET'] = 'MOSFET';
Blockly.Msg['SUBCATEGORY_RELAY_MOSFET'] = 'Relais & MOSFET';
Blockly.Msg['SUBCATEGORY_ACTUATORS_OTHER'] = 'Autres actionneurs';
// ROBOTS
Blockly.Msg['SUBCATEGORY_SERVOMOTORS'] = 'Servomoteurs';
Blockly.Msg['SUBCATEGORY_DETECTION'] = 'Détection';
Blockly.Msg['SUBCATEGORY_CAMERA'] = 'Caméra';
Blockly.Msg['SUBCATEGORY_KITRONIK'] = "Kitronik";
// IA
Blockly.Msg['SUBCATEGORY_CAMERAS'] = 'Caméras';
Blockly.Msg['SUBCATEGORY_SENSOR_DATA'] = "Données de capteurs";
Blockly.Msg['SUBCATEGORY_VITTAIA_SENSOR_DATA'] = "IA Données de capteurs";
Blockly.Msg['SUBCATEGORY_VITTAIA_IMAGE'] = 'IA Image';
Blockly.Msg['SUBCATEGORY_VITTAIA_POSTURE'] = 'IA Posture';
Blockly.Msg['SUBCATEGORY_VITTAIA_SOUND'] = 'IA Son';
Blockly.Msg['SUBCATEGORY_VITTAIA_TEXT'] = 'IA Texte';
// Others
Blockly.Msg['SUBCATEGORY_LOGIC'] = Blockly.Msg['CATEGORY_LOGIC'];
Blockly.Msg['SUBCATEGORY_LOOPS'] = Blockly.Msg['CATEGORY_LOOPS'];
Blockly.Msg['SUBCATEGORY_ENCRYPTION'] = 'Chiffrement';
Blockly.Msg['SUBCATEGORY_CONSOLE'] = 'Console';
Blockly.Msg['SUBCATEGORY_BUTTON'] = 'Bouton';
Blockly.Msg['SUBCATEGORY_INFRARED'] = 'Infrarouge';
Blockly.Msg['SUBCATEGORY_MICROPHONE'] = 'Microphone';
Blockly.Msg['SUBCATEGORY_COMPUTER'] = 'Ordinateur';

// Arduino
Blockly.Msg['SUBCATEGORY_BUILTIN_LED_MATRIX'] = 'Matrice de LED intégrée';
Blockly.Msg['SUBCATEGORY_I2C_MOTOR_DRIVER'] = 'Driver de moteur I2C';
Blockly.Msg['SUBCATEGORY_RFID'] = 'Module RFID';
Blockly.Msg['SUBCATEGORY_VOICE_RECOGNITION'] = 'Reconnaissance vocale';
Blockly.Msg['SUBCATEGORY_ULN2004_STEPPER_DRIVER'] = 'Driver moteur pas à pas ULN2004';
Blockly.Msg['SUBCATEGORY_MINI_I2C_MOTOR_DRIVER'] = 'Mini driver de moteur I2C';
Blockly.Msg['SUBCATEGORY_TB6612FNG_MOTOR_DRIVER'] = 'Driver TB6612FNG';
Blockly.Msg['SUBCATEGORY_ARDUINO_SHILED_MOTOR'] = 'Shield moteur Arduino';

// BBC micro:bit
Blockly.Msg['SUBCATEGORY_MICROBIT'] = 'micro:bit';
Blockly.Msg['SUBCATEGORY_GAMES'] = 'Jeux';
Blockly.Msg['SUBCATEGORY_EXEC'] = 'Exécuter du code Python';
Blockly.Msg['SUBCATEGORY_MICROBIT_LOG'] = 'micro:bit log';
Blockly.Msg['SUBCATEGORY_ENVIRO_BIT'] = 'Enviro:bit';
Blockly.Msg['SUBCATEGORY_WEATHER_BIT'] = 'Weather:bit';
Blockly.Msg['SUBCATEGORY_KITRONIK_ENVIRONMENTAL'] = 'Shield Kitronik environnemental';
Blockly.Msg['SUBCATEGORY_SPEECH'] = 'Speech';
Blockly.Msg['SUBCATEGORY_MAQUEEN'] = 'Maqueen Lite';
Blockly.Msg['SUBCATEGORY_MAQUEEN_PLUS'] = 'Maqueen Plus';
Blockly.Msg['SUBCATEGORY_LIDAR'] = 'LiDAR';
Blockly.Msg['SUBCATEGORY_LINE_FINDER'] = 'Suiveur de ligne';
Blockly.Msg['SUBCATEGORY_CONTROL'] = 'Contrôle';
Blockly.Msg['SUBCATEGORY_CUTEBOT'] = 'Cutebot';
Blockly.Msg['SUBCATEGORY_CUTEBOT_PRO'] = 'Cutebot Pro';
Blockly.Msg['SUBCATEGORY_MOVING'] = 'Déplacement';
Blockly.Msg['SUBCATEGORY_RGB_LED'] = 'LED RGB';
Blockly.Msg['SUBCATEGORY_PID'] = 'PID';
Blockly.Msg['SUBCATEGORY_REMOTE_CONTROL'] = 'Télécommande infrarouge';
Blockly.Msg['SUBCATEGORY_MOTOR_PORT'] = 'Port moteur (M)';
Blockly.Msg['SUBCATEGORY_KITROBOT'] = 'Kitro:bot v2';
Blockly.Msg['SUBCATEGORY_CODO'] = 'Codok';
Blockly.Msg['SUBCATEGORY_OOBYBOT'] = 'Oobybot';
Blockly.Msg['SUBCATEGORY_BUGGY'] = 'Buggy';
Blockly.Msg['SUBCATEGORY_BITBOT'] = 'Bit:Bot';
Blockly.Msg['SUBCATEGORY_BITCAR'] = 'BitCar';
Blockly.Msg['SUBCATEGORY_GAMEPAD'] = 'Gamepad';
Blockly.Msg['SUBCATEGORY_TELLO'] = 'Tello - Commande de base';
Blockly.Msg['SUBCATEGORY_TELLO_SEND_COMMAND'] = 'Tello - Envoyer une commande';
Blockly.Msg['SUBCATEGORY_TELLO_READ'] = 'Tello - Recevoir des données';
Blockly.Msg['SUBCATEGORY_HUSKYLENS'] = 'HuskyLens';
Blockly.Msg['SUBCATEGORY_ZIP_HALO'] = 'Kitronik ZIP Halo HD';
Blockly.Msg['SUBCATEGORY_SUPERBIT_BASIC'] = 'Superbit - Base';
Blockly.Msg['SUBCATEGORY_SUPERBIT_SENSORS'] = 'Yahboom - Capteurs';

// Python
Blockly.Msg['SUBCATEGORY_MATPLOTLIB'] = 'Matplotlib';
Blockly.Msg['SUBCATEGORY_ARRAYS_MATRIX'] = 'Tableaux et matrices';
Blockly.Msg['SUBCATEGORY_OPERATIONS'] = 'Opérations';

// WB55 - L476
Blockly.Msg['SUBCATEGORY_ALPHABOT_SENSORS'] = 'Alphabot - Capteurs';
Blockly.Msg['SUBCATEGORY_ALPHABOT_MOTORS'] = 'Alphabot - Moteurs';
Blockly.Msg['SUBCATEGORY_ALPHABOT_OLED'] = 'Alphabot - Ecran OLED';
Blockly.Msg['SUBCATEGORY_ALPHABOT_COMMANDS'] = 'Alphabot - Commandes';
Blockly.Msg['SUBCATEGORY_ALPHABOT_LED_RGB'] = 'Alphabot - LED RGB';
Blockly.Msg['SUBCATEGORY_RTC'] = 'Real Time Clock (Module intégré)';
Blockly.Msg['SUBCATEGORY_EXPANSION_IKS01A3'] = 'Carte d\'extension IKS01A3';
// L476
Blockly.Msg['SUBCATEGORY_L476'] = 'L476';
Blockly.Msg['SUBCATEGORY_DONUTBOT_SENSORS'] = 'Donutbot - Capteurs';
Blockly.Msg['SUBCATEGORY_DONUTBOT_MOTORS'] = 'Donutbot - Moteurs';
Blockly.Msg['SUBCATEGORY_DONUTBOT_LED_RGB'] = 'Donutbot - LED RGB';
Blockly.Msg['SUBCATEGORY_DONUTBOT_IO'] = 'Donutbot - Entrées/Sorties';
Blockly.Msg['SUBCATEGORY_DONUTBOT_COMMUNICATION'] = 'Donutbot - Communication';
// WB55
Blockly.Msg['SUBCATEGORY_WB55'] = 'WB55';
Blockly.Msg['SUBCATEGORY_STEAMI'] = 'STeaMi';
Blockly.Msg['SUBCATEGORY_BLUETOOTH_BLE'] = 'Bluetooth (Module BLE intégré)';

// Nao
Blockly.Msg['SUBCATEGORY_ANIMATED_SPEECH'] = 'Parole animée';
Blockly.Msg['SUBCATEGORY_ASR'] = 'Reconnaissance vocale';
Blockly.Msg['SUBCATEGORY_CAPITAL_CITY'] = 'Capitales et pays';
Blockly.Msg['SUBCATEGORY_STORY_TELLING'] = 'Conte interactif';
Blockly.Msg['SUBCATEGORY_MENTAL_CALCULATION'] = 'Calcul mental';

// Nyrio
Blockly.Msg['SUBCATEGORY_MOVEMENT_JOINTS'] = 'Joints';
Blockly.Msg['SUBCATEGORY_MOVEMENT_POSE'] = 'Positionnement';
Blockly.Msg['SUBCATEGORY_TOOL'] = 'Outils';
Blockly.Msg['SUBCATEGORY_DISPLAY_LED_RING'] = 'Anneau LED';
Blockly.Msg['SUBCATEGORY_ACTUATORS_CONVEYOR'] = 'Convoyeur';
Blockly.Msg['SUBCATEGORY_SENSOR_IR_CONVEYOR'] = 'Capteur IR (convoyeur)';
Blockly.Msg['SUBCATEGORY_UTILITIES'] = 'Utilitaires';

// Pico
Blockly.Msg['SUBCATEGORY_PICO_LED'] = 'Raspberry Pi Pico';

// Buddy
Blockly.Msg['SUBCATEGORY_OBJECT_DETECTION'] = 'Détection d\'objets';
Blockly.Msg['SUBCATEGORY_MOTION_DETECTION'] = 'Détection de mouvement';
Blockly.Msg['SUBCATEGORY_PERSON_TRACKING'] = 'Suivi des personnes';
Blockly.Msg['SUBCATEGORY_VISION'] = 'Vision';
Blockly.Msg['SUBCATEGORY_FACE'] = 'Visage';
Blockly.Msg['SUBCATEGORY_DISTANCE'] = 'Distance';
Blockly.Msg['SUBCATEGORY_TOUCH'] = 'Capteur tactile';
Blockly.Msg['SUBCATEGORY_BATTERY'] = 'Batterie';
Blockly.Msg['SUBCATEGORY_MOTION_SENSOR'] = 'Capteur de mouvemements';
Blockly.Msg['SUBCATEGORY_COLOR'] = 'Couleur';
Blockly.Msg['SUBCATEGORY_HEAD_MOVEMENTS'] = 'Mouvements de la tête';
Blockly.Msg['SUBCATEGORY_WHEELS'] = 'Roues';
Blockly.Msg['SUBCATEGORY_TALK'] = 'Parler';
Blockly.Msg['SUBCATEGORY_VOLUME'] = 'Volume sonore';
Blockly.Msg['SUBCATEGORY_SPEECH_RATE'] = 'Débit de parole';
Blockly.Msg['SUBCATEGORY_PITCH'] = 'Hauteur de la voix';

// ESP32
Blockly.Msg['SUBCATEGORY_ESP32'] = 'ESP32';
Blockly.Msg['SUBCATEGORY_ESP32_CAM'] = 'Caméra ESP32';
Blockly.Msg["SUBCATEGORY_ILO"] = "Ilo";
Blockly.Msg['SUBCATEGORY_ALVIK'] = 'Alvik';
Blockly.Msg['SUBCATEGORY_ALVIK_MOTORS'] = 'Alvik - Moteurs';
Blockly.Msg['SUBCATEGORY_ALVIK_LEDS'] = 'Alvik - LEDs';
Blockly.Msg['SUBCATEGORY_ALVIK_SENSORS'] = 'Alvik - Capteurs';

// Thymio
Blockly.Msg['SUBCATEGORY_THYMIO'] = 'Thymio';
Blockly.Msg['SUBCATEGORY_SOUND'] = 'Son';
Blockly.Msg['SUBCATEGORY_SOUNDS'] = 'Sons';

// Cyberpi
Blockly.Msg['SUBCATEGORY_CYBERPI'] = 'CyberPi';
Blockly.Msg['SUBCATEGORY_TEXT'] = 'Texte';
Blockly.Msg['SUBCATEGORY_CHART'] = 'Graphique';
Blockly.Msg['SUBCATEGORY_BUTTONS'] = 'Boutons';
Blockly.Msg['SUBCATEGORY_ENCODER_MOTORS'] = 'Moteurs encodeurs';
Blockly.Msg['SUBCATEGORY_MOTORS_M1_M2'] = 'Moteurs M1 & M2';
Blockly.Msg['SUBCATEGORY_ULTRASONIC_SENSORS'] = 'Capteurs à ultrasons';
Blockly.Msg['SUBCATEGORY_QUAD_RGB_SENSORS'] = 'Capteurs RGB quadruple';

// Eliobot
Blockly.Msg['SUBCATEGORY_ELIOBOT'] = 'Eliobot';
Blockly.Msg['SUBCATEGORY_BUILTIN_LED'] = 'LED intégrée';
Blockly.Msg['SUBCATEGORY_EYES'] = 'Yeux';
Blockly.Msg['SUBCATEGORY_LINE_SENSORS'] = 'Capteurs de ligne';
Blockly.Msg['SUBCATEGORY_BUZZER'] = 'Buzzer';
Blockly.Msg['SUBCATEGORY_IR_REMOTE'] = 'Télécommmande IR';
Blockly.Msg['SUBCATEGORY_POTENTIOMETER'] = 'Potentiomètre';

// Galaxia
Blockly.Msg['SUBCATEGORY_GALAXIA'] = 'Galaxia';
Blockly.Msg['SUBCATEGORY_GALAXIA_DISPLAY'] = 'Galaxia - Ecran';
Blockly.Msg['SUBCATEGORY_GALAXIA_RGB_LED'] = 'Galaxia - LED RGB';
Blockly.Msg['SUBCATEGORY_GALAXIA_GRAPHICS'] = 'Galaxia - Graphiques';
Blockly.Msg['SUBCATEGORY_GALAXIA_A_B'] = 'Galaxia - Boutons A & B';
Blockly.Msg['SUBCATEGORY_GALAXIA_TOUCH_BUTTONS'] = 'Galaxia - Touches tactiles';
Blockly.Msg['SUBCATEGORY_INFRARED_COMMUNICATION'] = 'Communication infrarouge';
Blockly.Msg['SUBCATEGORY_GALAXIA_LOG'] = 'Galaxia - Log';

// M5Stack
Blockly.Msg['SUBCATEGORY_M5STACK'] = 'M5Stack';
Blockly.Msg['SUBCATEGORY_SETTINGS'] = 'Paramètres';
Blockly.Msg['SUBCATEGORY_DRAW_TITLE'] = 'Draw - titre';
Blockly.Msg['SUBCATEGORY_DRAW_LABEL'] = 'Draw - texte';
Blockly.Msg['SUBCATEGORY_DRAW_RECT'] = 'Draw - rectangle';
Blockly.Msg['SUBCATEGORY_DRAW_CIRCLE'] = 'Draw - cercle';
Blockly.Msg['SUBCATEGORY_DRAW_TRIANGLE'] = 'Draw - triangle';
Blockly.Msg['SUBCATEGORY_DRAW_LINE'] = 'Draw - ligne';
Blockly.Msg['SUBCATEGORY_GRAPHICS'] = 'Graphiques';

// Raspberry Pi
Blockly.Msg['SUBCATEGORY_SENSEHAT_JOYSTICK'] = 'Sense HAT - Joystick';
Blockly.Msg['SUBCATEGORY_SENSEHAT_SENSORS'] = 'Sense HAT - Capteurs';
Blockly.Msg['SUBCATEGORY_SENSEHAT_MATRIX'] = 'Sense HAT - Matrice de LED';
Blockly.Msg['MESSAGE_ROBOTS_USB_CAMERA'] = 'Pour programmer la caméra USB, les blocs sont disponibles dans la catégorie \'Capteurs\'';

// Galaxia CP
Blockly.Msg['SUBCATEGORY_GALAXIA_TIME'] = 'Galaxia - Temps';
Blockly.Msg['SUBCATEGORY_GALAXIA_PINS'] = 'Galaxia - Broches P0, P1 & P2';
Blockly.Msg['SUBCATEGORY_MORPION'] = 'Morpion';
Blockly.Msg['SUBCATEGORY_WEB_SERVER'] = 'Serveur Web';

// Codey & Rocky
Blockly.Msg['SUBCATEGORY_OTHER'] = 'Autres';
Blockly.Msg['SUBCATEGORY_MOTION'] = 'Mouvement';

// mBot
Blockly.Msg['SUBCATEGORY_MCORE_LED'] = 'mCore - LED bleue';
Blockly.Msg['SUBCATEGORY_MCORE_RGB_LED'] = 'mCore - LED RGB';
Blockly.Msg['SUBCATEGORY_MCORE_SENSORS'] = 'mCore - Capteurs';
Blockly.Msg['SUBCATEGORY_MCORE_BUZZER'] = 'mCore - Buzzer';
Blockly.Msg['SUBCATEGORY_MCORE_INFRARED'] = 'mCore - Infrarouge';
Blockly.Msg['SUBCATEGORY_LED_MATRIX'] = 'Matrice de LED';
Blockly.Msg['SUBCATEGORY_4DIGITS_DISPLAY'] = 'Afficheur 7 segments';
Blockly.Msg['SUBCATEGORY_MBOT_MOTORS'] = 'Moteurs';
Blockly.Msg['SUBCATEGORY_SERVOMOTOR'] = 'Servomoteur';
Blockly.Msg['SUBCATEGORY_MINI_FAN'] = 'Mini ventilateur';

// Arduino Q
Blockly.Msg['CATEGORY_BRIDGES'] = 'Ponts';
Blockly.Msg['CATEGORY_BRICKS'] = 'Briques';
Blockly.Msg['CATEGORY_IA_CAMERAS'] = 'IA Caméras';
