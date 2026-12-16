// STeaMi - ssd1327 module

function $builtinmodule(name) {
    const module = {};
    var import_modules = Object.create(null);
    return Sk.misceval.chain(
        Sk.importModule("framebuf", false, true),
        (framebuf_mod) => {
            import_modules.framebuf = framebuf_mod.$d;
        },
        () => ssd1327_mod(module, import_modules)
    );
};

function ssd1327_mod(module, import_modules) {

    const XPIXELS = 128;
    const YPIXELS = 128;

    const grayscale = Array.from({length: 16}, (_, level) => level * 17);

    module.__name__ = new Sk.builtin.str("ssd1327");

    // commands
    module.SET_COL_ADDR = new Sk.builtin.int_(0x15)
    module.SET_SCROLL_DEACTIVATE = new Sk.builtin.int_(0x2E)
    module.SET_ROW_ADDR = new Sk.builtin.int_(0x75)
    module.SET_CONTRAST = new Sk.builtin.int_(0x81)
    module.SET_SEG_REMAP = new Sk.builtin.int_(0xA0)
    module.SET_DISP_START_LINE = new Sk.builtin.int_(0xA1)
    module.SET_DISP_OFFSET = new Sk.builtin.int_(0xA2)
    module.SET_DISP_MODE = new Sk.builtin.int_(0xA4)  // 0xA4 normal, 0xA5 all on, 0xA6 all off, 0xA7 when inverted
    module.SET_MUX_RATIO = new Sk.builtin.int_(0xA8)
    module.SET_FN_SELECT_A = new Sk.builtin.int_(0xAB)
    module.SET_DISP = new Sk.builtin.int_(0xAE)  // 0xAE power off, 0xAF power on
    module.SET_PHASE_LEN = new Sk.builtin.int_(0xB1)
    module.SET_DISP_CLK_DIV = new Sk.builtin.int_(0xB3)
    module.SET_SECOND_PRECHARGE = new Sk.builtin.int_(0xB6)
    module.SET_GRAYSCALE_TABLE = new Sk.builtin.int_(0xB8)
    module.SET_GRAYSCALE_LINEAR = new Sk.builtin.int_(0xB9)
    module.SET_PRECHARGE = new Sk.builtin.int_(0xBC)
    module.SET_VCOM_DESEL = new Sk.builtin.int_(0xBE)
    module.SET_FN_SELECT_B = new Sk.builtin.int_(0xD5)
    module.SET_COMMAND_LOCK = new Sk.builtin.int_(0xFD)

    // registers
    module.REG_CMD = new Sk.builtin.int_(0x80)
    module.REG_DATA = new Sk.builtin.int_(0x40)

    const framebuf = import_modules.framebuf;

    function frameBytes(buffer) {
        return Sk.getClassAttribute(buffer, "!_data").v;
    }

    function fillBuffer(buffer, color) {
        const gray = Sk.misceval.asIndexOrThrow(color) & 15;
        frameBytes(buffer).fill(new Sk.builtin.int_(gray * 17));
    }

    function installDrawingMethods(fb, buffer, width, height) {
        const stride = Math.ceil(width / 2);
        const coordinate = value => Sk.misceval.callsimArray(Sk.builtin.int_, [value]).v;

        const data = frameBytes(buffer);

        function writePixel(x, y, gray) {
            const index = y * stride + (x >> 1);
            const shift = x & 1 ? 0 : 4;
            const value = (data[index].v & ~(15 << shift)) | (gray << shift);
            data[index] = new Sk.builtin.int_(value);
        }

        function drawRect(x, y, w, h, color, filled) {
            const left = coordinate(x);
            const top = coordinate(y);
            const right = left + coordinate(w);
            const bottom = top + coordinate(h);
            const startX = Math.max(0, left);
            const endX = Math.min(width, right);
            const startY = Math.max(0, top);
            const endY = Math.min(height, bottom);
            if (startX >= endX || startY >= endY) return;

            const gray = Sk.misceval.asIndexOrThrow(color) & 15;
            for (let row = startY; row < endY; row++) {
                const solidRow = filled || row === top || row === bottom - 1;
                for (let col = startX; col < endX; col++) {
                    if (!solidRow && col !== left && col !== right - 1) continue;
                    writePixel(col, row, gray);
                }
            }
        }

        const rect = function (x, y, w, h, c, f) {
            drawRect(x, y, w, h, c, Sk.misceval.isTrue(f));
        };
        rect.co_varnames = ["x", "y", "w", "h", "c", "f"];
        rect.$defaults = [Sk.builtin.bool.false$];
        const fillRect = function (x, y, w, h, c) {
            drawRect(x, y, w, h, c, true);
        };
        fillRect.co_varnames = ["x", "y", "w", "h", "c"];
        const line = function (x1, y1, x2, y2, c) {
            let x = coordinate(x1);
            let y = coordinate(y1);
            const endX = coordinate(x2);
            const endY = coordinate(y2);
            if (![x, y, endX, endY].every(Number.isSafeInteger) ||
                Math.max(Math.abs(endX - x), Math.abs(endY - y)) > 65536) {
                return Sk.callClassFunction(fb, "line", [x1, y1, x2, y2, c]);
            }
            const gray = coordinate(c) & 15;
            const dx = Math.abs(endX - x);
            const dy = -Math.abs(endY - y);
            const sx = x < endX ? 1 : -1;
            const sy = y < endY ? 1 : -1;
            let error = dx + dy;
            while (true) {
                if (x >= 0 && x < width && y >= 0 && y < height) writePixel(x, y, gray);
                if (x === endX && y === endY) break;
                const twice = 2 * error;
                if (twice >= dy) {
                    error += dy;
                    x += sx;
                }
                if (twice <= dx) {
                    error += dx;
                    y += sy;
                }
            }
        };
        line.co_varnames = ["x1", "y1", "x2", "y2", "c"];
        const one = new Sk.builtin.int_(1);
        const hline = (x, y, w, c) => drawRect(x, y, w, one, c, true);
        hline.co_varnames = ["x", "y", "w", "c"];
        const vline = (x, y, h, c) => drawRect(x, y, one, h, c, true);
        vline.co_varnames = ["x", "y", "h", "c"];
        const text = function (s, x, y, col) {
            if (!(s instanceof Sk.builtin.str)) {
                return Sk.callClassFunction(fb, "text", [s, x, y, col]);
            }
            let left = coordinate(x);
            const top = coordinate(y);
            const gray = coordinate(col) & 15;
            for (const char of s.v) {
                const glyph = framebuf.FONT_8X8.mp$lookup(new Sk.builtin.str(char));
                if (glyph) {
                    for (let row = 0; row < 8; row++) {
                        const dy = top + row;
                        if (dy < 0 || dy >= height) continue;
                        const bits = glyph.v[row].v;
                        for (let bit = 0; bit < 8; bit++) {
                            const dx = left + bit;
                            if (dx >= 0 && dx < width && (bits & (0x80 >> bit))) {
                                writePixel(dx, dy, gray);
                            }
                        }
                    }
                }
                left += 8;
            }
        };
        text.co_varnames = ["s", "x", "y", "col"];
        const ellipse = function (x, y, xr, yr, c, f, m) {
            const cx = coordinate(x);
            const cy = coordinate(y);
            const rx = Sk.misceval.asIndexOrThrow(xr);
            const ry = Sk.misceval.asIndexOrThrow(yr);
            if (![cx, cy, rx, ry].every(Number.isSafeInteger) || rx > 65536 || ry > 65536) {
                return Sk.callClassFunction(fb, "ellipse", [x, y, xr, yr, c, f, m]);
            }
            if (rx < 0 || ry < 0) return;

            const gray = Sk.misceval.asIndexOrThrow(c) & 15;
            const mask = Sk.misceval.asIndexOrThrow(m);
            const filled = Sk.misceval.isTrue(f);
            const quadrants = [[1, 1, -1], [2, -1, -1], [4, -1, 1], [8, 1, 1]];
            function drawQuadrants(dx, dy) {
                for (const [flag, sx, sy] of quadrants) {
                    const row = cy + sy * dy;
                    if (!(mask & flag) || row < 0 || row >= height) continue;
                    const edge = cx + sx * dx;
                    const start = filled ? Math.min(cx, edge) : edge;
                    const end = filled ? Math.max(cx, edge) : edge;
                    for (let col = Math.max(0, start); col <= Math.min(width - 1, end); col++) {
                        writePixel(col, row, gray);
                    }
                }
            }

            // Sample both axes for the outline, as in the Python framebuffer.
            const extent = (radius, offset, other) =>
                other ? Math.round(radius * Math.sqrt(1 - (offset / other) ** 2)) : radius;
            for (let dy = 0; dy <= ry; dy++) drawQuadrants(extent(rx, dy, ry), dy);
            if (!filled) {
                for (let dx = 0; dx <= rx; dx++) drawQuadrants(dx, extent(ry, dx, rx));
            }
        };
        ellipse.co_varnames = ["x", "y", "xr", "yr", "c", "f", "m"];
        ellipse.$defaults = [Sk.builtin.bool.false$, new Sk.builtin.int_(15)];
        Sk.setClassAttribute(fb, "ellipse", new Sk.builtin.func(ellipse));
        Sk.setClassAttribute(fb, "text", new Sk.builtin.func(text));
        Sk.setClassAttribute(fb, "line", new Sk.builtin.func(line));
        Sk.setClassAttribute(fb, "hline", new Sk.builtin.func(hline));
        Sk.setClassAttribute(fb, "vline", new Sk.builtin.func(vline));
        Sk.setClassAttribute(fb, "rect", new Sk.builtin.func(rect));
        Sk.setClassAttribute(fb, "fill_rect", new Sk.builtin.func(fillRect));
    }

    module.SSD1327 = new Sk.misceval.buildClass(module, function ($gbl, $loc) {

        SSD1327__init__ = function (self, width, height) {
            Sk.builtin.pyCheckArgsLen("__init__", arguments.length, 1, 3);
            Sk.builtin.pyCheckType("width", "integer", Sk.builtin.checkInt(width));
            Sk.builtin.pyCheckType("height", "integer", Sk.builtin.checkInt(height));

            Sk.setClassAttribute(self, "width", width);
            Sk.setClassAttribute(self, "height", height);

            const bufList = new Sk.builtin.list(new Array(width.v * Math.floor(height.v / 2)).fill(0));
            const buffer = Sk.misceval.callsim(Sk.builtins.bytearray, bufList);
            Sk.setClassAttribute(self, "buffer", buffer);
            const fb = Sk.misceval.callsim(framebuf.FrameBuffer, buffer, width, height, framebuf.GS4_HMSB);
            installDrawingMethods(fb, buffer, width.v, height.v);
            Sk.setClassAttribute(self, "framebuf", fb);

            const col_addr = [(Math.floor((128 - width.v) / 4), Math.floor(63 - ((128 - width.v) / 4)))]
            Sk.setClassAttribute(self, "col_addr", new Sk.builtin.tuple(col_addr));
            Sk.setClassAttribute(self, "row_addr", new Sk.builtin.tuple([0, height.v - 1]));
            Sk.setClassAttribute(self, "offset", new Sk.builtin.int_(128 - height.v));

            self.inverted = false;
            self.rotated = false;
            self.powered = true;
            self.contrastLevel = 255;
            self.grayscale = grayscale;
            self.columns = [0, (width.v >> 1) - 1];
            self.rows = [0, height.v - 1];
            self.panelMemory = new Uint8Array((width.v >> 1) * height.v);
            self.surface = document.createElement("canvas");
            self.surface.width = width.v;
            self.surface.height = height.v;
            self.image = self.surface.getContext("2d").createImageData(width.v, height.v);

            $loc.poweron.tp$call([self]);
            $loc.init_display.tp$call([self]);

        };

        SSD1327__init__.co_varnames = ['self', 'width', 'height'];
        SSD1327__init__.$defaults = [new Sk.builtin.int_(XPIXELS), new Sk.builtin.int_(YPIXELS)];
        $loc.__init__ = new Sk.builtin.func(SSD1327__init__);

        $loc.init_display = new Sk.builtin.func(function (self) {
            // TO DO
            Sk.builtin.pyCheckArgsLen("init_display", arguments.length, 1, 1);
        });

        $loc.poweron = new Sk.builtin.func(function (self) {
            Sk.builtin.pyCheckArgsLen("poweron", arguments.length, 1, 1);
            self.powered = true;
            render(self);
        });

        $loc.poweroff = new Sk.builtin.func(function (self) {
            Sk.builtin.pyCheckArgsLen("poweroff", arguments.length, 1, 1);
            self.powered = false;
            render(self);
        });

        $loc.contrast = new Sk.builtin.func(function (self, contrast) {
            Sk.builtin.pyCheckArgsLen("contrast", arguments.length, 2, 2);
            self.contrastLevel = Math.min(255, Math.max(0, contrast.v));
            render(self);
        });

        $loc.rotate = new Sk.builtin.func(function (self, rotate) {
            Sk.builtin.pyCheckArgsLen("rotate", arguments.length, 2, 2);
            self.rotated = Sk.misceval.isTrue(rotate);
            render(self);
        });

        $loc.invert = new Sk.builtin.func(function (self, invert) {
            Sk.builtin.pyCheckArgsLen("invert", arguments.length, 2, 2);
            self.inverted = Sk.misceval.isTrue(invert);
            render(self);
        });

        $loc.show = new Sk.builtin.func(function (self) {
            Sk.builtin.pyCheckArgsLen("show", arguments.length, 1, 1);
            const buffer = Sk.getClassAttribute(self, "buffer");
            self.panelMemory.set(Sk.getClassAttribute(buffer, "!_data").v);
            render(self);
        });

        $loc.lookup = new Sk.builtin.func(function (self, data) {
            Sk.builtin.pyCheckArgsLen("lookup", arguments.length, 2, 2);
            applyLookup(self, Sk.misceval.arrayFromIterable(data).map(value => value.v));
        });
        $loc.linear_lookup = new Sk.builtin.func(function (self) {
            self.grayscale = grayscale;
            render(self);
        });
        $loc.power_on = $loc.poweron;
        $loc.power_off = $loc.poweroff;

        $loc.fill = new Sk.builtin.func(function (self, col) {
            Sk.builtin.pyCheckArgsLen("fill", arguments.length, 2, 2);
            fillBuffer(Sk.getClassAttribute(self, "buffer"), col);
        });

        $loc.pixel = new Sk.builtin.func(function (self, x, y, col) {
            Sk.builtin.pyCheckArgsLen("pixel", arguments.length, 4, 4);
            const fb = Sk.getClassAttribute(self, "framebuf");
            Sk.callClassFunction(fb, "pixel", [x, y, col]);
        });

        $loc.line = new Sk.builtin.func(function (self, x1, y1, x2, y2, col) {
            Sk.builtin.pyCheckArgsLen("line", arguments.length, 6, 6);
            const fb = Sk.getClassAttribute(self, "framebuf");
            Sk.misceval.callsimArray(Sk.getClassAttribute(fb, "line"), [x1, y1, x2, y2, col]);
        });

        $loc.scroll = new Sk.builtin.func(function (self, dx, dy) {
            Sk.builtin.pyCheckArgsLen("scroll", arguments.length, 3, 3);
            const fb = Sk.getClassAttribute(self, "framebuf");
            Sk.callClassFunction(fb, "scroll", [dx, dy]);
        });

        const text = function (self, string, x, y, col) {
            Sk.builtin.pyCheckArgsLen("text", arguments.length, 4, 5);
            const fb = Sk.getClassAttribute(self, "framebuf");
            Sk.misceval.callsimArray(Sk.getClassAttribute(fb, "text"), [string, x, y, col]);
        }
        text.co_varnames = ['self', 'string', 'x', 'y', 'col'];
        text.$defaults = [new Sk.builtin.int_(15)];

        $loc.text = new Sk.builtin.func(text);

        $loc.fill_rect = new Sk.builtin.func(function (self, x, y, w, h, col) {
            Sk.builtin.pyCheckArgsLen("fill_rect", arguments.length, 6, 6);
            const fb = Sk.getClassAttribute(self, "framebuf");
            Sk.misceval.callsimArray(Sk.getClassAttribute(fb, "fill_rect"), [x, y, w, h, col]);
        });

        $loc.write_cmd = new Sk.builtin.func(function (self) {
            throw new Sk.builtin.NotImplementedError("machine.SPI.write_cmd() is not yet implemented");
        });

        $loc.write_data = new Sk.builtin.func(function (self) {
            throw new Sk.builtin.NotImplementedError("machine.SPI.write_data() is not yet implemented");
        });

    }, "SSD1327", []);

    function applyLookup(self, table) {
        if (table.length !== 15) throw new Sk.builtin.ValueError("lookup table needs 15 values");
        self.grayscale = [0, ...table.map(value => Math.round(Math.min(28, Math.max(0, value)) * 255 / 28))];
        render(self);
    }

    function render(self) {
        if (Simulator.Mosaic.steamiRelease === "V1c") return;
        const {width, height} = self.surface;
        const pixels = self.image.data;
        for (let index = 0; index < width * height; index++) {
            const source = self.rotated ? width * height - index - 1 : index;
            const packed = self.panelMemory[source >> 1];
            const level = source & 1 ? packed & 15 : packed >> 4;
            const gray = self.powered ? self.grayscale[self.inverted ? 15 - level : level] * self.contrastLevel / 255 : 0;
            const offset = index * 4;
            pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = gray;
            pixels[offset + 3] = 255;
        }
        const canvas = document.querySelector(".canvas-steami-screen");
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        self.surface.getContext("2d").putImageData(self.image, 0, 0);
        canvas.getContext("2d").drawImage(self.surface, 0, 0);
    }

    function writeCommand(self, value) {
        if (self.command) {
            const {register, remaining, data} = self.command;
            data.push(value);
            if (data.length < remaining) return;
            self.command = null;
            if (register === 0x15) self.columns = data;
            if (register === 0x75) self.rows = data;
            if (register === 0x81) {
                self.contrastLevel = data[0];
                render(self);
            }
            if (register === 0xB8) applyLookup(self, data);
            return;
        }
        const length = {0x15: 2, 0x75: 2, 0x81: 1, 0xB8: 15}[value];
        if (length) self.command = {register: value, remaining: length, data: []};
        if ([0xA4, 0xA7, 0xAE, 0xAF, 0xB9].includes(value)) {
            if (value === 0xA4 || value === 0xA7) self.inverted = value === 0xA7;
            if (value === 0xAE || value === 0xAF) self.powered = value === 0xAF;
            if (value === 0xB9) self.grayscale = grayscale;
            render(self);
        }
    }

    function writeData(self, buffer) {
        const [left, right] = self.columns;
        const [top, bottom] = self.rows;
        const rowWidth = right - left + 1;
        const rowCount = bottom - top + 1;
        if (rowWidth <= 0 || rowCount <= 0) return;
        const stride = self.surface.width >> 1;
        const data = Sk.misceval.arrayFromIterable(buffer);
        for (const [index, byte] of data.entries()) {
            const x = left + index % rowWidth;
            const y = top + Math.floor(index / rowWidth) % rowCount;
            if (x >= 0 && x < stride && y >= 0 && y < self.surface.height) {
                self.panelMemory[y * stride + x] = byte.v;
            }
        }
        render(self);
    }

    module.SSD1327_SPI = new Sk.misceval.buildClass(module, function ($gbl, $loc) {

        SSD1327_SPI__init__ = function (self, width, height, spi, dc, res, cs) {
            Sk.setClassAttribute(self, "rate", new Sk.builtin.int_(10000000));

            Sk.callClassFunction(dc, "init", [Object.getPrototypeOf(dc).OUT, new Sk.builtin.int_(0)]);
            Sk.callClassFunction(res, "init", [Object.getPrototypeOf(res).OUT, new Sk.builtin.int_(1)]);
            Sk.callClassFunction(cs, "init", [Object.getPrototypeOf(cs).OUT, new Sk.builtin.int_(1)]);

            Sk.setClassAttribute(self, "spi", spi);
            Sk.setClassAttribute(self, "dc", dc);
            Sk.setClassAttribute(self, "res", res);
            Sk.setClassAttribute(self, "cs", cs);
            Sk.misceval.callsim($loc.reset, self);

            Sk.misceval.callsim(module.SSD1327.prototype.__init__,
                self, width, height,
            );
        };

        SSD1327_SPI__init__.co_varnames = ['self', 'width', 'height', 'spi', 'dc', 'res', 'cs'];
        SSD1327_SPI__init__.$defaults = [];
        $loc.__init__ = new Sk.builtin.func(SSD1327_SPI__init__);

        $loc.reset = new Sk.builtin.func(function (self) {
        });

        $loc.write_cmd = new Sk.builtin.func(function (self, cmd) {
            Sk.builtin.pyCheckArgsLen("write_cmd", arguments.length, 2, 2);
            writeCommand(self, cmd.v);
        });

        $loc.write_data = new Sk.builtin.func(function (self, buf) {
            Sk.builtin.pyCheckArgsLen("write_data", arguments.length, 2, 2);
            writeData(self, buf);
        });

    }, "SSD1327_SPI", [module.SSD1327]);

    module.WS_OLED_128X128_SPI = new Sk.misceval.buildClass(module, function ($gbl, $loc) {

        WS_OLED_128X128_SPI__init__ = function (self, spi, dc, res, cs) {
            Sk.builtin.pyCheckArgsLen("__init__", arguments.length, 5, 5);

            Sk.misceval.callsim(module.SSD1327_SPI.prototype.__init__,
                self, new Sk.builtin.int_(128), new Sk.builtin.int_(128), spi, dc, res, cs
            );
        };

        WS_OLED_128X128_SPI__init__.co_varnames = ['self', 'spi', 'dc', 'res', 'cs'];
        WS_OLED_128X128_SPI__init__.$defaults = [];
        $loc.__init__ = new Sk.builtin.func(WS_OLED_128X128_SPI__init__);

    }, "WS_OLED_128X128_SPI", [module.SSD1327_SPI]);

    return module;
};