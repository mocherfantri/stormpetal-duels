// Procedural WebAudio: soft plucks for cards, a thud for combat, chimes for victory. No audio files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = null) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  select: () => tone(660, 0.08, 'triangle', 0.04),
  play: () => { tone(392, 0.12, 'triangle', 0.07); tone(587, 0.16, 'triangle', 0.06, 0.06); },
  spell: () => tone(880, 0.28, 'sine', 0.07, 0, 1320),
  hit: () => tone(140, 0.16, 'square', 0.05, 0, 70),
  death: () => tone(320, 0.3, 'sawtooth', 0.04, 0, 90),
  heal: () => { tone(523, 0.18, 'sine', 0.05); tone(784, 0.24, 'sine', 0.05, 0.1); },
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.08, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.07, i * 0.16)),
  turn: () => tone(494, 0.1, 'triangle', 0.045),
};
