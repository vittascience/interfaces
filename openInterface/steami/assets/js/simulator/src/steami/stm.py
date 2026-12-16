"""Simulated STM32WB55 radio coprocessor version helpers."""


def rfcore_fw_version(fw_id):
    if fw_id == 0:
        return (1, 2, 0, 0, 0)
    if fw_id == 1:
        return (1, 20, 0, 0, 2)
    raise ValueError("Unknown rfcore firmware id")
