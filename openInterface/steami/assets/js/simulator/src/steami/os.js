const $builtinmodule = function () {
    return Sk.misceval.chain(Sk.importModule("_steami_os_base", false, true), (base) => {
        const int = value => new Sk.builtin.int_(value);
        const blockSize = 512;
        const totalBlocks = (240 * 1024) / blockSize;
        const encoder = new TextEncoder();
        const flashPrefix = "/flash/";
        const files = () => Object.entries(Simulator.fileStorage || {})
            .filter(([path]) => path.startsWith(flashPrefix));

        function directory(path) {
            const name = Sk.ffi.remapToJs(path);
            if (name === "/" || name === "." || name === "/flash" || name === flashPrefix) return name;
            throw new Sk.builtin.OSError("No such directory: " + name);
        }

        function listdir(path) {
            const name = directory(path);
            const entries = name === "/" ? ["flash"] : [...new Set(files().map(([path]) =>
                path.slice(flashPrefix.length).split("/")[0]))].sort();
            return new Sk.builtin.list(entries.map(entry => new Sk.builtin.str(entry)));
        }
        listdir.co_varnames = ["path"];
        listdir.$defaults = [new Sk.builtin.str(".")];

        function statvfs(path) {
            directory(path);
            const used = files().reduce((total, [, data]) => {
                const byteLength = data instanceof Uint8Array ? data.length : encoder.encode(data).length;
                return total + Math.ceil(byteLength / blockSize);
            }, 0);
            const free = Math.max(0, totalBlocks - used);
            return new Sk.builtin.tuple([blockSize, blockSize, totalBlocks, free, free, 0, 0, 0, 0, 255].map(int));
        }

        return {
            uname: base.$d.uname,
            urandom: base.$d.urandom,
            listdir: new Sk.builtin.func(listdir),
            statvfs: new Sk.builtin.func(statvfs),
        };
    });
};
