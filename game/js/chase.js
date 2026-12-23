// LANTERN ALLEY GP — in-world live scenes, decluttered
// so the track owns the frame. Cover: dark perspective
// road to the vanishing point, hero kart huge and
// unoccluded centre, Vex spun in a splatter ring on the
// road, ONE steal chain with fat arrows (gold lane ->
// Vex steals +7 -> repaint steal-back +11 -> Vex spins),
// ONE thin standings strip, ONE roadside sign, toll
// fork small at the horizon. No minimap on the cover:
// the huge simple loop arc lives in the small row.
// <=3 cover text blocks, zero text over any kart.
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

  // Toll fork small at the horizon: booth island between
  // a gold toll gate and the free alley, deep in the
  // vanishing point so it never crowds the hero kart.
  function tollFork(ctx, t) {
    var booth = R.project(0.10, 0.80);
    [[-0.52, "#d97706"], [0.68, "#059669"]].forEach(function (g) {
      var p = R.project(g[0], 0.79);
      ctx.strokeStyle = g[1]; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x - 42, p.y);
      ctx.quadraticCurveTo(p.x, p.y - 76, p.x + 42, p.y);
      ctx.stroke();
      R.lantern(ctx, p.x, p.y - 68, 9, g[1]);
    });
    ctx.fillStyle = "#92400e";
    ctx.fillRect(booth.x - 19, booth.y - 36, 38, 36);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(booth.x - 13, booth.y - 31, 26, 17);
    ctx.fillStyle = "#451a03";
    ctx.beginPath(); ctx.arc(booth.x, booth.y - 24, 6, 0, 7); ctx.fill();
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#fff7ed" : "#db2777";
      ctx.beginPath();
      ctx.moveTo(booth.x - 26 + i * 11, booth.y - 36);
      ctx.lineTo(booth.x - 15 + i * 11, booth.y - 36);
      ctx.lineTo(booth.x - 11 + i * 11, booth.y - 51);
      ctx.lineTo(booth.x - 22 + i * 11, booth.y - 51);
      ctx.closePath(); ctx.fill();
    }
    R.coin(ctx, booth.x, booth.y - 62, 20);
    [0.62, 0.72].forEach(function (d) {
      var p = R.project(-0.44, d);
      R.coin(ctx, p.x, p.y - 14 * p.scale, 30 * p.scale + 8);
    });
    var pb = R.project(0.92, 0.70);
    R.itemBox(ctx, pb.x, pb.y - 18, 30, t);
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

  // THE ONE CHAIN, shared by cover and comeback: magenta
  // steal arrow from your gold lane to Vex (+7 badge at
  // its apex), gold repaint arrow back toward you (+11
  // badge clear in the gap between the karts, over road).
  function stealChain(ctx) {
    R.chainArrow(ctx, 512, 446, 632, 356, 736, 412, "#e879f9");
    R.badge(ctx, 612, 306, 42, "+7", "#e879f9", "#701a75", 6161);
    R.chainArrow(ctx, 706, 458, 616, 508, 528, 486, "#f59e0b");
    R.badge(ctx, 638, 548, 44, "+11", "#fbbf24", "#451a03", 8383);
  }

  // SHOT 1 — COVER, LAP 3/3: the track fills the frame,
  // hero kart huge centre unoccluded on the gold lane,
  // Vex spun right in a splatter ring on the road. ONE
  // chain, fat arrows: gold lane -> Vex steals +7 ->
  // repaint steal-back +11 -> Vex spins. One thin
  // standings strip, one small roadside sign, no minimap.
  function cover(ctx, t) {
    base(ctx, t, {});
    R.gantry(ctx, [{ text: "★ FINISH ★", size: 28, colour: "#fde68a" }]);
    tollFork(ctx, t);
    // distant pack shrinking to the vanishing point
    at(ctx, 10, 0.30, 0.74, 62, {});                  // Princess Moon
    at(ctx, 2, -0.28, 0.66, 78, {});                  // Mochi
    at(ctx, 5, 0.62, 0.58, 92, {});
    // Vex spun on the magenta lane, ring flat on the road
    R.soupPool(ctx, 800, 516, 230);
    R.shadow(ctx, 800, 522, 220);
    R.spinRing(ctx, 800, 518, 228, t);
    R.kart(ctx, K[1], 800, 508, 228, { spin: 0.52 });
    stealChain(ctx);
    // hero kart huge, centre, nothing over it
    R.shadow(ctx, 372, 574, 392);
    R.kart(ctx, K[0], 372, 562, 392, { lean: -0.10, flame: true });
    R.driftStars(ctx, 330, 556, 360, t);
    // tier feedback painted on the road, clear of karts
    R.roadPaint(ctx, 138, 574, "TIER 3 +27", 36, "#ffffff", -0.16);
    // ONE sign, roadside left, clear of the road centre
    R.sign(ctx, 16, 176, 308, [
      { text: "PAY 8 · CUT 84m · SAVE 6s", size: 27, colour: "#92400e" },
      { text: "STEAL-BACK +11 SPINS VEX", size: 24, colour: "#047857" }
    ], 54);
    // ONE thin standings strip across the top
    R.standingsStrip(ctx, [
      { text: "1 YOU · CHILI", colour: "#d97706", hot: true },
      { text: "2 VEX · SPUN 2s", colour: "#e879f9" },
      { text: "3 MOCHI · SOUP", colour: "#22d3ee" },
      { text: "4 MOON · MAGNET", colour: "#60a5fa" }
    ], "96 · 288 · 24 · 1536");
  }

  // SHOT 2 — GRID + LOOP ARC: all 16 launching inside
  // 1.9s on the visible track, the huge simple loop arc
  // (12 gold toll cuts) top-left where the minimap used
  // to crowd the cover, counts as one small footer sign.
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
    R.loopArc(ctx, 196, 238, 168, 104);
    R.countdownLights(ctx, 560, 238, 2, 1.15);
    R.sign(ctx, 648, 330, 360, [
      { text: "ALL 16 IN 1.9s", size: 42, colour: "#92400e" }
    ], 40);
    R.standingsStrip(ctx, [
      { text: "GRID · 16 KARTS", colour: "#d97706", hot: true }
    ], "96 LAYOUTS · 288 CUTS · 24 ITEMS");
  }

  // SHOT 3 — PHOTO-FINISH COMEBACK: 8th to 1st on lap 3,
  // won by 0.01s, same one-chain arrows, boost staircase
  // at the kerb, one sign, one thin strip. Track visible.
  function comeback(ctx, t) {
    base(ctx, t, { checker: 0.16 });
    R.gantry(ctx, [{ text: "★ PHOTO FINISH ★", size: 28,
      colour: "#fde68a" }]);
    at(ctx, 2, -0.40, 0.66, 76, { lean: -0.05 });      // Mochi
    R.soupPool(ctx, 800, 516, 230);
    R.shadow(ctx, 800, 522, 220);
    R.spinRing(ctx, 800, 518, 228, t);
    R.kart(ctx, K[1], 800, 508, 228, { spin: -0.42, flame: true });
    stealChain(ctx);
    R.shadow(ctx, 372, 574, 392);
    R.kart(ctx, K[0], 372, 562, 392, { lean: -0.10, flame: true });
    R.driftStars(ctx, 330, 556, 360, t);
    boostStairs(ctx, 26, 590);
    R.sign(ctx, 300, 190, 424, [
      { text: "WIN BY 0.01s", size: 52, colour: "#92400e" },
      { text: "STEAL-BACK +11 · 8TH→1ST", size: 29, colour: "#047857" }
    ], 48);
    R.standingsStrip(ctx, [
      { text: "1 YOU +0.01", colour: "#d97706", hot: true },
      { text: "2 VEX · SPUN 2s", colour: "#e879f9" },
      { text: "3 MOCHI · SOUP", colour: "#22d3ee" }
    ], "REPAINT SPUN THE THIEF");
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
    R.standingsStrip(ctx, [
      { text: "1 YOU +0.01", colour: "#d97706", hot: true },
      { text: "2 MADAME VEX", colour: "#e879f9" },
      { text: "3 CAPTAIN MOCHI", colour: "#22d3ee" },
      { text: "4 SISTER CHILI", colour: "#f87171" }
    ], "1536 RACE DAYS · 864 MEDALS");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
