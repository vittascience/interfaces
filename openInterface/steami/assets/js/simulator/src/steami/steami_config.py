"""Board configuration stored in the simulated DAPLink config zone."""

import _steami_config_json as json
from daplink_bridge import DaplinkBridge
from daplink_bridge.const import CONFIG_SIZE
from machine import I2C


_SENSOR_KEYS = {
    "hts221": "hts", "lis2mdl": "mag", "ism330dl": "ism",
    "wsen_hids": "hid", "wsen_pads": "pad", "bme280": "bme",
}


class SteamiConfigSaveError(OSError):
    TOO_LARGE = "too_large"
    NO_CONFIG_ZONE = "no_config_zone"
    ERASE_FAILED = "erase_failed"
    WRITE_FAILED = "write_failed"

    def __init__(self, reason):
        super().__init__(reason)
        self.reason = reason
        self.zone_may_be_empty = reason in (self.ERASE_FAILED, self.WRITE_FAILED)


class SteamiConfig:
    def __init__(self, bridge):
        self._bridge = bridge
        self._data = {}

    def load_strict(self):
        raw = self._bridge.read_config()
        data = json.loads(raw.decode()) if raw else {}
        if not isinstance(data, dict):
            raise ValueError("the config zone does not hold a JSON object")
        self._data = data

    def load(self):
        try:
            self.load_strict()
        except (ValueError, OSError):
            self._data = {}

    def save(self):
        data = json.dumps(self._data).encode()
        if len(data) >= CONFIG_SIZE:
            raise SteamiConfigSaveError(SteamiConfigSaveError.TOO_LARGE)
        if not self._bridge.has_config_zone():
            raise SteamiConfigSaveError(SteamiConfigSaveError.NO_CONFIG_ZONE)
        try:
            self._bridge.clear_config()
        except OSError:
            raise SteamiConfigSaveError(SteamiConfigSaveError.ERASE_FAILED)
        try:
            self._bridge.write_config(data)
        except (ValueError, OSError):
            raise SteamiConfigSaveError(SteamiConfigSaveError.WRITE_FAILED)

    def is_empty(self):
        return not self._data

    @property
    def board_revision(self):
        return self._data.get("rev")

    @board_revision.setter
    def board_revision(self, value):
        if value is None:
            self._data.pop("rev", None)
        else:
            self._data["rev"] = int(value)

    @property
    def board_name(self):
        return self._data.get("name")

    @board_name.setter
    def board_name(self, value):
        if value is None:
            self._data.pop("name", None)
        else:
            self._data["name"] = str(value)

    def set_boot_count(self, count):
        self._data["bc"] = int(count)

    def get_boot_count(self):
        return self._data.get("bc")

    def increment_boot_count(self):
        self.set_boot_count((self.get_boot_count() or 0) + 1)

    def set_temperature_calibration(self, sensor, gain=1.0, offset=0.0):
        self._data.setdefault("tc", {})[_SENSOR_KEYS[sensor]] = {"g": float(gain), "o": float(offset)}

    def get_temperature_calibration(self, sensor):
        calibration = self._data.get("tc", {}).get(_SENSOR_KEYS.get(sensor))
        if calibration is not None:
            return {"gain": calibration["g"], "offset": calibration["o"]}

    def clear_temperature_calibration(self, sensor):
        entries = self._data.get("tc", {})
        entries.pop(_SENSOR_KEYS.get(sensor), None)
        if not entries:
            self._data.pop("tc", None)

    def apply_temperature_calibration(self, sensor):
        calibration = self.get_temperature_calibration(type(sensor).__name__.lower())
        if calibration is not None:
            sensor._temp_gain = calibration["gain"]
            sensor._temp_offset = calibration["offset"]

    def set_accelerometer_calibration(self, ox=0.0, oy=0.0, oz=0.0):
        self._data["ca"] = {"ox": float(ox), "oy": float(oy), "oz": float(oz)}

    def get_accelerometer_calibration(self):
        return self._data.get("ca")

    def apply_accelerometer_calibration(self, sensor):
        calibration = self.get_accelerometer_calibration()
        if calibration is not None:
            sensor.set_accel_offset(**calibration)

    def set_magnetometer_calibration(self, hard_iron_x=0.0, hard_iron_y=0.0, hard_iron_z=0.0,
                                      soft_iron_x=1.0, soft_iron_y=1.0, soft_iron_z=1.0):
        self._data["cm"] = dict(zip(("hx", "hy", "hz", "sx", "sy", "sz"),
                                    (hard_iron_x, hard_iron_y, hard_iron_z,
                                     soft_iron_x, soft_iron_y, soft_iron_z)))

    def get_magnetometer_calibration(self):
        values = self._data.get("cm")
        if values is not None:
            calibration = {}
            for axis in "xyz":
                calibration["hard_iron_" + axis] = values.get("h" + axis, 0.0)
                calibration["soft_iron_" + axis] = values.get("s" + axis, 1.0)
            return calibration

    MIN_MAGNETOMETER_RANGE_LSB = 200

    @staticmethod
    def unturned_magnetometer_axis(soft_iron_x, soft_iron_y, soft_iron_z):
        for axis, scale in (("X", soft_iron_x), ("Y", soft_iron_y), ("Z", soft_iron_z)):
            # Written so that NaN is refused too: every comparison with NaN is False.
            if not 2 * scale >= SteamiConfig.MIN_MAGNETOMETER_RANGE_LSB:
                return axis
        return None

    def apply_magnetometer_calibration(self, sensor):
        calibration = self.get_magnetometer_calibration()
        if calibration is not None:
            for axis in "xyz":
                setattr(sensor, axis + "_off", calibration["hard_iron_" + axis])
                setattr(sensor, axis + "_scale", calibration["soft_iron_" + axis])

    def set_microphone_calibration(self, offset=0.0):
        self._data["mi"] = {"o": float(offset)}

    def get_microphone_calibration(self):
        value = self._data.get("mi", {}).get("o")
        if value is not None:
            return {"offset": value}

    def clear_microphone_calibration(self):
        self._data.pop("mi", None)

    def apply_microphone_calibration(self, microphone):
        calibration = self.get_microphone_calibration()
        if calibration is None:
            return False
        microphone.set_level_offset(calibration["offset"])
        return True


def _board_config():
    config = SteamiConfig(DaplinkBridge(I2C(1)))
    config.load()
    return config


def _board_i2c():
    return I2C(1)


_drivers = {}


def _board_driver(name):
    if name not in _drivers:
        driver = _driver_type(name)
        _drivers[name] = driver(I2C(1))
    return _drivers[name]


def _driver_type(name):
    if name == "ism330dl":
        from ism330dl import ISM330DL
        return ISM330DL
    if name == "lis2mdl":
        from lis2mdl import LIS2MDL
        return LIS2MDL
    if name == "bme280":
        from bme280 import BME280
        return BME280
    if name == "wsen_hids":
        from wsen_hids import WSEN_HIDS
        return WSEN_HIDS
    if name == "wsen_pads":
        from wsen_pads import WSEN_PADS
        return WSEN_PADS
    if name == "vl53l1x":
        from vl53l1x import VL53L1X
        return VL53L1X
    if name == "bq27441":
        from bq27441 import BQ27441
        return BQ27441
    if name == "mcp23009e":
        from mcp23009e import MCP23009E
        return MCP23009E
    if name == "apds9960":
        from apds9960 import uAPDS9960
        return uAPDS9960
    if name == "daplink_bridge":
        return DaplinkBridge
    raise ValueError("Unknown board driver")


def _board_daplink_flash():
    if "daplink_flash" not in _drivers:
        from daplink_flash import DaplinkFlash
        _drivers["daplink_flash"] = DaplinkFlash(_board_driver("daplink_bridge"))
    return _drivers["daplink_flash"]


def _board_display(v1c):
    if "display" not in _drivers:
        from machine import SPI, Pin
        spi = SPI(1)
        dc = Pin("DATA_COMMAND_DISPLAY")
        cs = Pin("CS_DISPLAY")
        rst = Pin("RST_DISPLAY")
        if v1c:
            from gc9a01 import GC9A01
            from steami_screen import GC9A01Display
            raw = GC9A01(spi, dc, cs, rst)
            raw.init()
            _drivers["display"] = GC9A01Display(raw)
        else:
            from ssd1327 import WS_OLED_128X128_SPI
            from steami_screen import SSD1327Display
            _drivers["display"] = SSD1327Display(WS_OLED_128X128_SPI(spi, dc, rst, cs))
    return _drivers["display"]


def _forget_board_drivers():
    _drivers.clear()
    from im34dt05 import _forget_shared_microphone
    _forget_shared_microphone()


def _apply_microphone_calibration():
    from im34dt05 import _shared_microphone
    return _board_config().apply_microphone_calibration(_shared_microphone())


def _save_magnetometer_calibration(hard_iron_x, hard_iron_y, hard_iron_z,
                                   soft_iron_x, soft_iron_y, soft_iron_z):
    if SteamiConfig.unturned_magnetometer_axis(soft_iron_x, soft_iron_y, soft_iron_z) is not None:
        return False
    config = _board_config()
    config.set_magnetometer_calibration(hard_iron_x, hard_iron_y, hard_iron_z,
                                        soft_iron_x, soft_iron_y, soft_iron_z)
    try:
        config.save()
    except SteamiConfigSaveError:
        return False
    return True


def _apply_board_calibration(name):
    config = _board_config()
    driver = _board_driver(name)
    applied = config.get_temperature_calibration(name) is not None
    if applied:
        config.apply_temperature_calibration(driver)
    if name == "ism330dl" and config.get_accelerometer_calibration() is not None:
        config.apply_accelerometer_calibration(driver)
        applied = True
    if name == "lis2mdl" and config.get_magnetometer_calibration() is not None:
        config.apply_magnetometer_calibration(driver)
        applied = True
    return applied
