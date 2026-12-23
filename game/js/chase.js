// LANTERN ALLEY GP (kart34 declutter) — radical clean:
// track dominant, karts spread and distinct, standings
// a TINY corner chip, HUD edges only, HOT LINE painted
// on the road, one item box, minimap named small.
// Cover: lap-3 leader spun left, hero on hot line.
// Small row: grid -> leader spun pass -> 1ST finish.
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
    var w = 252 * p.scale + 34;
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
  // Tiny corner standings chip (kart34): gaps still
  // readable, track centre stays clear.
  function standings(ctx, x, y, title, rows, footer) {
    R.miniTower(ctx, x, y, title, rows.map(function (r) {
      return { text: r[0], colour: K[r[1]].oil, hot: !!r[2] };
    }), footer);
  }

  // SHOT 1 COVER — clean lap-3: five karts spread wide,
  // leader spun far left, hero low-centre on hot line.
  function cover(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { oil: false }); R.stalls(ctx, t);
    R.hotLine(ctx, 0.12);
    shortcutMouth(ctx, 1.08, 0.62);
    roadKart(ctx, 7, 0.55, 0.86, {});
    roadKart(ctx, 4, -0.15, 0.78, {});
    var lp = R.project(-0.72, 0.52);
    R.soupPool(ctx, lp.x, lp.y + 6, 170);
    roadKart(ctx, 2, -0.72, 0.52, { spin: 0.85 });
    R.driftStars(ctx, lp.x, lp.y - 96, 150, t);
    var vp = roadKart(ctx, 1, 0.85, 0.58, { lean: 0.04, flame: true });
    dust(ctx, vp.x, vp.y, 170);
    var hp = roadKart(ctx, 0, R.idealLane(0.16, 0.12), 0.16,
      { lean: -0.06, flame: true });
    dust(ctx, hp.x, hp.y, 260);
    R.roadPaint(ctx, 330, 556, "HOT LINE −6 OFF IT", 34,
      "#fff7ed", -0.04);
    standings(ctx, 14, 84, "LAP 3/3", [
      ["1 MOCHI SPUN +6s", 2],
      ["2 YOU +0.3", 0, true],
      ["3 VEX +1.1", 1]
    ], "24 CIRCUITS · 72 CUTS");
    R.minimap(ctx, 862, 84, 148, 104);
  }

  // SHOT 2 GRID — all 16, countdown LARGE.
  function grid(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { checker: 0.04, oil: false });
    R.stalls(ctx, t);
    R.hotLine(ctx, 0.0);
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
    R.countdownLights(ctx, 512, 216, 2, 1.15);
    text(ctx, "3 · 2 · 1 · GO — ALL 16", 512, 316, 32,
      "#ffffff");
  }

  // SHOT 3 LEADER SPUN — pass now, clean frame.
  function comeback(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { oil: false }); R.stalls(ctx, t);
    R.hotLine(ctx, 0.30);
    roadKart(ctx, 4, 0.45, 0.84, {});
    var lp = R.project(-0.55, 0.50);
    R.soupPool(ctx, lp.x, lp.y + 6, 180);
    roadKart(ctx, 2, -0.55, 0.50, { spin: 0.9 });
    R.driftStars(ctx, lp.x, lp.y - 100, 150, t);
    roadKart(ctx, 1, 0.78, 0.34, { lean: 0.05 });
    var hp = roadKart(ctx, 0, R.idealLane(0.16, 0.30), 0.16,
      { lean: -0.05, flame: true });
    dust(ctx, hp.x, hp.y, 260);
    text(ctx, "LEADER SPUN — PASS NOW", 512, 120, 40, "#fde047");
    standings(ctx, 14, 84, "LAP 3/3", [
      ["1 MOCHI SPUN +6s", 2],
      ["2 YOU +0.3", 0, true],
      ["3 VEX +1.4", 1]
    ], "LAP1 SPILL · LAP3 SPINS");
  }

  // SHOT 4 FINISH — crossing + final gaps tower.
  function finish(ctx, t) {
    R.sky(ctx, t);
    R.road(ctx, t, { checker: 0.30, oil: false });
    R.stalls(ctx, t);
    R.hotLine(ctx, 0.05);
    R.gantry(ctx, [{ text: "★ FINISH ★", size: 32,
      colour: "#fde68a" }]);
    var confCols = ["#ef4444", "#f59e0b", "#22c55e",
      "#3b82f6", "#ec4899", "#2dd4bf"];
    for (var ci = 0; ci < 36; ci++) {
      ctx.fillStyle = confCols[ci % 6];
      ctx.save();
      ctx.translate(70 + (ci * 137) % 900, 200 + (ci * 89) % 320);
      ctx.rotate(ci * 0.7); ctx.fillRect(-8, -3, 16, 7);
      ctx.restore();
    }
    roadKart(ctx, 4, -0.55, 0.80, {});
    roadKart(ctx, 2, 0.62, 0.58, { lean: 0.04 });
    roadKart(ctx, 1, -0.78, 0.42, { lean: -0.04, flame: true });
    var hp = roadKart(ctx, 0, R.idealLane(0.18, 0.05), 0.18,
      { lean: -0.03, flame: true });
    dust(ctx, hp.x, hp.y, 260);
    standings(ctx, 14, 84, "FINAL", [
      ["1 YOU 1ST", 0, true],
      ["2 VEX +1.4", 1],
      ["3 MOCHI +2.9", 2]
    ], "864 MEDALS · 12 ITEMS");
    text(ctx, "★ 1ST PLACE ★", 600, 248, 64, "#fde047");
    text(ctx, "WON BY 1.4s", 600, 306, 38, "#ffffff");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
