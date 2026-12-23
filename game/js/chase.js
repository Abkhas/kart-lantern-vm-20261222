// LANTERN ALLEY GP — in-world live scenes, the full loop
// arc: grid countdown 3-2-1 with all 16 in 1.9s and the
// 24-cup wall, cover lap 3 drifting tier 3 (+27 km/h road
// paint) past Madame Vex spun giant on your soup with the
// toll fork ahead (pay 8, cut 84m, contested dividend),
// photo-finish comeback won by 0.01s, results podium with
// medal wall and TOP 6 rows. Every number is acted in the
// scene, never listed. Zero text over any kart; <=4 text
// blocks on the cover; small row = one big state per cell.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var K = window.GGP_KARTS.ROSTER;
  var D = window.GGP_DATA;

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
  // coin line) and the free alley (right, item boxes). The
  // sign above it is the cover's one diegetic legend.
  function tollFork(ctx, t) {
    var booth = R.project(0.08, 0.52);
    // gate arches
    [[-0.52, "#fbbf24"], [0.68, "#34d399"]].forEach(function (g) {
      var p = R.project(g[0], 0.50);
      ctx.strokeStyle = g[1]; ctx.lineWidth = 11; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x - 78, p.y);
      ctx.quadraticCurveTo(p.x, p.y - 142, p.x + 78, p.y);
      ctx.stroke();
      R.lantern(ctx, p.x, p.y - 126, 15, g[1]);
    });
    // booth with striped roof + keeper silhouette
    ctx.fillStyle = "#5b3413";
    ctx.fillRect(booth.x - 34, booth.y - 62, 68, 62);
    ctx.fillStyle = "#fde68a";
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
    // coin line into the toll gate, boxes on the free line
    [0.30, 0.42, 0.52].forEach(function (d) {
      var p = R.project(-0.40, d);
      R.coin(ctx, p.x, p.y - 18 * p.scale, 36 * p.scale + 10);
    });
    [0.34, 0.48].forEach(function (d, i) {
      var p = R.project(0.92, d);
      R.itemBox(ctx, p.x, p.y - 30, 46 - i * 8, t + i);
    });
  }

  // SHOT 1 — COVER, LAP 3/3: player large drifting the gold
  // oil lane with boost flames, Vex spun giant on the soup
  // pool right, toll fork + FINISH ahead, standings tower
  // naming rival item/spin states, minimap top-left.
  function cover(ctx, t) {
    base(ctx, t, {});
    R.gantry(ctx, [{ text: "★ FINISH ★", size: 27, colour: "#fde68a" }]);
    tollFork(ctx, t);
    // pack, separated distinct karts (far to near)
    at(ctx, 4, 0.30, 0.72, 80, { lean: 0.05 });        // Sister Chili
    at(ctx, 2, -1.02, 0.60, 92, { lean: -0.05 });      // Captain Mochi
    at(ctx, 10, 0.48, 0.50, 104, {});                  // Princess Moon
    at(ctx, 3, -0.98, 0.30, 148, { lean: -0.07 });     // Foxglove
    // soup slicks left on the road from earlier laps
    var s1 = R.project(0.30, 0.20);
    R.soupPool(ctx, s1.x, s1.y + 8, 150);
    // Vex spun giant on the soup pool, readable at 384
    R.soupPool(ctx, 724, 528, 300);
    R.shadow(ctx, 724, 534, 240);
    R.kart(ctx, K[1], 724, 520, 238, { spin: 0.52 });
    R.driftStars(ctx, 724, 506, 240, t);
    // drift-tier chain painted on your gold lane, acted:
    // tier 3 release = +27 km/h, flames already lit
    R.roadPaint(ctx, 548, 502, "TIER 3 → +27", 33, "#fff7ed", -1.22);
    // contested toll: Mochi paid the gate, your +1 dividend
    // coin arcs from the booth toward your kart
    for (var ci = 0; ci < 4; ci++) {
      var cf = ci / 3;
      R.coin(ctx, 600 - cf * 130, 356 + Math.sin(cf * 3.14) * -40 +
        cf * 96, 30 - ci * 3);
    }
    R.roadPaint(ctx, 66, 498, "+1 DIVIDEND", 28, "#a7f3d0", -1.12);
    // you, drifting your gold lane, flames on
    R.shadow(ctx, 332, 562, 312);
    R.kart(ctx, K[0], 332, 552, 312, { lean: -0.10, flame: true });
    R.driftStars(ctx, 300, 546, 312, t);
    // item earned by the tier-3 drift, bursting clear of you
    R.itemBox(ctx, 104, 348, 52, t);
    R.driftStars(ctx, 104, 348, 86, t + 1);
    // the one legend: toll sign over the fork, clear of karts
    R.sign(ctx, 300, 188, 424, [
      { text: "PAY 8 · CUT 84m · SAVE 6s", size: 33, colour: "#fde68a" },
      { text: "FREE +6s · DRIFT EARNS ITEMS", size: 27, colour: "#a7f3d0" }
    ], 44);
    R.minimap(ctx, 14, 148, 152, 108);
    R.tower(ctx, 756, 148, 258, "LAP 3/3 · STANDINGS", [
      { text: "1 YOU · CHILI", colour: "#f59e0b", hot: true },
      { text: "2 VEX · SPUN 2s", colour: "#e879f9" },
      { text: "3 MOCHI · SOUP", colour: "#22d3ee" },
      { text: "4 CHILI · SHIELD", colour: "#f87171" },
      { text: "5 MOON · MAGNET", colour: "#93c5fd" }
    ], "72 LAYOUTS · 24 ITEMS");
  }

  // SHOT 2 — GRID COUNTDOWN: 3-2-1 lights, all 16 launch
  // inside 1.9s, 24-cup wall over the gantry, 24-item row.
  // One big readable state, no dense banners.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04, oil: false });
    R.gantry(ctx, [{ text: "LANTERN CUP · 16 KARTS", size: 27,
      colour: "#fde68a" }]);
    // cup wall: 24 circuit cups in 8 grand-cup colours
    D.CIRCUITS.forEach(function (c, i) {
      R.trophy(ctx, 40 + i * 23, 232, 36, c.hue);
    });
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.80, -0.27, 0.27, 0.80];
    var depths = [0.70, 0.54, 0.36, 0.14];
    var widths = [84, 112, 152, 216];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      at(ctx, idx, lanes[col], depths[row], widths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
    });
    R.countdownLights(ctx, 392, 300, 2);
    R.sign(ctx, 664, 196, 344, [
      { text: "ALL 16 IN 1.9s", size: 38, colour: "#fde68a" },
      { text: "24 CUPS · 24 ITEMS", size: 28, colour: "#a7f3d0" }
    ], 70);
    // 24-item row along the kerb, icons in item colours
    window.GGP_ITEMS.ITEMS.forEach(function (it, i) {
      ctx.fillStyle = "rgba(24,10,38,0.92)";
      R.rr(ctx, 22 + i * 41, 548, 36, 36, 8); ctx.fill();
      ctx.strokeStyle = it.hue; ctx.lineWidth = 2;
      R.rr(ctx, 22 + i * 41, 548, 36, 36, 8); ctx.stroke();
      ctx.fillStyle = it.hue;
      ctx.font = "900 21px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(it.icon, 40 + i * 41, 567);
    });
  }

  // SHOT 3 — PHOTO-FINISH COMEBACK: 8th to 1st on lap 3,
  // nose to nose with Vex at the checker, won by 0.01s.
  // One big number, three tower rows, nothing dense.
  function comeback(ctx, t) {
    base(ctx, t, { checker: 0.16 });
    R.gantry(ctx, [{ text: "★ PHOTO FINISH ★", size: 27,
      colour: "#fde68a" }]);
    at(ctx, 2, -0.62, 0.58, 104, { lean: -0.05 });     // Mochi
    at(ctx, 4, 0.42, 0.66, 88, {});                    // Chili
    R.roadPaint(ctx, 548, 502, "TIER 3 → +27", 33, "#fff7ed", -1.22);
    // Vex alongside, still spinning from your lap-1 soup
    R.soupPool(ctx, 730, 520, 290);
    R.shadow(ctx, 730, 526, 238);
    R.kart(ctx, K[1], 730, 512, 238, { spin: -0.42, flame: true });
    R.driftStars(ctx, 730, 498, 240, t);
    R.shadow(ctx, 360, 562, 308);
    R.kart(ctx, K[0], 360, 552, 308, { lean: -0.10, flame: true });
    R.driftStars(ctx, 326, 546, 308, t);
    R.sign(ctx, 318, 196, 388, [
      { text: "WIN BY 0.01s", size: 46, colour: "#fde68a" },
      { text: "8TH → 1ST · LAP 3", size: 28, colour: "#a7f3d0" }
    ], 52);
    R.tower(ctx, 14, 160, 272, "LAP 3 · GAPS", [
      { text: "1 YOU +0.01", colour: "#f59e0b", hot: true },
      { text: "2 VEX · SPUN 2s", colour: "#e879f9" },
      { text: "3 MOCHI · SOUP", colour: "#22d3ee" }
    ], "SOUP SPUN THE LEADER");
  }

  // SHOT 4 — RESULTS PODIUM: you on the top step with the
  // gold medal, Vex and Mochi beside, medal wall behind,
  // TOP 6 board rows = header, 864 medals / 192 trophies.
  function finish(ctx, t) {
    base(ctx, t, { checker: 0.10, oil: false });
    R.gantry(ctx, [{ text: "1ST · WIN BY 0.01s", size: 28,
      colour: "#fde68a" }]);
    // medal wall: gold/silver/bronze corner medals, rows
    var medalCols = ["#facc15", "#e2e8f0", "#d97706"];
    for (var mr = 0; mr < 3; mr++)
      for (var mc = 0; mc < 6; mc++)
        R.medal(ctx, 62 + mc * 46, 252 + mr * 64, 34, medalCols[mr]);
    R.trophy(ctx, 150, 470, 92);
    // podium steps centre: 2nd left, 1st middle, 3rd right
    [[268, 452, 150, 92, "#94a3b8", "2"],
     [418, 408, 170, 136, "#f59e0b", "1"],
     [588, 472, 150, 72, "#b45309", "3"]].forEach(function (s) {
      ctx.fillStyle = "rgba(10,4,24,0.5)";
      ctx.fillRect(s[0] + 8, s[1] + 10, s[2], s[3]);
      ctx.fillStyle = s[4];
      ctx.fillRect(s[0], s[1], s[2], s[3]);
      ctx.fillStyle = "#fffbeb";
      ctx.font = "900 52px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(s[5], s[0] + s[2] / 2, s[1] + s[3] / 2);
    });
    // Mochi 3rd, Vex 2nd, you 1st on the steps
    R.kart(ctx, K[2], 663, 462, 150, {});
    R.kart(ctx, K[1], 343, 442, 168, { lean: 0.05 });
    R.kart(ctx, K[0], 503, 398, 216, { flame: true });
    R.medal(ctx, 503, 230, 46, "#facc15");
    R.driftStars(ctx, 503, 330, 220, t);
    for (var i = 0; i < 14; i++) {
      ctx.fillStyle = ["#fbbf24", "#f472b6", "#34d399", "#67e8f9"][i % 4];
      R.star(ctx, (i * 173 + 80) % 1024, 200 + (i * 97) % 240,
        6 + (i % 3) * 3);
    }
    R.tower(ctx, 738, 156, 278, "TOP 6 · RESULTS", [
      { text: "1 YOU +0.01", colour: "#f59e0b", hot: true },
      { text: "2 MADAME VEX", colour: "#e879f9" },
      { text: "3 CAPTAIN MOCHI", colour: "#22d3ee" },
      { text: "4 SISTER CHILI", colour: "#f87171" },
      { text: "5 PRINCESS MOON", colour: "#93c5fd" },
      { text: "6 KING LANTERN", colour: "#fbbf24" }
    ], "864 MEDALS · 192 TROPHIES");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
