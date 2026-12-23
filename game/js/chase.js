// LANTERN ALLEY GP (kart32 live) — every shot is a live
// gameplay frame on the road: no title card, no promo
// text, no giant overlapping the racing line. Cover is
// mid-race: pack ahead, shortcut mouth glowing at the
// right kerb, leader spun on your soup, hero foreground.
// Small row: grid -> shortcut/comeback -> 1ST finish,
// all large and legible. HUD strip is hud.js.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var K = window.GGP_KARTS.ROSTER;

  function text(ctx, s, x, y, size, colour) {
    ctx.font = "900 " + size + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(3, size / 10);
    ctx.strokeStyle = "rgba(30,10,50,0.85)";
    ctx.strokeText(s, x, y);
    ctx.fillStyle = colour; ctx.fillText(s, x, y);
  }
  function roadKart(ctx, idx, lane, depth, opts) {
    var p = R.project(lane, depth);
    var w = 300 * p.scale + 40;
    R.shadow(ctx, p.x, p.y + 8, w);
    R.kart(ctx, K[idx], p.x, p.y - w * 0.18, w, opts || {});
    return p;
  }
  function dust(ctx, x, y, w) {
    ctx.fillStyle = "rgba(254,243,199,0.85)";
    for (var i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(x - w * 0.42 - i * w * 0.05,
        y - (i % 3) * w * 0.05, w * (0.045 + (i % 4) * 0.016),
        0, 7);
      ctx.fill();
    }
  }
  // Glowing shortcut mouth cut into the right kerb.
  function shortcutMouth(ctx, lane, depth) {
    var p = R.project(lane, depth);
    var w = 300 * p.scale, h = 190 * p.scale;
    var g = ctx.createRadialGradient(p.x, p.y - h / 2, 10,
      p.x, p.y - h / 2, w);
    g.addColorStop(0, "rgba(253,224,71,0.95)");
    g.addColorStop(0.55, "rgba(245,158,11,0.55)");
    g.addColorStop(1, "rgba(245,158,11,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y - h / 2, w, h, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#292524";
    ctx.beginPath();
    ctx.moveTo(p.x - w * 0.42, p.y);
    ctx.lineTo(p.x - w * 0.42, p.y - h * 0.55);
    ctx.quadraticCurveTo(p.x, p.y - h * 1.25,
      p.x + w * 0.42, p.y - h * 0.55);
    ctx.lineTo(p.x + w * 0.42, p.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 7 * p.scale + 2;
    ctx.stroke();
    ctx.lineCap = "round";
    for (var i = 0; i < 3; i++) {
      var cx = p.x - w * 0.22 + i * w * 0.22;
      ctx.lineWidth = 9 * p.scale + 2;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.07, p.y - h * 0.62);
      ctx.lineTo(cx + w * 0.05, p.y - h * 0.42);
      ctx.lineTo(cx - w * 0.07, p.y - h * 0.22);
      ctx.stroke();
    }
    return p;
  }
  function itemRow(ctx, depth) {
    [-0.55, 0, 0.55].forEach(function (lane, i) {
      var p = R.project(lane, depth);
      R.itemBox(ctx, p.x, p.y - 60 * p.scale, 54 * p.scale + 14,
        i * 1.3);
    });
  }

  // SHOT 1 COVER — live lap-3 gameplay, full frame.
  function cover(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { oil: false }); R.stalls(ctx, t);
    shortcutMouth(ctx, 1.06, 0.40);
    itemRow(ctx, 0.84);
    roadKart(ctx, 10, -0.55, 0.88, {});
    roadKart(ctx, 7, 0.45, 0.84, {});
    roadKart(ctx, 4, 0.02, 0.76, {});
    var lp = R.project(-0.68, 0.56);
    R.soupPool(ctx, lp.x, lp.y + 6, 200);
    roadKart(ctx, 2, -0.68, 0.56, { spin: 0.85 });
    R.driftStars(ctx, lp.x, lp.y - 115, 180, t);
    var vp = roadKart(ctx, 1, 0.30, 0.42, { lean: 0.04, flame: true });
    dust(ctx, vp.x, vp.y, 200);
    var hp = roadKart(ctx, 0, -0.30, 0.08,
      { lean: -0.06, flame: true });
    dust(ctx, hp.x, hp.y, 320);
    R.driftStars(ctx, hp.x, hp.y - 170, 300, t);
    R.sign(ctx, 668, 128, 342, [
      { text: "SHORTCUT FOUND!", size: 34, colour: "#047857" },
      { text: "HIDDEN · SAVES 1.9s", size: 27, colour: "#92400e" }
    ], 46);
    R.minimap(ctx, 18, 118, 188, 132);
  }

  // SHOT 2 GRID — all 16 on the road, countdown lit.
  function grid(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { checker: 0.04, oil: false });
    R.stalls(ctx, t);
    R.gantry(ctx, [{ text: "START · ALL 16 IN", size: 30,
      colour: "#fde68a" }]);
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.80, -0.27, 0.27, 0.80];
    var depths = [0.68, 0.52, 0.34, 0.12];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      roadKart(ctx, idx, lanes[col], depths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
    });
    R.countdownLights(ctx, 412, 252, 2, 0.95);
  }

  // SHOT 3 COMEBACK — live pass past spun leader.
  function comeback(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { oil: false }); R.stalls(ctx, t);
    shortcutMouth(ctx, 1.02, 0.72);
    itemRow(ctx, 0.62);
    roadKart(ctx, 10, 0.35, 0.88, {});
    roadKart(ctx, 4, -0.30, 0.80, {});
    var lp = R.project(0.08, 0.55);
    R.soupPool(ctx, lp.x, lp.y + 6, 210);
    roadKart(ctx, 2, 0.08, 0.55, { spin: 0.9 });
    R.driftStars(ctx, lp.x, lp.y - 120, 180, t);
    roadKart(ctx, 1, -0.68, 0.34, { lean: 0.05 });
    var hp = roadKart(ctx, 0, 0.38, 0.12,
      { lean: -0.05, flame: true });
    dust(ctx, hp.x, hp.y, 320);
    R.sign(ctx, 30, 128, 360, [
      { text: "LEADER SPUN!", size: 38, colour: "#dc2626" },
      { text: "YOUR SOUP · PASS NOW", size: 27, colour: "#92400e" }
    ], 46);
    R.minimap(ctx, 818, 118, 188, 132);
  }

  // SHOT 4 FINISH — live crossing, hero first.
  function finish(ctx, t) {
    R.sky(ctx, t);
    R.road(ctx, t, { checker: 0.30, oil: false });
    R.stalls(ctx, t);
    R.gantry(ctx, [{ text: "★ FINISH ★", size: 32,
      colour: "#fde68a" }]);
    var confCols = ["#ef4444", "#f59e0b", "#22c55e",
      "#3b82f6", "#ec4899", "#2dd4bf"];
    for (var ci = 0; ci < 80; ci++) {
      ctx.fillStyle = confCols[ci % 6];
      ctx.save();
      ctx.translate(70 + (ci * 137) % 900, 200 + (ci * 89) % 320);
      ctx.rotate(ci * 0.7); ctx.fillRect(-8, -3, 16, 7);
      ctx.restore();
    }
    roadKart(ctx, 10, -0.45, 0.84, {});
    roadKart(ctx, 4, 0.40, 0.78, {});
    roadKart(ctx, 2, -0.55, 0.58, { lean: 0.04 });
    roadKart(ctx, 1, 0.58, 0.50, { lean: -0.04, flame: true });
    var hp = roadKart(ctx, 0, 0.02, 0.16,
      { lean: -0.03, flame: true });
    dust(ctx, hp.x, hp.y, 300);
    R.driftStars(ctx, hp.x, hp.y - 180, 300, t);
    text(ctx, "★ 1ST PLACE ★", 512, 228, 66, "#fde047");
    text(ctx, "WON BY 1.4s", 512, 282, 36, "#ffffff");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
