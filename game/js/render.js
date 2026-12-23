// LANTERN ALLEY GP (kart35n depth) — scene primitives:
// lantern NIGHT-MARKET alley GP: indigo night, giant
// festival dragon arching over the track, glowing stalls
// and banners, warm cohesive palette, low 3/4 chase road,
// drift-painted
// lantern-oil lanes (gold yours, magenta Vex, contested
// where they cross), soup slick pools, toll fork, FINISH
// gantry, standings tower, minimap, distinct named karts.
// No HUD lives here; every cue is an object in the world.
// Zero text is ever drawn over a kart.
(function () {
  "use strict";

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Road projection: lane -1..1, depth 0 foreground, 1 far.
  function project(lane, depth) {
    var d = Math.max(0, Math.min(1.05, depth));
    var y = 648 - 402 * Math.pow(d, 0.72);
    var halfW = 492 * (1 - d) + 64 * d;
    var cx = 492 + 150 * d * d;
    return { x: cx + lane * halfW, y: y, halfW: halfW, cx: cx,
             scale: 1 - d * 0.8 };
  }

  var LANTERN_COLOURS = ["#fbbf24", "#f472b6", "#34d399",
    "#fb7185", "#67e8f9", "#fde68a", "#a78bfa"];

  function lantern(ctx, x, y, s, colour) {
    ctx.save();
    ctx.shadowColor = colour; ctx.shadowBlur = s * 1.5;
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.72, s, 0, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(69,26,3,0.55)"; ctx.lineWidth = Math.max(1, s * 0.09);
    [-0.45, 0, 0.45].forEach(function (f) {
      ctx.beginPath();
      ctx.ellipse(x, y, Math.abs(s * 0.72 * (1 - Math.abs(f))), s, 0, 0, 7);
      ctx.stroke();
    });
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x - s * 0.3, y - s * 1.12, s * 0.6, s * 0.18);
    ctx.fillRect(x - s * 0.3, y + s * 0.96, s * 0.6, s * 0.18);
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = Math.max(1, s * 0.1);
    ctx.beginPath(); ctx.moveTo(x, y + s * 1.14);
    ctx.lineTo(x, y + s * 1.55); ctx.stroke();
    ctx.restore();
  }

  // Giant festival dragon arching over the track, lantern
  // in its claw, counts banner strung beneath its belly.
  function dragon(ctx, t) {
    ctx.save();
    var bob = Math.sin(t * 1.6) * 4;
    // segmented body: thick arc of teal/gold scales
    ctx.lineCap = "round";
    for (var i = 0; i <= 26; i++) {
      var f = i / 26;
      var x = 205 + f * 500;
      var y = 252 - Math.sin(f * Math.PI) * 128 + bob * Math.sin(f * Math.PI);
      var r = 30 - Math.abs(f - 0.5) * 22;
      ctx.fillStyle = i % 2 ? "#0d9488" : "#14b8a6";
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(x, y + r * 0.45, r * 0.55, 0, Math.PI); ctx.fill();
      // back fins
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.moveTo(x - r * 0.5, y - r * 0.8);
      ctx.lineTo(x, y - r * 1.65);
      ctx.lineTo(x + r * 0.5, y - r * 0.8);
      ctx.closePath(); ctx.fill();
    }
    // tail flame left
    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.moveTo(205, 252 + bob * 0.1);
    ctx.quadraticCurveTo(140, 214, 168, 168);
    ctx.quadraticCurveTo(198, 206, 220, 226);
    ctx.closePath(); ctx.fill();
    // head right: snout, horns, eye, whiskers, teeth
    var hx = 742, hy = 238 + bob * 0.4;
    ctx.fillStyle = "#0d9488";
    ctx.beginPath(); ctx.ellipse(hx, hy, 58, 42, 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = "#14b8a6";
    ctx.beginPath(); ctx.ellipse(hx + 44, hy + 16, 40, 24, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = "#fef3c7";
    [-1, 1].forEach(function (s) {
      ctx.beginPath();
      ctx.moveTo(hx - 18 + s * 22, hy - 34);
      ctx.quadraticCurveTo(hx - 34 + s * 30, hy - 86, hx - 6 + s * 44, hy - 92);
      ctx.quadraticCurveTo(hx + s * 26, hy - 58, hx + 6 + s * 20, hy - 30);
      ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(hx + 14, hy - 16, 15, 0, 7); ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.beginPath(); ctx.arc(hx + 18, hy - 16, 7.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath(); ctx.arc(hx + 66, hy + 4, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 5;
    [0, 1].forEach(function (i) {
      ctx.beginPath();
      ctx.moveTo(hx + 58, hy + 20 + i * 12);
      ctx.quadraticCurveTo(hx + 118, hy + 8 + i * 34, hx + 132, hy + 44 + i * 30);
      ctx.stroke();
    });
    ctx.fillStyle = "#ffffff";
    for (var th = 0; th < 4; th++) {
      ctx.beginPath();
      ctx.moveTo(hx + 22 + th * 18, hy + 36);
      ctx.lineTo(hx + 30 + th * 18, hy + 52);
      ctx.lineTo(hx + 38 + th * 18, hy + 36);
      ctx.closePath(); ctx.fill();
    }
    // claw holding the great lantern over the racing line
    ctx.strokeStyle = "#0d9488"; ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(590, 168 + bob);
    ctx.quadraticCurveTo(618, 214 + bob, 602, 240 + bob);
    ctx.stroke();
    lantern(ctx, 602, 272 + bob, 27, "#f59e0b");
    // kart36n raw: NO counts banner strung under the
    // dragon — a poster banner killed kart35n. Counts
    // live on the results debrief board instead. A
    // plain lantern string hangs here, no text.
    ctx.strokeStyle = "rgba(69,26,3,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(300, 44);
    ctx.quadraticCurveTo(512, 92, 724, 44); ctx.stroke();
    for (var li = 0; li < 9; li++) {
      var lf = li / 8;
      lantern(ctx, 300 + lf * 424,
        44 + Math.sin(lf * Math.PI) * 42 + 16, 13,
        LANTERN_COLOURS[li % LANTERN_COLOURS.length]);
    }
    ctx.restore();
  }

  function sky(ctx, t) {
    // NIGHT MARKET: indigo-to-ember sky, moon, stars,
    // dark rooftops with lit windows, dragon over track.
    var g = ctx.createLinearGradient(0, 0, 0, 310);
    g.addColorStop(0, "#1e1b4b");
    g.addColorStop(0.5, "#4c1d95");
    g.addColorStop(0.82, "#9d2c5a");
    g.addColorStop(1, "#ea580c");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 310);
    for (var st = 0; st < 70; st++) {
      ctx.fillStyle = st % 3 ? "rgba(255,255,255,0.85)"
        : "rgba(253,230,138,0.95)";
      ctx.beginPath();
      ctx.arc((st * 149) % 1024, (st * 67) % 150 + 8,
        st % 4 === 0 ? 2.6 : 1.5, 0, 7); ctx.fill();
    }
    // full moon with halo, top right
    ctx.fillStyle = "rgba(254,240,138,0.30)";
    ctx.beginPath(); ctx.arc(900, 58, 54, 0, 7); ctx.fill();
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath(); ctx.arc(900, 58, 36, 0, 7); ctx.fill();
    ctx.fillStyle = "#fde68a";
    [[-12, -8, 7], [12, 10, 9], [4, -18, 5]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(900 + c[0], 58 + c[1], c[2], 0, 7); ctx.fill();
    });
    // dark hill silhouettes
    ctx.fillStyle = "#312e81";
    ctx.beginPath(); ctx.moveTo(0, 268);
    ctx.quadraticCurveTo(180, 168, 380, 248);
    ctx.quadraticCurveTo(560, 178, 760, 244);
    ctx.quadraticCurveTo(900, 196, 1024, 252);
    ctx.lineTo(1024, 310); ctx.lineTo(0, 310); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.moveTo(0, 292);
    ctx.quadraticCurveTo(240, 216, 480, 282);
    ctx.quadraticCurveTo(720, 224, 1024, 288);
    ctx.lineTo(1024, 310); ctx.lineTo(0, 310); ctx.closePath(); ctx.fill();
    // night rooftops: deep walls, ember roofs, lit windows
    var roofs = [[-20, 216, 190, 114], [150, 186, 170, 144],
      [300, 228, 150, 102], [560, 198, 180, 132],
      [720, 232, 160, 98], [860, 190, 190, 140]];
    var walls = ["#3b2d4d", "#43304a", "#2d3a4d", "#46352b",
      "#2e2a52", "#402a44"];
    var roofCols = ["#c2410c", "#0f766e", "#be185d", "#6d28d9",
      "#0369a1", "#b91c1c"];
    roofs.forEach(function (b, bi) {
      ctx.fillStyle = "rgba(120,53,15,0.20)";
      ctx.fillRect(b[0] + 10, b[1] + 12, b[2], b[3]);
      ctx.fillStyle = walls[bi % 6];
      ctx.fillRect(b[0], b[1], b[2], b[3]);
      ctx.strokeStyle = "rgba(120,53,15,0.25)"; ctx.lineWidth = 2;
      ctx.strokeRect(b[0], b[1], b[2], b[3]);
      ctx.fillStyle = roofCols[bi % 6];
      ctx.beginPath();
      ctx.moveTo(b[0] - 12, b[1]); ctx.lineTo(b[0] + b[2] / 2, b[1] - 42);
      ctx.lineTo(b[0] + b[2] + 12, b[1]); ctx.closePath(); ctx.fill();
      for (var wy = 0; wy < 3; wy++) for (var wx = 0; wx < 4; wx++) {
        if ((wx * 3 + wy * 5 + bi) % 3 === 0) continue;
        ctx.fillStyle = (wx + wy + bi) % 4 === 0 ? "#f472b6" : "#fbbf24";
        ctx.fillRect(b[0] + 18 + wx * (b[2] - 36) / 4,
          b[1] + 20 + wy * 34, 17, 23);
        ctx.strokeStyle = "rgba(69,26,3,0.8)"; ctx.lineWidth = 2;
        ctx.strokeRect(b[0] + 18 + wx * (b[2] - 36) / 4,
          b[1] + 20 + wy * 34, 17, 23);
      }
    });
    // pagoda centre-far, lit tiers behind the dragon
    [0, 1, 2].forEach(function (tier) {
      var w = 150 - tier * 34, y = 252 - tier * 44;
      ctx.fillStyle = "#134e4a";
      ctx.fillRect(512 - w / 2 + 16, y - 30, w - 32, 34);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(512 - 9, y - 24, 18, 20);
      ctx.fillStyle = "#0f766e";
      ctx.beginPath();
      ctx.moveTo(512 - w / 2, y - 28); ctx.lineTo(512, y - 56);
      ctx.lineTo(512 + w / 2, y - 28); ctx.closePath(); ctx.fill();
    });
    dragon(ctx, t);
    // market ground: deep plum cobble, warm lantern pools
    var pg = ctx.createLinearGradient(0, 270, 0, 640);
    pg.addColorStop(0, "#4a2c4d"); pg.addColorStop(1, "#2e1a38");
    ctx.fillStyle = pg; ctx.fillRect(0, 270, 1024, 370);
    [[180, 420], [850, 420], [512, 330]].forEach(function (lp) {
      var rg = ctx.createRadialGradient(lp[0], lp[1], 10, lp[0], lp[1], 260);
      rg.addColorStop(0, "rgba(251,191,36,0.28)");
      rg.addColorStop(1, "rgba(251,191,36,0)");
      ctx.fillStyle = rg; ctx.fillRect(lp[0] - 260, lp[1] - 260, 520, 520);
    });
    ctx.strokeStyle = "rgba(253,230,138,0.10)"; ctx.lineWidth = 2;
    for (var p = 0; p < 9; p++) {
      ctx.beginPath(); ctx.moveTo(0, 300 + p * 42);
      ctx.lineTo(1024, 300 + p * 42); ctx.stroke();
    }
    strings(ctx, t);
  }

  function strings(ctx, t) {
    [[-30, 22, 1054, 58, 11, 17],
     [-30, 96, 1054, 74, 9, 13]].forEach(function (s, si) {
      ctx.strokeStyle = "rgba(120,53,15,0.65)"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var i = 0; i <= 40; i++) {
        var f = i / 40;
        var x = s[0] + (s[2] - s[0]) * f;
        var y = s[1] + (s[3] - s[1]) * f + Math.sin(f * Math.PI) * 34;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (var j = 0; j < s[4]; j++) {
        var f2 = (j + 0.5) / s[4];
        var lx = s[0] + (s[2] - s[0]) * f2;
        var ly = s[1] + (s[3] - s[1]) * f2 + Math.sin(f2 * Math.PI) * 34;
        var sway = Math.sin(t * 1.4 + j * 1.3 + si * 2) * 2;
        lantern(ctx, lx + sway, ly + s[5] + 4, s[5],
          LANTERN_COLOURS[(j + si * 3) % LANTERN_COLOURS.length]);
      }
    });
  }

  // One market stall: striped awning, counter of goods,
  // crates, hanging lantern, crowd heads. side -1 left.
  function stall(ctx, x, y, s, side, hue, seed) {
    var w = 150 * s, h = 118 * s;
    ctx.save(); ctx.translate(x, y);
    // counter + goods
    ctx.fillStyle = "#5b3413";
    ctx.fillRect(-w / 2, -h * 0.34, w, h * 0.34);
    ctx.fillStyle = "#7c4a1e";
    ctx.fillRect(-w / 2, -h * 0.40, w, h * 0.09);
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = LANTERN_COLOURS[(i + seed) % 7];
      ctx.beginPath();
      ctx.arc(-w / 2 + (i + 0.5) * w / 6, -h * 0.44,
        w * 0.055, 0, 7); ctx.fill();
    }
    // posts + striped awning
    ctx.fillStyle = "#3b2108";
    ctx.fillRect(-w / 2 + 4, -h, 7 * s + 2, h);
    ctx.fillRect(w / 2 - 11 * s, -h, 7 * s + 2, h);
    for (var a = 0; a < 6; a++) {
      ctx.fillStyle = a % 2 ? "#fff7ed" : hue;
      ctx.beginPath();
      var ax = -w * 0.58 + a * w * 1.16 / 6;
      ctx.moveTo(ax, -h * 0.78);
      ctx.lineTo(ax + w * 1.16 / 6, -h * 0.78);
      ctx.lineTo(ax + w * 1.16 / 6 - w * 0.05, -h * 1.06);
      ctx.lineTo(ax - w * 0.05, -h * 1.06);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.arc(ax + w * 1.16 / 12, -h * 0.78, w * 1.16 / 12, 0, Math.PI);
      ctx.fill();
    }
    // crates + sacks beside the counter
    ctx.fillStyle = "#92400e";
    ctx.fillRect(side * w * 0.52 - w * 0.16, -h * 0.30, w * 0.32, h * 0.30);
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = 2;
    ctx.strokeRect(side * w * 0.52 - w * 0.16, -h * 0.30, w * 0.32, h * 0.30);
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.ellipse(side * w * 0.52, -h * 0.36, w * 0.13, h * 0.10, 0, 0, 7);
    ctx.fill();
    // crowd heads behind counter
    for (var c = 0; c < 3; c++) {
      var cx = -w * 0.3 + c * w * 0.3;
      ctx.fillStyle = ["#fbbf24", "#f472b6", "#67e8f9"][(c + seed) % 3];
      ctx.beginPath(); ctx.arc(cx, -h * 0.56, w * 0.075, 0, 7); ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(cx, -h * 0.60, w * 0.055, 0, 7); ctx.fill();
    }
    lantern(ctx, -side * w * 0.42, -h * 0.62, 13 * s + 3,
      LANTERN_COLOURS[seed % 7]);
    // vertical festival banner on the outer post
    var bx = side * w * 0.56;
    ctx.fillStyle = hue;
    ctx.fillRect(bx - w * 0.07, -h * 1.28, w * 0.14, h * 0.72);
    ctx.beginPath();
    ctx.moveTo(bx - w * 0.07, -h * 0.56);
    ctx.lineTo(bx, -h * 0.42);
    ctx.lineTo(bx + w * 0.07, -h * 0.56);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fffbeb";
    ctx.font = "900 " + Math.round(w * 0.11) + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(["★", "◆", "●", "✦", "▲"][seed % 5], bx, -h * 1.08);
    ctx.fillText(["GP", "夜", "市", "祭", "灯"][seed % 5], bx, -h * 0.82);
    ctx.restore();
  }

  function stalls(ctx, t) {
    var hues = ["#db2777", "#059669", "#d97706", "#7c3aed", "#0891b2"];
    for (var i = 2; i >= 0; i--) {
      var d = 0.10 + i * 0.30;
      var pl = project(-1.22, d), pr = project(1.22, d);
      stall(ctx, pl.x - 40 * pl.scale, pl.y + 8, pl.scale * 1.15, -1,
        hues[i % 5], i * 2 + 1);
      stall(ctx, pr.x + 40 * pr.scale, pr.y + 8, pr.scale * 1.15, 1,
        hues[(i + 2) % 5], i * 3 + 2);
    }
  }

  // Glossy oil band following a wavy lane — the continuous
  // system made visible. Ownership is colour only.
  function oilBand(ctx, centre, width, colour, alpha, phase) {
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.beginPath();
    var i, p;
    for (i = 0; i <= 24; i++) {
      var d = i / 24;
      var lane = centre + Math.sin(d * 5.4 + phase) * 0.10 - width / 2;
      p = project(lane, d);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    for (i = 24; i >= 0; i--) {
      var d2 = i / 24;
      var lane2 = centre + Math.sin(d2 * 5.4 + phase) * 0.10 + width / 2;
      p = project(lane2, d2);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath(); ctx.fill();
    // glossy streaks
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
    for (var s = 0; s < 7; s++) {
      var dd = 0.06 + s * 0.13;
      var pp = project(centre + Math.sin(dd * 5.4 + phase) * 0.10, dd);
      ctx.beginPath();
      ctx.moveTo(pp.x - 26 * pp.scale, pp.y);
      ctx.lineTo(pp.x + 30 * pp.scale, pp.y - 4 * pp.scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  function road(ctx, t, opts) {
    opts = opts || {};
    var ptsL = [], ptsR = [], i, p;
    for (i = 0; i <= 20; i++) {
      ptsL.push(project(-1, i / 20)); ptsR.push(project(1, i / 20));
    }
    // kerbs: red/white segments
    for (i = 0; i < 20; i++) {
      [-1, 1].forEach(function (side) {
        var a = project(side, i / 20), b = project(side, (i + 1) / 20);
        ctx.fillStyle = i % 2 ? "#f8fafc" : "#dc2626";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(a.x + side * 26 * a.scale, a.y);
        ctx.lineTo(b.x + side * 26 * b.scale, b.y);
        ctx.lineTo(b.x, b.y);
        ctx.closePath(); ctx.fill();
      });
    }
    var ag = ctx.createLinearGradient(0, 246, 0, 648);
    ag.addColorStop(0, "#6b4a5e"); ag.addColorStop(1, "#4a3049");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ptsL.forEach(function (q, j) {
      if (j === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    });
    for (i = 20; i >= 0; i--) ctx.lineTo(ptsR[i].x, ptsR[i].y);
    ctx.closePath(); ctx.fill();
    // cobble arcs
    ctx.strokeStyle = "rgba(253,230,138,0.16)"; ctx.lineWidth = 2;
    for (i = 0; i < 12; i++) {
      var d = i / 12, a2 = project(-1, d), b2 = project(1, d);
      ctx.beginPath(); ctx.moveTo(a2.x, a2.y);
      ctx.quadraticCurveTo((a2.x + b2.x) / 2, a2.y + 14 * a2.scale,
        b2.x, b2.y); ctx.stroke();
    }
    // THE OIL LANES: gold yours (left), magenta Vex (right),
    // contested overlap where they cross mid-alley.
    if (opts.oil !== false) {
      oilBand(ctx, 0.60, 0.70, "#c026d3", 0.88, 2.2);
      oilBand(ctx, -0.42, 0.78, "#d97706", 0.90, 0.4);
      oilBand(ctx, 0.08, 0.26, "#fef3c7", 0.55, 1.3);
    }
    // centre dashes scrolling toward camera
    ctx.fillStyle = "rgba(253,230,138,0.65)";
    for (i = 0; i < 12; i++) {
      var dd = ((i / 12) + (t * 0.14 % (1 / 12))) % 1;
      p = project(0.02, dd);
      ctx.fillRect(p.x - 4 * p.scale, p.y - 15 * p.scale,
        8 * p.scale, 28 * p.scale);
    }
    if (opts.checker !== undefined) {
      var d0 = opts.checker;
      for (var rIdx = 0; rIdx < 2; rIdx++)
        for (var cIdx = 0; cIdx < 10; cIdx++) {
          var laneC = -1 + cIdx * 0.2;
          var pa = project(laneC, d0 + rIdx * 0.022);
          var pb = project(laneC + 0.2, d0 + rIdx * 0.022);
          var pc = project(laneC + 0.2, d0 + (rIdx + 1) * 0.022);
          var pd = project(laneC, d0 + (rIdx + 1) * 0.022);
          ctx.fillStyle = (rIdx + cIdx) % 2 ? "#0f172a" : "#f8fafc";
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
          ctx.lineTo(pc.x, pc.y); ctx.lineTo(pd.x, pd.y);
          ctx.closePath(); ctx.fill();
        }
    }
  }

  // Soup slick pool: pale broth, bubbles, splash crown.
  function soupPool(ctx, x, y, w) {
    ctx.save();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.ellipse(x, y, w * 0.62, w * 0.20, -0.06, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath(); ctx.ellipse(x, y - w * 0.02, w * 0.5, w * 0.15, -0.06, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    for (var i = 0; i < 9; i++) {
      var bx = x + Math.cos(i * 2.4) * w * (0.2 + (i % 3) * 0.13);
      var by = y + Math.sin(i * 2.4) * w * 0.09;
      ctx.beginPath(); ctx.arc(bx, by, w * 0.028 + (i % 3) * 2, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = "#fffbeb"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (var s = 0; s < 7; s++) {
      var a = Math.PI * (0.15 + s * 0.12);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * w * 0.42, y - Math.sin(a) * w * 0.10);
      ctx.lineTo(x + Math.cos(a) * w * 0.58, y - Math.sin(a) * w * 0.30);
      ctx.stroke();
    }
    ctx.restore();
  }

  function shadow(ctx, x, y, w) {
    ctx.fillStyle = "rgba(120,53,15,0.35)";
    ctx.beginPath(); ctx.ellipse(x, y, w * 0.52, w * 0.13, 0, 0, 7);
    ctx.fill();
  }

  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 ? r * 0.45 : r;
      var px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }

  function pattern(ctx, kind, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -h * 0.04); ctx.lineTo(-w * 0.34, -h * 0.44);
    ctx.quadraticCurveTo(-w * 0.32, -h * 0.58, -w * 0.18, -h * 0.60);
    ctx.lineTo(w * 0.18, -h * 0.60);
    ctx.quadraticCurveTo(w * 0.32, -h * 0.58, w * 0.34, -h * 0.44);
    ctx.lineTo(w * 0.38, -h * 0.04);
    ctx.quadraticCurveTo(0, h * 0.04, -w * 0.38, -h * 0.04);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    var i;
    if (kind === "dots") {
      for (i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.arc(-w * 0.32 + (i % 5) * w * 0.16,
          -h * 0.52 + Math.floor(i / 5) * h * 0.2, w * 0.035, 0, 7);
        ctx.fill();
      }
    } else if (kind === "stripes") {
      for (i = 0; i < 5; i++)
        ctx.fillRect(-w * 0.4 + i * w * 0.17, -h * 0.62, w * 0.07, h * 0.66);
    } else if (kind === "checker") {
      for (i = 0; i < 24; i++)
        if ((i + Math.floor(i / 6)) % 2)
          ctx.fillRect(-w * 0.38 + (i % 6) * w * 0.127,
            -h * 0.58 + Math.floor(i / 6) * h * 0.15, w * 0.127, h * 0.15);
    } else if (kind === "zigzag") {
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = w * 0.045;
      [0.18, 0.38].forEach(function (f) {
        ctx.beginPath();
        for (var j = 0; j <= 6; j++) {
          var x = -w * 0.38 + j * w * 0.127;
          var y = -h * f + (j % 2 ? -h * 0.07 : h * 0.07);
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    } else { // flame
      ctx.fillStyle = "rgba(254,240,138,0.8)";
      for (i = 0; i < 5; i++) {
        var fx = -w * 0.3 + i * w * 0.15;
        ctx.beginPath();
        ctx.moveTo(fx, 0);
        ctx.quadraticCurveTo(fx + w * 0.09, -h * 0.3, fx + w * 0.03, -h * 0.5);
        ctx.quadraticCurveTo(fx + w * 0.13, -h * 0.28, fx + w * 0.12, 0);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  // One kart, rear 3/4. opts: lean, spin, flame.
  function kart(ctx, spec, x, y, w, opts) {
    opts = opts || {};
    var h = w * 0.66;
    ctx.save(); ctx.translate(x, y);
    if (opts.spin) ctx.rotate(opts.spin);
    else if (opts.lean) ctx.rotate(opts.lean);
    if (opts.flame) {
      [-0.30, 0.30].forEach(function (fx) {
        var fg = ctx.createLinearGradient(0, 0, 0, h * 0.46);
        fg.addColorStop(0, "#fef08a"); fg.addColorStop(0.5, "#fb923c");
        fg.addColorStop(1, "rgba(239,68,68,0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(fx * w - w * 0.09, -h * 0.06);
        ctx.lineTo(fx * w + w * 0.09, -h * 0.06);
        ctx.lineTo(fx * w + Math.sign(fx) * w * 0.05, h * 0.46);
        ctx.closePath(); ctx.fill();
      });
    }
    // DISTINCT SILHOUETTE per driver (kart35n): shape is
    // identity, never colour-only — pot, tail, cape, sail,
    // teapot, sting, lantern stack read at 384px.
    var shape = spec.shape || "";
    if (shape === "cape") {
      ctx.fillStyle = "#500724";
      ctx.beginPath();
      ctx.moveTo(-w * 0.30, -h * 0.72);
      ctx.quadraticCurveTo(-w * 0.78, -h * 0.30, -w * 0.62, h * 0.10);
      ctx.lineTo(-w * 0.18, -h * 0.10);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.30, -h * 0.72);
      ctx.quadraticCurveTo(w * 0.78, -h * 0.30, w * 0.62, h * 0.10);
      ctx.lineTo(w * 0.18, -h * 0.10);
      ctx.closePath(); ctx.fill();
    } else if (shape === "fox-tail") {
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.moveTo(w * 0.30, -h * 0.30);
      ctx.quadraticCurveTo(w * 0.95, -h * 0.55, w * 0.88, -h * 1.18);
      ctx.quadraticCurveTo(w * 0.55, -h * 0.95, w * 0.34, -h * 0.62);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff7ed";
      ctx.beginPath(); ctx.ellipse(w * 0.86, -h * 1.10, w * 0.11, h * 0.16, 0.4, 0, 7); ctx.fill();
    } else if (shape === "leaf-sail" || shape === "moon-wing") {
      ctx.fillStyle = shape === "leaf-sail" ? "#22c55e" : "#93c5fd";
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.55);
      ctx.quadraticCurveTo(w * 0.62, -h * 1.30, w * 0.10, -h * 1.42);
      ctx.quadraticCurveTo(-w * 0.30, -h * 1.05, 0, -h * 0.55);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(69,26,3,0.6)"; ctx.lineWidth = Math.max(2, w * 0.014);
      ctx.stroke();
    } else if (shape === "sting") {
      ctx.fillStyle = "#1c1917";
      ctx.beginPath();
      ctx.moveTo(-w * 0.10, -h * 0.55);
      ctx.quadraticCurveTo(0, -h * 1.30, w * 0.34, -h * 1.38);
      ctx.quadraticCurveTo(w * 0.10, -h * 0.95, w * 0.14, -h * 0.55);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(w * 0.30, -h * 1.36, w * 0.07, 0, 7); ctx.fill();
    } else if (shape === "broth-pot" || shape === "giant-lantern") {
      // huge round vessel body behind the driver
      ctx.fillStyle = shape === "broth-pot" ? "#164e63" : "#b45309";
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.52, w * 0.52, h * 0.52, 0, 0, 7); ctx.fill();
      ctx.fillStyle = shape === "broth-pot" ? "#fef3c7" : "#f59e0b";
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.78, w * 0.44, h * 0.20, 0, 0, 7); ctx.fill();
      if (shape === "broth-pot") {
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = Math.max(2, w * 0.03); ctx.lineCap = "round";
        [-0.22, 0, 0.22].forEach(function (sx) {
          ctx.beginPath();
          ctx.moveTo(sx * w, -h * 0.92);
          ctx.quadraticCurveTo(sx * w + w * 0.08, -h * 1.12, sx * w, -h * 1.30);
          ctx.stroke();
        });
      } else {
        ctx.strokeStyle = "rgba(69,26,3,0.55)";
        ctx.lineWidth = Math.max(2, w * 0.016);
        [-0.3, 0, 0.3].forEach(function (fx) {
          ctx.beginPath();
          ctx.ellipse(fx * w, -h * 0.52, w * 0.16, h * 0.52, 0, 0, 7);
          ctx.stroke();
        });
      }
    }
    ctx.fillStyle = "#111827";
    [[-0.46, -0.58], [0.32, -0.58]].forEach(function (wh) {
      rr(ctx, wh[0] * w, wh[1] * h, w * 0.14, h * 0.30, w * 0.05); ctx.fill();
    });
    ctx.fillStyle = spec.trim;
    rr(ctx, -w * 0.44, -h * 0.52, w * 0.20, h * 0.34, w * 0.06); ctx.fill();
    rr(ctx, w * 0.24, -h * 0.52, w * 0.20, h * 0.34, w * 0.06); ctx.fill();
    var bg = ctx.createLinearGradient(0, -h * 0.62, 0, 0);
    bg.addColorStop(0, spec.body); bg.addColorStop(1, spec.trim);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -h * 0.04); ctx.lineTo(-w * 0.34, -h * 0.44);
    ctx.quadraticCurveTo(-w * 0.32, -h * 0.58, -w * 0.18, -h * 0.60);
    ctx.lineTo(w * 0.18, -h * 0.60);
    ctx.quadraticCurveTo(w * 0.32, -h * 0.58, w * 0.34, -h * 0.44);
    ctx.lineTo(w * 0.38, -h * 0.04);
    ctx.quadraticCurveTo(0, h * 0.04, -w * 0.38, -h * 0.04);
    ctx.closePath(); ctx.fill();
    pattern(ctx, spec.pattern, w, h);
    ctx.strokeStyle = "rgba(30,10,5,0.65)"; ctx.lineWidth = Math.max(2, w * 0.016);
    ctx.stroke();
    // lantern pole on the right rear corner, lit in oil colour
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = Math.max(2, w * 0.02);
    ctx.beginPath();
    ctx.moveTo(w * 0.36, -h * 0.30);
    ctx.quadraticCurveTo(w * 0.52, -h * 0.85, w * 0.40, -h * 1.02);
    ctx.stroke();
    lantern(ctx, w * 0.40, -h * 0.94, w * 0.085, spec.oil || "#fbbf24");
    // big rear wheels + hubs
    ctx.fillStyle = "#0b1120";
    [[-0.52, -0.38], [0.31, -0.38]].forEach(function (wh) {
      rr(ctx, wh[0] * w, wh[1] * h, w * 0.21, h * 0.42, w * 0.06); ctx.fill();
    });
    [-0.415, 0.415].forEach(function (hx) {
      ctx.fillStyle = "#e5e7eb";
      ctx.beginPath(); ctx.arc(hx * w, -h * 0.17, w * 0.05, 0, 7); ctx.fill();
      ctx.fillStyle = spec.body;
      ctx.beginPath(); ctx.arc(hx * w, -h * 0.17, w * 0.024, 0, 7); ctx.fill();
    });
    // rear wing
    ctx.fillStyle = spec.trim;
    ctx.fillRect(-w * 0.16, -h * 0.72, w * 0.06, h * 0.16);
    ctx.fillRect(w * 0.10, -h * 0.72, w * 0.06, h * 0.16);
    rr(ctx, -w * 0.44, -h * 0.84, w * 0.88, h * 0.12, w * 0.04); ctx.fill();
    ctx.fillStyle = spec.body;
    ctx.fillRect(-w * 0.44, -h * 0.92, w * 0.07, h * 0.20);
    ctx.fillRect(w * 0.37, -h * 0.92, w * 0.07, h * 0.20);
    // seat, torso, arms
    ctx.fillStyle = "#1f2937";
    rr(ctx, -w * 0.16, -h * 0.68, w * 0.32, h * 0.28, w * 0.08); ctx.fill();
    ctx.fillStyle = spec.body;
    rr(ctx, -w * 0.12, -h * 0.74, w * 0.24, h * 0.24, w * 0.09); ctx.fill();
    ctx.strokeStyle = spec.body; ctx.lineWidth = w * 0.07; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-w * 0.12, -h * 0.62); ctx.lineTo(-w * 0.20, -h * 0.50);
    ctx.moveTo(w * 0.12, -h * 0.62); ctx.lineTo(w * 0.20, -h * 0.50);
    ctx.stroke();
    // helmet in kart colour, white stripe, visor
    ctx.fillStyle = spec.body;
    ctx.beginPath(); ctx.arc(0, -h * 0.82, w * 0.155, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-w * 0.032, -h * 0.82 - w * 0.155, w * 0.064, w * 0.20);
    ctx.fillStyle = "rgba(15,23,42,0.85)";
    rr(ctx, -w * 0.13, -h * 0.82 - w * 0.045, w * 0.26, w * 0.075, w * 0.035);
    ctx.fill();
    accessory(ctx, spec.accessory, w, h);
    if (shape === "lantern-stack") {
      // YOU: three stacked paper lanterns on the rear pole
      lantern(ctx, -w * 0.44, -h * 0.62, w * 0.11, "#f472b6");
      lantern(ctx, -w * 0.48, -h * 0.92, w * 0.10, "#fbbf24");
      lantern(ctx, -w * 0.44, -h * 1.20, w * 0.09, "#34d399");
    } else if (shape === "teapot") {
      ctx.fillStyle = "#065f46";
      ctx.beginPath(); ctx.ellipse(-w * 0.46, -h * 0.72, w * 0.20, h * 0.22, 0, 0, 7); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-w * 0.60, -h * 0.80);
      ctx.lineTo(-w * 0.84, -h * 1.02);
      ctx.lineTo(-w * 0.52, -h * 0.62);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = Math.max(2, w * 0.028); ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-w * 0.82, -h * 1.04);
      ctx.quadraticCurveTo(-w * 0.92, -h * 1.24, -w * 0.80, -h * 1.40);
      ctx.stroke();
    } else if (shape === "chili") {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(w * 0.34, -h * 0.55);
      ctx.quadraticCurveTo(w * 0.72, -h * 0.95, w * 0.58, -h * 1.34);
      ctx.quadraticCurveTo(w * 0.78, -h * 0.85, w * 0.50, -h * 0.48);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.ellipse(w * 0.57, -h * 1.34, w * 0.10, h * 0.07, 0.5, 0, 7); ctx.fill();
    } else if (shape === "shark-fin") {
      ctx.fillStyle = "#0369a1";
      ctx.beginPath();
      ctx.moveTo(-w * 0.06, -h * 0.60);
      ctx.quadraticCurveTo(w * 0.18, -h * 1.45, w * 0.52, -h * 0.62);
      ctx.closePath(); ctx.fill();
    } else if (shape === "round-pie") {
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath(); ctx.ellipse(0, -h * 0.34, w * 0.40, h * 0.30, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.beginPath(); ctx.ellipse(0, -h * 0.34, w * 0.30, h * 0.21, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 0.92;
    star(ctx, 0, -h * 0.30, w * 0.085);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function accessory(ctx, kind, w, h) {
    var y = -h * 0.82, r = w * 0.155;
    ctx.save();
    if (kind === "crown" || kind === "tiara") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, y - r * 0.75);
      ctx.lineTo(-r * 0.8, y - r * 1.45); ctx.lineTo(-r * 0.3, y - r * 1.0);
      ctx.lineTo(0, y - r * 1.6); ctx.lineTo(r * 0.3, y - r * 1.0);
      ctx.lineTo(r * 0.8, y - r * 1.45); ctx.lineTo(r * 0.8, y - r * 0.75);
      ctx.closePath(); ctx.fill();
    } else if (kind === "foxears" || kind === "horns") {
      ctx.fillStyle = kind === "foxears" ? "#ea580c" : "#fef3c7";
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.45, y - r * 0.7);
        ctx.lineTo(s * r * 1.05, y - r * 1.75);
        ctx.lineTo(s * r * 1.15, y - r * 0.45);
        ctx.closePath(); ctx.fill();
      });
    } else if (kind === "halo") {
      ctx.strokeStyle = "#fde68a"; ctx.lineWidth = w * 0.035;
      ctx.beginPath(); ctx.ellipse(0, y - r * 1.45, r * 0.95, r * 0.34, 0, 0, 7);
      ctx.stroke();
    } else if (kind === "mohawk" || kind === "plume") {
      ctx.fillStyle = kind === "plume" ? "#0ea5e9" : "#dc2626";
      for (var i = 0; i < 5; i++) {
        var a = Math.PI * (1.2 + i * 0.15);
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.95,
          w * 0.026, w * 0.075, a + Math.PI / 2, 0, 7);
        ctx.fill();
      }
    } else if (kind === "star") {
      ctx.fillStyle = "#fde68a"; star(ctx, 0, y - r * 1.5, r * 0.75);
    } else if (kind === "scarf") {
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = w * 0.07; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(r * 0.6, y + r * 0.7);
      ctx.quadraticCurveTo(r * 2.1, y + r * 0.5, r * 2.5, y + r * 1.5);
      ctx.stroke();
    } else if (kind === "leaf") {
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.ellipse(r * 0.5, y - r * 1.35, r * 0.85, r * 0.38, -0.6, 0, 7);
      ctx.fill();
    } else if (kind === "cap") {
      ctx.fillStyle = "#164e63";
      ctx.beginPath(); ctx.arc(0, y - r * 0.25, r * 1.02, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-r * 1.25, y - r * 0.32, r * 2.5, r * 0.22);
    } else if (kind === "bow") {
      ctx.fillStyle = "#f472b6";
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.ellipse(s * r * 0.75, y - r * 1.25, r * 0.7, r * 0.42, s * 0.5, 0, 7);
        ctx.fill();
      });
    } else if (kind === "fin") {
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, y - r * 0.8);
      ctx.quadraticCurveTo(r * 0.4, y - r * 2.0, r * 0.95, y - r * 0.75);
      ctx.closePath(); ctx.fill();
    } else if (kind === "bell") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(0, y - r * 1.45, r * 0.62, 0, 7); ctx.fill();
      ctx.fillStyle = "#92400e";
      ctx.fillRect(-r * 0.5, y - r * 1.05, r, r * 0.16);
    } else if (kind === "moon") {
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(0, y - r * 1.5, r * 0.7, 0, 7); ctx.fill();
      ctx.fillStyle = "#7dd3fc";
      ctx.beginPath(); ctx.arc(r * 0.42, y - r * 1.68, r * 0.58, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function driftStars(ctx, x, y, w, t) {
    ctx.fillStyle = "#fde68a";
    for (var i = 0; i < 7; i++) {
      var a = (i / 7) * Math.PI + t * 2;
      star(ctx, x + Math.cos(a) * w * (0.42 + (i % 3) * 0.09),
        y - Math.abs(Math.sin(a)) * w * 0.20 - (i % 2) * 8,
        7 + (i % 3) * 3);
    }
    ctx.strokeStyle = "rgba(248,250,252,0.55)"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y + 4, w * 0.55, w * 0.13, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  function itemBox(ctx, x, y, s, t) {
    var bob = Math.sin(t * 3 + x * 0.05) * 4;
    ctx.save(); ctx.translate(x, y + bob);
    ctx.shadowColor = "#f472b6"; ctx.shadowBlur = 18;
    var g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    g.addColorStop(0, "#fdf4ff"); g.addColorStop(0.5, "#f0abfc");
    g.addColorStop(1, "#c026d3");
    ctx.fillStyle = g;
    rr(ctx, -s / 2, -s / 2, s, s, s * 0.18); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
    rr(ctx, -s / 2, -s / 2, s, s, s * 0.18); ctx.stroke();
    ctx.fillStyle = "#701a75";
    ctx.font = "900 " + Math.round(s * 0.72) + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("?", 0, s * 0.04);
    ctx.restore();
  }

  function coin(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#a16207"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.36, s * 0.5, 0, 0, 7);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.2, s * 0.34, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  // FINISH gantry: checkered beam, lantern posts, pennants.
  function gantry(ctx, lines) {
    var l = project(-1.08, 0.88), r = project(1.08, 0.88), topY = 118;
    ctx.fillStyle = "#451a03";
    ctx.fillRect(l.x - 11, topY, 22, l.y - topY);
    ctx.fillRect(r.x - 11, topY, 22, r.y - topY);
    lantern(ctx, l.x, topY + 84, 15, "#fbbf24");
    lantern(ctx, r.x, topY + 84, 15, "#f472b6");
    var bw = r.x - l.x + 44;
    for (var i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 ? "#0f172a" : "#f8fafc";
      ctx.fillRect(l.x - 22 + i * bw / 14, topY, bw / 14, 18);
      ctx.fillStyle = i % 2 ? "#f8fafc" : "#0f172a";
      ctx.fillRect(l.x - 22 + i * bw / 14, topY + 46, bw / 14, 18);
    }
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(l.x - 22, topY + 18, bw, 28);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lines.forEach(function (ln) {
      var size = ln.size || 26;
      ctx.font = "900 " + size + "px system-ui, sans-serif";
      while (ctx.measureText(ln.text).width > bw - 16 && size > 12) {
        size -= 1; ctx.font = "900 " + size + "px system-ui, sans-serif";
      }
      ctx.fillStyle = ln.colour || "#fffbeb";
      ctx.fillText(ln.text, (l.x + r.x) / 2, topY + 33);
    });
    for (var j = 0; j < 12; j++) {
      var fx = l.x + (r.x - l.x) * (j + 0.5) / 12;
      ctx.fillStyle = LANTERN_COLOURS[j % 7];
      ctx.beginPath();
      ctx.moveTo(fx - 12, topY + 64); ctx.lineTo(fx + 12, topY + 64);
      ctx.lineTo(fx, topY + 86); ctx.closePath(); ctx.fill();
    }
  }

  // Painted wooden sign (the one diegetic legend).
  function sign(ctx, x, y, w, lines, postH) {
    var h = 28 + lines.length * 42;
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x + 26, y + h, 12, postH || 60);
    ctx.fillRect(x + w - 38, y + h, 12, postH || 60);
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#fffbeb"); g.addColorStop(1, "#fef3c7");
    ctx.fillStyle = g;
    rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 5;
    rr(ctx, x, y, w, h, 12); ctx.stroke();
    lantern(ctx, x + 4, y + 6, 13, "#fbbf24");
    lantern(ctx, x + w - 4, y + 6, 13, "#f472b6");
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lines.forEach(function (ln, i) {
      var size = ln.size || 26;
      ctx.font = "900 " + size + "px system-ui, sans-serif";
      while (ctx.measureText(ln.text).width > w - 24 && size > 12) {
        size -= 2; ctx.font = "900 " + size + "px system-ui, sans-serif";
      }
      ctx.fillStyle = ln.colour || "#fffbeb";
      ctx.fillText(ln.text, x + w / 2, y + 35 + i * 42);
    });
    return h;
  }

  // Standings tower: rivals named with item / spin state.
  function tower(ctx, x, y, w, title, rows, footer) {
    var rowH = 40, h = 52 + rows.length * rowH + (footer ? 40 : 12);
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x + w / 2 - 8, y + h, 16, 80);
    ctx.fillStyle = "rgba(255,251,235,0.97)";
    rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 4;
    rr(ctx, x, y, w, h, 12); ctx.stroke();
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.fillStyle = "#92400e";
    ctx.fillText(title, x + 14, y + 27);
    rows.forEach(function (row, i) {
      var ry = y + 52 + i * rowH + rowH / 2;
      if (row.hot) {
        ctx.fillStyle = "rgba(245,158,11,0.35)";
        rr(ctx, x + 6, ry - rowH / 2 + 2, w - 12, rowH - 4, 7); ctx.fill();
      }
      ctx.fillStyle = row.colour || "#e2e8f0";
      ctx.beginPath(); ctx.arc(x + 26, ry, 11, 0, 7); ctx.fill();
      var rs = 23;
      ctx.font = "900 " + rs + "px system-ui, sans-serif";
      while (ctx.measureText(row.text).width > w - 62 && rs > 14) {
        rs -= 1;
        ctx.font = "900 " + rs + "px system-ui, sans-serif";
      }
      ctx.fillStyle = "#292524";
      ctx.fillText(row.text, x + 48, ry);
    });
    if (footer) {
      var fs = 21;
      ctx.font = "900 " + fs + "px system-ui, sans-serif";
      while (ctx.measureText(footer).width > w - 24 && fs > 13) {
        fs -= 1; ctx.font = "900 " + fs + "px system-ui, sans-serif";
      }
      ctx.fillStyle = "#b45309";
      ctx.fillText(footer, x + 14, y + h - 21);
    }
    return h;
  }

  // KART34 mini standings: tiny corner chip, dark glass,
  // 3-4 short rows. Never covers the track centre.
  function miniTower(ctx, x, y, title, rows, footer) {
    var w = 264, rowH = 28;
    var h = 30 + rows.length * rowH + (footer ? 27 : 6);
    ctx.fillStyle = "rgba(12,20,44,0.82)";
    rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 10); ctx.stroke();
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.font = "900 15px system-ui, sans-serif";
    ctx.fillStyle = "#fde68a";
    ctx.fillText(title, x + 12, y + 16);
    rows.forEach(function (row, i) {
      var ry = y + 30 + i * rowH + rowH / 2;
      if (row.hot) {
        ctx.fillStyle = "rgba(245,158,11,0.45)";
        rr(ctx, x + 5, ry - rowH / 2 + 1, w - 10, rowH - 2, 6);
        ctx.fill();
      }
      ctx.fillStyle = row.colour || "#e2e8f0";
      ctx.beginPath(); ctx.arc(x + 20, ry, 7, 0, 7); ctx.fill();
      ctx.font = "900 16px system-ui, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(row.text, x + 34, ry);
    });
    if (footer) {
      ctx.font = "900 15px system-ui, sans-serif";
      ctx.fillStyle = "#fde68a";
      ctx.fillText(footer, x + 12, y + h - 14);
    }
    return h;
  }

  // Minimap: racing line, 3 gold hidden-alley chords, and
  // the named corners as labelled dots — Lantern Bend,
  // Soup Hairpin, Market Chicane — plus kart dots.
  function minimap(ctx, x, y, w, h) {
    ctx.fillStyle = "rgba(255,251,235,0.95)";
    rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 14); ctx.stroke();
    var cx = x + w / 2, cy = y + h / 2;
    function pt(a, rad) {
      return [cx + Math.cos(a) * w * 0.38 * rad,
              cy + Math.sin(a) * h * 0.36 * rad];
    }
    ctx.strokeStyle = "#a8a29e"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    for (var i = 0; i <= 40; i++) {
      var a = i / 40 * Math.PI * 2;
      var p = pt(a, 1 + 0.07 * Math.sin(a * 2));
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(24,10,38,0.85)"; ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 5;
    [0.4, 2.5, 4.6].forEach(function (a) {
      var p1 = pt(a, 1), p2 = pt(a + 0.85, 0.55);
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      coin(ctx, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, 17);
    });
    // named-corner dots + labels on the racing line
    var cornerLabels = [[0.4, "LIGHTHOUSE", 1],
      [2.5, "SKY GAP", -1], [4.6, "FLOODWAY", 1]];
    cornerLabels.forEach(function (cl) {
      var p = pt(cl[0], 1);
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 7); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.font = "900 11px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#451a03";
      var lx = Math.max(x + 40, Math.min(x + w - 40, p[0]));
      ctx.fillText(cl[1], lx, p[1] + cl[2] * 17);
    });
    [["#f59e0b", 5.6, 9], ["#e879f9", 5.85, 8], ["#22d3ee", 0.8, 6],
     ["#f87171", 1.7, 6], ["#34d399", 3.4, 6]].forEach(function (d) {
      var p = pt(d[1], 1);
      ctx.fillStyle = d[0];
      ctx.beginPath(); ctx.arc(p[0], p[1], d[2], 0, 7); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
    });
  }

  function trophy(ctx, x, y, s, colour) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = colour || "#facc15";
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, -s * 0.5); ctx.lineTo(s * 0.32, -s * 0.5);
    ctx.quadraticCurveTo(s * 0.30, s * 0.05, 0, s * 0.12);
    ctx.quadraticCurveTo(-s * 0.30, s * 0.05, -s * 0.32, -s * 0.5);
    ctx.fill();
    ctx.strokeStyle = colour || "#facc15"; ctx.lineWidth = s * 0.09;
    [-1, 1].forEach(function (sd) {
      ctx.beginPath(); ctx.arc(sd * s * 0.38, -s * 0.32, s * 0.16, 0, 7);
      ctx.stroke();
    });
    ctx.fillRect(-s * 0.07, s * 0.12, s * 0.14, s * 0.22);
    ctx.fillRect(-s * 0.24, s * 0.34, s * 0.48, s * 0.12);
    ctx.restore();
  }

  function lanterns(ctx, t) { strings(ctx, t); }

  // Corner drift medal on a ribbon (gold/silver/bronze).
  function medal(ctx, x, y, s, colour) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#db2777";
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, -s * 0.9); ctx.lineTo(0, -s * 0.25);
    ctx.lineTo(s * 0.28, -s * 0.9); ctx.lineTo(s * 0.12, -s * 0.9);
    ctx.lineTo(0, -s * 0.45); ctx.lineTo(-s * 0.12, -s * 0.9);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(69,26,3,0.6)"; ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    star(ctx, 0, 0, s * 0.3);
    ctx.restore();
  }

  // Painted road lettering, laid along the lane direction.
  function roadPaint(ctx, x, y, text, size, colour, angle) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle || -0.32);
    ctx.scale(1, 0.62);
    ctx.font = "900 " + size + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(69,26,3,0.90)";
    ctx.lineWidth = Math.max(3, size / 6); ctx.lineJoin = "round";
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = colour;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // HOT LINE: the ideal racing line painted glowing on
  // the road surface, weaving apex to apex. Holding it
  // is free speed; straying off it bleeds -6 km/h.
  function idealLane(depth, phase) {
    return 0.55 * Math.sin((depth * 0.85 + (phase || 0)) *
      Math.PI * 2);
  }
  function hotLine(ctx, phase) {
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // tapered segments: fat in foreground, thin far away,
    // dark under-stroke so it reads on any surface
    [0, 1].forEach(function (pass) {
      for (var i = 0; i < 40; i++) {
        var d0 = i / 40, d1 = (i + 1) / 40;
        var p0 = project(idealLane(d0, phase), d0);
        var p1 = project(idealLane(d1, phase), d1);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y + 8);
        ctx.lineTo(p1.x, p1.y + 8);
        ctx.strokeStyle = pass === 0
          ? "rgba(69,26,3,0.85)" : "#dc2626";
        ctx.lineWidth = (pass === 0 ? 62 : 44) *
          (1 - d0 * 0.78);
        ctx.globalAlpha = pass === 0 ? 0.55 : 0.95;
        ctx.stroke();
      }
    });
    // chevrons riding the line, pointing the fast way
    ctx.globalAlpha = 1;
    for (var j = 0; j < 7; j++) {
      var dd = 0.06 + j * 0.13;
      var pp = project(idealLane(dd, phase), dd);
      var s = 34 * pp.scale + 8;
      ctx.strokeStyle = "#fff7ed"; ctx.lineWidth = s * 0.22;
      ctx.beginPath();
      ctx.moveTo(pp.x - s * 0.55, pp.y + s * 0.35);
      ctx.lineTo(pp.x, pp.y - s * 0.35);
      ctx.lineTo(pp.x + s * 0.55, pp.y + s * 0.35);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Countdown gantry lights: 3 red, then green GO.
  function countdownLights(ctx, x, y, lit, scale) {
    var k = scale || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = "rgba(255,251,235,0.97)";
    rr(ctx, -152, -56, 304, 112, 18); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 5;
    rr(ctx, -152, -56, 304, 112, 18); ctx.stroke();
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = i < lit ? "#ef4444" : "#d6d3d1";
      ctx.beginPath(); ctx.arc(-86 + i * 86, 0, 34, 0, 7); ctx.fill();
      ctx.fillStyle = i < lit ? "#ffffff" : "#78716c";
      ctx.font = "900 40px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(3 - i), -86 + i * 86, 1);
    }
    ctx.restore();
  }

  window.GGP_RENDER = {
    rr: rr, project: project, sky: sky, road: road, stalls: stalls,
    oilBand: oilBand, soupPool: soupPool, shadow: shadow, kart: kart,
    star: star, driftStars: driftStars, itemBox: itemBox, coin: coin,
    gantry: gantry, sign: sign, tower: tower,
    miniTower: miniTower, minimap: minimap,
    trophy: trophy, lantern: lantern, lanterns: lanterns,
    medal: medal, roadPaint: roadPaint,
    countdownLights: countdownLights,
    hotLine: hotLine, idealLane: idealLane
  };
})();
