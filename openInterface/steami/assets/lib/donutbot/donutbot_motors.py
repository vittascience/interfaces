"""Drive train: two Feetech STS3032 servos in wheel mode.

Speeds are percentages (-100..100) of :attr:`Motors.max_speed`; positive
always means "forward" for each wheel (the firmware handles the mirrored
mounting). Odometry is counted in servo steps (4096 per wheel revolution).
"""

import struct

import donutbot_protocol as p
from donutbot_compat import namedtuple, sleep_ms, ticks_diff, ticks_ms
from donutbot_errors import DonutBotError

STEPS_PER_REVOLUTION = 4096
PI = 3.141592653589793

# Feedback of one wheel servo:
#   position    raw angle 0..4095
#   speed       steps/s, positive = forward
#   load        signed, per mille of the maximum torque
#   voltage     supply voltage seen by the servo (V)
#   temperature servo temperature (deg C)
#   online      the servo answers on the bus
#   moving      the servo reports motion
#   torque      torque is enabled (False after release())
MotorState = namedtuple(
    "MotorState",
    ("position", "speed", "load", "voltage", "temperature", "online", "moving", "torque"),
)


def _clamp(value, low, high):
    return low if value < low else high if value > high else value


class Motors:
    """Controls both wheels.

    :param link: the :class:`~donutbot.link.Link` to the ESP32.
    :param wheel_diameter_mm: used by :meth:`move` and :meth:`rotate`.
    :param track_width_mm: distance between the two wheel contact points.
    """

    LEFT = 0
    RIGHT = 1

    #: Firmware hard limit, in steps/s.
    FIRMWARE_MAX_SPEED = 4000

    def __init__(self, link, wheel_diameter_mm=66.0, track_width_mm=104.0):
        self._link = link
        self.wheel_diameter_mm = wheel_diameter_mm
        self.track_width_mm = track_width_mm
        #: Speed (steps/s) reached at 100 %.
        self.max_speed = 3000
        #: Acceleration ramp in servo units (100 steps/s^2), 0 = instantaneous.
        self.acceleration = 50

    # --- Continuous motion ---------------------------------------------------

    def drive(self, left, right):
        """Sets both wheel speeds in percent (-100..100)."""
        self.drive_raw(self._to_steps(left), self._to_steps(right))

    def drive_raw(self, left, right, acceleration=None):
        """Sets both wheel speeds in steps/s (servo units)."""
        limit = self.FIRMWARE_MAX_SPEED
        accel = self.acceleration if acceleration is None else acceleration
        payload = struct.pack(
            "<hhB", _clamp(int(left), -limit, limit), _clamp(int(right), -limit, limit), _clamp(int(accel), 0, 254)
        )
        self._link.transact(p.CMD_DRIVE, payload)

    def forward(self, speed=50):
        """Drives straight forward at ``speed`` percent."""
        self.drive(speed, speed)

    def backward(self, speed=50):
        """Drives straight backward at ``speed`` percent."""
        self.drive(-speed, -speed)

    def spin_left(self, speed=50):
        """Spins in place counter-clockwise."""
        self.drive(-speed, speed)

    def spin_right(self, speed=50):
        """Spins in place clockwise."""
        self.drive(speed, -speed)

    def steer(self, speed, turn):
        """Drives at ``speed`` percent while turning.

        ``turn`` in -100..100: negative curves left, positive curves right,
        100 makes the inner wheel stop.
        """
        turn = _clamp(turn, -100, 100)
        left = speed * (1 + turn / 100) if turn < 0 else speed
        right = speed * (1 - turn / 100) if turn > 0 else speed
        self.drive(left, right)

    def stop(self):
        """Stops immediately and holds the wheels (torque on)."""
        self._link.transact(p.CMD_STOP, bytes((p.STOP_BRAKE,)))

    def release(self):
        """Stops and releases the wheels: they turn freely (torque off)."""
        self._link.transact(p.CMD_STOP, bytes((p.STOP_COAST,)))

    # --- Feedback --------------------------------------------------------------

    def state(self):
        """Returns ``(left, right)`` :class:`MotorState` tuples."""
        data = self._link.transact(p.CMD_MOTOR_STATE, response_len=18)
        result = []
        for offset in (0, 9):
            pos, speed, load, volt, temp, flags = struct.unpack_from("<HhhBBB", data, offset)
            result.append(
                MotorState(
                    pos,
                    speed,
                    load,
                    volt / 10,
                    temp,
                    bool(flags & p.MOTOR_ONLINE),
                    bool(flags & p.MOTOR_MOVING),
                    bool(flags & p.MOTOR_TORQUE),
                )
            )
        return tuple(result)

    def odometry(self):
        """Returns ``(left, right)`` travelled steps since the last reset (+ = forward)."""
        return struct.unpack("<ii", self._link.transact(p.CMD_ODOMETRY, response_len=8))

    def reset_odometry(self):
        """Sets both odometry counters back to zero."""
        self._link.transact(p.CMD_ODOMETRY_RESET)

    def distance_mm(self):
        """Average distance travelled by both wheels since the last reset, in mm."""
        left, right = self.odometry()
        return (left + right) / 2 * self.mm_per_step

    @property
    def mm_per_step(self):
        """Ground distance covered by one servo step."""
        return PI * self.wheel_diameter_mm / STEPS_PER_REVOLUTION

    # --- Closed-loop moves (blocking) -------------------------------------------

    def move(self, distance_mm, speed=40):
        """Drives straight for ``distance_mm`` (negative = backward), then stops.

        Uses the wheel odometry; set :attr:`wheel_diameter_mm` for accuracy.
        """
        direction = 1 if distance_mm >= 0 else -1
        steps = abs(distance_mm) / self.mm_per_step
        self._run_closed_loop(steps, speed, direction, direction)

    def rotate(self, angle_deg, speed=30):
        """Turns in place by ``angle_deg``: positive = counter-clockwise (left).

        Set :attr:`track_width_mm` for accuracy.
        """
        direction = 1 if angle_deg >= 0 else -1
        arc_mm = abs(angle_deg) / 360 * PI * self.track_width_mm
        self._run_closed_loop(arc_mm / self.mm_per_step, speed, -direction, direction)

    def turn_left(self, angle_deg=90, speed=30):
        """Turns in place counter-clockwise by ``angle_deg``."""
        self.rotate(abs(angle_deg), speed)

    def turn_right(self, angle_deg=90, speed=30):
        """Turns in place clockwise by ``angle_deg``."""
        self.rotate(-abs(angle_deg), speed)

    # Below this many steps from the target, speed ramps down for precision.
    _SLOWDOWN_STEPS = 800
    _MIN_SPEED = 8

    def _run_closed_loop(self, target_steps, speed, left_sign, right_sign):
        speed = _clamp(abs(speed), 1, 100)
        if target_steps <= 0:
            return
        start_left, start_right = self.odometry()
        # Generous timeout: twice the theoretical time, plus one second.
        steps_per_s = max(1, self._to_steps(speed) / 2)
        timeout_ms = int(target_steps / steps_per_s * 2000) + 1000
        started = ticks_ms()
        try:
            while True:
                left, right = self.odometry()
                done = (abs(left - start_left) + abs(right - start_right)) / 2
                remaining = target_steps - done
                if remaining <= 0:
                    return
                if ticks_diff(ticks_ms(), started) > timeout_ms:
                    raise DonutBotError("move timed out: wheels blocked or no motor feedback")
                current = speed
                if remaining < self._SLOWDOWN_STEPS:
                    current = max(self._MIN_SPEED, speed * remaining / self._SLOWDOWN_STEPS)
                self.drive(left_sign * current, right_sign * current)
                sleep_ms(5)
        finally:
            self.stop()

    def _to_steps(self, percent):
        return int(_clamp(percent, -100, 100) * self.max_speed / 100)
