// LANTERN ALLEY GP — scene primitives: painterly dawn
// lantern-festival alley, decluttered for track depth.
// The dark perspective road fills the lower frame and
// converges to one vanishing point under layered hills
// and rooftops; glossy oil lanes (gold yours, magenta
// Vex) run as perspective bands on the asphalt, never
// as panels. Brush texture, shaded karts with cast
// shadows and scale depth, splatter only on the road,
// one sign, one thin standings strip. Zero text is
// ever drawn over a kart.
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
  // Wide trapezoid to a high vanishing point, so the
  // track fills most of the frame below the rooftops.
  function project(lane, depth) {
    var d = Math.max(0, Math.min(1.05, depth));
    var y = 648 - 432 * Math.pow(d, 0.72);
    var halfW = 500 * (1 - d) + 108 * d;
    var cx = 500 + 128 * d * d;
    return { x: cx + lane * halfW, y: y, halfW: halfW, cx: cx,
             scale: 1 - d * 0.8 };
  }

  var LANTERN_COLOURS = ["#fbbf24", "#f472b6", "#34d399",
    "#fb7185", "#67e8f9", "#fde68a", "#a78bfa"];

  // Deterministic painterly texture: seeded short brush
  // strokes, never Math.random, so screenshots are stable.
  function rng(seed) {
    var s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = s * 16807 % 2147483647;
      return (s - 1) / 2147483646;
    };
  }
  function brush(ctx, x, y, w, h, colours, n, seed, alpha) {
    var r = rng(seed);
    ctx.save(); ctx.lineCap = "round";
    for (var i = 0; i < n; i++) {
      var bx = x + r() * w, by = y + r() * h;
      var len = 14 + r() * 42, ang = (r() - 0.5) * 0.5;
      ctx.strokeStyle = colours[Math.floor(r() * colours.length)];
      ctx.globalAlpha = (alpha || 0.16) * (0.5 + r());
      ctx.lineWidth = 2 + r() * 5;
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(ang) * len / 2,
        by + Math.sin(ang) * len / 2 - 3,
        bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Oil splatter: a burst of droplets with drip tails.
  function splatter(ctx, x, y, s, colour, seed, n) {
    var r = rng(seed);
    ctx.save(); ctx.fillStyle = colour;
    for (var i = 0; i < (n || 26); i++) {
      var a = r() * Math.PI * 2, d = Math.pow(r(), 0.6) * s;
      var rad = 1.5 + r() * s * 0.09;
      ctx.globalAlpha = 0.55 + r() * 0.45;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.55,
        rad * (1 + r()), rad, a, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
  // Splatter spin ring ON THE ROAD around a spun kart's
  // wheels: two flat broken droplet ellipses in road
  // perspective, gold outside, magenta inside. It never
  // rises over the kart body or any panel.
  function spinRing(ctx, x, y, w, t) {
    var r = rng(777);
    ctx.save();
    [["#f59e0b", 1.0], ["#e879f9", 0.80]].forEach(function (ring) {
      ctx.fillStyle = ring[0];
      for (var i = 0; i < 30; i++) {
        var a = i / 30 * Math.PI * 2 + t * 0.7 * ring[1];
        var rad = 2.5 + r() * 5;
        ctx.globalAlpha = 0.70 + r() * 0.30;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * w * 0.62 * ring[1],
          y + Math.sin(a) * w * 0.115 * ring[1],
          rad * 1.9, rad * 0.8, a, 0, 7);
        ctx.fill();
      }
    });
    ctx.restore();
  }
  // Painted splatter badge carrying one huge number.
  function badge(ctx, x, y, s, text, fill, ink, seed) {
    splatter(ctx, x, y, s * 1.25, fill, seed, 30);
    ctx.save();
    var g = ctx.createRadialGradient(x - s * 0.3, y - s * 0.3,
      s * 0.1, x, y, s);
    g.addColorStop(0, "#fffbeb"); g.addColorStop(0.55, fill);
    g.addColorStop(1, fill);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(69,26,3,0.85)"; ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = "900 " + Math.round(s * 0.92) +
      "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 2);
    ctx.restore();
  }
  // Layered foliage tree: shaded blob canopy + trunk.
  function tree(ctx, x, y, s, seed) {
    var r = rng(seed);
    ctx.save();
    ctx.fillStyle = "rgba(120,53,15,0.30)";
    ctx.beginPath(); ctx.ellipse(x + s * 0.1, y, s * 0.55, s * 0.14, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#5b3413"; ctx.lineWidth = s * 0.13;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + s * 0.08, y - s * 0.5, x - s * 0.05, y - s * 0.85);
    ctx.stroke();
    [["#047857", 0, -1.05, 0.62], ["#059669", -0.38, -0.82, 0.46],
     ["#10b981", 0.36, -0.86, 0.48], ["#34d399", -0.1, -1.28, 0.42],
     ["#6ee7b7", 0.18, -1.12, 0.30]].forEach(function (b) {
      ctx.fillStyle = b[0];
      ctx.beginPath();
      ctx.arc(x + b[1] * s, y + b[2] * s, b[3] * s, 0, 7);
      ctx.fill();
    });
    for (var i = 0; i < 14; i++) {
      ctx.fillStyle = LANTERN_COLOURS[Math.floor(r() * 7)];
      ctx.beginPath();
      ctx.arc(x + (r() - 0.5) * s * 1.15,
        y - s * (0.75 + r() * 0.7), 2.5 + r() * 3.5, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }

  function lantern(ctx, x, y, s, colour) {
    ctx.save();
    // warm radial halo behind the paper shell
    var halo = ctx.createRadialGradient(x, y, s * 0.2, x, y, s * 2.1);
    halo.addColorStop(0, colour);
    halo.addColorStop(1, "rgba(255,251,235,0)");
    ctx.globalAlpha = 0.34; ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x, y, s * 2.1, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowColor = colour; ctx.shadowBlur = s * 1.5;
    var shell = ctx.createLinearGradient(x - s, y - s, x + s, y + s);
    shell.addColorStop(0, "#fffbeb"); shell.addColorStop(0.45, colour);
    shell.addColorStop(1, colour);
    ctx.fillStyle = shell;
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

  function sky(ctx, t) {
    // DAWN DAYLIGHT festival: bright blue-to-peach sky, sun,
    // papercraft clouds, layered teal hills, pastel rooftops.
    var g = ctx.createLinearGradient(0, 0, 0, 310);
    g.addColorStop(0, "#0284c7");
    g.addColorStop(0.35, "#38bdf8");
    g.addColorStop(0.65, "#7dd3fc");
    g.addColorStop(0.88, "#bae6fd");
    g.addColorStop(1, "#fef3c7");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 310);
    brush(ctx, 0, 0, 1024, 240,
      ["#ffffff", "#bae6fd", "#fde68a", "#7dd3fc"], 90, 4242, 0.13);
    // sun with rays + halo, top right
    ctx.save();
    ctx.strokeStyle = "rgba(253,224,71,0.65)"; ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (var ray = 0; ray < 12; ray++) {
      var ra = ray / 12 * Math.PI * 2 + 0.2;
      ctx.beginPath();
      ctx.moveTo(892 + Math.cos(ra) * 44, 66 + Math.sin(ra) * 44);
      ctx.lineTo(892 + Math.cos(ra) * 60, 66 + Math.sin(ra) * 60);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "rgba(254,240,138,0.55)";
    ctx.beginPath(); ctx.arc(892, 66, 52, 0, 7); ctx.fill();
    ctx.fillStyle = "#fde047";
    ctx.beginPath(); ctx.arc(892, 66, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath(); ctx.arc(884, 58, 24, 0, 7); ctx.fill();
    // birds
    ctx.strokeStyle = "rgba(12,74,110,0.75)"; ctx.lineWidth = 2.5;
    [[250, 96], [300, 78], [620, 60], [665, 92]].forEach(function (b) {
      ctx.beginPath();
      ctx.moveTo(b[0] - 11, b[1]);
      ctx.quadraticCurveTo(b[0] - 4, b[1] - 7, b[0], b[1]);
      ctx.quadraticCurveTo(b[0] + 4, b[1] - 7, b[0] + 11, b[1]);
      ctx.stroke();
    });
    // papercraft clouds: shaded underside + lit top layer
    [[150, 58, 1], [430, 40, 0.8], [700, 84, 0.9], [60, 118, 0.7],
     [960, 150, 0.75]].forEach(function (c) {
      ctx.fillStyle = "rgba(125,211,252,0.85)";
      [[0, 7, 54, 19], [-38, 12, 36, 14], [40, 13, 38, 15]]
        .forEach(function (e) {
          ctx.beginPath();
          ctx.ellipse(c[0] + e[0] * c[2], c[1] + e[1] * c[2],
            e[2] * c[2], e[3] * c[2], 0, 0, 7); ctx.fill();
        });
      ctx.fillStyle = "rgba(255,255,255,0.97)";
      [[0, 0, 52, 20], [-38, 6, 36, 15], [40, 7, 38, 16],
       [-8, -11, 34, 15]].forEach(function (e) {
        ctx.beginPath();
        ctx.ellipse(c[0] + e[0] * c[2], c[1] + e[1] * c[2],
          e[2] * c[2], e[3] * c[2], 0, 0, 7); ctx.fill();
      });
    });
    // layered hills behind the rooftops (papercraft depth):
    // three torn-edge ridges, each with a cast shadow layer
    // and brush texture, far pale to near saturated.
    function ridge(colour, shadow, pts, seed) {
      [shadow, colour].forEach(function (fill, layer) {
        var dy = layer === 0 ? 9 : 0;
        ctx.fillStyle = fill;
        ctx.beginPath(); ctx.moveTo(0, pts[0][1] + dy);
        for (var i = 1; i < pts.length; i++)
          ctx.quadraticCurveTo(pts[i - 1][0] + 90,
            pts[i - 1][1] - 46 + dy, pts[i][0], pts[i][1] + dy);
        ctx.lineTo(1024, 310); ctx.lineTo(0, 310);
        ctx.closePath(); ctx.fill();
      });
      brush(ctx, 0, 170, 1024, 130,
        ["#ffffff", "#065f46", "#a7f3d0"], 46, seed, 0.12);
    }
    ridge("#99f6e4", "rgba(13,148,136,0.35)",
      [[0, 250], [220, 196], [440, 240], [680, 190], [1024, 244]], 101);
    ridge("#5eead4", "rgba(4,120,87,0.35)",
      [[0, 272], [260, 214], [520, 264], [780, 220], [1024, 266]], 202);
    ridge("#34d399", "rgba(6,78,59,0.40)",
      [[0, 294], [300, 238], [600, 288], [1024, 290]], 303);
    // hilltop trees + tiny shrine silhouettes for scale
    tree(ctx, 96, 262, 34, 11); tree(ctx, 872, 258, 40, 12);
    tree(ctx, 356, 250, 28, 13); tree(ctx, 700, 246, 30, 14);
    // pastel rooftops: cream/peach/mint walls, bright roofs
    var roofs = [[-20, 216, 190, 114], [150, 186, 170, 144],
      [300, 228, 150, 102], [560, 198, 180, 132],
      [720, 232, 160, 98], [860, 190, 190, 140]];
    var walls = ["#fff7ed", "#ffe4e6", "#d1fae5", "#fef3c7",
      "#e0f2fe", "#fce7f3"];
    var roofCols = ["#ea580c", "#0d9488", "#db2777", "#7c3aed",
      "#0284c7", "#dc2626"];
    roofs.forEach(function (b, bi) {
      ctx.fillStyle = "rgba(120,53,15,0.22)";
      ctx.fillRect(b[0] + 12, b[1] + 14, b[2], b[3]);
      // wall: lit face + shaded side strip + brush wash
      var wg = ctx.createLinearGradient(b[0], 0, b[0] + b[2], 0);
      wg.addColorStop(0, walls[bi % 6]);
      wg.addColorStop(0.78, walls[bi % 6]);
      wg.addColorStop(1, "rgba(146,64,14,0.55)");
      ctx.fillStyle = wg;
      ctx.fillRect(b[0], b[1], b[2], b[3]);
      ctx.strokeStyle = "rgba(120,53,15,0.30)"; ctx.lineWidth = 2;
      ctx.strokeRect(b[0], b[1], b[2], b[3]);
      brush(ctx, b[0], b[1], b[2], b[3],
        ["#ffffff", "#f59e0b", "#db2777"], 16, 500 + bi * 17, 0.10);
      // roof: gradient, tile arcs, ridge, chimney, banner
      var rg = ctx.createLinearGradient(b[0], b[1] - 46, b[0], b[1]);
      rg.addColorStop(0, roofCols[bi % 6]);
      rg.addColorStop(1, "rgba(69,26,3,0.85)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(b[0] - 14, b[1]); ctx.lineTo(b[0] + b[2] / 2, b[1] - 46);
      ctx.lineTo(b[0] + b[2] + 14, b[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,251,235,0.45)"; ctx.lineWidth = 2;
      for (var tile = 1; tile <= 3; tile++) {
        var ty = b[1] - tile * 11, tw = b[2] * (1 - tile * 0.22);
        ctx.beginPath();
        ctx.moveTo(b[0] + b[2] / 2 - tw / 2, ty);
        ctx.quadraticCurveTo(b[0] + b[2] / 2, ty - 7,
          b[0] + b[2] / 2 + tw / 2, ty);
        ctx.stroke();
      }
      ctx.fillStyle = "#78716c";
      ctx.fillRect(b[0] + b[2] * 0.68, b[1] - 52, 16, 30);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      [[0, -62, 9], [7, -76, 12], [17, -92, 15]].forEach(function (puff) {
        ctx.beginPath();
        ctx.arc(b[0] + b[2] * 0.68 + 8 + puff[0], b[1] + puff[1],
          puff[2], 0, 7); ctx.fill();
      });
      // glowing windows with shutters + flower boxes
      for (var wy = 0; wy < 3; wy++) for (var wx = 0; wx < 4; wx++) {
        if ((wx * 3 + wy * 5 + bi) % 3 === 0) continue;
        var winX = b[0] + 18 + wx * (b[2] - 36) / 4;
        var winY = b[1] + 20 + wy * 34;
        ctx.fillStyle = (wx + wy + bi) % 2 ? "#fde68a" : "#7dd3fc";
        ctx.fillRect(winX, winY, 17, 23);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.fillRect(winX + 2, winY + 2, 5, 19);
        ctx.strokeStyle = "rgba(120,53,15,0.65)"; ctx.lineWidth = 2;
        ctx.strokeRect(winX, winY, 17, 23);
        ctx.fillStyle = roofCols[(bi + 2) % 6];
        ctx.fillRect(winX - 5, winY, 4, 23);
        ctx.fillRect(winX + 18, winY, 4, 23);
        ctx.fillStyle = "#059669";
        ctx.fillRect(winX - 2, winY + 23, 21, 5);
      }
      // hanging banner (shape only, no text)
      ctx.fillStyle = LANTERN_COLOURS[bi % 7];
      ctx.beginPath();
      ctx.moveTo(b[0] + 12, b[1] + 6);
      ctx.lineTo(b[0] + 34, b[1] + 6);
      ctx.lineTo(b[0] + 23, b[1] + 44);
      ctx.closePath(); ctx.fill();
    });
    // pagoda centre-far, teal papercraft
    ctx.fillStyle = "#0f766e";
    [0, 1, 2].forEach(function (tier) {
      var w = 150 - tier * 34, y = 252 - tier * 44;
      ctx.fillStyle = "#ccfbf1";
      ctx.fillRect(512 - w / 2 + 16, y - 30, w - 32, 34);
      ctx.fillStyle = "#0f766e";
      ctx.beginPath();
      ctx.moveTo(512 - w / 2, y - 28); ctx.lineTo(512, y - 56);
      ctx.lineTo(512 + w / 2, y - 28); ctx.closePath(); ctx.fill();
    });
    lantern(ctx, 512, 108, 13, "#f59e0b");
    // Atmospheric perspective: a dawn haze wash that
    // pales the far rooftops and hills toward the sky,
    // strongest at the horizon, so near stalls and karts
    // sit in front of a visibly deeper background.
    var haze = ctx.createLinearGradient(0, 120, 0, 320);
    haze.addColorStop(0, "rgba(186,230,253,0.05)");
    haze.addColorStop(0.7, "rgba(254,243,199,0.28)");
    haze.addColorStop(1, "rgba(255,237,213,0.55)");
    ctx.fillStyle = haze; ctx.fillRect(0, 120, 1024, 200);
    brush(ctx, 0, 190, 1024, 120,
      ["#ffffff", "#fde68a", "#bae6fd"], 70, 8642, 0.10);
    // plaza ground: pale warm sand either side of the road
    var pg = ctx.createLinearGradient(0, 270, 0, 640);
    pg.addColorStop(0, "#ffedd5"); pg.addColorStop(1, "#fed7aa");
    ctx.fillStyle = pg; ctx.fillRect(0, 270, 1024, 370);
    ctx.strokeStyle = "rgba(146,64,14,0.12)"; ctx.lineWidth = 2;
    for (var p = 0; p < 9; p++) {
      ctx.beginPath(); ctx.moveTo(0, 300 + p * 42);
      ctx.lineTo(1024, 300 + p * 42); ctx.stroke();
    }
    brush(ctx, 0, 280, 1024, 360,
      ["#ffffff", "#f59e0b", "#db2777", "#0d9488"], 60, 9090, 0.07);
    // confetti + petals scattered on the plaza
    var pr = rng(31337);
    for (var cf = 0; cf < 36; cf++) {
      ctx.fillStyle = LANTERN_COLOURS[Math.floor(pr() * 7)];
      ctx.globalAlpha = 0.22 + pr() * 0.3;
      ctx.beginPath();
      ctx.ellipse(pr() * 1024, 300 + pr() * 330,
        3 + pr() * 5, 2 + pr() * 3, pr() * 3, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    strings(ctx, t);
  }

  function strings(ctx, t) {
    [[-30, 22, 1054, 58, 11, 17]].forEach(function (s, si) {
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
    // goods: fruit pyramids, jars and steaming pots
    for (var i = 0; i < 6; i++) {
      var gx = -w / 2 + (i + 0.5) * w / 6;
      ctx.fillStyle = LANTERN_COLOURS[(i + seed) % 7];
      [[-0.045, 0], [0.045, 0], [0, -0.075]].forEach(function (o) {
        ctx.beginPath();
        ctx.arc(gx + o[0] * w, -h * 0.44 + o[1] * h,
          w * 0.052, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.arc(gx + o[0] * w - w * 0.018,
          -h * 0.44 + o[1] * h - w * 0.02, w * 0.016, 0, 7);
        ctx.fill();
        ctx.fillStyle = LANTERN_COLOURS[(i + seed) % 7];
      });
    }
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
    ctx.lineCap = "round";
    [-0.28, 0.05, 0.34].forEach(function (sx) {
      ctx.beginPath();
      ctx.moveTo(sx * w, -h * 0.52);
      ctx.quadraticCurveTo(sx * w + 9 * s, -h * 0.66,
        sx * w - 4 * s, -h * 0.78);
      ctx.stroke();
    });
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
    ctx.restore();
  }

  // Roadside stalls pushed to the far edges and shrunk:
  // recession dressing only, the track owns the frame.
  function stalls(ctx, t) {
    var hues = ["#db2777", "#059669", "#d97706", "#7c3aed", "#0891b2"];
    for (var i = 2; i >= 0; i--) {
      var d = 0.34 + i * 0.26;
      var pl = project(-1.30, d), pr = project(1.30, d);
      stall(ctx, pl.x - 58 * pl.scale, pl.y + 6, pl.scale * 0.78, -1,
        hues[i % 5], i * 2 + 1);
      stall(ctx, pr.x + 58 * pr.scale, pr.y + 6, pr.scale * 0.78, 1,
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
    // painterly edge: splatter droplets flung off both
    // edges of the wet band, denser in the foreground
    var er = rng(Math.round(phase * 1000) + 55);
    ctx.fillStyle = colour;
    for (var e = 0; e < 70; e++) {
      var ed = Math.pow(er(), 1.4);
      var eside = er() < 0.5 ? -1 : 1;
      var elane = centre + Math.sin(ed * 5.4 + phase) * 0.10 +
        eside * (width / 2 + er() * 0.10);
      var ep = project(elane, ed);
      ctx.globalAlpha = alpha * (0.4 + er() * 0.6);
      ctx.beginPath();
      ctx.ellipse(ep.x, ep.y, (2 + er() * 9) * ep.scale + 1,
        (1.5 + er() * 5) * ep.scale + 1, er() * 3, 0, 7);
      ctx.fill();
    }
    // glossy brush streaks along the wet paint
    ctx.globalAlpha = alpha * 0.75;
    ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
    for (var s = 0; s < 16; s++) {
      var dd = 0.04 + s * 0.06;
      var off = Math.sin(s * 2.7 + phase) * width * 0.28;
      var pp = project(centre + Math.sin(dd * 5.4 + phase) * 0.10 + off, dd);
      ctx.lineWidth = 2 + pp.scale * 3;
      ctx.beginPath();
      ctx.moveTo(pp.x - 30 * pp.scale, pp.y);
      ctx.quadraticCurveTo(pp.x, pp.y - 7 * pp.scale,
        pp.x + 34 * pp.scale, pp.y - 3 * pp.scale);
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
    // Dark plum asphalt against the pale dawn plaza, so
    // the track itself reads at a glance and fills the
    // lower frame to the vanishing point.
    var ag = ctx.createLinearGradient(0, 246, 0, 648);
    ag.addColorStop(0, "#6d5a73"); ag.addColorStop(0.45, "#4c3a56");
    ag.addColorStop(1, "#33263f");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ptsL.forEach(function (q, j) {
      if (j === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    });
    for (i = 20; i >= 0; i--) ctx.lineTo(ptsR[i].x, ptsR[i].y);
    ctx.closePath(); ctx.fill();
    // converging lane lines: every line runs to the same
    // vanishing point, the depth cue the eye follows
    [-0.66, -0.22, 0.22, 0.66].forEach(function (lane) {
      ctx.strokeStyle = "rgba(255,251,235,0.50)";
      ctx.lineCap = "round";
      for (var seg = 0; seg < 10; seg++) {
        var d0 = seg / 10, d1 = d0 + 0.055;
        var pa = project(lane, d0), pb = project(lane, d1);
        ctx.lineWidth = 2 + pa.scale * 5;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y); ctx.stroke();
      }
    });
    // pale stone ovals worn into the asphalt, in
    // perspective rows shrinking to the horizon
    var cr = rng(60606);
    for (var row = 0; row < 11; row++) {
      var rd = row / 11;
      for (var col = 0; col < 9; col++) {
        var cp = project(-0.92 + col * 0.23 + (row % 2) * 0.1, rd);
        ctx.fillStyle = ["rgba(255,251,235,0.16)",
          "rgba(216,180,254,0.14)", "rgba(251,191,36,0.10)"]
          [Math.floor(cr() * 3)];
        ctx.beginPath();
        ctx.ellipse(cp.x, cp.y, 30 * cp.scale, 9 * cp.scale, 0, 0, 7);
        ctx.fill();
      }
    }
    brush(ctx, 60, 300, 900, 340,
      ["#ffffff", "#f59e0b", "#a78bfa"], 60, 7171, 0.07);
    // Cobble texture in perspective: arc rows shrinking
    // to the horizon, worn cracks, dappled dawn light and
    // wet lantern reflections streaking down both kerbs,
    // so the asphalt reads painted and deep, not flat.
    ctx.save();
    ctx.beginPath();
    ptsL.forEach(function (q, j) {
      if (j === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    });
    for (i = 20; i >= 0; i--) ctx.lineTo(ptsR[i].x, ptsR[i].y);
    ctx.closePath(); ctx.clip();
    for (var cob = 0; cob < 13; cob++) {
      var cd = Math.pow(cob / 13, 1.35);
      var cp0 = project(-1, cd), cp1 = project(1, cd);
      ctx.strokeStyle = "rgba(20,12,30," +
        (0.10 + cd * 0.10).toFixed(2) + ")";
      ctx.lineWidth = 1.5 + (1 - cd) * 3.5;
      ctx.beginPath();
      ctx.moveTo(cp0.x, cp0.y);
      ctx.quadraticCurveTo((cp0.x + cp1.x) / 2,
        cp0.y + 16 * cp0.scale, cp1.x, cp1.y);
      ctx.stroke();
      for (var joint = 0; joint < 8; joint++) {
        var jp = project(-0.88 + joint * 0.25 +
          (cob % 2) * 0.12, cd);
        ctx.beginPath();
        ctx.moveTo(jp.x, jp.y);
        ctx.lineTo(jp.x + 8 * jp.scale, jp.y + 20 * jp.scale);
        ctx.stroke();
      }
    }
    var crack = rng(24680);
    ctx.strokeStyle = "rgba(15,8,24,0.35)"; ctx.lineCap = "round";
    for (var crk = 0; crk < 22; crk++) {
      var kd = Math.pow(crack(), 1.5);
      var kp = project((crack() - 0.5) * 1.7, kd);
      ctx.lineWidth = 1 + kp.scale * 2;
      ctx.beginPath(); ctx.moveTo(kp.x, kp.y);
      ctx.lineTo(kp.x + (crack() - 0.5) * 90 * kp.scale,
        kp.y + (10 + crack() * 26) * kp.scale);
      ctx.lineTo(kp.x + (crack() - 0.5) * 130 * kp.scale,
        kp.y + (26 + crack() * 34) * kp.scale);
      ctx.stroke();
    }
    for (var dap = 0; dap < 9; dap++) {
      var dd2 = dap / 9;
      var dp = project(-0.7 + (dap % 3) * 0.65, dd2 * 0.85);
      var dg = ctx.createRadialGradient(dp.x, dp.y, 4,
        dp.x, dp.y, 130 * dp.scale + 26);
      dg.addColorStop(0, "rgba(253,224,171,0.20)");
      dg.addColorStop(1, "rgba(253,224,171,0)");
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.ellipse(dp.x, dp.y, 130 * dp.scale + 26,
        34 * dp.scale + 8, 0, 0, 7);
      ctx.fill();
    }
    [-1, 1].forEach(function (side) {
      for (var ref = 0; ref < 7; ref++) {
        var rd2 = 0.08 + ref * 0.13;
        var rp = project(side * 0.93, rd2);
        ctx.strokeStyle = LANTERN_COLOURS[ref % 7];
        ctx.globalAlpha = 0.20 + rp.scale * 0.22;
        ctx.lineWidth = 3 + rp.scale * 6;
        ctx.beginPath();
        ctx.moveTo(rp.x, rp.y - 26 * rp.scale);
        ctx.lineTo(rp.x + side * 10 * rp.scale,
          rp.y + 44 * rp.scale);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
    brush(ctx, 40, 280, 940, 360,
      ["#fde68a", "#ffffff", "#7c3aed", "#db2777"],
      110, 13579, 0.06);
    ctx.restore();
    // THE OIL LANES as glossy perspective bands on the
    // asphalt: gold yours (left), magenta Vex (right),
    // dark road still visible between and around them.
    if (opts.oil !== false) {
      oilBand(ctx, 0.58, 0.52, "#c026d3", 0.88, 2.2);
      oilBand(ctx, -0.44, 0.58, "#d97706", 0.92, 0.4);
    }
    // centre dashes scrolling toward camera
    ctx.fillStyle = "rgba(253,224,171,0.85)";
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
    ctx.fillStyle = "rgba(120,53,15,0.20)";
    ctx.beginPath(); ctx.ellipse(x + w * 0.05, y + 4, w * 0.58, w * 0.15, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(69,26,3,0.38)";
    ctx.beginPath(); ctx.ellipse(x, y, w * 0.50, w * 0.12, 0, 0, 7);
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
    // painterly body: lit top-left, shaded lower-right,
    // brush highlights and oil splatter in the kart colour
    var shade = ctx.createLinearGradient(-w * 0.4, -h * 0.6,
      w * 0.4, 0);
    shade.addColorStop(0, "rgba(255,255,255,0.42)");
    shade.addColorStop(0.45, "rgba(255,255,255,0)");
    shade.addColorStop(1, "rgba(30,10,5,0.38)");
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -h * 0.04); ctx.lineTo(-w * 0.34, -h * 0.44);
    ctx.quadraticCurveTo(-w * 0.32, -h * 0.58, -w * 0.18, -h * 0.60);
    ctx.lineTo(w * 0.18, -h * 0.60);
    ctx.quadraticCurveTo(w * 0.32, -h * 0.58, w * 0.34, -h * 0.44);
    ctx.lineTo(w * 0.38, -h * 0.04);
    ctx.quadraticCurveTo(0, h * 0.04, -w * 0.38, -h * 0.04);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = Math.max(2, w * 0.018); ctx.lineCap = "round";
    [[-0.30, -0.50, -0.10, -0.55], [-0.34, -0.30, -0.16, -0.34],
     [0.08, -0.55, 0.26, -0.50]].forEach(function (hl) {
      ctx.beginPath();
      ctx.moveTo(hl[0] * w, hl[1] * h);
      ctx.quadraticCurveTo((hl[0] + hl[2]) / 2 * w,
        (hl[1] + hl[3]) / 2 * h - h * 0.03, hl[2] * w, hl[3] * h);
      ctx.stroke();
    });
    splatter(ctx, -w * 0.22, -h * 0.16, w * 0.20,
      spec.oil || "#fbbf24", 900 + w, 16);
    splatter(ctx, w * 0.26, -h * 0.22, w * 0.16,
      spec.oil || "#fbbf24", 1200 + w, 12);
    // exhaust pipes with heat glow
    [-0.14, 0.14].forEach(function (ex) {
      ctx.fillStyle = "#57534e";
      rr(ctx, ex * w - w * 0.045, -h * 0.10, w * 0.09, h * 0.10,
        w * 0.03); ctx.fill();
      ctx.fillStyle = "#1c1917";
      ctx.beginPath();
      ctx.ellipse(ex * w, -h * 0.015, w * 0.032, h * 0.028, 0, 0, 7);
      ctx.fill();
    });
    ctx.strokeStyle = "rgba(30,10,5,0.65)"; ctx.lineWidth = Math.max(2, w * 0.016);
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -h * 0.04); ctx.lineTo(-w * 0.34, -h * 0.44);
    ctx.quadraticCurveTo(-w * 0.32, -h * 0.58, -w * 0.18, -h * 0.60);
    ctx.lineTo(w * 0.18, -h * 0.60);
    ctx.quadraticCurveTo(w * 0.32, -h * 0.58, w * 0.34, -h * 0.44);
    ctx.lineTo(w * 0.38, -h * 0.04);
    ctx.quadraticCurveTo(0, h * 0.04, -w * 0.38, -h * 0.04);
    ctx.closePath(); ctx.stroke();
    // lantern pole on the right rear corner, lit in oil colour
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = Math.max(2, w * 0.02);
    ctx.beginPath();
    ctx.moveTo(w * 0.36, -h * 0.30);
    ctx.quadraticCurveTo(w * 0.52, -h * 0.85, w * 0.40, -h * 1.02);
    ctx.stroke();
    lantern(ctx, w * 0.40, -h * 0.94, w * 0.085, spec.oil || "#fbbf24");
    // big rear wheels: shaded tyre, tread bars, spoked hubs,
    // oil spray kicked up behind them
    [[-0.52, -0.38], [0.31, -0.38]].forEach(function (wh) {
      var tg = ctx.createLinearGradient(wh[0] * w, 0,
        (wh[0] + 0.21) * w, 0);
      tg.addColorStop(0, "#1f2937"); tg.addColorStop(0.5, "#030712");
      tg.addColorStop(1, "#374151");
      ctx.fillStyle = tg;
      rr(ctx, wh[0] * w, wh[1] * h, w * 0.21, h * 0.42, w * 0.06); ctx.fill();
      ctx.strokeStyle = "rgba(229,231,235,0.5)";
      ctx.lineWidth = Math.max(1.5, w * 0.012);
      for (var tr = 0; tr < 5; tr++) {
        var ty = wh[1] * h + h * 0.06 + tr * h * 0.085;
        ctx.beginPath();
        ctx.moveTo(wh[0] * w + w * 0.02, ty);
        ctx.lineTo((wh[0] + 0.19) * w, ty - h * 0.03);
        ctx.stroke();
      }
    });
    splatter(ctx, -w * 0.46, h * 0.05, w * 0.24,
      spec.oil || "#fbbf24", 2100 + w, 20);
    splatter(ctx, w * 0.46, h * 0.05, w * 0.24,
      spec.oil || "#fbbf24", 2400 + w, 20);
    [-0.415, 0.415].forEach(function (hx) {
      ctx.fillStyle = "#e5e7eb";
      ctx.beginPath(); ctx.arc(hx * w, -h * 0.17, w * 0.055, 0, 7); ctx.fill();
      ctx.strokeStyle = "#6b7280"; ctx.lineWidth = Math.max(1.5, w * 0.01);
      for (var sp = 0; sp < 5; sp++) {
        var sa = sp / 5 * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(hx * w, -h * 0.17);
        ctx.lineTo(hx * w + Math.cos(sa) * w * 0.05,
          -h * 0.17 + Math.sin(sa) * w * 0.05);
        ctx.stroke();
      }
      ctx.fillStyle = spec.body;
      ctx.beginPath(); ctx.arc(hx * w, -h * 0.17, w * 0.026, 0, 7); ctx.fill();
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
    // gloves on the wheel + flowing scarf in trim colour
    ctx.fillStyle = "#fffbeb";
    [-0.20, 0.20].forEach(function (gx) {
      ctx.beginPath(); ctx.arc(gx * w, -h * 0.50, w * 0.042, 0, 7);
      ctx.fill();
    });
    ctx.strokeStyle = spec.trim; ctx.lineWidth = w * 0.04;
    ctx.beginPath();
    ctx.moveTo(w * 0.10, -h * 0.70);
    ctx.quadraticCurveTo(w * 0.28, -h * 0.76, w * 0.36, -h * 0.64);
    ctx.stroke();
    // helmet in kart colour: gradient shell, white stripe,
    // visor with sky reflection, lit highlight
    var hg = ctx.createRadialGradient(-w * 0.05, -h * 0.90,
      w * 0.02, 0, -h * 0.82, w * 0.17);
    hg.addColorStop(0, "#ffffff"); hg.addColorStop(0.35, spec.body);
    hg.addColorStop(1, spec.trim);
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(0, -h * 0.82, w * 0.155, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-w * 0.032, -h * 0.82 - w * 0.155, w * 0.064, w * 0.20);
    ctx.fillStyle = "rgba(15,23,42,0.88)";
    rr(ctx, -w * 0.13, -h * 0.82 - w * 0.045, w * 0.26, w * 0.075, w * 0.035);
    ctx.fill();
    ctx.fillStyle = "rgba(125,211,252,0.85)";
    rr(ctx, -w * 0.11, -h * 0.82 - w * 0.038, w * 0.10, w * 0.028, w * 0.014);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.ellipse(-w * 0.07, -h * 0.90, w * 0.035, w * 0.02, -0.6, 0, 7);
    ctx.fill();
    // Dawn rim light: a warm crescent down the sun side
    // of helmet, torso and bodywork, plus a pale sidewall
    // ring on each rear tyre, so the kart reads modelled
    // and glossy rather than flat vector shapes.
    ctx.save();
    ctx.strokeStyle = "rgba(254,240,138,0.85)";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2, w * 0.02);
    ctx.beginPath();
    ctx.arc(0, -h * 0.82, w * 0.155, -1.15, 0.55);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,237,213,0.55)";
    ctx.beginPath();
    ctx.moveTo(w * 0.345, -h * 0.42);
    ctx.quadraticCurveTo(w * 0.385, -h * 0.22, w * 0.375, -h * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.115, -h * 0.72);
    ctx.quadraticCurveTo(w * 0.135, -h * 0.60, w * 0.115, -h * 0.52);
    ctx.stroke();
    ctx.strokeStyle = "rgba(229,231,235,0.45)";
    ctx.lineWidth = Math.max(1.5, w * 0.012);
    [-0.415, 0.415].forEach(function (hx) {
      ctx.beginPath();
      ctx.ellipse(hx * w, -h * 0.17, w * 0.085, h * 0.17,
        0, 0, 7);
      ctx.stroke();
    });
    ctx.restore();
    accessory(ctx, spec.accessory, w, h);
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
    var l = project(-1.08, 0.88), r = project(1.08, 0.88), topY = 96;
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
      ctx.font = "900 23px system-ui, sans-serif";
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

  // Minimap shortcut finder: alley loop, all 12 gold toll
  // cuts of this circuit as chords + coin gates, kart dots.
  function minimap(ctx, x, y, w, h) {
    ctx.fillStyle = "rgba(120,53,15,0.35)";
    rr(ctx, x + 5, y + 6, w, h, 14); ctx.fill();
    var mg = ctx.createLinearGradient(x, y, x, y + h);
    mg.addColorStop(0, "#fffbeb"); mg.addColorStop(1, "#fde68a");
    ctx.fillStyle = mg;
    rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 4;
    rr(ctx, x, y, w, h, 14); ctx.stroke();
    lantern(ctx, x + 6, y + 4, 9, "#fbbf24");
    lantern(ctx, x + w - 6, y + 4, 9, "#f472b6");
    var cx = x + w / 2, cy = y + h / 2;
    function pt(a, rad) {
      return [cx + Math.cos(a) * w * 0.38 * rad,
              cy + Math.sin(a) * h * 0.36 * rad];
    }
    // 12 toll cuts first (under the loop): gold chords
    for (var cut = 0; cut < 12; cut++) {
      var a = cut / 12 * Math.PI * 2 + 0.26;
      var p1 = pt(a, 1), p2 = pt(a + 0.52, 0.58);
      ctx.strokeStyle = cut % 2 ? "#f59e0b" : "#b45309";
      ctx.lineWidth = 3.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }
    // the alley loop itself, thick and dark over the chords
    ctx.strokeStyle = "#44403c"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath();
    for (var i = 0; i <= 40; i++) {
      var a2 = i / 40 * Math.PI * 2;
      var p = pt(a2, 1 + 0.07 * Math.sin(a2 * 2));
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    ctx.strokeStyle = "#fffbeb"; ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
    // coin gates where each cut leaves the loop
    for (var gate = 0; gate < 12; gate++) {
      var ga = gate / 12 * Math.PI * 2 + 0.26;
      var gp = pt(ga, 1);
      coin(ctx, gp[0], gp[1], 12);
    }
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

  // ONE thin standings strip: a single dark band, rivals
  // named with item/spin state. A long footer (the scale
  // counts, labelled in words) gets its own second line
  // in big gold type inside the same band, so the totals
  // read as "96 LAYOUTS - 288 TOLL CUTS - ..." at sheet
  // size instead of an unlabelled number strip. Short
  // footers stay on the standings line at its end.
  function standingsStrip(ctx, rows, footer) {
    var tall = footer && footer.length > 30;
    var bandH = tall ? 70 : 40;
    ctx.fillStyle = "rgba(24,10,38,0.90)";
    rr(ctx, 12, 8, 1000, bandH, 10); ctx.fill();
    ctx.strokeStyle = "rgba(251,191,36,0.85)"; ctx.lineWidth = 2;
    rr(ctx, 12, 8, 1000, bandH, 10); ctx.stroke();
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    var rowY = tall ? 26 : 28;
    var x = 24;
    rows.forEach(function (row) {
      ctx.fillStyle = row.colour;
      ctx.beginPath(); ctx.arc(x + 7, rowY, 7, 0, 7); ctx.fill();
      ctx.font = "900 19px system-ui, sans-serif";
      ctx.fillStyle = row.hot ? "#fde68a" : "#fffbeb";
      ctx.fillText(row.text, x + 20, rowY + 1);
      x += 20 + ctx.measureText(row.text).width + 22;
    });
    if (footer && tall) {
      ctx.strokeStyle = "rgba(251,191,36,0.35)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(28, 43); ctx.lineTo(996, 43);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.font = "900 25px system-ui, sans-serif";
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(footer, 512, 61);
    } else if (footer) {
      ctx.textAlign = "right";
      ctx.font = "900 16px system-ui, sans-serif";
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(footer, 996, 29);
    }
  }

  // Huge simple loop arc for the small row: the alley
  // loop with its 12 gold toll cuts, no panel behind it.
  function loopArc(ctx, cx, cy, rx, ry) {
    ctx.save(); ctx.lineCap = "round";
    function pt(a, rad) {
      return [cx + Math.cos(a) * rx * rad,
              cy + Math.sin(a) * ry * rad];
    }
    for (var cut = 0; cut < 12; cut++) {
      var a = cut / 12 * Math.PI * 2 + 0.26;
      var p1 = pt(a, 1), p2 = pt(a + 0.52, 0.55);
      ctx.strokeStyle = cut % 2 ? "#f59e0b" : "#b45309";
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    }
    ctx.strokeStyle = "#292524"; ctx.lineWidth = 17;
    ctx.beginPath();
    for (var i = 0; i <= 48; i++) {
      var a2 = i / 48 * Math.PI * 2;
      var p = pt(a2, 1 + 0.06 * Math.sin(a2 * 2));
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
    ctx.strokeStyle = "#fffbeb"; ctx.lineWidth = 3;
    ctx.setLineDash([9, 9]); ctx.stroke(); ctx.setLineDash([]);
    for (var gate = 0; gate < 12; gate++) {
      var gp = pt(gate / 12 * Math.PI * 2 + 0.26, 1);
      coin(ctx, gp[0], gp[1], 20);
    }
    [["#f59e0b", 5.6, 13], ["#e879f9", 5.9, 11],
     ["#22d3ee", 0.8, 9]].forEach(function (d) {
      var p = pt(d[1], 1);
      ctx.fillStyle = d[0];
      ctx.beginPath(); ctx.arc(p[0], p[1], d[2], 0, 7); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
    });
    ctx.restore();
  }

  // Fat curved arrow in the scene, for the steal chain:
  // gold lane -> Vex steals -> repaint back -> spin.
  function chainArrow(ctx, x0, y0, cx, cy, x1, y1, colour) {
    ctx.save(); ctx.lineCap = "round";
    // white halo underlay so the arrow reads on any lane
    ctx.strokeStyle = "rgba(255,251,235,0.92)"; ctx.lineWidth = 21;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    ctx.strokeStyle = colour; ctx.fillStyle = colour;
    ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    var ang = Math.atan2(y1 - cy, x1 - cx);
    ctx.fillStyle = "rgba(255,251,235,0.92)";
    ctx.beginPath();
    ctx.moveTo(x1 + Math.cos(ang) * 34, y1 + Math.sin(ang) * 34);
    ctx.lineTo(x1 + Math.cos(ang + 2.55) * 38,
      y1 + Math.sin(ang + 2.55) * 38);
    ctx.lineTo(x1 + Math.cos(ang - 2.55) * 38,
      y1 + Math.sin(ang - 2.55) * 38);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x1 + Math.cos(ang) * 26, y1 + Math.sin(ang) * 26);
    ctx.lineTo(x1 + Math.cos(ang + 2.55) * 30,
      y1 + Math.sin(ang + 2.55) * 30);
    ctx.lineTo(x1 + Math.cos(ang - 2.55) * 30,
      y1 + Math.sin(ang - 2.55) * 30);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Final painterly grade over a finished scene: warm
  // dawn light falling from the top right and a soft
  // vignette at the corners, unifying sky, road and
  // karts in one light. Drawn before any sign or strip.
  function grade(ctx) {
    var sun = ctx.createRadialGradient(880, 40, 60, 880, 40, 760);
    sun.addColorStop(0, "rgba(253,224,71,0.20)");
    sun.addColorStop(0.55, "rgba(251,191,36,0.06)");
    sun.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, 1024, 640);
    var vig = ctx.createRadialGradient(512, 320, 330, 512, 320, 760);
    vig.addColorStop(0, "rgba(69,26,3,0)");
    vig.addColorStop(1, "rgba(69,26,3,0.30)");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, 1024, 640);
    brush(ctx, 0, 0, 1024, 640,
      ["#ffffff", "#fde68a", "#f472b6"], 60, 97531, 0.035);
  }

  window.GGP_RENDER = {
    rr: rr, project: project, sky: sky, road: road, stalls: stalls,
    oilBand: oilBand, soupPool: soupPool, shadow: shadow, kart: kart,
    star: star, driftStars: driftStars, itemBox: itemBox, coin: coin,
    gantry: gantry, sign: sign, tower: tower, minimap: minimap,
    trophy: trophy, lantern: lantern, lanterns: lanterns,
    medal: medal, roadPaint: roadPaint, brush: brush,
    splatter: splatter, spinRing: spinRing, badge: badge,
    tree: tree, standingsStrip: standingsStrip,
    loopArc: loopArc, chainArrow: chainArrow,
    countdownLights: countdownLights, grade: grade
  };
})();
