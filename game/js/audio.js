// LANTERN ALLEY GP — tiny WebAudio synth, no audio files.
// Lazy and guarded: silent where audio is blocked, never
// throws in headless capture.
(function () {
  "use strict";
  var ctx = null;
  function ac() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, vol, slide) {
    var a = ac(); if (!a) return;
    try {
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, a.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(
        Math.max(40, freq + slide), a.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.06, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
      o.connect(g); g.connect(a.destination);
      o.start(); o.stop(a.currentTime + dur);
    } catch (e) { /* silent */ }
  }
  window.GGP_AUDIO = {
    draft: function () { tone(520, 0.35, "sawtooth", 0.035, 420); },
    block: function () { tone(180, 0.25, "square", 0.05, -90); },
    spin: function () { tone(700, 0.5, "triangle", 0.06, -560); },
    item: function () { tone(880, 0.18, "sine", 0.06, 330); },
    coin: function () { tone(1320, 0.12, "sine", 0.045, 220); },
    lap: function () { tone(660, 0.3, "triangle", 0.06, 220); },
    finish: function () {
      tone(523, 0.4, "triangle", 0.07);
      setTimeout(function () { tone(784, 0.5, "triangle", 0.07); }, 160);
    }
  };
})();
