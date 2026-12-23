// TRIFORM GP — one legible HUD row: lap, place, form
// (yours vs gate, red -18 if wrong), gap to leader,
// drift bar with LET GO release timing, speed, item
// slot + last got.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var I = window.GGP_ITEMS;
  function strip(ctx, race) {
    var y = 640 - 48;
    ctx.fillStyle = "rgba(12,20,44,0.96)";
    ctx.fillRect(0, y, 1024, 48);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, y, 1024, 3);
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    var p = race.karts[0];
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("LAP " + Math.min(3, p.lap) + "/3", 14, y + 25);
    ctx.fillStyle = "#fde047";
    ctx.fillText("P" + race.place, 122, y + 25);
    var form = (p.form || "wheel").toUpperCase();
    var need = (race.neededForm || "wheel").toUpperCase();
    ctx.fillStyle = p.wrongForm ? "#dc2626" : "#0284c7";
    R.rr(ctx, 176, y + 7, 202, 34, 9); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(p.wrongForm
      ? form + " ≠ " + need + " −18" : form + " ✓ " + need,
      188, y + 25);
    var gap = race.comeback ? race.comeback.gapToLeader : 0;
    ctx.fillStyle = "#fda4af";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillText(race.place === 1 ? "LEADING"
      : gap.toFixed(1) + " TO 1ST", 390, y + 25);
    var drift = race.driftCharge || 0;
    ctx.fillStyle = drift >= 0.92 ? "#facc15" : "#e2e8f0";
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.fillText(drift >= 0.92 ? "LET GO!+27" : "LET GO 1.1s",
      520, y + 25);
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = drift * 6 > i
        ? (i >= 4 ? "#facc15" : i >= 2 ? "#fb923c" : "#f472b6")
        : "rgba(255,255,255,0.18)";
      R.rr(ctx, 646 + i * 22, y + 13, 18, 22, 5); ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(646 + 0.92 * 132 - 2, y + 8, 4, 32);
    ctx.textAlign = "right";
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(Math.round(p.speedKmh || 0) + " km/h", 880, y + 25);
    if (p.item !== null && p.item !== undefined) {
      var it = I.ITEMS[p.item];
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      R.rr(ctx, 888, y + 7, 126, 34, 9); ctx.fill();
      ctx.font = "800 18px system-ui, sans-serif";
      ctx.fillStyle = it.hue;
      ctx.fillText(it.icon + " " + it.name.split(" ")[0],
        1002, y + 25);
    }
  }
  window.GGP_HUD = { strip: strip };
})();
