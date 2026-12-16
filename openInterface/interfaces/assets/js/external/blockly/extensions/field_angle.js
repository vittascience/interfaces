/**
 * @fileoverview Field "field_angle": number field (degrees) with a dial under its text input. Drag the needle to choose an
 * angle (steps of 15°, Shift for steps of 1°). As on a protractor: 0° on the left, 90° at the top, 180° on the right
 * (clockwise), 270° at the bottom for the full dial, values from 0 to 359 (any number can be typed). With "min": 0 and
 * "max": 180 (servos): half dial.
 * JSON: { "type": "field_angle", "name": "ANGLE", "value": 90 } or { ..., "min": 0, "max": 180 }
 */
class FieldAngle extends Blockly.FieldNumber {
  // the labels of the angles (0°, 45°, 90°...) are around the dial
  static SIZE = 190;
  static RADIUS = 60;

  isHalf_() {
    return this.getMin() === 0 && this.getMax() === 180;
  }

  showEditor_(e) {
    // mobile browsers have issues with in-line inputs (focus and keyboard), as in field_note.js
    const { MOBILE, ANDROID, IPAD } = Blockly.utils.userAgent;
    super.showEditor_(e, MOBILE || ANDROID || IPAD);
    Blockly.DropDownDiv.getContentDiv().appendChild(this.createDial_());
    // colour of the block using the angle (the field is in its shadow block)
    const source = this.getSourceBlock();
    const block = (source && source.isShadow() && source.getParent()) || source;
    if (block instanceof Blockly.BlockSvg) Blockly.DropDownDiv.setColour(block.getColour(), block.getColourTertiary());
    // the text input keeps the focus, to type an angle
    Blockly.DropDownDiv.showPositionedByField(this, () => this.dial_ = null, undefined, false);
    this.updateDial_();
  }

  // direction of the needle in degrees, 0 at the top, clockwise (the value 0 is on the left)
  needleAngle_(value) {
    return value - 90;
  }

  point_(angle, radius) {
    const c = FieldAngle.SIZE / 2;
    const rad = angle * Math.PI / 180;
    return [c + radius * Math.sin(rad), c - radius * Math.cos(rad)];
  }

  createDial_() {
    const NS = Blockly.utils.dom.SVG_NS;
    const size = FieldAngle.SIZE;
    const half = this.isHalf_();
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'blocklyAngleDial');
    svg.setAttribute('width', size);
    svg.setAttribute('height', half ? size / 2 + 14 : size);
    const [l, t] = this.point_(-90, FieldAngle.RADIUS);
    const [r] = this.point_(90, FieldAngle.RADIUS);
    const face = document.createElementNS(NS, 'path');
    const c = size / 2;
    face.setAttribute('d', half
      ? `M ${l} ${t} A ${FieldAngle.RADIUS} ${FieldAngle.RADIUS} 0 0 1 ${r} ${t} Z`
      : `M ${c} ${c - FieldAngle.RADIUS} A ${FieldAngle.RADIUS} ${FieldAngle.RADIUS} 0 1 1 ${c - 0.01} ${c - FieldAngle.RADIUS} Z`);
    face.setAttribute('class', 'blocklyAngleFace');
    svg.append(face);
    for (let a = 0; a < 360; a += 15) {
      if (half && a > 90 && a < 270) continue;
      const tick = document.createElementNS(NS, 'line');
      const [x1, y1] = this.point_(a, FieldAngle.RADIUS - (a % 45 ? 4 : 8));
      const [x2, y2] = this.point_(a, FieldAngle.RADIUS);
      Object.entries({ x1, y1, x2, y2, class: 'blocklyAngleTick' }).forEach(([k, v]) => tick.setAttribute(k, v));
      svg.append(tick);
    }
    // labels every 45° (value of the angle, not direction of the needle)
    for (let value = 0; value < (half ? 181 : 360); value += 45) {
      const label = document.createElementNS(NS, 'text');
      const [x, y] = this.point_(this.needleAngle_(value), FieldAngle.RADIUS + 16);
      Object.entries({ x, y, class: 'blocklyAngleLabel' }).forEach(([k, v]) => label.setAttribute(k, v));
      label.textContent = value + '°';
      svg.append(label);
    }
    this.dialNeedle_ = document.createElementNS(NS, 'line');
    this.dialNeedle_.setAttribute('class', 'blocklyAngleNeedle');
    this.dialHandle_ = document.createElementNS(NS, 'circle');
    this.dialHandle_.setAttribute('r', 7);
    this.dialHandle_.setAttribute('class', 'blocklyAngleHandle');
    svg.append(this.dialNeedle_, this.dialHandle_);

    const onMove = (event) => {
      const box = svg.getBoundingClientRect();
      const dx = event.clientX - box.left - c;
      const dy = event.clientY - box.top - c;
      // value: 0 on the left (direction of the needle + 90)
      let angle = (Math.atan2(dx, -dy) * 180 / Math.PI + 450) % 360;
      // below the half dial: nearest end
      if (half && angle > 180) angle = angle < 270 ? 180 : 0;
      const step = event.shiftKey ? 1 : 15;
      angle = Math.round(angle / step) * step % (half ? 181 : 360);
      if (angle !== Number(this.getValue())) this.setEditorValue_(angle);
    };
    svg.addEventListener('pointerdown', (event) => {
      // the text input keeps the focus
      event.preventDefault();
      svg.setPointerCapture(event.pointerId);
      onMove(event);
      svg.addEventListener('pointermove', onMove);
      svg.addEventListener('pointerup', () => svg.removeEventListener('pointermove', onMove), { once: true });
    });
    this.dial_ = svg;
    return svg;
  }

  updateDial_() {
    if (!this.dial_) return;
    const c = FieldAngle.SIZE / 2;
    const [x, y] = this.point_(this.needleAngle_(Number(this.getValue())), FieldAngle.RADIUS - 4);
    Object.entries({ x1: c, y1: c, x2: x, y2: y }).forEach(([k, v]) => this.dialNeedle_.setAttribute(k, v));
    this.dialHandle_.setAttribute('cx', x);
    this.dialHandle_.setAttribute('cy', y);
  }

  doValueUpdate_(value) {
    super.doValueUpdate_(value);
    this.updateDial_();
  }
}

Blockly.fieldRegistry.register('field_angle', FieldAngle);

Blockly.Css.register(`
.blocklyAngleDial { display: block; margin: 4px; touch-action: none; cursor: pointer; }
.blocklyAngleFace { fill: #fff; stroke: #999; }
.blocklyAngleTick { stroke: #999; stroke-width: 1; }
.blocklyAngleNeedle { stroke: #555; stroke-width: 3; stroke-linecap: round; }
.blocklyAngleHandle { fill: #555; }
.blocklyAngleLabel { fill: #fff; font: bold 12px sans-serif; text-anchor: middle; dominant-baseline: middle; pointer-events: none; }
`);
