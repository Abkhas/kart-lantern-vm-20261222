// LANTERN ALLEY GP — tiny WebAudio synth: no audio files, all beeps.
// Everything is lazy and guarded so the game runs silent where audio
// is blocked, and never throws in headless capture.
(function (global) {
  "use strict";
  var ctx = null, master = null, engineOsc = null, engineGain = null;

  function ensure() {
    if (ctx || typeof window === "undefined") return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.32;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ensure()) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(vol || 0.5, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* silent */ }
  }

  function noise(dur, vol, delay) {
    if (!ensure()) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var len = Math.floor(ctx.sampleRate * dur);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = ctx.createBufferSource(); src.buffer = buf;
      var g = ctx.createGain(); g.gain.value = vol || 0.4;
      src.connect(g); g.connect(master);
      src.start(t0);
    } catch (e) { /* silent */ }
  }

  var Sfx = {
    unlock: function () { if (ensure() && ctx.state === "suspended") ctx.resume(); },
    coin: function () { tone(1318, 0.09, "square", 0.18); tone(1760, 0.14, "square", 0.16, null, 0.06); },
    itemBox: function () { tone(660, 0.1, "triangle", 0.4, 990); tone(1320, 0.16, "triangle", 0.35, null, 0.09); },
    boost: function () { noise(0.45, 0.3); tone(220, 0.45, "sawtooth", 0.16, 880); },
    shield: function () { tone(523, 0.25, "sine", 0.4, 784); },
    shieldPop: function () { tone(1046, 0.2, "triangle", 0.45, 392); noise(0.15, 0.2); },
    spin: function () { tone(700, 0.55, "square", 0.28, 140); },
    firecracker: function () { noise(0.3, 0.5); tone(180, 0.25, "sawtooth", 0.3, 60); },
    tollPaid: function () {
      tone(988, 0.12, "square", 0.22); tone(1318, 0.12, "square", 0.22, null, 0.1);
      tone(1568, 0.3, "square", 0.24, null, 0.2);
    },
    tollDenied: function () { tone(196, 0.28, "square", 0.3, 147); },
    countdown: function (go) { tone(go ? 1046 : 523, go ? 0.5 : 0.18, "square", 0.35); },
    lap: function () { tone(784, 0.14, "triangle", 0.4); tone(1046, 0.22, "triangle", 0.4, null, 0.12); },
    finish: function () {
      var notes = [523, 659, 784, 1046, 1318];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.32, "triangle", 0.42, null, i * 0.14);
    },
    bump: function () { noise(0.08, 0.22); tone(120, 0.1, "sine", 0.4, 70); },
    // A soft putt-putt engine that follows player speed.
    engine: function (speedRatio, running) {
      if (!ensure()) return;
      try {
        if (!engineOsc) {
          engineOsc = ctx.createOscillator();
          engineGain = ctx.createGain();
          engineOsc.type = "sawtooth";
          engineGain.gain.value = 0;
          var filter = ctx.createBiquadFilter();
          filter.type = "lowpass"; filter.frequency.value = 420;
          engineOsc.connect(filter); filter.connect(engineGain);
          engineGain.connect(master);
          engineOsc.start();
        }
        var t = ctx.currentTime;
        engineOsc.frequency.setTargetAtTime(52 + speedRatio * 118, t, 0.08);
        engineGain.gain.setTargetAtTime(running ? 0.045 + speedRatio * 0.05 : 0, t, 0.12);
      } catch (e) { /* silent */ }
    }
  };

  global.LAGP = global.LAGP || {};
  global.LAGP.Sfx = Sfx;
  if (typeof module !== "undefined" && module.exports) module.exports = Sfx;
})(typeof window !== "undefined" ? window : globalThis);
