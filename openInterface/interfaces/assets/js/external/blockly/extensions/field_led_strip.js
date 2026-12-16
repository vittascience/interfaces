/**
 * @fileoverview Field "field_led_strip": colours of a strip of LEDs, shown as coloured dots on the block. A click on a dot
 * opens the strip with a palette: a colour sets the selected LED, then selects the next one.
 * Value: colour letters separated by spaces (ex: "r o y g b"), the letters of the CyberPi: r (red), o (orange), y (yellow),
 * g (green), c (cyan), b (blue), p (purple), w (white), k (off). Colour names: Blockly.Msg['FIELD_LED_STRIP_R']...
 * JSON: { "type": "field_led_strip", "name": "COLORS", "count": 5 }
 */
class FieldLedStrip extends Blockly.Field {
  static COLOURS = { r: '#ff0000', o: '#ff8000', y: '#ffff00', g: '#00ff00', c: '#00ffff', b: '#0000ff', p: '#8000ff', w: '#ffffff', k: '#333333' };
  // radius of a dot on the block, distance between two dots
  static RADIUS = 7;
  static STEP = 18;

  SERIALIZABLE = true;
  EDITABLE = true;

  constructor(value, validator, config) {
    super(Blockly.Field.SKIP_SETUP);
    this.count_ = config?.count || 5;
    this.selected_ = 0;
    this.setValue(value ?? Array(this.count_).fill('k').join(' '));
    if (validator) this.setValidator(validator);
  }

  static fromJson(options) {
    return new this(options.value, undefined, options);
  }

  static colourName(letter) {
    return Blockly.Msg['FIELD_LED_STRIP_' + letter.toUpperCase()] || letter;
  }

  leds_() {
    return String(this.getValue()).split(' ');
  }

  doClassValidation_(value) {
    if (typeof value !== 'string') return null;
    const leds = value.trim().toLowerCase().split(/\s+/);
    return leds.length === this.count_ && leds.every((led) => FieldLedStrip.COLOURS[led]) ? leds.join(' ') : null;
  }

  initView() {
    this.dots_ = Blockly.utils.dom.createSvgElement('g', {}, this.fieldGroup_);
  }

  updateSize_() {
    this.size_ = new Blockly.utils.Size(this.count_ * FieldLedStrip.STEP + 4, FieldLedStrip.STEP + 4);
  }

  render_() {
    super.render_();
    if (!this.dots_) return;
    this.dots_.replaceChildren();
    const { RADIUS, STEP } = FieldLedStrip;
    this.leds_().forEach((led, i) => {
      Blockly.utils.dom.createSvgElement('circle', {
        cx: 2 + STEP / 2 + i * STEP, cy: 2 + STEP / 2, r: RADIUS, fill: FieldLedStrip.COLOURS[led], stroke: '#fff', 'stroke-width': 2,
      }, this.dots_);
    });
  }

  // box of the field, for the position of the editor (without border, Blockly takes the size of the whole block)
  getScaledBBox() {
    const box = this.getSvgRoot().getBoundingClientRect();
    return new Blockly.utils.Rect(box.top + window.scrollY, box.bottom + window.scrollY, box.left + window.scrollX, box.right + window.scrollX);
  }

  getText_() {
    return this.leds_().map(FieldLedStrip.colourName).join(', ');
  }

  showEditor_(e) {
    // LED under the pointer, else the first one (keyboard)
    if (e?.clientX !== undefined) {
      const box = this.getSvgRoot().getBoundingClientRect();
      this.selected_ = Math.max(0, Math.min(this.count_ - 1, Math.floor((e.clientX - box.left) / box.width * this.count_)));
    } else {
      this.selected_ = 0;
    }
    const editor = document.createElement('div');
    editor.className = 'blocklyLedStrip';
    // the buttons do not take the focus: Blockly would close the editor
    editor.addEventListener('pointerdown', (event) => event.preventDefault());
    const strip = document.createElement('div');
    strip.className = 'blocklyLedStripLeds';
    const palette = document.createElement('div');
    palette.className = 'blocklyLedStripPalette';
    const update = () => {
      strip.replaceChildren(...this.leds_().map((led, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.style.background = FieldLedStrip.COLOURS[led];
        button.setAttribute('aria-label', (i + 1) + ' : ' + FieldLedStrip.colourName(led));
        button.setAttribute('aria-pressed', i === this.selected_);
        button.addEventListener('click', () => {
          this.selected_ = i;
          update();
        });
        return button;
      }));
    };
    palette.append(...Object.entries(FieldLedStrip.COLOURS).map(([letter, colour]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.background = colour;
      button.title = FieldLedStrip.colourName(letter);
      button.setAttribute('aria-label', button.title);
      button.addEventListener('click', () => {
        const leds = this.leds_();
        leds[this.selected_] = letter;
        this.setValue(leds.join(' '));
        this.selected_ = (this.selected_ + 1) % this.count_;
        update();
      });
      return button;
    }));
    update();
    editor.append(strip, palette);
    Blockly.DropDownDiv.getContentDiv().appendChild(editor);
    // colour of the block using the strip (the field is in its shadow block)
    const source = this.getSourceBlock();
    const block = (source && source.isShadow() && source.getParent()) || source;
    if (block instanceof Blockly.BlockSvg) Blockly.DropDownDiv.setColour(block.getColour(), block.getColourTertiary());
    Blockly.DropDownDiv.showPositionedByField(this);
  }
}

Blockly.fieldRegistry.register('field_led_strip', FieldLedStrip);

Blockly.Css.register(`
.blocklyLedStrip { padding: 6px; user-select: none; }
.blocklyLedStripLeds, .blocklyLedStripPalette { display: flex; gap: 6px; justify-content: center; }
.blocklyLedStrip button { padding: 0; cursor: pointer; }
/* the LEDs: round, on a dark strip */
.blocklyLedStripLeds { background: #222; border-radius: 20px; padding: 6px 10px; }
.blocklyLedStripLeds button { width: 28px; height: 28px; border-radius: 50%; border: 2px solid #555; }
.blocklyLedStripLeds button[aria-pressed="true"] { border-color: #fff; box-shadow: 0 0 0 2px #fff; }
/* the palette: squares */
.blocklyLedStripPalette { margin-top: 10px; }
.blocklyLedStripPalette button { width: 22px; height: 22px; border-radius: 4px; border: 2px solid #fff; }
`);
