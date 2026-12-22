// audio.js — one job: tiny WebAudio sound, no files. Engine hum that follows
// speed, coin chimes, drift-tier pitch, item pops and a finish fanfare.

let ctx = null;
let osc = null;
let gain = null;
let muted = false;

export function startAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    osc = ctx.createOscillator();
    gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 70;
    gain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start();
  } catch (err) {
    ctx = null; // silent play is fine
  }
}

export function engine(speed, racing, boosting) {
  if (!ctx || !osc) return;
  osc.frequency.value = 62 + Math.abs(speed) * 0.42 + (boosting ? 46 : 0);
  gain.gain.value = muted || !racing
    ? 0
    : 0.016 + Math.min(0.03, Math.abs(speed) / 9000);
}

export function beep(freq = 660, dur = 0.12, type = 'sine', vol = 0.06) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + dur);
}

export function coinChime(count) {
  // Pitch climbs as the toll fund fills; the eighth coin rings the bell.
  beep(count >= 8 ? 1760 : 1180 + count * 60, count >= 8 ? 0.3 : 0.09,
       'sine', 0.05);
}

export function fanfare() {
  [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => beep(f, 0.28, 'triangle', 0.08), i * 150));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
