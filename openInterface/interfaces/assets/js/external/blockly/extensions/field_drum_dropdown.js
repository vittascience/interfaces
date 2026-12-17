/**
 * @fileoverview Field "field_drum_dropdown": grid dropdown of drum sounds, the sound plays in the browser when an option is
 * chosen (needs the field_grid_dropdown plugin of Blockly). The sounds are synthesized (no audio file), their names are the
 * option values: snare, bass-drum, side-stick, crash-cymbal, open-hi-hat, closed-hi-hat, tambourine,
 * hand-clap, claves. Other values are silent. FieldDrumDropdown.play() is also used by the simulators (same sound).
 */
if (window.FieldGridDropdown) {
  class FieldDrumDropdown extends FieldGridDropdown {
    // hit: [source ('noise' or an oscillator type), frequency, end frequency, filter type, filter frequency, duration (s), start (s)]
    static DRUMS = {
      'snare': [['noise', 0, 0, 'highpass', 1000, 0.2], ['triangle', 180, 120, null, 0, 0.1]],
      'bass-drum': [['sine', 150, 45, null, 0, 0.4]],
      'side-stick': [['square', 800, 600, 'bandpass', 1500, 0.05], ['noise', 0, 0, 'bandpass', 2500, 0.03]],
      'crash-cymbal': [['noise', 0, 0, 'highpass', 5000, 1.5]],
      'open-hi-hat': [['noise', 0, 0, 'highpass', 7000, 0.4]],
      'closed-hi-hat': [['noise', 0, 0, 'highpass', 7000, 0.05]],
      'tambourine': [['noise', 0, 0, 'bandpass', 6000, 0.08], ['noise', 0, 0, 'bandpass', 7000, 0.25, 0.04]],
      'hand-clap': [0, 0.012, 0.024].map((start) => ['noise', 0, 0, 'bandpass', 1200, start ? 0.03 : 0.2, start]),
      'claves': [['sine', 2500, 2500, null, 0, 0.06]],
    };

    // audio: AudioContext of the caller (ex: simulator), volume: gain at the start of each hit
    static play(name, audio, volume = 0.5) {
      const hits = FieldDrumDropdown.DRUMS[name];
      if (!hits) return;
      audio ??= FieldDrumDropdown.audio ??= new AudioContext();
      for (const [source, frequency, endFrequency, filterType, filterFrequency, duration, start = 0] of hits) {
        const t = audio.currentTime + start;
        let node;
        if (source === 'noise') {
          const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duration), audio.sampleRate);
          buffer.getChannelData(0).forEach((_, i, data) => data[i] = Math.random() * 2 - 1);
          node = audio.createBufferSource();
          node.buffer = buffer;
        } else {
          node = audio.createOscillator();
          node.type = source;
          node.frequency.setValueAtTime(frequency, t);
          node.frequency.exponentialRampToValueAtTime(endFrequency, t + duration);
        }
        const gain = audio.createGain();
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        let output = node;
        if (filterType) {
          const filter = audio.createBiquadFilter();
          filter.type = filterType;
          filter.frequency.value = filterFrequency;
          output = output.connect(filter);
        }
        output.connect(gain).connect(audio.destination);
        node.start(t);
        node.stop(t + duration);
      }
    }

    // projects saved with "tamourine" (former CyberPi value, no sound on the board): tambourine
    doClassValidation_(value) {
      return super.doClassValidation_(value === 'tamourine' ? 'tambourine' : value);
    }

    showEditor_(e) {
      super.showEditor_(e);
      const options = this.getOptions(false);
      Blockly.DropDownDiv.getContentDiv().querySelectorAll('.blocklyFieldGridItem').forEach((item, i) => {
        item.addEventListener('pointerdown', () => FieldDrumDropdown.play(options[i]?.[1]));
      });
    }
  }
  Blockly.fieldRegistry.register('field_drum_dropdown', FieldDrumDropdown);
  window.FieldDrumDropdown = FieldDrumDropdown;
}
