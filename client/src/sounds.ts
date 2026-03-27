// Web Audio API sound effects — no external libraries needed
let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function play(fn: (c: AudioContext) => void) {
  try { fn(getCtx()); } catch {}
}

// Typewriter click on correct keystroke
export function soundKeystroke() {
  play(c => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g); g.connect(c.destination);
    o.type = 'square';
    o.frequency.setValueAtTime(800, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(400, c.currentTime + 0.03);
    g.gain.setValueAtTime(0.06, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04);
    o.start(); o.stop(c.currentTime + 0.04);
  });
}

// Wrong key — low buzz
export function soundWrongKey() {
  play(c => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g); g.connect(c.destination);
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(120, c.currentTime);
    g.gain.setValueAtTime(0.08, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
    o.start(); o.stop(c.currentTime + 0.12);
  });
}

// Gunshot on word complete
export function soundGunshot(isCrit: boolean = false) {
  play(c => {
    // White noise burst
    const bufSize = c.sampleRate * 0.15;
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = isCrit ? 1200 : 800;
    filter.Q.value = 0.5;
    src.connect(filter); filter.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(isCrit ? 0.5 : 0.35, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + (isCrit ? 0.18 : 0.13));
    src.start(); src.stop(c.currentTime + 0.18);

    // Low thump underneath
    const o = c.createOscillator();
    const og = c.createGain();
    o.connect(og); og.connect(c.destination);
    o.type = 'sine';
    o.frequency.setValueAtTime(isCrit ? 120 : 80, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(30, c.currentTime + 0.1);
    og.gain.setValueAtTime(isCrit ? 0.4 : 0.25, c.currentTime);
    og.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.1);
    o.start(); o.stop(c.currentTime + 0.1);
  });
}

// Impact thud when taking damage
export function soundImpact(damage: number) {
  play(c => {
    const bufSize = c.sampleRate * 0.12;
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.3));
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 300 + damage * 2;
    src.connect(f); f.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(Math.min(0.5, 0.2 + damage * 0.003), c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);
    src.start(); src.stop(c.currentTime + 0.12);
  });
}

// Combo achieved — rising ping
export function soundCombo(level: number) {
  play(c => {
    const freqs = [523, 659, 784, 1047];
    freqs.slice(0, Math.min(level + 1, 4)).forEach((freq, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.connect(g); g.connect(c.destination);
      o.type = 'sine';
      o.frequency.value = freq;
      const t = c.currentTime + i * 0.08;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.start(t); o.stop(t + 0.2);
    });
  });
}

// B2B — sharp rising tone
export function soundB2B() {
  play(c => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g); g.connect(c.destination);
    o.type = 'sine';
    o.frequency.setValueAtTime(600, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(1200, c.currentTime + 0.15);
    g.gain.setValueAtTime(0.25, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
    o.start(); o.stop(c.currentTime + 0.2);
  });
}

// Victory fanfare
export function soundVictory() {
  play(c => {
    const notes = [523, 659, 784, 1047, 1318];
    notes.forEach((freq, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.connect(g); g.connect(c.destination);
      o.type = 'triangle';
      o.frequency.value = freq;
      const t = c.currentTime + i * 0.1;
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.start(t); o.stop(t + 0.3);
    });
  });
}

// Defeat — descending
export function soundDefeat() {
  play(c => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g); g.connect(c.destination);
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(400, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(100, c.currentTime + 0.6);
    g.gain.setValueAtTime(0.2, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.6);
    o.start(); o.stop(c.currentTime + 0.6);
  });
}

// Countdown beep
export function soundCountdown(isLast: boolean) {
  play(c => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g); g.connect(c.destination);
    o.type = 'sine';
    o.frequency.value = isLast ? 1047 : 523;
    g.gain.setValueAtTime(0.3, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + (isLast ? 0.4 : 0.15));
    o.start(); o.stop(c.currentTime + 0.4);
  });
}
