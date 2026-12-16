"""MicroPython helpers for the STeaMi browser simulator."""


def const(value):
    return value


def native(function):
    return function


def viper(function):
    return function


def alloc_emergency_exception_buf(size):
    pass


def schedule(function, argument):
    from _steami_gpio import schedule as _schedule
    _schedule(function, argument)


def mem_info(verbose=None):
    import gc
    used = gc.mem_alloc()
    free = gc.mem_free()
    total = used + free
    print("stack: 512 out of 16384")
    print("GC: total: %d, used: %d, free: %d, max new split: %d" % (total, used, free, free))
    print(" No. of 1-blocks: 42, 2-blocks: 16, max blk sz: 64, max free sz: %d" % (free // 16))
