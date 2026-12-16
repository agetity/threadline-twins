// Threadline Twins — tiny WebAudio synth. No audio files, no network.
// Sounds are short oscillator chimes; M toggles mute. The context is created
// lazily on the first user gesture so browsers never block it.

export class ChimeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) this.ctx = new AC();
  }

  tone(freq, at, dur, type = 'sine', gain = 0.12) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  find(chain = 0) {
    this.ensure();
    const base = 660 + Math.min(chain, 5) * 60;
    this.tone(base, 0, 0.16, 'triangle');
    this.tone(base * 1.5, 0.07, 0.2, 'triangle');
  }

  follow(chain = 1) {
    this.ensure();
    const base = 720 + Math.min(chain, 5) * 70;
    this.tone(base, 0, 0.14, 'triangle');
    this.tone(base * 1.25, 0.06, 0.14, 'triangle');
    this.tone(base * 1.5, 0.12, 0.24, 'sine', 0.14);
  }

  snap() {
    this.ensure();
    this.tone(220, 0, 0.18, 'sawtooth', 0.07);
    this.tone(147, 0.08, 0.26, 'sawtooth', 0.07);
  }

  hint() {
    this.ensure();
    this.tone(1046, 0, 0.12, 'sine', 0.08);
    this.tone(1046, 0.16, 0.12, 'sine', 0.08);
  }

  clear() {
    this.ensure();
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, i * 0.1, 0.3, 'triangle', 0.12));
  }

  lose() {
    this.ensure();
    [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.16, 0.34, 'triangle', 0.1));
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
