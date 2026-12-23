// MAGNET PIER GP — tiny WebAudio synth, no audio files.
// Lazy and guarded: silent where audio is blocked, never
// throws in headless capture.
(function () {
  "use strict";
  var ctx = null;
  function ensure() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, gain, slide) {
    var ac = ensure();
    if (!ac) return;
    try {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, ac.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, ac.currentTime + dur);
      g.gain.setValueAtTime(gain || 0.08, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + dur);
    } catch (e) { /* silent */ }
  }
  window.MPGP_AUDIO = {
    coin: function () { tone(1320, 0.12, "square", 0.04, 1760); },
    latch: function () { tone(220, 0.18, "square", 0.07, 90); tone(880, 0.1, "triangle", 0.05); },
    cutGreen: function () { tone(520, 0.35, "sawtooth", 0.05, 1240); },
    cutRed: function () { tone(300, 0.4, "sawtooth", 0.07, 70); },
    item: function () { tone(740, 0.14, "triangle", 0.06, 1180); },
    spin: function () { tone(900, 0.45, "sine", 0.06, 180); },
    finish: function () {
      [523, 659, 784, 1046].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.32, "triangle", 0.08); }, i * 140);
      });
    }
  };
})();
