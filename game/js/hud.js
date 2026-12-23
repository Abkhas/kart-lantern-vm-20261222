// LANTERN ALLEY GP — BREAKWALL instruments, bottom
// strip ONLY, clean and separated like a dashboard:
// minimap (brick walls marked, your gold cut line drawn),
// lap/place, SOUP item slot with bowl icon, segmented
// drift bar, gap to leader. Nothing else on screen.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var I = window.GGP_ITEMS;

  function box(ctx, x, y, w, h) {
    ctx.fillStyle = "rgba(255,251,235,0.97)";
    R.rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3;
    R.rr(ctx, x, y, w, h, 10); ctx.stroke();
  }
  function label(ctx, text, x, y, size, colour, align) {
    ctx.font = "900 " + size + "px system-ui, sans-serif";
    ctx.fillStyle = colour; ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }

  // Minimap inside the strip: loop, 3 brick walls (red
  // squares), gold cut chord where a wall is broken,
  // kart dots, labels WALL / CUT.
  function minimap(ctx, x, y, w, h, race) {
    box(ctx, x, y, w, h);
    var cx = x + w / 2, cy = y + h / 2 + 2;
    function pt(a, rad) {
      return [cx + Math.cos(a) * w * 0.38 * rad,
              cy + Math.sin(a) * h * 0.20 * rad];
    }
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (var i = 0; i <= 40; i++) {
      var a = i / 40 * Math.PI * 2;
      var p = pt(a, 1 + 0.06 * Math.sin(a * 2));
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    var bw = race.breakwall || { walls: {} };
    var wallAngles = [0.5, 2.6, 4.7];
    wallAngles.forEach(function (wa, wi) {
      var p1 = pt(wa, 1), p2 = pt(wa + 0.8, 0.52);
      var broken = wi === 0 ||
        Object.keys(bw.walls).length > wi;
      if (broken) {
        ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      }
      ctx.fillStyle = broken ? "#f59e0b" : "#dc2626";
      ctx.fillRect(p1[0] - 7, p1[1] - 7, 14, 14);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      ctx.strokeRect(p1[0] - 7, p1[1] - 7, 14, 14);
    });
    [["#ef4444", 5.7, 8], ["#ec4899", 6.0, 7],
     ["#14b8a6", 1.4, 6], ["#84cc16", 3.6, 6]].forEach(
      function (d) {
        var p = pt(d[1], 1);
        ctx.fillStyle = d[0];
        ctx.beginPath(); ctx.arc(p[0], p[1], d[2], 0, 7); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
      });
    label(ctx, "CUT OPEN", cx, y + 13, 14, "#b45309");
    label(ctx, "72 WALLS", cx, y + h - 12, 13, "#78716c");
  }

  function soupIcon(ctx, x, y, s) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, s, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.ellipse(x, y + 1, s * 0.9, s * 0.26, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#a8a29e"; ctx.lineWidth = 3;
    ctx.lineCap = "round";
    [-0.35, 0.3].forEach(function (f) {
      ctx.beginPath();
      ctx.moveTo(x + f * s, y - s * 0.35);
      ctx.quadraticCurveTo(x + f * s - 4, y - s * 0.8,
        x + f * s + 3, y - s * 1.15);
      ctx.stroke();
    });
  }

  function strip(ctx, race) {
    var y = 640 - 92, h = 92;
    ctx.fillStyle = "rgba(15,23,42,0.96)";
    ctx.fillRect(0, y, 1024, h);
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(0, y, 1024, 4);
    var p = race.karts[0];
    minimap(ctx, 10, y + 8, 196, 76, race);
    // lap / place
    box(ctx, 218, y + 8, 128, 76);
    label(ctx, "LAP " + Math.min(3, p.lap) + "/3",
      282, y + 30, 26, "#292524");
    label(ctx, "P" + race.place, 282, y + 64, 30, "#dc2626");
    // item slot: soup bowl icon + name
    box(ctx, 358, y + 8, 168, 76);
    label(ctx, "ITEM", 442, y + 20, 14, "#78716c");
    if (p.item !== null && p.item !== undefined) {
      var it = I.ITEMS[p.item];
      if (it.effect === "slick") soupIcon(ctx, 398, y + 56, 24);
      else label(ctx, it.icon, 398, y + 54, 34, "#d97706");
      var nm = it.name.toUpperCase().replace(" SLICK", "");
      label(ctx, nm, 468, y + 54, nm.length > 7 ? 19 : 24,
        "#292524");
    } else {
      label(ctx, "—", 442, y + 54, 28, "#a8a29e");
    }
    // segmented drift bar
    box(ctx, 538, y + 8, 238, 76);
    label(ctx, "DRIFT", 575, y + 22, 15, "#78716c");
    var drift = race.driftCharge || 0;
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = drift * 6 > i
        ? (i >= 4 ? "#f59e0b" : i >= 2 ? "#fb923c" : "#f472b6")
        : "#e7e5e4";
      R.rr(ctx, 552 + i * 36, y + 34, 30, 26, 6); ctx.fill();
    }
    label(ctx, drift >= 0.92 ? "TIER 3 +27" :
      drift >= 0.66 ? "TIER 2 +18" : "TIER 1 +9",
      716, y + 22, 17, "#b45309");
    // gap to leader
    box(ctx, 788, y + 8, 148, 76);
    label(ctx, "GAP TO 1ST", 862, y + 22, 14, "#78716c");
    var gap = race.gapDisplay !== undefined && race.gapDisplay !== null
      ? race.gapDisplay
      : (race.comeback ? race.comeback.gapToLeader : 0);
    label(ctx, race.place === 1 ? "LEADING" :
      "-" + Number(gap).toFixed(1) + "s",
      862, y + 56, 30, "#0f766e");
    // speed, small, separated
    label(ctx, Math.round(p.speedKmh || 0) + "",
      980, y + 38, 30, "#fffbeb");
    label(ctx, "km/h", 980, y + 66, 15, "#fde68a");
  }

  window.GGP_HUD = { strip: strip, minimap: minimap };
})();
