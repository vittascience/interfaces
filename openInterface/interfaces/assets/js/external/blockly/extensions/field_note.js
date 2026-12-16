/**
 * @fileoverview Field "field_note": number field (MIDI note) with a piano keyboard of one octave under its text input.
 * The arrows change the displayed octave, a key sets the value. Note names: Blockly.Msg['NOTE_C'], Blockly.Msg['NOTE_C_SHARP']...
 * Arrow labels: Blockly.Msg['FIELD_NOTE_PREVIOUS_OCTAVE'] and Blockly.Msg['FIELD_NOTE_NEXT_OCTAVE'].
 * JSON: { "type": "field_note", "name": "NOTE", "value": 60, "min": 0, "max": 132, "precision": 1 }
 */
class FieldNote extends Blockly.FieldNumber {
  static NOTES = ['C', 'C_SHARP', 'D', 'D_SHARP', 'E', 'F', 'F_SHARP', 'G', 'G_SHARP', 'A', 'A_SHARP', 'B'];

  static noteName(midi) {
    const note = FieldNote.NOTES[midi % 12];
    return Blockly.Msg['NOTE_' + note] || note.replace('_SHARP', '#');
  }

  // plays the note in the browser, to hear it before uploading. Piano-like sound (harmonics, fast attack, decay), as the notes
  // of the CyberPi (piano sample). Also used by the simulators (same sound).
  // audio: AudioContext of the caller (ex: simulator), volume: from 0 to 1, duration: in seconds (the note fades out at the end)
  static play(midi, audio, volume = 0.5, duration = 0.6) {
    audio ??= FieldNote.audio ??= new AudioContext();
    const t = audio.currentTime;
    const oscillator = audio.createOscillator();
    // harmonics 1 to 6 of a struck string
    oscillator.setPeriodicWave(audio.createPeriodicWave([0, 0, 0, 0, 0, 0, 0], [0, 1, 0.5, 0.3, 0.15, 0.08, 0.04]));
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    const gain = audio.createGain();
    // the high notes fade out faster, as on a piano
    const decay = Math.max(0.3, 2.5 - (midi - 48) * 0.03);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume * 0.5 + 0.0001, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    // end of the note: short release, without click
    gain.gain.setTargetAtTime(0.0001, t + duration, 0.03);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(t);
    oscillator.stop(t + Math.min(decay, duration + 0.2));
  }

  showEditor_(e) {
    // mobile browsers have issues with in-line inputs (focus and keyboard), as in the Blockly angle field
    const { MOBILE, ANDROID, IPAD } = Blockly.utils.userAgent;
    super.showEditor_(e, MOBILE || ANDROID || IPAD);
    const value = Number(this.getValue());
    this.octave_ = Math.floor(Math.min(value, this.getMax() - 12) / 12) * 12;
    Blockly.DropDownDiv.getContentDiv().appendChild(this.createPiano_());
    // colour of the "play note" block (the field is in its shadow block)
    const source = this.getSourceBlock();
    const block = (source && source.isShadow() && source.getParent()) || source;
    if (block instanceof Blockly.BlockSvg) Blockly.DropDownDiv.setColour(block.getColour(), block.getColourTertiary());
    // the text input keeps the focus, to type a note number
    Blockly.DropDownDiv.showPositionedByField(this, () => this.piano_ = null, undefined, false);
    this.updatePiano_();
  }

  createPiano_() {
    this.piano_ = document.createElement('div');
    this.piano_.className = 'blocklyNotePiano';
    const header = document.createElement('div');
    header.className = 'blocklyNotePianoHeader';
    const arrow = (text, label, shift) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.setAttribute('aria-label', Blockly.Msg[label] || label);
      button.addEventListener('pointerdown', (event) => event.preventDefault());
      button.addEventListener('click', () => {
        this.octave_ = Math.max(0, Math.min(this.octave_ + shift, Math.floor((this.getMax() - 12) / 12) * 12));
        this.updatePiano_();
      });
      return button;
    };
    this.pianoTitle_ = document.createElement('span');
    header.append(arrow('←', 'FIELD_NOTE_PREVIOUS_OCTAVE', -12), this.pianoTitle_, arrow('→', 'FIELD_NOTE_NEXT_OCTAVE', 12));
    this.pianoKeys_ = document.createElement('div');
    this.pianoKeys_.className = 'blocklyNotePianoKeys';
    this.piano_.append(header, this.pianoKeys_);
    return this.piano_;
  }

  updatePiano_() {
    if (!this.piano_) return;
    const value = Number(this.getValue());
    this.pianoTitle_.textContent = FieldNote.noteName(value) + ' (' + value + ')';
    this.pianoKeys_.replaceChildren();
    let whiteKeys = 0;
    for (let i = 0; i <= 12; i++) {
      const midi = this.octave_ + i;
      const black = FieldNote.NOTES[midi % 12].endsWith('_SHARP');
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'blocklyNotePianoKey ' + (black ? 'blocklyNotePianoBlack' : 'blocklyNotePianoWhite');
      // black keys sit between two white keys (width of a white key: 30px, of a black key: 20px)
      if (black) key.style.left = (whiteKeys * 30 - 10) + 'px';
      else whiteKeys++;
      if (midi === value) key.classList.add('blocklyNotePianoSelected');
      key.setAttribute('aria-label', FieldNote.noteName(midi) + ' (' + midi + ')');
      if (!black && midi % 12 === 0) key.textContent = FieldNote.noteName(midi) + '(' + midi + ')';
      key.disabled = midi < this.getMin() || midi > this.getMax();
      // the text input keeps the focus
      key.addEventListener('pointerdown', (event) => event.preventDefault());
      key.addEventListener('click', () => {
        this.setEditorValue_(midi);
        FieldNote.play(midi);
      });
      this.pianoKeys_.append(key);
    }
  }

  doValueUpdate_(value) {
    super.doValueUpdate_(value);
    this.updatePiano_();
  }
}

Blockly.fieldRegistry.register('field_note', FieldNote);
window.FieldNote = FieldNote;

Blockly.Css.register(`
.blocklyNotePiano { padding: 0 4px 4px; user-select: none; }
.blocklyNotePianoHeader { display: flex; align-items: center; justify-content: space-between; color: #fff; font-weight: bold; font-size: 16px; padding: 4px 0; }
.blocklyNotePianoHeader button { background: none; border: none; color: #fff; font-size: 18px; cursor: pointer; padding: 0 8px; }
.blocklyNotePianoKeys { position: relative; display: flex; }
.blocklyNotePianoKey { cursor: pointer; padding: 0; }
.blocklyNotePianoWhite { width: 30px; height: 90px; background: #fff; border: 1px solid #999; border-radius: 0 0 4px 4px; color: #555; font-size: 9px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 4px; }
.blocklyNotePianoBlack { position: absolute; top: 0; z-index: 1; width: 20px; height: 55px; background: #333; border: 1px solid #222; border-radius: 0 0 3px 3px; }
.blocklyNotePianoKey.blocklyNotePianoSelected { background: #b3d4fc; }
.blocklyNotePianoKey:disabled { opacity: 0.3; cursor: default; }
`);
