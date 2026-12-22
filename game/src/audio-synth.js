// Tiny WebAudio synth: clicks, gravity whoosh, lock clunks, win chime. No audio files.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio is optional */ }
}
export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.05),
  gravity: () => tone(300, 0.45, 'sine', 0.1, -220),
  pickup: () => { tone(880, 0.1, 'triangle', 0.07); setTimeout(() => tone(1320, 0.12, 'triangle', 0.06), 70); },
  lock: () => tone(180, 0.18, 'square', 0.06),
  unlock: () => { tone(520, 0.12, 'triangle', 0.08); setTimeout(() => tone(780, 0.16, 'triangle', 0.08), 90); },
  wrong: () => tone(160, 0.2, 'sawtooth', 0.05),
  star: () => [1046, 1318, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'sine', 0.07), i * 80)),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 140)),
};
