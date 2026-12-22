// Tiny WebAudio sound effects: clicks, thunks, chimes and lock clunks.
// No audio files, everything is synthesised so the game stays offline.
let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when, slideTo) {
  const c = ensureContext();
  if (!c) return;
  const t = c.currentTime + (when || 0);
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain || 0.12, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain, when, lowpass) {
  const c = ensureContext();
  if (!c) return;
  const t = c.currentTime + (when || 0);
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 900;
  const amp = c.createGain();
  amp.gain.setValueAtTime(gain || 0.15, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(c.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(1400, 0.05, 'square', 0.03); noiseBurst(0.03, 0.05, 0, 3000); },
  page() { noiseBurst(0.18, 0.08, 0, 1600); },
  thunk() { tone(110, 0.16, 'sine', 0.22, 0, 55); noiseBurst(0.08, 0.1, 0, 500); },
  keyPickup() { tone(2093, 0.12, 'triangle', 0.1); tone(2637, 0.18, 'triangle', 0.08, 0.07); },
  beep() { tone(880, 0.09, 'square', 0.05); },
  denied() { tone(196, 0.22, 'sawtooth', 0.07); tone(185, 0.3, 'sawtooth', 0.07, 0.16); },
  dialTick() { noiseBurst(0.025, 0.09, 0, 4200); tone(1900, 0.03, 'square', 0.025); },
  unlock() {
    noiseBurst(0.06, 0.16, 0, 2400);
    tone(660, 0.14, 'triangle', 0.12, 0.05);
    tone(990, 0.22, 'triangle', 0.12, 0.16);
    tone(1320, 0.3, 'sine', 0.08, 0.27);
  },
  chain() { for (let i = 0; i < 5; i++) noiseBurst(0.05, 0.1, i * 0.07, 5200); },
  chime() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.7, 'sine', 0.1, i * 0.18));
  },
  creak() { tone(90, 0.9, 'sawtooth', 0.045, 0, 150); noiseBurst(0.7, 0.035, 0.1, 700); },
  win() {
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.85, 'triangle', 0.11, i * 0.16));
  },
};
