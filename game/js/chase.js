// LANTERN ALLEY GP — BREAKWALL scenes, decluttered.
// Cover: ONE giant lantern arch, ONE brick wall across
// the alley, hero kart (red/gold, soup bowl in hand)
// mid-smash through it, debris flying, gold cut route
// through the hole, intact cracked segment beside it.
// Three text blocks total, none overlapping, none over a
// kart. Small row: grid ALL 16 -> VEX USED YOUR CUT ->
// 1ST PLACE podium. HUD instruments live in hud.js.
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
    R.road(ctx, t, opts || { oil: false });
  }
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

  // ONE giant acting world element: the lantern arch
  // framing the smash — timber posts, curved beam, five
  // oversized glowing lanterns, animated sway.
  function giantArch(ctx, t) {
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(56, 168, 34, 330);
    ctx.fillRect(934, 168, 34, 330);
    ctx.fillStyle = "#451a03";
    ctx.fillRect(42, 486, 62, 24);
    ctx.fillRect(920, 486, 62, 24);
    ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 26;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(73, 182);
    ctx.quadraticCurveTo(512, 74, 951, 182);
    ctx.stroke();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(73, 166);
    ctx.quadraticCurveTo(512, 58, 951, 166);
    ctx.stroke();
    var cols = ["#ef4444", "#f59e0b", "#ec4899", "#22c55e",
      "#3b82f6"];
    for (var i = 0; i < 5; i++) {
      var f = i / 4, lx = 190 + f * 644;
      var ly = 178 - Math.sin(f * Math.PI) * 62 +
        Math.sin(t * 1.6 + i * 1.4) * 4;
      ctx.strokeStyle = "#451a03"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, ly - 40);
      ctx.lineTo(lx, ly - 14); ctx.stroke();
      R.lantern(ctx, lx, ly + 28, 52 - Math.abs(i - 2) * 6,
        cols[i]);
    }
  }

  // Brick wall across the alley with a jagged smashed
  // hole. holeCx/holeW in px; gold glow + road visible
  // through the hole, cracks radiating, rubble at base.
  function brickWall(ctx, x, y, w, h, holeCx, holeW) {
    // glow through the hole first
    var g = ctx.createRadialGradient(holeCx, y + h / 2, 20,
      holeCx, y + h / 2, holeW * 0.9);
    g.addColorStop(0, "rgba(253,224,71,0.95)");
    g.addColorStop(0.55, "rgba(251,191,36,0.55)");
    g.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = g;
    ctx.fillRect(holeCx - holeW, y - 30, holeW * 2, h + 60);
    // sunlit alley beyond the hole
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.moveTo(holeCx - holeW / 2, y + h);
    ctx.lineTo(holeCx - holeW * 0.30, y + 18);
    ctx.lineTo(holeCx + holeW * 0.30, y + 18);
    ctx.lineTo(holeCx + holeW / 2, y + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.moveTo(holeCx - holeW * 0.30, y + h);
    ctx.lineTo(holeCx - holeW * 0.10, y + 18);
    ctx.lineTo(holeCx + holeW * 0.10, y + 18);
    ctx.lineTo(holeCx + holeW * 0.30, y + h);
    ctx.closePath(); ctx.fill();
    // brick courses, skipping the jagged hole
    var rowH = 30, brickW = 76;
    for (var rIdx = 0; rIdx < h / rowH; rIdx++) {
      var by = y + rIdx * rowH;
      var off = (rIdx % 2) * brickW / 2;
      for (var bx = x - brickW + off; bx < x + w; bx += brickW) {
        var cxm = bx + brickW / 2, cym = by + rowH / 2;
        var jag = Math.sin(rIdx * 2.7) * 26;
        if (Math.abs(cxm - holeCx) < holeW / 2 + jag &&
            cym > y + 14) continue;
        ctx.fillStyle = ["#dc2626", "#ea580c", "#b91c1c",
          "#f97316"][(rIdx * 3 + Math.round(bx / brickW)) % 4 < 0
          ? 0 : (rIdx + Math.abs(Math.round(bx / brickW))) % 4];
        ctx.fillRect(Math.max(x, bx + 3), by + 3,
          Math.min(brickW - 6, x + w - bx - 3), rowH - 6);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(Math.max(x, bx + 3), by + 3,
          Math.min(brickW - 6, x + w - bx - 3), 6);
      }
    }
    // stone cap + base shadow (pseudo-3D depth)
    ctx.fillStyle = "#78716c";
    ctx.fillRect(x - 10, y - 18, w + 20, 22);
    ctx.fillStyle = "#a8a29e";
    ctx.fillRect(x - 10, y - 18, w + 20, 7);
    ctx.fillStyle = "rgba(69,26,3,0.35)";
    ctx.fillRect(x - 6, y + h, w + 12, 16);
    // cracks radiating from the hole
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = 5;
    ctx.lineCap = "round";
    [[-1, -0.5], [-1, 0.1], [-1, 0.7], [1, -0.5],
     [1, 0.1], [1, 0.7]].forEach(function (c) {
      var sx = holeCx + c[0] * holeW / 2;
      var sy = y + h / 2 + c[1] * h * 0.5;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + c[0] * 54, sy + c[1] * 40);
      ctx.lineTo(sx + c[0] * 92, sy + c[1] * 26);
      ctx.stroke();
    });
    // rubble at the base
    for (var i = 0; i < 16; i++) {
      var rx = holeCx - holeW * 0.7 + (i * 53) % (holeW * 1.4);
      var ry = y + h + 4 + (i * 29) % 26;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(i * 0.8);
      ctx.fillStyle = ["#dc2626", "#ea580c", "#b91c1c"][i % 3];
      ctx.fillRect(-16, -8, 32, 16);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillRect(-16, -8, 32, 5);
      ctx.restore();
    }
  }

  // Flying debris bricks around the smash point.
  function debris(ctx, cx, cy, spread) {
    for (var i = 0; i < 22; i++) {
      var a = i * 2.4, r = spread * (0.35 + (i % 5) * 0.17);
      var dx = cx + Math.cos(a) * r;
      var dy = cy + Math.sin(a) * r * 0.62 - (i % 3) * 18;
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(i * 1.1);
      ctx.fillStyle = ["#dc2626", "#f97316", "#b91c1c",
        "#fbbf24"][i % 4];
      var s = 30 - (i % 4) * 5;
      ctx.fillRect(-s / 2, -s / 4, s, s / 2);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(-s / 2, -s / 4, s, 5);
      ctx.restore();
    }
    // dust puffs, small and low — never white blobs
    // over the hero or the labels
    ctx.fillStyle = "rgba(255,251,235,0.55)";
    for (var j = 0; j < 8; j++) {
      ctx.beginPath();
      ctx.arc(cx + Math.cos(j * 2.1) * spread * 0.85,
        cy + Math.abs(Math.sin(j * 2.1)) * spread * 0.30,
        9 + (j % 3) * 5, 0, 7);
      ctx.fill();
    }
  }

  // One caption block: white card, two huge lines.
  function caption(ctx, x, y, w, line1, line2, c1, c2) {
    var h = line2 ? 118 : 72;
    ctx.fillStyle = "rgba(69,26,3,0.30)";
    R.rr(ctx, x + 6, y + 8, w, h, 16); ctx.fill();
    ctx.fillStyle = "#fffbeb";
    R.rr(ctx, x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 6;
    R.rr(ctx, x, y, w, h, 16); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var s1 = 44;
    ctx.font = "900 " + s1 + "px system-ui, sans-serif";
    while (ctx.measureText(line1).width > w - 28 && s1 > 16) {
      s1 -= 2;
      ctx.font = "900 " + s1 + "px system-ui, sans-serif";
    }
    ctx.fillStyle = c1;
    ctx.fillText(line1, x + w / 2, y + (line2 ? 36 : h / 2));
    if (line2) {
      var s2 = 36;
      ctx.font = "900 " + s2 + "px system-ui, sans-serif";
      while (ctx.measureText(line2).width > w - 28 && s2 > 14) {
        s2 -= 2;
        ctx.font = "900 " + s2 + "px system-ui, sans-serif";
      }
      ctx.fillStyle = c2;
      ctx.fillText(line2, x + w / 2, y + 84);
    }
    return h;
  }

  // Painted label directly on the wall (diegetic).
  function wallLabel(ctx, x, y, text, size, colour) {
    ctx.font = "900 " + size + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(69,26,3,0.9)";
    ctx.lineWidth = Math.max(4, size / 6); ctx.lineJoin = "round";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y);
  }

  // SHOT 1 — COVER: hero mid-smash. Three text blocks:
  // caption, YOUR CUT OPEN on the wall, WALL INTACT on
  // the intact segment. Nothing else.
  function cover(ctx, t) {
    base(ctx, t, { oil: false });
    checkerEdges(ctx);
    giantArch(ctx, t);
    brickWall(ctx, 150, 288, 724, 162, 500, 400);
    // gold cut route spilling from the hole to foreground
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 16;
    ctx.setLineDash([30, 20]); ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(540, 448);
    ctx.quadraticCurveTo(520, 505, 490, 552);
    ctx.stroke(); ctx.setLineDash([]);
    // rivals behind, distinct colours, spaced clear
    R.shadow(ctx, 168, 512, 170);
    R.kart(ctx, K[2], 168, 500, 170, { lean: 0.05 });
    R.shadow(ctx, 850, 522, 200);
    R.kart(ctx, K[1], 850, 510, 200, { lean: -0.04 });
    // HERO: you, 330px wide (32% of cover), mid-smash
    // through the left half of the hole so the gold cut
    // alley stays visible beside you; soup in hand
    debris(ctx, 430, 400, 205);
    R.shadow(ctx, 430, 540, 340);
    R.kart(ctx, K[0], 430, 528, 330,
      { lean: -0.06, flame: true, soup: true });
    debris(ctx, 430, 380, 235);
    R.driftStars(ctx, 430, 500, 330, t);
    // labels LAST, clear of karts and debris
    wallLabel(ctx, 500, 258, "YOUR CUT OPEN -3.2s", 37,
      "#fde047");
    wallLabel(ctx, 762, 330, "WALL INTACT", 29, "#ffffff");
    caption(ctx, 24, 18, 512, "SMASH THE WALL -3.2s",
      "RIVALS USE IT TOO", "#b91c1c", "#0f766e");
  }

  // SHOT 2 — GRID: all 16 bright karts, countdown,
  // one sign. Loop start.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04, oil: false });
    checkerEdges(ctx);
    R.gantry(ctx, [{ text: "LANTERN BEND", size: 28,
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
    R.countdownLights(ctx, 300, 250, 2, 1.3);
    caption(ctx, 596, 188, 404, "ALL 16 IN 1.9s",
      "24 CUPS · 72 WALLS", "#92400e", "#047857");
  }

  // SHOT 3 — RIVAL USES YOUR CUT, lap 3: Vex pink
  // through your broken wall on the gold route, you
  // ahead with soup in hand, teal spun on your soup
  // pool (secondary comeback, no text).
  function comeback(ctx, t) {
    base(ctx, t, { oil: false });
    checkerEdges(ctx);
    giantArch(ctx, t);
    brickWall(ctx, 250, 272, 640, 168, 600, 290);
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 15;
    ctx.setLineDash([28, 18]); ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(600, 436);
    ctx.quadraticCurveTo(640, 500, 700, 552);
    ctx.stroke(); ctx.setLineDash([]);
    // teal spun on your soup pool, far left, clear
    R.soupPool(ctx, 150, 510, 180);
    R.shadow(ctx, 150, 504, 164);
    R.kart(ctx, K[2], 150, 494, 164, { spin: 0.7 });
    R.driftStars(ctx, 150, 466, 164, t);
    // VEX through your cut, large pink
    debris(ctx, 640, 420, 150);
    R.shadow(ctx, 664, 532, 252);
    R.kart(ctx, K[1], 664, 520, 252, { lean: 0.05, flame: true });
    // YOU ahead left-foreground, soup in hand
    R.shadow(ctx, 392, 542, 292);
    R.kart(ctx, K[0], 392, 530, 292,
      { lean: -0.05, flame: true, soup: true });
    wallLabel(ctx, 600, 244, "YOUR CUT OPEN -3.2s", 33,
      "#fde047");
    caption(ctx, 24, 18, 540, "VEX USED YOUR CUT",
      "-3.2s · LAP 3", "#b91c1c", "#0f766e");
  }

  // SHOT 4 — 1ST PLACE podium, won by 0.4s. One sign,
  // confetti, checkered flags, trophies. Loop end.
  function finish(ctx, t) {
    base(ctx, t, { checker: 0.10, oil: false });
    checkerEdges(ctx);
    var confCols = ["#ef4444", "#f59e0b", "#22c55e",
      "#3b82f6", "#ec4899", "#2dd4bf"];
    for (var ci = 0; ci < 60; ci++) {
      ctx.fillStyle = confCols[ci % 6];
      ctx.save();
      ctx.translate(80 + (ci * 137) % 880,
        170 + (ci * 89) % 280);
      ctx.rotate(ci * 0.7);
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
    [86, 938].forEach(function (fx) {
      ctx.fillStyle = "#451a03";
      ctx.fillRect(fx, 230, 8, 300);
      for (var fr = 0; fr < 4; fr++)
        for (var fc = 0; fc < 5; fc++) {
          ctx.fillStyle = (fr + fc) % 2 ? "#1c1917" : "#fffbeb";
          ctx.fillRect(fx + 8 + fc * 17, 230 + fr * 17 +
            Math.sin(fc * 1.2) * 4, 17, 17);
        }
    });
    R.trophy(ctx, 150, 470, 110);
    R.trophy(ctx, 874, 470, 110);
    [[258, 452, 170, 96, "#cbd5e1", "2"],
     [428, 398, 190, 150, "#f59e0b", "1"],
     [618, 472, 170, 76, "#d97706", "3"]].forEach(function (s) {
      ctx.fillStyle = "rgba(69,26,3,0.30)";
      ctx.fillRect(s[0] + 8, s[1] + 10, s[2], s[3]);
      ctx.fillStyle = s[4];
      ctx.fillRect(s[0], s[1], s[2], s[3]);
      ctx.fillStyle = "#fffbeb";
      ctx.font = "900 58px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(s[5], s[0] + s[2] / 2, s[1] + s[3] / 2);
    });
    R.kart(ctx, K[2], 703, 462, 168, {});
    R.kart(ctx, K[1], 343, 442, 186, { lean: 0.05 });
    R.kart(ctx, K[0], 523, 388, 238,
      { flame: true, soup: true });
    R.driftStars(ctx, 523, 316, 238, t);
    caption(ctx, 232, 52, 560, "★ 1ST PLACE ★",
      "WON BY 0.4s · 864 MEDALS", "#92400e", "#0f766e");
    wallLabel(ctx, 512, 198, "192 TROPHIES · 24 ITEMS", 28,
      "#92400e");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
