// LANTERN ALLEY GP — one thin bottom strip only: lap,
// place, coins, segmented drift meter naming its tier
// (TIER 3 +27 LET GO), held item, speed. No top strip,
// no banner; the toll sign, oil lanes and standings
// tower carry the proof.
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
    ctx.font = "900 25px system-ui, sans-serif";
    var p = race.karts[0];
    ctx.fillStyle = "#fffbeb";
    ctx.fillText("LAP " + Math.min(3, p.lap) + "/3", 20, y + 25);
    ctx.fillStyle = "#fde68a";
    ctx.fillText("P" + race.place, 138, y + 25);
    R.coin(ctx, 212, y + 24, 30);
    ctx.fillStyle = "#fffbeb";
    ctx.fillText("×" + p.coins, 232, y + 25);
    // segmented drift meter: fills while drifting, the
    // release window is the gold zone — LET GO = boost.
    var drift = race.driftCharge || 0;
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillStyle = "#fda4af";
    ctx.fillText("DRIFT", 308, y + 25);
    for (var i = 0; i < 6; i++) {
      var lit = drift * 6 > i;
      ctx.fillStyle = lit
        ? (i >= 4 ? "#facc15" : i >= 2 ? "#fb923c" : "#f472b6")
        : "rgba(255,255,255,0.18)";
      R.rr(ctx, 372 + i * 28, y + 13, 23, 22, 5); ctx.fill();
    }
    // drift-release timing instrument: white tick marks the
    // tier-3 release window; fill past it, then let go.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(372 + 0.92 * 168 - 2, y + 8, 4, 32);
    ctx.beginPath();
    ctx.moveTo(372 + 0.92 * 168 - 7, y + 8);
    ctx.lineTo(372 + 0.92 * 168 + 7, y + 8);
    ctx.lineTo(372 + 0.92 * 168, y + 1);
    ctx.closePath(); ctx.fill();
    if (drift >= 0.92) {
      ctx.fillStyle = "#facc15";
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.fillText("TIER 3 +27", 548, y + 25);
    } else if (drift >= 0.66) {
      ctx.fillStyle = "#fb923c";
      ctx.font = "900 21px system-ui, sans-serif";
      ctx.fillText("TIER 2 +18", 548, y + 25);
    } else if (race.onOil) {
      ctx.fillStyle = "#fbbf24";
      ctx.font = "900 21px system-ui, sans-serif";
      ctx.fillText("OIL BOOST", 548, y + 25);
    } else if (race.message) {
      ctx.fillStyle = "#f9a8d4";
      ctx.font = "900 20px system-ui, sans-serif";
      ctx.fillText(race.message, 548, y + 25);
    }
    ctx.textAlign = "right";
    if (p.item !== null && p.item !== undefined) {
      var it = I.ITEMS[p.item];
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      R.rr(ctx, 1024 - 222, y + 7, 208, 34, 9); ctx.fill();
      ctx.font = "800 20px system-ui, sans-serif";
      ctx.fillStyle = it.hue;
      ctx.fillText(it.icon + " " + it.name, 1024 - 24, y + 25);
    }
    ctx.font = "900 26px system-ui, sans-serif";
    ctx.fillStyle = "#fffbeb";
    ctx.fillText(Math.round(p.speedKmh || 0) + " km/h", 1024 - 230, y + 25);
  }

  window.GGP_HUD = { strip: strip };
})();
