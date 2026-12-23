// LANTERN ALLEY GP (kart36n raw) — RAW gameplay capture,
// not an annotated poster. Every frame is an in-race
// capture: karts/track fill ~85% of the frame, the only
// overlays are the in-game HUD (position/lap/splits/item/
// coins/speed), nameplates over rivals, roadside wooden
// fork signs, paint on the road, and a results debrief
// board after the finish. No counts banner, no standings
// chip, no minimap, no marketing callouts. Scale counts
// live where a player meets them: the debrief board.
// Systems kept from kart35n: item boxes live on the free
// alley, priced shortcut fork (pay 8 coins, saves 1.9s),
// lap1 spill / lap2 stays / lap3 spins leader +6s,
// HOT LINE painted on road (-6 off it), dragon arch
// night market, distinct silhouette karts, drift +27.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var K = window.GGP_KARTS.ROSTER;

  function text(ctx, s, x, y, size, colour) {
    ctx.font = "900 " + size + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(3, size / 9);
    ctx.strokeStyle = "rgba(24,8,40,0.88)";
    ctx.strokeText(s, x, y);
    ctx.fillStyle = colour; ctx.fillText(s, x, y);
  }
  function grain(ctx) {
    ctx.save();
    for (var i = 0; i < 260; i++) {
      var x = (i * 397) % 1024, y = (i * 211) % 582;
      ctx.fillStyle = i % 3 ? "rgba(255,246,220,0.05)"
        : "rgba(20,8,40,0.07)";
      ctx.fillRect(x, y, 3.2, 1.6);
    }
    ctx.restore();
  }
  function roadKart(ctx, idx, lane, depth, opts) {
    var p = R.project(lane, depth);
    var w = 268 * p.scale + 36;
    R.shadow(ctx, p.x, p.y + 8, w);
    R.kart(ctx, K[idx], p.x, p.y - w * 0.18, w, opts || {});
    return { p: p, w: w };
  }
  function plate(ctx, x, y, s, colour) {
    ctx.save();
    ctx.font = "800 19px system-ui, sans-serif";
    var w = ctx.measureText(s).width + 22;
    ctx.fillStyle = "rgba(12,16,38,0.72)";
    R.rr(ctx, x - w / 2, y - 14, w, 28, 8); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(x - w / 2 + 13, y, 5, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s, x + 7, y + 1);
    ctx.restore();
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
      R.itemBox(ctx, p.x, p.y - 64 * p.scale, 58 * p.scale + 16,
        i * 1.3);
    });
  }
  function branchPath(ctx, lane, depth) {
    var a = R.project(0.25, 0.10), b = R.project(lane, depth);
    ctx.save();
    ctx.fillStyle = "rgba(245,158,11,0.85)";
    ctx.beginPath();
    ctx.moveTo(a.x - 90, a.y + 30);
    ctx.quadraticCurveTo(760, 470, b.x - 40, b.y + 6);
    ctx.lineTo(b.x + 70, b.y + 6);
    ctx.quadraticCurveTo(860, 500, a.x + 120, a.y + 42);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fff7ed"; ctx.lineWidth = 6; ctx.lineCap = "round";
    for (var i = 0; i < 3; i++) {
      var cx = 700 + i * 72, cy = 492 - i * 34;
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 18); ctx.lineTo(cx + 14, cy);
      ctx.lineTo(cx - 16, cy + 18); ctx.stroke();
    }
    ctx.restore();
  }
  function forkSign(ctx, x, y, line1, line2, colour) {
    ctx.save();
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x - 6, y + 24, 12, 58);
    ctx.fillRect(x - 30, y + 74, 60, 8);
    ctx.fillStyle = "#5b3413";
    R.rr(ctx, x - 102, y - 34, 204, 62, 8); ctx.fill();
    ctx.strokeStyle = "#2b1608"; ctx.lineWidth = 4;
    R.rr(ctx, x - 102, y - 34, 204, 62, 8); ctx.stroke();
    ctx.strokeStyle = "rgba(255,220,160,0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 96, y - 3);
    ctx.lineTo(x + 96, y - 3); ctx.stroke();
    text(ctx, line1, x, y - 17, 22, "#fff7ed");
    text(ctx, line2, x, y + 12, 21, colour);
    ctx.restore();
  }
  function hudCorner(ctx, place, lap, splits, coins) {
    ctx.save();
    ctx.fillStyle = "rgba(12,16,38,0.66)";
    R.rr(ctx, 856, 14, 154, 112, 12); ctx.fill();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.fillStyle = "#fde047";
    ctx.fillText("P" + place + "/16", 933, 44);
    ctx.font = "800 21px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("LAP " + lap + "/3", 933, 82);
    ctx.fillStyle = "#facc15";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.fillText("● " + coins + " COINS", 933, 108);
    if (splits) {
      ctx.fillStyle = "rgba(12,16,38,0.55)";
      R.rr(ctx, 14, 14, 238, 58, 10); ctx.fill();
      ctx.textAlign = "left";
      ctx.font = "700 19px ui-monospace, monospace";
      ctx.fillStyle = "#bae6fd";
      ctx.fillText(splits[0], 28, 34);
      ctx.fillStyle = "#fda4af";
      ctx.fillText(splits[1], 28, 58);
    }
    ctx.restore();
  }
  function toast(ctx, s) {
    ctx.save();
    ctx.font = "900 25px system-ui, sans-serif";
    var w = ctx.measureText(s).width + 44;
    ctx.fillStyle = "rgba(12,16,38,0.78)";
    R.rr(ctx, 512 - w / 2, 16, w, 44, 12); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.5;
    R.rr(ctx, 512 - w / 2, 16, w, 44, 12); ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(s, 512, 39);
    ctx.restore();
  }

  function cover(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { oil: false }); R.stalls(ctx, t);
    branchPath(ctx, 1.08, 0.62);
    R.hotLine(ctx, 0.12);
    shortcutMouth(ctx, 1.08, 0.62);
    roadKart(ctx, 7, 0.45, 0.88, {});
    roadKart(ctx, 4, -0.20, 0.80, {});
    roadKart(ctx, 9, -0.85, 0.66, {});
    var lp = R.project(-0.70, 0.50);
    R.soupPool(ctx, lp.x, lp.y + 8, 185);
    var mochi = roadKart(ctx, 2, -0.70, 0.50, { spin: 0.85 });
    R.driftStars(ctx, lp.x, lp.y - 104, 160, t);
    plate(ctx, lp.x, lp.y - mochi.w * 0.78, "MOCHI +6s", "#67e8f9");
    var vex = roadKart(ctx, 1, 0.66, 0.40,
      { lean: 0.04, flame: true });
    dust(ctx, vex.p.x, vex.p.y, 180);
    plate(ctx, vex.p.x, vex.p.y - vex.w * 0.72, "VEX +1.1", "#f472b6");
    itemRow(ctx, 0.33);
    var hero = roadKart(ctx, 0, R.idealLane(0.16, 0.12), 0.16,
      { lean: -0.06, flame: true });
    dust(ctx, hero.p.x, hero.p.y, 280);
    forkSign(ctx, 124, 500, "FREE ALLEY", "ITEM BOXES →", "#f9a8d4");
    forkSign(ctx, 900, 500, "PAY 8 COINS", "SHORTCUT −1.9s", "#fcd34d");
    R.roadPaint(ctx, 348, 560, "HOT LINE −6", 36, "#fff7ed", -0.04);
    hudCorner(ctx, 2, 3, ["LAP 1  41.2  SPILL", "LAP 2  39.8  STAYS"], 9);
    grain(ctx);
  }

  function grid(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { checker: 0.04, oil: false });
    R.stalls(ctx, t);
    R.hotLine(ctx, 0.0);
    R.gantry(ctx, [{ text: "START · ALL 16 IN", size: 30,
      colour: "#fde68a" }]);
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.80, -0.27, 0.27, 0.80];
    var depths = [0.70, 0.53, 0.34, 0.11];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      roadKart(ctx, idx, lanes[col], depths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
    });
    R.countdownLights(ctx, 512, 208, 2, 1.25);
    hudCorner(ctx, 8, 1, null, 9);
    grain(ctx);
  }

  function comeback(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { oil: false }); R.stalls(ctx, t);
    branchPath(ctx, 1.08, 0.58);
    R.hotLine(ctx, 0.30);
    shortcutMouth(ctx, 1.08, 0.58);
    roadKart(ctx, 4, 0.40, 0.86, {});
    roadKart(ctx, 11, -0.90, 0.68, {});
    itemRow(ctx, 0.36);
    var lp = R.project(-0.62, 0.47);
    R.soupPool(ctx, lp.x, lp.y + 8, 195);
    var mochi = roadKart(ctx, 2, -0.62, 0.47, { spin: 0.9 });
    R.driftStars(ctx, lp.x, lp.y - 108, 165, t);
    plate(ctx, lp.x, lp.y - mochi.w * 0.78, "MOCHI +6s", "#67e8f9");
    var vex = roadKart(ctx, 1, 0.70, 0.32, { lean: 0.05 });
    plate(ctx, vex.p.x, vex.p.y - vex.w * 0.72, "VEX +1.4", "#f472b6");
    var hero = roadKart(ctx, 0, R.idealLane(0.16, 0.30), 0.16,
      { lean: -0.05, flame: true });
    dust(ctx, hero.p.x, hero.p.y, 280);
    R.driftStars(ctx, hero.p.x + 165, hero.p.y - 165, 130, t);
    forkSign(ctx, 124, 500, "FREE ALLEY", "ITEM BOXES →", "#f9a8d4");
    forkSign(ctx, 900, 500, "PAY 8 COINS", "SHORTCUT −1.9s", "#fcd34d");
    R.roadPaint(ctx, 348, 560, "HOT LINE −6", 36, "#fff7ed", -0.04);
    toast(ctx, "SHORTCUT 2/3 FOUND · SAVES 1.9s");
    hudCorner(ctx, 2, 3, ["LAP 1  41.2  SPILL", "LAP 2  39.8  STAYS"], 12);
    grain(ctx);
  }

  function finish(ctx, t) {
    R.sky(ctx, t);
    R.road(ctx, t, { checker: 0.30, oil: false });
    R.stalls(ctx, t);
    R.hotLine(ctx, 0.05);
    var confCols = ["#ef4444", "#f59e0b", "#22c55e",
      "#3b82f6", "#ec4899", "#2dd4bf"];
    for (var ci = 0; ci < 30; ci++) {
      ctx.fillStyle = confCols[ci % 6];
      ctx.save();
      ctx.translate(40 + (ci * 137) % 520, 180 + (ci * 89) % 340);
      ctx.rotate(ci * 0.7); ctx.fillRect(-8, -3, 16, 7);
      ctx.restore();
    }
    roadKart(ctx, 4, -0.55, 0.82, {});
    var mochi = roadKart(ctx, 2, 0.30, 0.60, { lean: 0.04 });
    plate(ctx, mochi.p.x, mochi.p.y - mochi.w * 0.72,
      "MOCHI +2.9", "#67e8f9");
    var vex = roadKart(ctx, 1, -0.82, 0.40,
      { lean: -0.04, flame: true });
    plate(ctx, vex.p.x, vex.p.y - vex.w * 0.72, "VEX +1.4", "#f472b6");
    var hero = roadKart(ctx, 0, -0.18, 0.14,
      { lean: -0.03, flame: true });
    dust(ctx, hero.p.x, hero.p.y, 280);
    text(ctx, "★ 1ST ★", 205, 150, 58, "#fde047");
    text(ctx, "WON BY 1.4s", 205, 202, 34, "#ffffff");
    var bx = 520, bw = 484;
    ctx.save();
    ctx.fillStyle = "rgba(14,18,42,0.92)";
    R.rr(ctx, bx, 18, bw, 548, 16); ctx.fill();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3;
    R.rr(ctx, bx, 18, bw, 548, 16); ctx.stroke();
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillStyle = "#fde047";
    ctx.fillText("RESULTS · DEBRIEF", bx + 24, 52);
    ctx.font = "800 23px system-ui, sans-serif";
    var rows = [["1  YOU", "1:58.4", "#fde047"],
      ["2  VEX", "+1.4s", "#f9a8d4"],
      ["3  MOCHI", "+2.9s", "#67e8f9"]];
    rows.forEach(function (r, i) {
      ctx.fillStyle = r[2];
      ctx.fillText(r[0], bx + 24, 94 + i * 34);
      ctx.textAlign = "right";
      ctx.fillText(r[1], bx + bw - 24, 94 + i * 34);
      ctx.textAlign = "left";
    });
    ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + 24, 196);
    ctx.lineTo(bx + bw - 24, 196); ctx.stroke();
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillStyle = "#fda4af";
    ctx.fillText("WHAT THIS RACE TAUGHT YOU", bx + 24, 222);
    ctx.font = "700 21px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    var teach = [
      "Lap 1 spill stayed: lap 3 it spun",
      "MOCHI +6s — soup is a lap-3 weapon.",
      "HOT LINE held 61.5s; off it 4.2s",
      "bled −6 — the paint is the pace.",
      "Shortcut 2/3 found: paid 8 coins,",
      "saved 1.9s. CHILI-OIL fired lap 3."
    ];
    teach.forEach(function (s, i) {
      ctx.fillText(s, bx + 24, 254 + i * 28);
    });
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath(); ctx.moveTo(bx + 24, 432);
    ctx.lineTo(bx + bw - 24, 432); ctx.stroke();
    var counts = [["96", "LAYOUTS"], ["72", "SHORTCUTS"],
      ["24", "ITEMS"], ["864", "MEDALS"],
      ["1152", "RACE NIGHTS"]];
    counts.forEach(function (c, i) {
      var cx = bx + 56 + i * 94;
      ctx.textAlign = "center";
      ctx.font = "900 38px system-ui, sans-serif";
      ctx.fillStyle = "#fde047";
      ctx.fillText(c[0], cx, 466);
      ctx.font = "800 14px system-ui, sans-serif";
      ctx.fillStyle = "#bae6fd";
      ctx.fillText(c[1], cx, 494);
    });
    ctx.textAlign = "left";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText("NEXT UNLOCK: MIDNIGHT LAYOUT →", bx + 24, 534);
    ctx.restore();
    grain(ctx);
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();