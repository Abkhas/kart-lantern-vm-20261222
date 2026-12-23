// LANTERN ALLEY GP — in-world live scenes, the full loop
// arc in bright dawn daylight: grid countdown 3-2-1 huge
// with all 16 in 1.9s, cover lap 3 drifting tier 3 (huge
// TIER 3 +27 road paint) past Madame Vex spun giant on
// your soup, the timed cut you just discovered ahead
// (pay 8, cut 84m, split board CUT 3/72 -6.0s, contested
// dividend coin arc), photo-finish comeback won by 0.01s
// beside the +9/+18/+27 boost staircase, results podium
// under a bronze-to-gold medal arch. Subtraction pass:
// no minimap on the cover, 4 standings rows in big type,
// <=3 cover text blocks, zero text over any kart, one
// huge state per small-row cell.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var K = window.GGP_KARTS.ROSTER;

  function at(ctx, idx, lane, depth, w, opts) {
    var p = R.project(lane, depth);
    R.shadow(ctx, p.x, p.y + 6, w);
    R.kart(ctx, K[idx], p.x, p.y, w, opts || {});
    return p;
  }

  function base(ctx, t, opts) {
    R.sky(ctx, t);
    R.road(ctx, t, opts || {});
    R.stalls(ctx, t);
  }

  // Toll fork: booth island between a gold toll gate (left,
  // coin line) and the free alley (right, item box). The
  // sign above it is the cover's one diegetic legend.
  function tollFork(ctx, t) {
    var booth = R.project(0.08, 0.52);
    [[-0.52, "#d97706"], [0.68, "#059669"]].forEach(function (g) {
      var p = R.project(g[0], 0.50);
      ctx.strokeStyle = g[1]; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x - 78, p.y);
      ctx.quadraticCurveTo(p.x, p.y - 142, p.x + 78, p.y);
      ctx.stroke();
      R.lantern(ctx, p.x, p.y - 126, 15, g[1]);
    });
    ctx.fillStyle = "#92400e";
    ctx.fillRect(booth.x - 34, booth.y - 62, 68, 62);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(booth.x - 24, booth.y - 54, 48, 30);
    ctx.fillStyle = "#451a03";
    ctx.beginPath(); ctx.arc(booth.x, booth.y - 42, 11, 0, 7); ctx.fill();
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#fff7ed" : "#db2777";
      ctx.beginPath();
      ctx.moveTo(booth.x - 46 + i * 19, booth.y - 62);
      ctx.lineTo(booth.x - 27 + i * 19, booth.y - 62);
      ctx.lineTo(booth.x - 20 + i * 19, booth.y - 88);
      ctx.lineTo(booth.x - 39 + i * 19, booth.y - 88);
      ctx.closePath(); ctx.fill();
    }
    R.coin(ctx, booth.x, booth.y - 104, 34);
    [0.34, 0.48].forEach(function (d) {
      var p = R.project(-0.40, d);
      R.coin(ctx, p.x, p.y - 18 * p.scale, 36 * p.scale + 10);
    });
    var pb = R.project(0.92, 0.42);
    R.itemBox(ctx, pb.x, pb.y - 30, 48, t);
  }

  // Split-timer board at the cut gate: the discovery
  // ledger made physical — cut number of 72, live split
  // vs the free-alley par, checkered timer arch. This is
  // the discovered/timed-shortcut proof, in-world.
  function splitBoard(ctx, x, y) {
    ctx.fillStyle = "rgba(69,26,3,0.28)";
    ctx.fillRect(x - 92, y - 64, 196, 128);
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x - 100, y - 72, 196, 128);
    for (var i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? "#fffbeb" : "#1c1917";
      ctx.fillRect(x - 100 + i * 24.5, y - 72, 24.5, 16);
      ctx.fillStyle = i % 2 ? "#1c1917" : "#fffbeb";
      ctx.fillRect(x - 100 + i * 24.5, y - 56, 24.5, 16);
    }
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#fde68a";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.fillText("CUT 3/72", x - 2, y - 16);
    ctx.fillStyle = "#4ade80";
    ctx.font = "900 46px system-ui, sans-serif";
    ctx.fillText("-6.0s", x - 2, y + 28);
    // gold dashed route line from the board up to the gate
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 9;
    ctx.setLineDash([22, 16]); ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + 96, y - 30);
    ctx.quadraticCurveTo(x + 230, y - 86, x + 322, y - 58);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Boost-tier staircase: three ascending gold steps,
  // +9 then +18 then +27, numerals growing with the tier.
  function boostStairs(ctx, x, yBase) {
    var steps = [[64, 30, "+9", 22], [64, 56, "+18", 26],
                 [72, 88, "+27", 34]];
    steps.forEach(function (s, i) {
      var sx = x + i * 68, sy = yBase - s[1];
      ctx.fillStyle = ["#fcd34d", "#f59e0b", "#d97706"][i];
      ctx.fillRect(sx, sy, s[0], s[1]);
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 3;
      ctx.strokeRect(sx, sy, s[0], s[1]);
      ctx.fillStyle = "#451a03";
      ctx.font = "900 " + s[3] + "px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(s[2], sx + s[0] / 2, sy + s[1] / 2);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(sx + s[0] / 2 - 8 - i * 3, sy - 2);
      ctx.quadraticCurveTo(sx + s[0] / 2, sy - 26 - i * 12,
        sx + s[0] / 2 + 8 + i * 3, sy - 2);
      ctx.closePath(); ctx.fill();
    });
  }

  // SHOT 1 — COVER, LAP 3/3: you large drifting the gold
  // oil lane, huge TIER 3 +27 feedback painted in-scene,
  // Vex spun giant on the soup pool right, toll fork +
  // FINISH ahead, 4-row standings in big type. No minimap.
  function cover(ctx, t) {
    base(ctx, t, {});
    R.gantry(ctx, [{ text: "★ FINISH ★", size: 28, colour: "#fde68a" }]);
    tollFork(ctx, t);
    at(ctx, 10, 0.42, 0.52, 116, {});                  // Princess Moon
    R.soupPool(ctx, 736, 532, 310);
    R.shadow(ctx, 736, 538, 250);
    R.kart(ctx, K[1], 736, 522, 252, { spin: 0.52 });
    R.driftStars(ctx, 736, 506, 252, t);
    // contested toll: a rival paid the gate, your +1
    // dividend coins arc from the booth toward your kart
    for (var ci = 0; ci < 3; ci++) {
      var cf = ci / 2;
      R.coin(ctx, 584 - cf * 132, 386 - Math.sin(cf * 3.14) * 40 +
        cf * 84, 36 - ci * 3);
    }
    R.shadow(ctx, 306, 566, 340);
    R.kart(ctx, K[0], 306, 556, 340, { lean: -0.10, flame: true });
    R.driftStars(ctx, 272, 550, 340, t);
    // THE feedback, huge in the scene between the karts:
    // tier 3 release = +27, not buried in a dense bar
    R.roadPaint(ctx, 532, 574, "TIER 3 +27", 50, "#ffffff", -0.10);
    // split-timer board: cut discovered + timed, in-world
    splitBoard(ctx, 112, 348);
    R.sign(ctx, 176, 186, 524, [
      { text: "PAY 8 · CUT 84m · SAVE 6s", size: 35, colour: "#92400e" },
      { text: "CUT 3/72 FOUND · FREE +6s", size: 29, colour: "#047857" }
    ], 40);
    R.tower(ctx, 736, 142, 276, "LAP 3/3 · STANDINGS", [
      { text: "1 YOU · CHILI", colour: "#d97706", hot: true },
      { text: "2 VEX · SPUN 2s", colour: "#c026d3" },
      { text: "3 MOCHI · SOUP", colour: "#0891b2" },
      { text: "4 MOON · MAGNET", colour: "#2563eb" }
    ], "72 TIMED CUTS · 24 ITEMS");
  }

  // SHOT 2 — GRID COUNTDOWN, one huge state: 3-2-1 lights
  // big enough to read in the small row, all 16 karts on
  // the grid launching inside 1.9s, counts in one sign.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04, oil: false });
    R.gantry(ctx, [{ text: "LANTERN CUP · GRID", size: 28,
      colour: "#fde68a" }]);
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.80, -0.27, 0.27, 0.80];
    var depths = [0.68, 0.52, 0.34, 0.12];
    var widths = [92, 124, 168, 232];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      at(ctx, idx, lanes[col], depths[row], widths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
    });
    R.countdownLights(ctx, 322, 258, 2, 1.35);
    R.sign(ctx, 588, 196, 400, [
      { text: "ALL 16 IN 1.9s", size: 46, colour: "#92400e" },
      { text: "72 TIMED CUTS · 24 CUPS", size: 30, colour: "#047857" }
    ], 64);
  }

  // SHOT 3 — PHOTO-FINISH COMEBACK: 8th to 1st on lap 3,
  // nose to nose with Vex at the checker, won by 0.01s,
  // boost staircase acted at the kerb. One big number.
  function comeback(ctx, t) {
    base(ctx, t, { checker: 0.16 });
    R.gantry(ctx, [{ text: "★ PHOTO FINISH ★", size: 28,
      colour: "#fde68a" }]);
    at(ctx, 2, -0.62, 0.58, 104, { lean: -0.05 });     // Mochi
    R.soupPool(ctx, 742, 524, 300);
    R.shadow(ctx, 742, 530, 246);
    R.kart(ctx, K[1], 742, 514, 246, { spin: -0.42, flame: true });
    R.driftStars(ctx, 742, 500, 246, t);
    R.shadow(ctx, 408, 566, 330);
    R.kart(ctx, K[0], 408, 556, 330, { lean: -0.10, flame: true });
    R.driftStars(ctx, 374, 550, 330, t);
    boostStairs(ctx, 26, 590);
    R.sign(ctx, 300, 190, 424, [
      { text: "WIN BY 0.01s", size: 52, colour: "#92400e" },
      { text: "8TH → 1ST · CUT -6.0s", size: 31, colour: "#047857" }
    ], 48);
    R.tower(ctx, 14, 150, 268, "LAP 3 · GAPS", [
      { text: "1 YOU +0.01", colour: "#d97706", hot: true },
      { text: "2 VEX · SPUN 2s", colour: "#c026d3" },
      { text: "3 MOCHI · SOUP", colour: "#0891b2" }
    ], "SOUP SPUN THE LEADER");
  }

  // SHOT 4 — RESULTS PODIUM under a bronze-to-gold medal
  // arch: the progression ladder acted in-world, you on
  // the top step, TOP 4 board in big type, medal counts.
  function finish(ctx, t) {
    base(ctx, t, { checker: 0.10, oil: false });
    R.gantry(ctx, [{ text: "1ST · WIN BY 0.01s", size: 28,
      colour: "#fde68a" }]);
    var archCols = ["#d97706", "#d97706", "#e2e8f0", "#e2e8f0",
      "#facc15", "#e2e8f0", "#e2e8f0", "#d97706", "#d97706"];
    archCols.forEach(function (c, i) {
      var f = i / 8, a = Math.PI * (1 - f);
      var mx = 462 + Math.cos(a) * 308;
      var my = 452 - Math.sin(a) * 238;
      R.medal(ctx, mx, my, 30 + Math.sin(f * Math.PI) * 26, c);
    });
    R.trophy(ctx, 128, 486, 104);
    R.trophy(ctx, 880, 486, 104);
    [[258, 452, 160, 96, "#94a3b8", "2"],
     [418, 404, 180, 144, "#f59e0b", "1"],
     [598, 472, 160, 76, "#b45309", "3"]].forEach(function (s) {
      ctx.fillStyle = "rgba(120,53,15,0.30)";
      ctx.fillRect(s[0] + 8, s[1] + 10, s[2], s[3]);
      ctx.fillStyle = s[4];
      ctx.fillRect(s[0], s[1], s[2], s[3]);
      ctx.fillStyle = "#fffbeb";
      ctx.font = "900 56px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(s[5], s[0] + s[2] / 2, s[1] + s[3] / 2);
    });
    R.kart(ctx, K[2], 678, 462, 158, {});
    R.kart(ctx, K[1], 338, 442, 176, { lean: 0.05 });
    R.kart(ctx, K[0], 508, 394, 228, { flame: true });
    R.driftStars(ctx, 508, 326, 228, t);
    R.tower(ctx, 730, 150, 282, "TOP 4 · RESULTS", [
      { text: "1 YOU +0.01", colour: "#d97706", hot: true },
      { text: "2 MADAME VEX", colour: "#c026d3" },
      { text: "3 CAPTAIN MOCHI", colour: "#0891b2" },
      { text: "4 SISTER CHILI", colour: "#dc2626" }
    ], "864 MEDALS · 192 TROPHIES");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
