// GHOSTLINE GP — in-world live scenes. Every frame is a
// race moment, never a menu or results poster: the cover
// drafts your own echo while Vex is blocked by hers; the
// grid launches under the cup gantry; lap 3 your echo steals
// P1 in the standings tower; the finish beats your echo
// past the cut-line item boxes. Drift, hit and comeback
// are acted in scene, not listed.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var K = window.GGP_KARTS.ROSTER;
  var D = window.GGP_DATA;
  var I = window.GGP_ITEMS.ITEMS;

  function at(ctx, idx, lane, depth, w, opts) {
    var p = R.project(lane, depth);
    R.shadow(ctx, p.x, p.y + 6, w);
    R.kart(ctx, K[idx], p.x, p.y, w, opts || {});
    return p;
  }

  function base(ctx, t, opts) {
    R.sky(ctx, t);
    R.road(ctx, t, opts || {});
    R.lanterns(ctx, t);
  }

  // SHOT 1 — COVER: drafting your lap-1 echo in its wake,
  // Vex blocked by her own echo at the shortcut rejoin.
  function cover(ctx, t) {
    base(ctx, t, {});
    R.gantry(ctx, [
      { text: "LAP 1 LAY IT · LAP 2 DRAFT IT", size: 25 },
      { text: "LAP 3 IT RACES YOU", size: 25, colour: "#fde68a" }
    ]);
    // pack: distinct karts + rival echoes, separated lanes
    at(ctx, 4, -0.62, 0.64, 92, { ghost: true });          // Comet echo
    at(ctx, 10, 0.52, 0.68, 84, {});                       // Frost
    at(ctx, 2, -0.22, 0.58, 104, { ghost: true });         // Captain echo
    at(ctx, 3, -0.88, 0.50, 118, { lean: -0.06 });         // Foxglove
    at(ctx, 7, -1.02, 0.16, 172, { lean: 0.05 });          // Old Man Tide
    // item boxes on the cut line (right dirt mouth)
    var b1 = R.project(1.24, 0.28), b2 = R.project(1.18, 0.46),
        b3 = R.project(1.30, 0.12);
    R.itemBox(ctx, b2.x, b2.y - 30, 44, t);
    R.itemBox(ctx, b1.x, b1.y - 34, 54, t + 1);
    R.itemBox(ctx, b3.x, b3.y - 40, 66, t + 2);
    R.coin(ctx, b1.x - 70, b1.y - 16, 34);
    R.coin(ctx, b3.x - 84, b3.y - 20, 40);
    // Vex's echo holds the rejoin; Vex herself is blocked,
    // sideways on the dirt, losing the place by position.
    var ve = R.project(0.86, 0.34);
    R.shadow(ctx, ve.x, ve.y + 6, 158);
    R.kart(ctx, K[1], ve.x, ve.y, 158, { ghost: true, lean: 0.10 });
    R.plate(ctx, ve.x - 6, ve.y - 158, "VEX · LAP 1", "#f9a8d4");
    var vx = { x: 888, y: 522 };
    R.shadow(ctx, vx.x, vx.y + 6, 196);
    R.kart(ctx, K[1], vx.x, vx.y, 196, { lean: 0.30 });
    R.driftStars(ctx, vx.x, vx.y - 6, 196, t);
    R.plate(ctx, vx.x - 44, vx.y - 172, "VEX BLOCKED", "#f9a8d4");
    // YOUR echo ahead-right; wake cone spine down to you
    var echo = { x: 612, y: 398 }, you = { x: 348, y: 552 };
    R.wake(ctx, echo.x, echo.y - 36, you.x, you.y - 56, 276);
    R.shadow(ctx, echo.x, echo.y + 6, 238);
    R.kart(ctx, K[0], echo.x, echo.y, 238, { ghost: true, lean: -0.05 });
    R.plate(ctx, echo.x, echo.y - 212, "YOU · LAP 1");
    R.shadow(ctx, you.x, you.y + 8, 292);
    R.kart(ctx, K[0], you.x, you.y, 292,
      { lean: -0.07, flame: true });
    R.driftStars(ctx, you.x - 40, you.y - 4, 292, t);
    R.roadPaint(ctx, 668, 562, "ECHO −0.4s", -0.05);
    // painted decision sign, left, clear of every kart
    R.sign(ctx, 14, 222, 306, [
      { text: "DRAFT ECHO +18 KM/H", size: 31, colour: "#a5f3fc" },
      { text: "CUT = ITEMS · ECHO KEEPS PLACE", size: 24 },
      { text: "24 CIRCUITS · 72 SHORTCUTS", size: 24, colour: "#fde68a" }
    ], 56);
    window.GGP_HUD.title(ctx);
  }

  // SHOT 2 — GRID LAUNCH in-world: 16 distinct karts on the
  // road under the cup gantry, 8 cup banners on the fence,
  // lap-1 echo trails already glowing behind the front row.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04 });
    R.gantry(ctx, [
      { text: "ECHO CUP · MIRROR COAST GP", size: 27 },
      { text: "24 CIRCUITS · 8 CUPS · 288 CORNERS", size: 22,
        colour: "#fde68a" }
    ]);
    // 8 cup banners along the left fence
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
    // 16-kart grid, back rows first
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.78, -0.27, 0.27, 0.78];
    var depths = [0.68, 0.50, 0.32, 0.13];
    var widths = [88, 118, 158, 218];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      var p = at(ctx, idx, lanes[col], depths[row], widths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
      if (idx === 0) R.plate(ctx, p.x - 120, p.y - 196, "YOU");
      if (idx === 1) R.plate(ctx, p.x + 118, p.y - 196, "MADAME VEX",
        "#f9a8d4");
      if (row === 3) R.driftStars(ctx, p.x, p.y - 2, widths[row], t + col);
    });
    R.sign(ctx, 716, 196, 292, [
      { text: "LAP 1: LAY YOUR LINE", size: 26, colour: "#a5f3fc" },
      { text: "16 KARTS · 6 ECHO CHAMPIONS", size: 22 }
    ], 90);
  }

  // SHOT 3 — LAP 3 STEAL: your echo crosses ahead of the
  // fading leader, standings tower lists echoes as racers,
  // Vex spun by the echo she cut across. Comeback, acted.
  function steal(ctx, t) {
    base(ctx, t, { checker: 0.34 });
    R.gantry(ctx, [
      { text: "LAP 3 — ECHOES HOLD REAL PLACES", size: 26 },
      { text: "LEADER ECHO AT 97% PACE", size: 24, colour: "#fde68a" }
    ]);
    R.tower(ctx, 18, 196, 308, "LAP 3 · STANDINGS", [
      { text: "1  YOUR ECHO", colour: "#67e8f9", hot: true },
      { text: "2  MADAME VEX", colour: "#f472b6" },
      { text: "3  YOU", colour: "#f59e0b" },
      { text: "4  VEX · LAP 1", colour: "#f9a8d4" },
      { text: "5  SISTER COMET", colour: "#a78bfa" },
      { text: "6  CAPTAIN ECHO", colour: "#22d3ee" }
    ]);
    at(ctx, 4, -0.45, 0.60, 96, {});
    at(ctx, 2, 0.30, 0.66, 86, { ghost: true });
    // your echo steals P1 over the line
    var echo = R.project(0.28, 0.30);
    R.wake(ctx, echo.x, echo.y - 34, 400, 470, 190);
    R.shadow(ctx, echo.x, echo.y + 6, 216);
    R.kart(ctx, K[0], echo.x, echo.y, 216, { ghost: true, lean: -0.06 });
    R.plate(ctx, echo.x + 8, echo.y - 196, "YOUR ECHO P1");
    // Vex spun at the rejoin — the hit, in scene
    var vx = R.project(1.05, 0.16);
    R.shadow(ctx, vx.x, vx.y + 6, 198);
    R.kart(ctx, K[1], vx.x, vx.y, 198, { spin: 0.55 });
    R.driftStars(ctx, vx.x, vx.y - 10, 220, t);
    R.plate(ctx, vx.x - 44, vx.y - 212, "SPUN BY YOUR ECHO", "#f9a8d4");
    // you, drafting in behind your own echo
    R.shadow(ctx, 392, 556, 282);
    R.kart(ctx, K[0], 392, 548, 282, { lean: -0.07, flame: true });
    R.driftStars(ctx, 352, 544, 282, t);
    R.roadPaint(ctx, 640, 566, "ECHO +0.2s", -0.05);
    var b = R.project(1.34, 0.42);
    R.itemBox(ctx, b.x, b.y - 30, 48, t);
  }

  // SHOT 4 — FINISH ahead of your own echo, cut-line item
  // boxes beside you, 16-item board and trophy arch in-world.
  function finish(ctx, t) {
    base(ctx, t, { checker: 0.10 });
    R.gantry(ctx, [
      { text: "YOU BEAT YOUR ECHO", size: 30, colour: "#fde68a" },
      { text: "192 TROPHIES · 6 ECHO CHAMPIONS", size: 24 }
    ]);
    R.trophy(ctx, 120, 300, 92);
    R.trophy(ctx, 196, 322, 64, "#e2e8f0");
    R.trophy(ctx, 66, 330, 56, "#d97706");
    // 16-item board on the right fence
    var bx = 806, by = 196, bw = 202;
    ctx.fillStyle = "rgba(15,23,42,0.94)";
    R.rr(ctx, bx, by, bw, 196, 12); ctx.fill();
    ctx.strokeStyle = "#f472b6"; ctx.lineWidth = 3;
    R.rr(ctx, bx, by, bw, 196, 12); ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("16 ITEMS", bx + bw / 2, by + 24);
    I.forEach(function (it, i) {
      var cx = bx + 32 + (i % 4) * 46;
      var cy = by + 66 + Math.floor(i / 4) * 38;
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      R.rr(ctx, cx - 19, cy - 17, 38, 34, 8); ctx.fill();
      ctx.fillStyle = it.hue;
      ctx.font = "900 24px system-ui, sans-serif";
      ctx.fillText(it.icon, cx, cy + 1);
    });
    ctx.fillStyle = "#451a03";
    ctx.fillRect(bx + bw / 2 - 7, by + 196, 14, 70);
    // pack + echoes behind
    at(ctx, 13, -0.62, 0.58, 100, {});
    at(ctx, 10, 0.05, 0.64, 90, { ghost: true });
    at(ctx, 4, -0.85, 0.38, 138, { lean: -0.05 });
    // your echo P2, still racing you to the line
    var echo = { x: 686, y: 446 };
    R.shadow(ctx, echo.x, echo.y + 6, 204);
    R.kart(ctx, K[0], echo.x, echo.y, 204, { ghost: true, lean: 0.05 });
    R.plate(ctx, echo.x, echo.y - 188, "YOUR ECHO P2");
    // Vex P3 on the cut line past the item boxes
    var b1 = R.project(1.30, 0.34), b2 = R.project(1.40, 0.16);
    R.itemBox(ctx, b1.x, b1.y - 32, 50, t);
    R.itemBox(ctx, b2.x, b2.y - 38, 62, t + 2);
    var vx = { x: 884, y: 536 };
    R.shadow(ctx, vx.x, vx.y + 6, 196);
    R.kart(ctx, K[1], vx.x, vx.y, 196, { lean: 0.16 });
    R.plate(ctx, vx.x - 16, vx.y - 202, "VEX P3", "#f9a8d4");
    // you cross first, flames on
    R.shadow(ctx, 416, 560, 304);
    R.kart(ctx, K[0], 416, 552, 304, { lean: -0.06, flame: true });
    R.driftStars(ctx, 372, 548, 304, t);
    R.plate(ctx, 416, 552 - 286, "YOU P1", "#fde68a");
    // confetti stars
    for (var i = 0; i < 26; i++) {
      ctx.fillStyle = ["#22d3ee", "#f472b6", "#fbbf24", "#34d399"][i % 4];
      R.star(ctx, (i * 149 + 60) % 1024, 180 + (i * 83) % 300,
        6 + (i % 3) * 3);
    }
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, steal: steal, finish: finish
  };
})();
