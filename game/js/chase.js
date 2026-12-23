// LANTERN ALLEY GP — in-world live scenes. Every frame is
// a race moment, never a menu: cover is lap 3, you drifting
// your gold oil lane past Madame Vex spun giant on your
// soup, toll fork ahead; grid launches 16 karts under the
// cup gantry; comeback swaps 8th to 1st with standings;
// finish beats Vex with TOP 6 results rows. Drift, spin,
// comeback and the toll decision are acted, not listed.
// Zero text over any kart; <=4 text blocks on the cover.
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
    // you, drifting your gold lane, flames on
    R.shadow(ctx, 332, 562, 312);
    R.kart(ctx, K[0], 332, 552, 312, { lean: -0.10, flame: true });
    R.driftStars(ctx, 300, 546, 312, t);
    // the one legend: toll sign over the fork, clear of karts
    R.sign(ctx, 318, 188, 388, [
      { text: "PAY 8 COINS · SAVE 6 SECONDS", size: 30, colour: "#fde68a" },
      { text: "FREE ALLEY · +6s · ITEM BOXES", size: 25, colour: "#a7f3d0" }
    ], 44);
    R.minimap(ctx, 14, 148, 152, 108);
    R.tower(ctx, 774, 148, 240, "LAP 3/3 · STANDINGS", [
      { text: "1 YOU · CHILI", colour: "#f59e0b", hot: true },
      { text: "2 VEX · SPUN 2s", colour: "#e879f9" },
      { text: "3 MOCHI · SOUP", colour: "#22d3ee" },
      { text: "4 CHILI · SHIELD", colour: "#f87171" },
      { text: "5 MOON · MAGNET", colour: "#93c5fd" }
    ], "24 CIRCUITS · 72 CUTS");
  }

  // SHOT 2 — GRID LAUNCH: 16 distinct karts, 8 cup banners.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04 });
    R.gantry(ctx, [{ text: "LANTERN CUP · 16 KARTS · GO!", size: 26,
      colour: "#fde68a" }]);
    D.CUPS.forEach(function (cup, i) {
      var p = R.project(-1.30, 0.10 + i * 0.105);
      var bw = 118 * p.scale + 26, bh = 30 * p.scale + 12;
      ctx.fillStyle = cup.hue;
      R.rr(ctx, p.x - bw / 2, p.y - 128 * p.scale - bh, bw, bh, 6);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 " + Math.max(11, Math.round(17 * p.scale + 5)) +
        "px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(cup.name.toUpperCase(), p.x,
        p.y - 128 * p.scale - bh / 2);
    });
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.78, -0.27, 0.27, 0.78];
    var depths = [0.68, 0.50, 0.32, 0.13];
    var widths = [88, 118, 158, 218];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      at(ctx, idx, lanes[col], depths[row], widths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
      if (row === 3) {
        var p = R.project(lanes[col], depths[row]);
        R.driftStars(ctx, p.x, p.y - 2, widths[row], t + col);
      }
    });
    R.sign(ctx, 700, 190, 308, [
      { text: "DRIFT PAINTS YOUR", size: 28, colour: "#fde68a" },
      { text: "GOLD OIL LANE", size: 28 }
    ], 90);
  }

  // SHOT 3 — COMEBACK: 8th to 1st on lap 3, standings tower
  // names the swap, Vex spun on soup, you take the lead.
  function comeback(ctx, t) {
    base(ctx, t, { checker: 0.30 });
    R.gantry(ctx, [{ text: "★ FINISH ★", size: 27, colour: "#fde68a" }]);
    tollFork(ctx, t);
    at(ctx, 2, -0.55, 0.55, 110, { lean: -0.05 });     // Mochi
    at(ctx, 4, 0.35, 0.62, 94, {});                    // Chili
    R.soupPool(ctx, 748, 512, 280);
    R.shadow(ctx, 748, 518, 224);
    R.kart(ctx, K[1], 748, 504, 224, { spin: -0.48 });
    R.driftStars(ctx, 748, 490, 226, t);
    R.shadow(ctx, 368, 560, 300);
    R.kart(ctx, K[0], 368, 550, 300, { lean: -0.10, flame: true });
    R.driftStars(ctx, 334, 544, 300, t);
    R.tower(ctx, 14, 150, 296, "LAP 3 · 8TH → 1ST", [
      { text: "1 YOU · OIL BOOST", colour: "#f59e0b", hot: true },
      { text: "2 VEX · SPUN 3s", colour: "#e879f9" },
      { text: "3 MOCHI · SOUP", colour: "#22d3ee" },
      { text: "4 CHILI · CHILI BOMB", colour: "#f87171" }
    ], "YOUR SOUP SPUN THE LEADER");
    R.minimap(ctx, 852, 148, 152, 108);
  }

  // SHOT 4 — FINISH ahead of Vex: TOP 6 board with exactly
  // 6 result rows, trophy arch, item boxes on the free line.
  function finish(ctx, t) {
    base(ctx, t, { checker: 0.10 });
    R.gantry(ctx, [{ text: "YOU WIN THE ALLEY!", size: 28,
      colour: "#fde68a" }]);
    R.trophy(ctx, 104, 318, 96);
    R.trophy(ctx, 184, 342, 66, "#e2e8f0");
    R.trophy(ctx, 52, 352, 58, "#d97706");
    at(ctx, 13, -0.58, 0.56, 104, {});                 // King Lantern
    at(ctx, 4, -0.88, 0.38, 140, { lean: -0.05 });     // Chili
    [0.34, 0.18].forEach(function (d, i) {
      var p = R.project(1.02, d);
      R.itemBox(ctx, p.x, p.y - 34, 50 + i * 10, t + i);
    });
    // Vex P2 behind you, still racing
    R.shadow(ctx, 716, 500, 216);
    R.kart(ctx, K[1], 716, 492, 216, { lean: 0.08, flame: true });
    R.driftStars(ctx, 716, 486, 216, t);
    // you cross first
    R.shadow(ctx, 392, 562, 308);
    R.kart(ctx, K[0], 392, 552, 308, { lean: -0.06, flame: true });
    R.driftStars(ctx, 356, 546, 308, t);
    for (var i = 0; i < 22; i++) {
      ctx.fillStyle = ["#fbbf24", "#f472b6", "#34d399", "#67e8f9"][i % 4];
      R.star(ctx, (i * 149 + 60) % 1024, 190 + (i * 83) % 280,
        6 + (i % 3) * 3);
    }
    R.tower(ctx, 760, 156, 254, "TOP 6 · RESULTS", [
      { text: "1 YOU", colour: "#f59e0b", hot: true },
      { text: "2 MADAME VEX", colour: "#e879f9" },
      { text: "3 CAPTAIN MOCHI", colour: "#22d3ee" },
      { text: "4 SISTER CHILI", colour: "#f87171" },
      { text: "5 PRINCESS MOON", colour: "#93c5fd" },
      { text: "6 KING LANTERN", colour: "#fbbf24" }
    ], "192 TROPHIES · 6 CHAMPIONS");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
