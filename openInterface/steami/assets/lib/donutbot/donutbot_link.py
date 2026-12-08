"""I2C transport between the STeaMi (master) and the ESP32 (slave)."""

import donutbot_protocol as p
from donutbot_compat import sleep_ms, sleep_us, ticks_diff, ticks_ms
from donutbot_errors import CommandError, LinkError

# Statuses after which the whole request is sent again.
_RESEND = (p.STATUS_BAD_CRC, p.STATUS_BAD_FRAME, p.STATUS_BUSY)


class Link:
    """Sends commands to the ESP32 and returns their response payload.

    Every request carries a sequence number that the ESP32 echoes back. A read
    that returns another frame (the ESP32 had not finished preparing the
    answer, or the bytes were corrupted) is simply retried; a request that
    stays unanswered is sent again up to ``retries`` times.

    :param i2c: a ``machine.I2C`` (or compatible) bus, 100 kHz recommended.
    :param address: 7-bit I2C address of the ESP32.
    :param retries: number of times a request is sent before giving up.
    :param timeout_ms: how long to wait for each answer.
    """

    FIRST_POLL_US = 400

    def __init__(self, i2c, address=p.DEFAULT_I2C_ADDRESS, retries=3, timeout_ms=30):
        self.i2c = i2c
        self.address = address
        self.retries = retries
        self.timeout_ms = timeout_ms
        self._seq = 0
        # Statistics, handy to assess the quality of the wiring.
        self.stale_reads = 0
        self.resends = 0
        #: True while a transaction is in progress. Code scheduled in the
        #: background (the display) must not use the link while it is set.
        self.busy = False
        #: Optional ``callable(cmd, payload, response)`` told about every
        #: completed transaction (``response`` is None if it failed).
        self.observer = None
        #: Set while background code (the display) talks to the robot, so
        #: that its traffic does not count as program activity.
        self.internal = False
        #: ticks_ms() of the last transaction made by the program itself.
        self.last_activity = ticks_ms()
        #: ESP32 watchdog timeout configured by the program (0 = disabled).
        self.watchdog_ms = 0

    def _next_seq(self):
        self._seq = (self._seq + 1) & 0xFF
        return self._seq

    def transact(self, cmd, payload=b"", response_len=0, timeout_ms=None):
        """Executes ``cmd`` and returns the response payload (``bytes``).

        :raises CommandError: the ESP32 rejected the command.
        :raises LinkError: no valid answer after every retry.
        """
        if self.busy:
            raise RuntimeError("link re-entered: do not use the robot from an interrupt")
        self.busy = True
        if not self.internal:
            self.last_activity = ticks_ms()
        try:
            data = self._transact(cmd, payload, response_len, timeout_ms)
        except Exception:
            self.busy = False
            self._notify(cmd, payload, None)
            raise
        self.busy = False
        self._notify(cmd, payload, data)
        return data

    def _notify(self, cmd, payload, data):
        if self.observer is not None:
            try:
                self.observer(cmd, payload, data)
            except Exception:  # a broken observer must never break the robot
                self.observer = None

    def _transact(self, cmd, payload, response_len, timeout_ms):
        timeout_ms = self.timeout_ms if timeout_ms is None else timeout_ms
        read_len = p.RESPONSE_OVERHEAD + response_len
        last_problem = "no answer"
        for attempt in range(self.retries):
            if attempt:
                self.resends += 1
            seq = self._next_seq()
            frame = p.encode_request(cmd, seq, payload)
            try:
                self.i2c.writeto(self.address, frame)
            except OSError as exc:
                last_problem = "write failed (%s)" % exc
                sleep_ms(2)
                continue

            sleep_us(self.FIRST_POLL_US)
            start = ticks_ms()
            while True:
                try:
                    raw = self.i2c.readfrom(self.address, read_len)
                except OSError as exc:
                    last_problem = "read failed (%s)" % exc
                    break
                result = p.decode_response(raw, cmd, seq)
                if result is not None:
                    status, data = result
                    if status == p.STATUS_OK:
                        if len(data) != response_len:
                            raise LinkError(
                                "command 0x%02X: expected %d bytes, got %d" % (cmd, response_len, len(data))
                            )
                        return data
                    if status in _RESEND:
                        last_problem = p.STATUS_NAMES[status]
                        sleep_ms(1)
                        break
                    raise CommandError(cmd, status)
                self.stale_reads += 1
                if ticks_diff(ticks_ms(), start) >= timeout_ms:
                    last_problem = "timeout"
                    break
                sleep_ms(1)
        raise LinkError(
            "ESP32 at 0x%02X did not answer command 0x%02X (%s)" % (self.address, cmd, last_problem)
        )
