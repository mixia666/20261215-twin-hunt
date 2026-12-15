// Twin Hunt — tiny WebAudio chimes, no audio files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensureAudio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  o.connect(g).connect(ac.destination);
  o.start(ac.currentTime + at); o.stop(ac.currentTime + at + dur + 0.02);
}
export const sfx = {
  found(streak) { const base = 620 + Math.min(streak, 8) * 55; tone(base, 0, 0.16); tone(base * 1.5, 0.07, 0.22); },
  wrong() { tone(180, 0, 0.18, 'triangle', 0.1); tone(140, 0.08, 0.2, 'triangle', 0.08); },
  hint() { tone(980, 0, 0.14); tone(1240, 0.1, 0.18); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.32)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.09)); },
  click() { tone(740, 0, 0.06, 'sine', 0.05); },
};
