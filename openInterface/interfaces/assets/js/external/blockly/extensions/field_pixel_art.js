/**
 * @fileoverview Field "field_pixel_art": pixel drawing (16 x 16 by default), shown as a thumbnail on the block, edited in a
 * grid with a palette (click or drag to paint, the eraser makes the pixel transparent).
 * Value: hexadecimal colours separated by commas, from left to right and from top to bottom, "" for a transparent pixel
 * (ex: "ff0000,,00ff00,...").
 * Labels: Blockly.Msg['FIELD_PIXEL_ART_ERASER'] and Blockly.Msg['FIELD_PIXEL_ART_CLEAR'].
 * JSON: { "type": "field_pixel_art", "name": "PIXELS", "width": 16, "height": 16 }
 */
class FieldPixelArt extends Blockly.Field {
  static PALETTE = ['ffffff', 'ff0000', 'ff8000', 'ffff00', '00ff00', '00ffff', '0000ff', 'ff00ff', '808080', '804000'];
  // size of a pixel: on the block, in the editor
  static THUMB = 2;
  static CELL = 14;

  SERIALIZABLE = true;
  EDITABLE = true;

  constructor(value, validator, config) {
    super(Blockly.Field.SKIP_SETUP);
    this.width_ = config?.width || 16;
    this.height_ = config?.height || 16;
    this.colour_ = FieldPixelArt.PALETTE[0];
    this.setValue(value ?? '');
    if (validator) this.setValidator(validator);
  }

  static fromJson(options) {
    return new this(options.value, undefined, options);
  }

  pixels_() {
    const pixels = String(this.getValue()).split(',');
    return Array.from({ length: this.width_ * this.height_ }, (_, i) => pixels[i] || '');
  }

  doClassValidation_(value) {
    if (typeof value !== 'string') return null;
    // a colour is 6 hexadecimal digits, or empty (transparent)
    return value.split(',').every((pixel) => /^([0-9a-f]{6})?$/i.test(pixel)) ? value.toLowerCase() : null;
  }

  initView() {
    this.thumb_ = Blockly.utils.dom.createSvgElement('g', {}, this.fieldGroup_);
  }

  updateSize_() {
    this.size_ = new Blockly.utils.Size(this.width_ * FieldPixelArt.THUMB + 4, this.height_ * FieldPixelArt.THUMB + 4);
  }

  render_() {
    super.render_();
    if (!this.thumb_) return;
    this.thumb_.replaceChildren();
    const t = FieldPixelArt.THUMB;
    Blockly.utils.dom.createSvgElement('rect', { width: this.width_ * t + 4, height: this.height_ * t + 4, rx: 3, fill: '#000' }, this.thumb_);
    this.pixels_().forEach((pixel, i) => {
      if (!pixel) return;
      Blockly.utils.dom.createSvgElement('rect', { x: 2 + (i % this.width_) * t, y: 2 + Math.floor(i / this.width_) * t, width: t, height: t, fill: '#' + pixel }, this.thumb_);
    });
  }

  getText_() {
    return null;
  }

  // box of the field, for the position of the editor (without border, Blockly takes the size of the whole block)
  getScaledBBox() {
    const box = this.getSvgRoot().getBoundingClientRect();
    return new Blockly.utils.Rect(box.top + window.scrollY, box.bottom + window.scrollY, box.left + window.scrollX, box.right + window.scrollX);
  }

  showEditor_() {
    const editor = document.createElement('div');
    editor.className = 'blocklyPixelArt';
    const grid = document.createElement('div');
    grid.className = 'blocklyPixelArtGrid';
    grid.style.gridTemplateColumns = `repeat(${this.width_}, ${FieldPixelArt.CELL}px)`;
    let pixels = this.pixels_();
    const cells = pixels.map((pixel, i) => {
      const cell = document.createElement('div');
      cell.style.background = pixel ? '#' + pixel : '';
      cell.dataset.index = i;
      return cell;
    });
    grid.append(...cells);
    const paint = (event) => {
      const cell = document.elementFromPoint(event.clientX, event.clientY);
      const i = cell?.parentElement === grid ? Number(cell.dataset.index) : -1;
      if (i < 0 || pixels[i] === this.colour_) return;
      pixels[i] = this.colour_;
      cell.style.background = this.colour_ ? '#' + this.colour_ : '';
      this.setValue(pixels.join(','));
    };
    grid.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      grid.setPointerCapture(event.pointerId);
      // one undo for the whole stroke
      Blockly.Events.setGroup(true);
      paint(event);
      grid.addEventListener('pointermove', paint);
      grid.addEventListener('pointerup', () => {
        grid.removeEventListener('pointermove', paint);
        Blockly.Events.setGroup(false);
      }, { once: true });
    });

    const palette = document.createElement('div');
    palette.className = 'blocklyPixelArtPalette';
    const swatches = [...FieldPixelArt.PALETTE, ''].map((colour) => {
      const swatch = document.createElement('button');
      swatch.type = 'button';
      swatch.style.background = colour ? '#' + colour : '';
      swatch.setAttribute('aria-label', colour ? '#' + colour : Blockly.Msg['FIELD_PIXEL_ART_ERASER'] || 'eraser');
      swatch.title = colour ? '' : swatch.getAttribute('aria-label');
      if (!colour) swatch.className = 'blocklyPixelArtEraser';
      swatch.addEventListener('click', () => {
        this.colour_ = colour;
        swatches.forEach((other) => other.classList.toggle('blocklyPixelArtSelected', other === swatch));
      });
      swatch.classList.toggle('blocklyPixelArtSelected', colour === this.colour_);
      return swatch;
    });
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'blocklyPixelArtClear';
    clear.textContent = Blockly.Msg['FIELD_PIXEL_ART_CLEAR'] || 'Clear';
    clear.addEventListener('click', () => {
      pixels = pixels.map(() => '');
      cells.forEach((cell) => cell.style.background = '');
      this.setValue(pixels.join(','));
    });
    palette.append(...swatches, clear);
    editor.append(grid, palette);
    // the buttons do not take the focus: Blockly would close the editor
    palette.addEventListener('pointerdown', (event) => event.preventDefault());

    Blockly.DropDownDiv.getContentDiv().appendChild(editor);
    const block = this.getSourceBlock();
    if (block instanceof Blockly.BlockSvg) Blockly.DropDownDiv.setColour(block.getColour(), block.getColourTertiary());
    Blockly.DropDownDiv.showPositionedByField(this);
  }
}

Blockly.fieldRegistry.register('field_pixel_art', FieldPixelArt);

Blockly.Css.register(`
.blocklyPixelArt { padding: 6px; user-select: none; }
.blocklyPixelArtGrid { display: grid; gap: 1px; background: #444; border: 1px solid #444; touch-action: none; cursor: crosshair; }
.blocklyPixelArtGrid > div { width: ${FieldPixelArt.CELL}px; height: ${FieldPixelArt.CELL}px; background: #000; }
.blocklyPixelArtPalette { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; max-width: ${16 * (FieldPixelArt.CELL + 1)}px; }
.blocklyPixelArtPalette button { width: 22px; height: 22px; border: 2px solid #fff; border-radius: 4px; padding: 0; cursor: pointer; }
.blocklyPixelArtPalette button.blocklyPixelArtSelected { outline: 3px solid #000; }
.blocklyPixelArtPalette .blocklyPixelArtEraser { background: repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 8px 8px; }
.blocklyPixelArtPalette .blocklyPixelArtClear { width: auto; padding: 0 6px; background: #fff; color: #333; }
`);
