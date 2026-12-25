/**
 * ChristmasAudio — Procedural Web Audio API Music Box & Festive SFX
 * Zero external assets required.
 */
class ChristmasAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.isPlaying = false;
    this.timerId = null;
    this.noteIndex = 0;

    // Note frequency map (Hz)
    this.notes = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
      C6: 1046.50, D6: 1174.66, E6: 1318.51
    };

    // Gentle music-box arrangement: Jingle Bells + We Wish You a Merry Christmas
    this.melody = [
      // Jingle Bells chorus
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
      ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
      ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
      ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
      ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
      ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
      ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4],
      // Rest
      [null, 2],
      // We Wish You a Merry Christmas (music box motif)
      ['G4', 1], ['C5', 1], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5],
      ['A4', 1], ['A4', 1], ['A4', 1],
      ['D5', 1], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5],
      ['B4', 1], ['G4', 1], ['G4', 1],
      ['E5', 1], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5],
      ['C5', 1], ['A4', 1], ['G4', 0.5], ['G4', 0.5],
      ['A4', 1], ['D5', 1], ['B4', 1], ['C5', 3],
      [null, 2]
    ];

    this.bassNotes = ['C4', 'G4', 'F4', 'G4', 'A4', 'E4', 'F4', 'G4'];
    this.beatMs = 310;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  playTone(freq, duration = 0.6, type = 'sine', volume = 0.22, delay = 0) {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle crystalline harmonic for music-box sparkle
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(volume * 0.18, now);
    overGain.gain.exponentialRampToValueAtTime(0.0008, now + duration * 0.7);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.master);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  toggleMusic() {
    if (this.isPlaying) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  startMusic() {
    if (!this.ensureContext()) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this._scheduleNext();
  }

  stopMusic() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  _scheduleNext() {
    if (!this.isPlaying) return;
    const [noteName, beats] = this.melody[this.noteIndex % this.melody.length];
    if (noteName && this.notes[noteName]) {
      this.playTone(this.notes[noteName], Math.max(0.45, beats * 0.35), 'triangle', 0.2);
      if (this.noteIndex % 4 === 0) {
        const bass = this.bassNotes[(this.noteIndex / 4) % this.bassNotes.length | 0];
        this.playTone(this.notes[bass] * 0.5, 1.0, 'sine', 0.12);
      }
    }
    this.noteIndex = (this.noteIndex + 1) % this.melody.length;
    this.timerId = setTimeout(() => this._scheduleNext(), beats * this.beatMs);
  }

  // Interactive Sound Effects
  playOrnament() {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    const f = scale[Math.floor(Math.random() * scale.length)];
    this.playTone(f, 0.42, 'sine', 0.2);
    this.playTone(f * 1.5, 0.28, 'triangle', 0.09, 0.04);
  }

  playStarMagic() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    chord.forEach((f, i) => {
      this.playTone(f, 0.9, 'triangle', 0.16, i * 0.055);
    });
  }

  playGiftOpen() {
    this.playTone(587.33, 0.22, 'triangle', 0.18, 0);
    this.playTone(783.99, 0.26, 'triangle', 0.2, 0.07);
    this.playTone(1046.5, 0.5, 'sine', 0.22, 0.14);
  }

  playSnowman() {
    this.playTone(392, 0.16, 'sine', 0.18, 0);
    this.playTone(523.25, 0.25, 'sine', 0.18, 0.08);
  }

  playSwitch() {
    this.playTone(440, 0.14, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.18, 'sine', 0.12, 0.04);
  }

  playLantern() {
    this.playTone(392, 0.5, 'sine', 0.14, 0);
    this.playTone(493.88, 0.6, 'sine', 0.14, 0.1);
    this.playTone(587.33, 0.8, 'sine', 0.16, 0.2);
  }

  playSleigh() {
    // Sparkling sleigh bells jingle
    [1318.5, 1568, 1760, 2093, 1568, 1760].forEach((f, i) => {
      this.playTone(f, 0.2, 'sine', 0.09, i * 0.065);
    });
  }

  playFirework() {
    if (!this.ensureContext()) return;
    const now = this.ctx.currentTime;

    // Soft filtered noise burst for festive firework sparkle
    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.42);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    noise.start(now);

    // Subtle shimmer chime
    this.playTone(880 + Math.random() * 440, 0.35, 'sine', 0.08, 0.05);
  }
}

window.ChristmasAudio = ChristmasAudio;
