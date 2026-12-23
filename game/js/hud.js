// LANTERN ALLEY GP — one thin bottom strip only: lap,
// place, coins, drift-hold meter with hold seconds and
// tier, line readout (own oil +9, rival line penalty
// −8), held item, speed. No other panel anywhere.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var I = window.GGP_ITEMS;

  function strip(ctx, race) {
    var y = 640 - 48;
    ctx.fillStyle = "rgba(24,10,38,0.94)";
    ctx.fillRect(0, y, 1024, 48);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(0, y, 1024, 3);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = "900 23px system-ui, sans-serif";
    var p = race.karts[0];
    ctx.fillStyle = "#fffbeb";
    ctx.fillText("LAP " + Math.min(3, p.lap) + "/3", 16, y + 25);
    ctx.fillStyle = "#fde68a";
    ctx.fillText("P" + race.place, 122, y + 25);
    R.coin(ctx, 180, y + 24, 28);
    ctx.fillStyle = "#fffbeb";
    ctx.fillText("×" + p.coins, 198, y + 25);
    // drift-hold meter: hold the drift, seconds count
    // up, segments fill to the gold tier-3 release zone
    var drift = race.driftCharge || 0;
    var hold = race.driftHold || 0;
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillStyle = "#fda4af";
    ctx.fillText("HOLD " + hold.toFixed(1) + "s", 256, y + 25);
    for (var i = 0; i < 6; i++) {
      var lit = drift * 6 > i;
      ctx.fillStyle = lit
        ? (i >= 4 ? "#facc15" : i >= 2 ? "#fb923c" : "#f472b6")
        : "rgba(255,255,255,0.18)";
      R.rr(ctx, 352 + i * 22, y + 13, 18, 22, 5); ctx.fill();
    }
    ctx.font = "900 20px system-ui, sans-serif";
    if (drift >= 0.92) {
      ctx.fillStyle = "#facc15";
      ctx.fillText("TIER 3 +27", 492, y + 25);
    } else if (drift >= 0.66) {
      ctx.fillStyle = "#fb923c";
      ctx.fillText("TIER 2 +18", 492, y + 25);
    } else if (race.message) {
      ctx.fillStyle = "#f9a8d4";
      ctx.font = "900 16px system-ui, sans-serif";
      ctx.fillText(race.message, 492, y + 25);
    }
    // line readout: your gold line pays, Vex's magenta
    // line penalises — the cost of crossing, in the HUD
    var line = race.lineDelta || 0;
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillStyle = line < 0 ? "#f0abfc" : "#fbbf24";
    ctx.fillText(line < 0 ? "LINE −8" : line > 0 ? "LINE +9" : "LINE 0",
      612, y + 25);
    ctx.textAlign = "right";
    if (p.item !== null && p.item !== undefined) {
      var it = I.ITEMS[p.item];
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      R.rr(ctx, 1024 - 222, y + 7, 208, 34, 9); ctx.fill();
      ctx.font = "800 20px system-ui, sans-serif";
      ctx.fillStyle = it.hue;
      ctx.fillText(it.icon + " " + it.name, 1024 - 24, y + 25);
    }
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillStyle = "#fffbeb";
    ctx.fillText(Math.round(p.speedKmh || 0) + " km/h", 796, y + 25);
  }

  window.GGP_HUD = { strip: strip };
})();
