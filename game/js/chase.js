// LANTERN ALLEY GP — in-world live scenes, the full loop
// arc in bright dawn daylight: grid countdown 3-2-1 huge
// with all 16 in 1.9s, cover lap 2 mid-race under the
// giant lantern arch at Lantern Bend — COMEBACK P8→P3,
// gap to the leader closing 4.2s → 0.4s because your old
// soup slick just spun leader Madame Vex (+6s) ahead of
// you, huge TIER 3 +27 road paint, named-corner minimap,
// glowing hidden-alley mouth, checkered road edges —
// then the comeback cell, and the podium won by 0.01s.
// <=4 cover text blocks, zero text over any kart, one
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

  // Giant lantern arch over Lantern Bend: the festival
  // landmark the whole alley races under — two timber
  // posts, a curved beam, five oversized glowing paper
  // lanterns. World identity, not a panel.
  function lanternArch(ctx, t) {
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(64, 96, 26, 300);
    ctx.fillRect(634, 96, 26, 300);
    ctx.fillStyle = "#451a03";
    ctx.fillRect(52, 384, 50, 22);
    ctx.fillRect(622, 384, 50, 22);
    ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(77, 110);
    ctx.quadraticCurveTo(362, 18, 647, 110);
    ctx.stroke();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(77, 96);
    ctx.quadraticCurveTo(362, 6, 647, 96);
    ctx.stroke();
    var cols = ["#ef4444", "#f59e0b", "#ec4899", "#22c55e",
      "#3b82f6"];
    for (var i = 0; i < 5; i++) {
      var f = i / 4, lx = 120 + f * 484;
      var ly = 118 - Math.sin(f * Math.PI) * 52;
      ctx.strokeStyle = "#451a03"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, ly - 34);
      ctx.lineTo(lx, ly - 12); ctx.stroke();
      R.lantern(ctx, lx, ly + 26, 58 - Math.abs(i - 2) * 7,
        cols[i]);
    }
  }

  // Checkered road edges: black/white kerb blocks running
  // down both sides of the alley in perspective.
  function checkerEdges(ctx) {
    for (var i = 0; i < 9; i++) {
      var d0 = 0.06 + i * 0.105, d1 = d0 + 0.105;
      [-1.22, 1.22].forEach(function (lane) {
        var a = R.project(lane, d0), b = R.project(lane, d1);
        var w0 = 16 + (1 - d0) * 44, w1 = 16 + (1 - d1) * 44;
        ctx.fillStyle = i % 2 ? "#1c1917" : "#fffbeb";
        ctx.beginPath();
        ctx.moveTo(a.x - w0 / 2, a.y); ctx.lineTo(a.x + w0 / 2, a.y);
        ctx.lineTo(b.x + w1 / 2, b.y); ctx.lineTo(b.x - w1 / 2, b.y);
        ctx.closePath(); ctx.fill();
      });
    }
  }

  // Hidden alley mouth at Soup Hairpin: a dark opening
  // between the stalls with a gold glow rim and a dashed
  // gold route spilling onto the road — discovered.
  function alleyMouth(ctx, x, y) {
    var g = ctx.createRadialGradient(x, y, 8, x, y, 120);
    g.addColorStop(0, "rgba(251,191,36,0.85)");
    g.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 120, 0, 7); ctx.fill();
    ctx.fillStyle = "#292524";
    ctx.beginPath();
    ctx.moveTo(x - 52, y + 86); ctx.lineTo(x - 52, y - 30);
    ctx.quadraticCurveTo(x, y - 96, x + 52, y - 30);
    ctx.lineTo(x + 52, y + 86); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(x, y + 18, 20, 0, 7); ctx.fill();
    R.lantern(ctx, x - 66, y - 44, 22, "#f59e0b");
    R.lantern(ctx, x + 66, y - 44, 22, "#ec4899");
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 9;
    ctx.setLineDash([22, 16]); ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y + 92);
    ctx.quadraticCurveTo(x - 60, y + 150, x - 150, y + 168);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Distinct character dressing: a steaming soup bowl on
  // your rear deck, a giant magenta lantern over Vex.
  function soupBowl(ctx, x, y, s) {
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.arc(x, y, s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.08, s * 0.92, s * 0.24, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 5;
    ctx.lineCap = "round";
    [-0.4, 0.1, 0.55].forEach(function (f) {
      ctx.beginPath();
      ctx.moveTo(x + f * s, y - s * 0.25);
      ctx.quadraticCurveTo(x + f * s - 9, y - s * 0.75,
        x + f * s + 4, y - s * 1.15);
      ctx.stroke();
    });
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

  // SHOT 1 — COVER, LAP 2/3 mid-race: COMEBACK P8→P3
  // under the giant lantern arch, gap closing 4.2s → 0.4s
  // because your soup just spun leader Vex (+6s) ahead,
  // you large drifting tier 3, named-corner minimap,
  // glowing alley mouth, checkered edges, 4-row standings.
  function cover(ctx, t) {
    base(ctx, t, {});
    checkerEdges(ctx);
    lanternArch(ctx, t);
    at(ctx, 10, 0.42, 0.52, 116, {});                  // Princess Moon
    alleyMouth(ctx, 612, 336);
    R.soupPool(ctx, 736, 532, 310);
    R.shadow(ctx, 736, 538, 250);
    R.kart(ctx, K[1], 736, 522, 252, { spin: 0.52 });
    R.lantern(ctx, 736, 392, 44, "#ec4899");           // Vex's lantern
    R.driftStars(ctx, 736, 506, 252, t);
    R.shadow(ctx, 306, 566, 340);
    R.kart(ctx, K[0], 306, 556, 340, { lean: -0.10, flame: true });
    soupBowl(ctx, 178, 452, 36);                       // your soup deck
    R.driftStars(ctx, 272, 550, 340, t);
    // THE feedback, huge in the scene between the karts:
    // tier 3 release = +27, not buried in a dense bar
    R.roadPaint(ctx, 532, 574, "TIER 3 +27", 50, "#ffffff", -0.10);
    R.minimap(ctx, 14, 262, 212, 152);
    R.sign(ctx, 226, 150, 484, [
      { text: "COMEBACK P8→P3", size: 42, colour: "#92400e" },
      { text: "GAP 4.2s → 0.4s · VEX SPUN +6s", size: 30, colour: "#047857" }
    ], 30);
    R.tower(ctx, 736, 142, 276, "LAP 2/3 · STANDINGS", [
      { text: "1 VEX · SPUN +6s", colour: "#c026d3" },
      { text: "2 MOCHI · SOUP", colour: "#0891b2" },
      { text: "3 YOU · CHILI", colour: "#d97706", hot: true },
      { text: "4 MOON · MAGNET", colour: "#2563eb" }
    ], "72 LAYOUTS · 24 ITEMS");
  }

  // SHOT 2 — GRID COUNTDOWN, one huge state: 3-2-1 lights
  // big enough to read in the small row, all 16 karts on
  // the grid launching inside 1.9s, counts in one sign.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04, oil: false });
    R.gantry(ctx, [{ text: "MARKET CHICANE · GRID", size: 28,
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
      { text: "72 LAYOUTS · 24 CUPS", size: 30, colour: "#047857" }
    ], 64);
  }

  // SHOT 3 — THE COMEBACK, lap 2 at Soup Hairpin: P8 → P3
  // as leader Vex spins on your old soup (+6s), gap down
  // to 0.4s, named-corner minimap, boost staircase kerb.
  function comeback(ctx, t) {
    base(ctx, t, { checker: 0.16 });
    checkerEdges(ctx);
    alleyMouth(ctx, 560, 320);
    R.gantry(ctx, [{ text: "SOUP HAIRPIN", size: 28,
      colour: "#fde68a" }]);
    at(ctx, 2, -0.62, 0.58, 104, { lean: -0.05 });     // Mochi
    R.soupPool(ctx, 742, 524, 300);
    R.shadow(ctx, 742, 530, 246);
    R.kart(ctx, K[1], 742, 514, 246, { spin: -0.42, flame: true });
    R.lantern(ctx, 742, 384, 44, "#ec4899");
    R.driftStars(ctx, 742, 500, 246, t);
    R.shadow(ctx, 408, 566, 330);
    R.kart(ctx, K[0], 408, 556, 330, { lean: -0.10, flame: true });
    soupBowl(ctx, 284, 452, 36);
    R.driftStars(ctx, 374, 550, 330, t);
    boostStairs(ctx, 26, 590);
    R.sign(ctx, 300, 178, 424, [
      { text: "P8 → P3", size: 58, colour: "#92400e" },
      { text: "VEX SPUN +6s · GAP 0.4s", size: 31, colour: "#047857" }
    ], 40);
    R.tower(ctx, 14, 128, 268, "LAP 2 · GAPS", [
      { text: "1 VEX · SPUN +6s", colour: "#c026d3" },
      { text: "2 MOCHI · SOUP", colour: "#0891b2" },
      { text: "3 YOU · -0.4s", colour: "#d97706", hot: true }
    ], "ALLEY FOUND · SOUP HAIRPIN");
  }

  // SHOT 4 — RESULTS PODIUM under a bronze-to-gold medal
  // arch: the progression ladder acted in-world, you on
  // the top step, TOP 4 board in big type, medal counts.
  function finish(ctx, t) {
    base(ctx, t, { checker: 0.10, oil: false });
    R.gantry(ctx, [{ text: "WON BY 0.01s", size: 30,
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
