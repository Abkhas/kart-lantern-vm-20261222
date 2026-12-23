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

  // THE TOLL-CUT FORK ON DISPLAY, mid-depth centre: the
  // road visibly splits around a booth island into a
  // gold toll-cut branch (painted CUT 84m with chevrons
  // and a coin trail under a gold arch) and a teal free
  // alley (painted FREE 156m under a teal arch), with
  // the next cut painted 60m on the island lane between
  // them. All three metre signs are road paint in the
  // scene, big enough to read at sheet size, and the
  // branches run under the hero and Vex so the shortcut
  // is part of the track, not a panel or a minimap.
  function branch(ctx, pts, fill, edge) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    });
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 5;
    ctx.setLineDash([16, 12]); ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[3][0], pts[3][1]);
    ctx.moveTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.stroke(); ctx.setLineDash([]);
  }
  function chevrons(ctx, cx, ys, colour) {
    ctx.strokeStyle = colour; ctx.lineCap = "round";
    ys.forEach(function (y, i) {
      var w = 34 - i * 7;
      ctx.lineWidth = 9 - i * 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - w, y + 14);
      ctx.lineTo(cx, y - 12);
      ctx.lineTo(cx + w, y + 14);
      ctx.stroke();
    });
  }
  function arch(ctx, cx, baseY, w, h, colour) {
    ctx.strokeStyle = "rgba(69,26,3,0.85)";
    ctx.lineWidth = 13; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, baseY);
    ctx.quadraticCurveTo(cx, baseY - h * 1.55, cx + w / 2, baseY);
    ctx.stroke();
    ctx.strokeStyle = colour; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, baseY);
    ctx.quadraticCurveTo(cx, baseY - h * 1.55, cx + w / 2, baseY);
    ctx.stroke();
    R.lantern(ctx, cx, baseY - h - 16, 13, colour);
    R.lantern(ctx, cx - w / 2, baseY - h * 0.42, 10, colour);
    R.lantern(ctx, cx + w / 2, baseY - h * 0.42, 10, colour);
  }
  // Upright roadside metre sign: white board, coloured
  // border, one huge line, post down to the road.
  function metreSign(ctx, cx, cy, w, text, colour) {
    ctx.fillStyle = "#451a03";
    ctx.fillRect(cx - 5, cy + 20, 10, 58);
    ctx.fillStyle = "rgba(69,26,3,0.35)";
    R.rr(ctx, cx - w / 2 + 4, cy - 20, w, 46, 9); ctx.fill();
    ctx.fillStyle = "#fffbeb";
    R.rr(ctx, cx - w / 2, cy - 24, w, 46, 9); ctx.fill();
    ctx.strokeStyle = colour; ctx.lineWidth = 5;
    R.rr(ctx, cx - w / 2, cy - 24, w, 46, 9); ctx.stroke();
    ctx.fillStyle = colour;
    ctx.font = "900 31px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, cx, cy);
    R.lantern(ctx, cx - w / 2 + 2, cy - 26, 9, colour);
    R.lantern(ctx, cx + w / 2 - 2, cy - 26, 9, colour);
  }
  function tollFork(ctx, t) {
    // gold toll-cut branch (left) and teal free alley
    // (right), splitting around the island to the arches
    branch(ctx, [[428, 512], [588, 512], [602, 332],
      [502, 320]], "rgba(245,158,11,0.50)",
      "rgba(254,240,138,0.95)");
    branch(ctx, [[658, 512], [820, 512], [748, 320],
      [646, 332]], "rgba(13,148,136,0.45)",
      "rgba(153,246,228,0.95)");
    chevrons(ctx, 562, [486, 438, 398], "#fffbeb");
    chevrons(ctx, 690, [486, 438, 398], "#ccfbf1");
    // next cut painted on the island lane in the gap
    // between hero and Vex, clear of both karts
    R.roadPaint(ctx, 623, 472, "60m", 36, "#fde68a", 0);
    // coin trail up the gold cut, item box on the free way
    [[492, 420, 30], [518, 378, 26], [540, 344, 22]]
      .forEach(function (c) { R.coin(ctx, c[0], c[1], c[2]); });
    R.itemBox(ctx, 742, 372, 34, t);
    // arches over each branch mouth
    arch(ctx, 545, 332, 108, 88, "#f59e0b");
    arch(ctx, 702, 332, 108, 88, "#14b8a6");
    // upright metre signposts flanking the arches, above
    // both foreground karts: the priced cut on the left,
    // the long free alley on the right
    metreSign(ctx, 472, 260, 176, "CUT 84m", "#d97706");
    metreSign(ctx, 822, 280, 188, "FREE 156m", "#0f766e");
    // booth island in the centre gap between hero and
    // Vex: shaded cabin, striped awning, keeper, coin
    ctx.fillStyle = "rgba(69,26,3,0.40)";
    ctx.beginPath();
    ctx.ellipse(623, 456, 56, 13, 0, 0, 7); ctx.fill();
    var bg = ctx.createLinearGradient(597, 0, 649, 0);
    bg.addColorStop(0, "#b45309"); bg.addColorStop(1, "#78350f");
    ctx.fillStyle = bg;
    ctx.fillRect(597, 402, 52, 52);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(605, 410, 36, 25);
    ctx.fillStyle = "#451a03";
    ctx.beginPath(); ctx.arc(623, 420, 9, 0, 7); ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(623, 417, 6, 0, 7); ctx.fill();
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#fff7ed" : "#db2777";
      ctx.beginPath();
      ctx.moveTo(590 + i * 14, 402);
      ctx.lineTo(604 + i * 14, 402);
      ctx.lineTo(609 + i * 14, 384);
      ctx.lineTo(595 + i * 14, 384);
      ctx.closePath(); ctx.fill();
    }
    R.coin(ctx, 623, 362, 32);
    R.lantern(ctx, 593, 444, 11, "#fbbf24");
    R.lantern(ctx, 653, 444, 11, "#f472b6");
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
    R.chainArrow(ctx, 512, 446, 632, 340, 736, 412, "#e879f9");
    R.badge(ctx, 623, 248, 42, "+7", "#e879f9", "#701a75", 6161);
    R.chainArrow(ctx, 706, 468, 616, 534, 528, 500, "#f59e0b");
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
    // rivals driving each branch through its arch, so
    // the shortcut and the free alley are both in use
    R.shadow(ctx, 545, 336, 58);
    R.kart(ctx, K[10], 545, 330, 58, { flame: true });
    R.shadow(ctx, 702, 336, 58);
    R.kart(ctx, K[2], 702, 330, 58, {});
    // Vex spun on the magenta lane, ring flat on the road
    R.soupPool(ctx, 812, 516, 222);
    R.shadow(ctx, 812, 522, 212);
    R.spinRing(ctx, 812, 518, 220, t);
    R.kart(ctx, K[1], 812, 508, 220, { spin: 0.52 });
    stealChain(ctx);
    // hero kart huge, centre-left, nothing over it; the
    // gap to Vex keeps the booth island on display
    R.shadow(ctx, 358, 574, 380);
    R.kart(ctx, K[0], 358, 562, 380, { lean: -0.10, flame: true });
    R.driftStars(ctx, 318, 556, 348, t);
    // tier feedback painted on the road, clear of karts
    R.roadPaint(ctx, 138, 574, "TIER 3 +27", 36, "#ffffff", -0.16);
    R.grade(ctx);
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
    ], "96 LAYOUTS · 288 TOLL CUTS · 24 ITEMS · 1536 RACE DAYS");
  }

  // SHOT 2 — GRID + LOOP ARC: all 16 launching inside
  // 1.9s on the visible track, the huge simple loop arc
  // (12 gold toll cuts) top-left where the minimap used
  // to crowd the cover, counts as one small footer sign.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04, oil: false });
    // 16 karts in four spaced rows of four, every helmet
    // clear of the row in front, so the full grid counts
    // at a glance even in the small row of the sheet
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.84, -0.28, 0.28, 0.84];
    var depths = [0.80, 0.64, 0.46, 0.24];
    var widths = [72, 98, 132, 186];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      at(ctx, idx, lanes[col], depths[row], widths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
    });
    R.grade(ctx);
    // loop finder small in the sky corner, countdown
    // lights top right, neither over any kart
    R.loopArc(ctx, 122, 158, 96, 58);
    R.roadPaint(ctx, 122, 232, "12 TOLL CUTS", 21, "#ffffff", 0);
    R.countdownLights(ctx, 884, 168, 2, 0.62);
    // START GRID countdown claim huge across the top
    // centre, clear of every kart helmet below it
    R.sign(ctx, 232, 116, 560, [
      { text: "START GRID · ALL 16 IN 1.9s", size: 44,
        colour: "#92400e" }
    ], 22);
    R.standingsStrip(ctx, [
      { text: "START GRID · 16 KARTS", colour: "#d97706", hot: true }
    ], "96 LAYOUTS · 288 TOLL CUTS · 24 ITEMS · 1536 RACE DAYS");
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
    R.grade(ctx);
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
