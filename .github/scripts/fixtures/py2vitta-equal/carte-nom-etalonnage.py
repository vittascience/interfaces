"""Zone de configuration de la carte : lire le nom, l'écrire s'il manque, dire quels étalonnages sont enregistrés."""

from steami import Steami


def steami_board_name():
    config = Steami.config()
    if not config:
        return ''
    return config.board_name or ''


def steami_set_board_name(name):
    config = Steami.config()
    if not config:
        raise OSError('no config zone')
    config.load_strict()
    config.board_name = name
    config.save()


def steami_calibration_stored(sensor):
    config = Steami.config()
    if not config:
        return False
    if sensor == 'magnetometer':
        return bool(config.get_magnetometer_calibration())
    if sensor == 'accelerometer':
        return bool(config.get_accelerometer_calibration())
    if sensor == 'microphone':
        return bool(config.get_microphone_calibration())
    return bool(config.get_temperature_calibration(sensor))


if steami_board_name() == '':
    steami_set_board_name('STeaMi-1')
print('Nom : ' + steami_board_name())
print('Boussole : ' + str(steami_calibration_stored('magnetometer')))
print('Micro : ' + str(steami_calibration_stored('microphone')))
