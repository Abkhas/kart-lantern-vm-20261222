// SOUPBOUND GP — spacious one-row HUD: lap/place, form,
// gap to leader, drift LET GO timing + bar, speed,
// item slot + last-got feed. Large type, no crowding.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var I = window.GGP_ITEMS;
  function strip(ctx, race) {
    var y = 640 - 64;
    ctx.fillStyle = "rgba(12,20,44,0.97)";
    ctx.fillRect(0, y, 1024, 64);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, y, 1024, 4);
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    var p = race.karts[0];
    ctx.font = "900 28px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("LAP " + Math.min(3, p.lap) + "/3", 18, y + 33);
    ctx.fillStyle = "#fde047";
    ctx.fillText("P" + race.place, 150, y + 33);
    var form = (p.form || "wheel").toUpperCase();
    var need = (race.neededForm || "wheel").toUpperCase();
    ctx.fillStyle = p.wrongForm ? "#dc2626" : "#0284c7";
    R.rr(ctx, 208, y + 10, 168, 44, 11); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillText(p.wrongForm
      ? form + " ≠ " + need + " −18" : form + " ✓ RIGHT",
      220, y + 33);
    var onLine = !race.hotline || race.hotline.onLine;
    ctx.fillStyle = onLine ? "#ea580c" : "#dc2626";
    R.rr(ctx, 388, y + 10, 142, 44, 11); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(onLine ? "HOT LINE ✓" : "OFF LINE −6",
      402, y + 33);
    var gap = race.comeback ? race.comeback.gapToLeader : 0;
    ctx.fillStyle = "#fda4af";
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillText(race.place === 1 ? "LEADING"
      : gap.toFixed(1) + " TO 1ST", 542, y + 33);
    var drift = race.driftCharge || 0;
    ctx.fillStyle = drift >= 0.92 ? "#facc15" : "#e2e8f0";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillText(drift >= 0.92 ? "LET GO! +27" : "LET GO 1.1s",
      676, y + 33);
    for (var i = 0; i < 4; i++) {
      ctx.fillStyle = drift * 4 > i
        ? (i >= 3 ? "#facc15" : i >= 2 ? "#fb923c" : "#f472b6")
        : "rgba(255,255,255,0.18)";
      R.rr(ctx, 806 + i * 18, y + 18, 14, 28, 5); ctx.fill();
    }
    ctx.textAlign = "right";
    ctx.font = "900 26px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(Math.round(p.speedKmh || 0) + " km/h", 1006, y + 20);
    ctx.font = "800 19px system-ui, sans-serif";
    if (p.item !== null && p.item !== undefined) {
      var it = I.ITEMS[p.item];
      ctx.fillStyle = it.hue;
      ctx.fillText(it.icon + " " + it.name.split(" ")[0] +
        " · LAST " + (p.lastItem || "SOUP"), 1006, y + 48);
    }
  }
  window.GGP_HUD = { strip: strip };
})();
