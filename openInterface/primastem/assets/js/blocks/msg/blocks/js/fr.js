/**
 * @fileoverview French messages for primaSTEM. (FR)
 */

'use strict';

// IO - Time
Blockly.Msg['IO_WAIT_TITLE'] = 'attendre %1 %2';
Blockly.Msg['IO_WAIT_TOOLTIP'] = 'Effectue une pause dans l\'exécution du code.';
Blockly.Msg['IO_WAIT_SECOND'] = 'seconde(s)';
Blockly.Msg['IO_WAIT_MILLISECOND'] = 'milliseconde(s)';
Blockly.Msg['IO_WAIT_MICROSECOND'] = 'microseconde(s)';
Blockly.Msg['IO_WAIT_UNTIL_TITLE'] = 'attendre jusqu\'à %1';
Blockly.Msg['IO_WAIT_UNTIL_TOOLTIP'] = 'Arrête l\'excution du code jusqu\'à ce que la condition soit satisfaite.';
Blockly.Msg['IO_INITCHRONOMETER_TITLE'] = 'remettre le chronomètre à 0';
Blockly.Msg['IO_INITCHRONOMETER_TOOLTIP'] = 'Initialise un chronomètre à 0 (en secondes).';
Blockly.Msg['IO_GETCHRONOMETER_TITLE'] = 'valeur du chronomètre en %1';
Blockly.Msg['IO_GETCHRONOMETER_TOOLTIP'] = 'Renvoie la valeur du chronomètre à partir de l\'initialisation (en secondes ou millisecondes).';

// Actuators
Blockly.Msg['ACTUATORS_MOVE_FORWARD_TITLE'] = 'avancer';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_TOOLTIP'] = 'Permet d\'avancer le robot primaSTEM.';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_TITLE'] = 'reculer';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_TOOLTIP'] = 'Permet de reculer le robot primaSTEM.';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_DISTANCE_TITLE'] = 'avancer de %1 (mm)';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_DISTANCE_TOOLTIP'] = 'Permet d\'avancer le robot primaSTEM d\'une distance donnée.';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_DISTANCE_TITLE'] = 'reculer de %1 (mm)';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_DISTANCE_TOOLTIP'] = 'Permet de reculer le robot primaSTEM d\'une distance donnée.';
Blockly.Msg['ACTUATORS_TURN_LEFT_TITLE'] = 'pivoter à gauche de %1 °';
Blockly.Msg['ACTUATORS_TURN_LEFT_TOOLTIP'] = 'Permet de pivoter le robot primaSTEM à gauche de l\'angle donné (en degrés).';
Blockly.Msg['ACTUATORS_TURN_RIGHT_TITLE'] = 'pivoter à droite de %1 °';
Blockly.Msg['ACTUATORS_TURN_RIGHT_TOOLTIP'] = 'Permet de pivoter le robot primaSTEM à droite de l\'angle donné (en degrés).';
Blockly.Msg['ACTUATORS_PLAY_SOUND_TITLE'] = 'jouer le son n°%1';
Blockly.Msg['ACTUATORS_PLAY_SOUND_TOOLTIP'] = 'Permet de jouer un son entre 1 et 20.';

// Display
Blockly.Msg['DISPLAY_SETLED_TITLE'] = 'allumer %1 en %2';
Blockly.Msg['DISPLAY_SETLED_TOOLTIP'] = 'Permet d\'allumer la LED gauche, droite ou les deux en rouge, vert ou bleu.';
Blockly.Msg['DISPLAY_RIGHT_LED'] = 'la LED droite';
Blockly.Msg['DISPLAY_LEFT_LED'] = 'la LED gauche';
Blockly.Msg['DISPLAY_BOTH_LED'] = 'les deux LED';
Blockly.Msg['DISPLAY_COLOR_RED'] = 'rouge';
Blockly.Msg['DISPLAY_COLOR_GREEN'] = 'vert';
Blockly.Msg['DISPLAY_COLOR_BLUE'] = 'bleu';

// Search keywords of the blocks: <X>_KEYWORDS completes the block whose tooltip is <X>_TOOLTIP (see ToolboxManager)
Blockly.Msg['IO_WAIT_KEYWORDS'] = 'temporiser, délai';
Blockly.Msg['IO_WAIT_UNTIL_KEYWORDS'] = 'attendre, pause';
Blockly.Msg['IO_INITCHRONOMETER_KEYWORDS'] = 'chronomètre, démarrer, réinitialiser';
Blockly.Msg['IO_GETCHRONOMETER_KEYWORDS'] = 'chronomètre, écoulé';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_KEYWORDS'] = 'avancer, avant';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_KEYWORDS'] = 'reculer, arrière';
Blockly.Msg['ACTUATORS_MOVE_FORWARD_DISTANCE_KEYWORDS'] = 'avancer, distance';
Blockly.Msg['ACTUATORS_MOVE_BACKWARD_DISTANCE_KEYWORDS'] = 'reculer, distance';
Blockly.Msg['ACTUATORS_TURN_LEFT_KEYWORDS'] = 'tourner, rotation';
Blockly.Msg['ACTUATORS_TURN_RIGHT_KEYWORDS'] = 'tourner, rotation';
Blockly.Msg['ACTUATORS_PLAY_SOUND_KEYWORDS'] = 'son, jouer, buzzer';
Blockly.Msg['DISPLAY_SETLED_KEYWORDS'] = 'LED, allumer, éteindre, couleur';
