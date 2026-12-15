// Tiny WebAudio synth for Lantern Harbor: chimes, thuds and a win arpeggio.
// No audio files, created lazily on the first user gesture.

let audioCtx = null;
let muted = false;

function ensureContext() {
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, startAt, duration, type, gainPeak, slideTo) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startAt;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playFindChime(combo) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.28, 'sine', 0.22);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.18);
  tone(base * 2, 0.14, 0.4, 'triangle', 0.12);
}

export function playWrongThud() {
  tone(150, 0, 0.22, 'triangle', 0.25, 82);
  tone(96, 0.02, 0.26, 'sine', 0.2, 64);
}

export function playHintSparkle() {
  tone(1180, 0, 0.18, 'sine', 0.12);
  tone(1560, 0.09, 0.22, 'sine', 0.1);
  tone(2090, 0.18, 0.3, 'sine', 0.08);
}

export function playLevelFanfare() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.42, 'triangle', 0.2));
  tone(1318, 0.55, 0.7, 'sine', 0.16);
}

export function playGameFanfare() {
  [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((freq, i) =>
    tone(freq, i * 0.14, 0.5, 'triangle', 0.2));
}

export function playTimeWarning() {
  tone(880, 0, 0.14, 'square', 0.06);
  tone(880, 0.2, 0.14, 'square', 0.06);
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}
