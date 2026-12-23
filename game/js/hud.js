// KART34 slim HUD: lap/place, hot-line state, gap,
// drift LET GO + bar, item, speed. Edges only, large.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var I = window.GGP_ITEMS;
  function strip(ctx, race) {
    var y = 640 - 58;
    ctx.fillStyle = "rgba(12,20,44,0.96)";
    ctx.fillRect(0, y, 1024, 58);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(0, y, 1024, 4);
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    var p = race.karts[0];
    ctx.font = "900 27px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("LAP " + Math.min(3, p.lap) + "/3", 18, y + 30);
    ctx.fillStyle = "#fde047";
    ctx.fillText("P" + race.place, 148, y + 30);
    var onLine = !race.hotline || race.hotline.onLine;
    ctx.fillStyle = onLine ? "#ea580c" : "#dc2626";
    R.rr(ctx, 212, y + 9, 154, 40, 10); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(onLine ? "HOT LINE ✓" : "OFF LINE −6",
      228, y + 30);
    var gap = race.comeback ? race.comeback.gapToLeader : 0;
    ctx.fillStyle = "#fda4af";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText(race.place === 1 ? "LEADING"
      : gap.toFixed(1) + " TO 1ST", 392, y + 30);
    var drift = race.driftCharge || 0;
    ctx.fillStyle = drift >= 0.92 ? "#facc15" : "#e2e8f0";
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillText(drift >= 0.92 ? "LET GO! +27" : "LET GO 1.1s",
      552, y + 30);
    for (var i = 0; i < 4; i++) {
      ctx.fillStyle = drift * 4 > i
        ? (i >= 3 ? "#facc15" : i >= 2 ? "#fb923c" : "#f472b6")
        : "rgba(255,255,255,0.18)";
      R.rr(ctx, 706 + i * 19, y + 15, 15, 28, 5); ctx.fill();
    }
    ctx.textAlign = "right";
    if (p.item !== null && p.item !== undefined) {
      var it = I.ITEMS[p.item];
      ctx.fillStyle = it.hue;
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.fillText(it.icon + " " + it.name.split(" ")[0].split("-")[0].toUpperCase(),
        884, y + 30);
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 25px system-ui, sans-serif";
    ctx.fillText(Math.round(p.speedKmh || 0) + " km/h",
      1006, y + 30);
  }
  window.GGP_HUD = { strip: strip };
})();
