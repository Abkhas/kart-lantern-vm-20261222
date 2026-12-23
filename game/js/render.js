// GHOSTLINE GP — scene primitives: dusk mirror-coast sky,
// low 3/4 chase road with vanishing point, wake cone, echo
// trail, distinct karts (solid + ghost), gantry, painted
// signs, item boxes, standings tower. No HUD lives here;
// every decision cue is an object in the world.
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

  // Road projection: lane -1..1 (cut line beyond), depth
  // 0 = camera foreground, 1 = vanishing point. Road bends
  // gently right so the wake spine runs diagonal.
  function project(lane, depth) {
    var d = Math.max(0, Math.min(1.05, depth));
    var y = 648 - 402 * Math.pow(d, 0.72);
    var halfW = 470 * (1 - d) + 62 * d;
    var cx = 470 + 185 * d * d;
    return { x: cx + lane * halfW, y: y, halfW: halfW, cx: cx,
             scale: 1 - d * 0.8 };
  }

  function sky(ctx, t, hue) {
    var g = ctx.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, "#1e1b4b");
    g.addColorStop(0.55, "#5b21b6");
    g.addColorStop(0.85, "#db2777");
    g.addColorStop(1, "#f59e0b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 300);
    // low sun + mirror ring (the echo sun)
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(655, 238, 44, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = "#a5f3fc"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(655, 238, 60, 0, 7); ctx.stroke();
    ctx.globalAlpha = 0.18;
    ctx.beginPath(); ctx.arc(655, 238, 78, 0, 7); ctx.stroke();
    ctx.restore();
    // stars
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (var i = 0; i < 70; i++) {
      var sx = (i * 173 + 41) % 1024, sy = (i * 97 + 13) % 170;
      ctx.globalAlpha = 0.25 + ((i * 7) % 10) / 14;
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    // violet ridge + nearer teal hills
    ridge(ctx, 252, "#312e81", 46, 3);
    ridge(ctx, 272, "#134e4a", 30, 7);
    // mirror water strips left/right of the causeway
    var wg = ctx.createLinearGradient(0, 270, 0, 640);
    wg.addColorStop(0, "#155e75");
    wg.addColorStop(0.4, "#0e7490");
    wg.addColorStop(1, "#164e63");
    ctx.fillStyle = wg;
    ctx.fillRect(0, 270, 1024, 370);
    ctx.strokeStyle = "rgba(165,243,252,0.35)";
    ctx.lineWidth = 2;
    for (var w = 0; w < 26; w++) {
      var wy = 292 + w * 14, wx = (w * 211 + Math.floor(t * 30)) % 1024;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 46, wy); ctx.stroke();
    }
    if (hue) { ctx.fillStyle = hue; ctx.globalAlpha = 0.08;
      ctx.fillRect(0, 0, 1024, 640); ctx.globalAlpha = 1; }
  }

  function ridge(ctx, baseY, colour, amp, seed) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (var x = 0; x <= 1024; x += 64) {
      var y = baseY - amp * (0.35 + 0.65 *
        Math.abs(Math.sin(x * 0.011 + seed)));
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1024, baseY + 30);
    ctx.lineTo(0, baseY + 30);
    ctx.closePath(); ctx.fill();
  }

  // Causeway road: asphalt trapezoid, glowing edges, lane
  // dashes, echo-line ribbon (the recorded lap-1 line),
  // shortcut dirt mouth on the right with item boxes.
  function road(ctx, t, opts) {
    opts = opts || {};
    var ptsL = [], ptsR = [], i, p;
    for (i = 0; i <= 20; i++) {
      p = project(-1, i / 20); ptsL.push(p);
      p = project(1, i / 20); ptsR.push(p);
    }
    // shoulders
    ctx.fillStyle = "#0f766e";
    ctx.beginPath();
    ptsL.forEach(function (q, j) {
      var x = q.x - 34 * q.scale;
      if (j === 0) ctx.moveTo(x, q.y); else ctx.lineTo(x, q.y);
    });
    for (i = 20; i >= 0; i--) ctx.lineTo(ptsR[i].x + 34 * ptsR[i].scale, ptsR[i].y);
    ctx.closePath(); ctx.fill();
    // asphalt
    var ag = ctx.createLinearGradient(0, 246, 0, 648);
    ag.addColorStop(0, "#334155");
    ag.addColorStop(1, "#1e293b");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ptsL.forEach(function (q, j) {
      if (j === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    });
    for (i = 20; i >= 0; i--) ctx.lineTo(ptsR[i].x, ptsR[i].y);
    ctx.closePath(); ctx.fill();
    // shortcut dirt mouth (right, cut line)
    if (opts.cut !== false) {
      ctx.fillStyle = "#92400e";
      ctx.beginPath();
      var c1 = project(1, 0.02), c2 = project(1.55, 0.02),
          c3 = project(1.28, 0.52), c4 = project(1, 0.52);
      ctx.moveTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y);
      ctx.lineTo(c3.x, c3.y); ctx.lineTo(c4.x, c4.y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(251,191,36,0.5)";
      for (i = 0; i < 14; i++) {
        p = project(1.08 + (i % 3) * 0.16, 0.06 + i * 0.032);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 16 * p.scale, 5 * p.scale, 0, 0, 7);
        ctx.fill();
      }
    }
    // glowing edges
    [-1, 1].forEach(function (lane) {
      ctx.strokeStyle = lane < 0 ? "#22d3ee" : "#f472b6";
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (i = 0; i <= 20; i++) {
        p = project(lane, i / 20);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    });
    // centre dashes scrolling toward camera
    ctx.fillStyle = "rgba(248,250,252,0.85)";
    for (i = 0; i < 12; i++) {
      var d = ((i / 12) + (t * 0.14 % (1 / 12))) % 1;
      p = project(0, d);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillRect(-4 * p.scale, -16 * p.scale, 8 * p.scale, 30 * p.scale);
      ctx.restore();
    }
    // echo ribbon: recorded lap-1 line glowing on the road
    if (opts.echoLine !== false) {
      ctx.strokeStyle = "rgba(103,232,249,0.75)";
      ctx.lineWidth = 7;
      ctx.setLineDash([26, 16]);
      ctx.beginPath();
      for (i = 0; i <= 24; i++) {
        var dd = i / 24;
        var laneE = 0.34 * Math.sin(dd * 5.2 + 0.6);
        p = project(laneE, dd);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // start/finish checker band
    if (opts.checker) {
      var d0 = opts.checker;
      for (var rIdx = 0; rIdx < 2; rIdx++) {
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
  }

  // Wake cone behind an echo kart: translucent cyan triangle
  // with speed lines — the composition spine. Drafting in it
  // is worth +18 km/h; the cone shows it before text does.
  function wake(ctx, ex, ey, px, py, width) {
    var dx = px - ex, dy = py - ey;
    var len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var g = ctx.createLinearGradient(ex, ey, px, py);
    g.addColorStop(0, "rgba(103,232,249,0.72)");
    g.addColorStop(1, "rgba(103,232,249,0.16)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ex + nx * width * 0.32, ey + ny * width * 0.32);
    ctx.lineTo(ex - nx * width * 0.32, ey - ny * width * 0.32);
    ctx.lineTo(px - nx * width * 0.85, py - ny * width * 0.85);
    ctx.lineTo(px + nx * width * 0.85, py + ny * width * 0.85);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(207,250,254,0.95)";
    ctx.lineWidth = 4.5;
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(ex + nx * i * width * 0.13, ey + ny * i * width * 0.13);
      ctx.lineTo(px + nx * i * width * 0.34, py + ny * i * width * 0.34);
      ctx.stroke();
    }
  }

  function shadow(ctx, x, y, w) {
    ctx.fillStyle = "rgba(2,6,23,0.45)";
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.52, w * 0.13, 0, 0, 7);
    ctx.fill();
  }

  // One kart, rear 3/4 view. opts: ghost (echo), lean (drift
  // radians), spin (radians), flame (boost), scale via w.
  function kart(ctx, spec, x, y, w, opts) {
    opts = opts || {};
    var h = w * 0.66;
    ctx.save();
    ctx.translate(x, y);
    if (opts.spin) ctx.rotate(opts.spin);
    else if (opts.lean) ctx.rotate(opts.lean);
    if (opts.ghost) ctx.globalAlpha = 0.82;
    var body = opts.ghost ? "#cffafe" : spec.body;
    var trim = opts.ghost ? "#0891b2" : spec.trim;
    var helmet = opts.ghost ? "#ecfeff" : spec.helmet;
    // exhaust flames
    if (opts.flame) {
      [-0.24, 0.24].forEach(function (fx) {
        var fg = ctx.createLinearGradient(0, 0, 0, h * 0.34);
        fg.addColorStop(0, "#fef08a");
        fg.addColorStop(0.5, "#fb923c");
        fg.addColorStop(1, "rgba(239,68,68,0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(fx * w - w * 0.07, -h * 0.02);
        ctx.lineTo(fx * w + w * 0.07, -h * 0.02);
        ctx.lineTo(fx * w, h * 0.34);
        ctx.closePath(); ctx.fill();
      });
    }
    // front wheels peeking ahead, then big rear wheels
    // OUTSIDE the body so the kart reads as a kart
    ctx.fillStyle = opts.ghost ? "rgba(8,145,178,0.85)" : "#111827";
    [[-0.46, -0.58, 0.14, 0.30], [0.32, -0.58, 0.14, 0.30]
    ].forEach(function (wh) {
      rr(ctx, wh[0] * w, wh[1] * h, wh[2] * w, wh[3] * h, w * 0.05);
      ctx.fill();
    });
    // side pods + nose shoulders
    ctx.fillStyle = trim;
    rr(ctx, -w * 0.44, -h * 0.52, w * 0.20, h * 0.34, w * 0.06); ctx.fill();
    rr(ctx, w * 0.24, -h * 0.52, w * 0.20, h * 0.34, w * 0.06); ctx.fill();
    // body shell: low and wide, flat rear panel
    var bg = ctx.createLinearGradient(0, -h * 0.62, 0, 0);
    bg.addColorStop(0, body);
    bg.addColorStop(1, trim);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-w * 0.38, -h * 0.04);
    ctx.lineTo(-w * 0.34, -h * 0.44);
    ctx.quadraticCurveTo(-w * 0.32, -h * 0.58, -w * 0.18, -h * 0.60);
    ctx.lineTo(w * 0.18, -h * 0.60);
    ctx.quadraticCurveTo(w * 0.32, -h * 0.58, w * 0.34, -h * 0.44);
    ctx.lineTo(w * 0.38, -h * 0.04);
    ctx.quadraticCurveTo(0, h * 0.04, -w * 0.38, -h * 0.04);
    ctx.closePath(); ctx.fill();
    // centre stripe + dark rear panel
    ctx.fillStyle = opts.ghost ? "rgba(8,145,178,0.55)" : "rgba(15,23,42,0.55)";
    rr(ctx, -w * 0.20, -h * 0.42, w * 0.40, h * 0.34, w * 0.05); ctx.fill();
    ctx.fillStyle = opts.ghost ? "#ecfeff" : "#ffffff";
    ctx.globalAlpha *= 0.85;
    ctx.fillRect(-w * 0.035, -h * 0.60, w * 0.07, h * 0.20);
    ctx.globalAlpha = opts.ghost ? 0.82 : 1;
    // big rear wheels over the body corners
    ctx.fillStyle = opts.ghost ? "rgba(8,145,178,0.9)" : "#0b1120";
    [[-0.52, -0.38, 0.21, 0.42], [0.31, -0.38, 0.21, 0.42]
    ].forEach(function (wh) {
      rr(ctx, wh[0] * w, wh[1] * h, wh[2] * w, wh[3] * h, w * 0.06);
      ctx.fill();
    });
    ctx.fillStyle = opts.ghost ? "#a5f3fc" : "#e5e7eb";
    [-0.415, 0.415].forEach(function (hx) {
      ctx.beginPath();
      ctx.arc(hx * w, -h * 0.17, w * 0.05, 0, 7); ctx.fill();
      ctx.fillStyle = opts.ghost ? "#0891b2" : body;
      ctx.beginPath();
      ctx.arc(hx * w, -h * 0.17, w * 0.024, 0, 7); ctx.fill();
      ctx.fillStyle = opts.ghost ? "#a5f3fc" : "#e5e7eb";
    });
    if (opts.ghost) {
      ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = Math.max(2, w * 0.014);
      ctx.setLineDash([w * 0.05, w * 0.035]);
      ctx.stroke(); ctx.setLineDash([]);
    }
    // rear wing on struts, endplates clear of the helmet
    ctx.fillStyle = trim;
    ctx.fillRect(-w * 0.16, -h * 0.72, w * 0.06, h * 0.16);
    ctx.fillRect(w * 0.10, -h * 0.72, w * 0.06, h * 0.16);
    rr(ctx, -w * 0.44, -h * 0.84, w * 0.88, h * 0.12, w * 0.04); ctx.fill();
    ctx.fillStyle = body;
    ctx.fillRect(-w * 0.44, -h * 0.92, w * 0.07, h * 0.20);
    ctx.fillRect(w * 0.37, -h * 0.92, w * 0.07, h * 0.20);
    // seat + driver torso
    ctx.fillStyle = opts.ghost ? "#a5f3fc" : "#1f2937";
    rr(ctx, -w * 0.16, -h * 0.68, w * 0.32, h * 0.28, w * 0.08); ctx.fill();
    ctx.fillStyle = body;
    rr(ctx, -w * 0.12, -h * 0.74, w * 0.24, h * 0.24, w * 0.09); ctx.fill();
    // arms to wheel
    ctx.strokeStyle = body; ctx.lineWidth = w * 0.07; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-w * 0.12, -h * 0.62); ctx.lineTo(-w * 0.20, -h * 0.50);
    ctx.moveTo(w * 0.12, -h * 0.62); ctx.lineTo(w * 0.20, -h * 0.50);
    ctx.stroke();
    // helmet in kart colour with a white centre stripe and
    // dark visor band — identity, not a white blob
    ctx.fillStyle = opts.ghost ? helmet : body;
    ctx.beginPath();
    ctx.arc(0, -h * 0.82, w * 0.155, 0, 7); ctx.fill();
    ctx.fillStyle = opts.ghost ? "#67e8f9" : "#ffffff";
    ctx.fillRect(-w * 0.032, -h * 0.82 - w * 0.155, w * 0.064, w * 0.20);
    ctx.fillStyle = opts.ghost ? "rgba(8,145,178,0.7)" : "rgba(15,23,42,0.85)";
    rr(ctx, -w * 0.13, -h * 0.82 - w * 0.045, w * 0.26, w * 0.075,
      w * 0.035);
    ctx.fill();
    accessory(ctx, spec.accessory, w, h, opts.ghost);
    // emblem (never a number)
    ctx.fillStyle = opts.ghost ? "#0891b2" : "#ffffff";
    ctx.globalAlpha *= 0.92;
    star(ctx, 0, -h * 0.30, w * 0.085);
    ctx.restore();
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

  function accessory(ctx, kind, w, h, ghost) {
    var y = -h * 0.82, r = w * 0.155;
    ctx.save();
    if (kind === "crown" || kind === "tiara") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#facc15";
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, y - r * 0.75);
      ctx.lineTo(-r * 0.8, y - r * 1.45); ctx.lineTo(-r * 0.3, y - r * 1.0);
      ctx.lineTo(0, y - r * 1.6); ctx.lineTo(r * 0.3, y - r * 1.0);
      ctx.lineTo(r * 0.8, y - r * 1.45); ctx.lineTo(r * 0.8, y - r * 0.75);
      ctx.closePath(); ctx.fill();
    } else if (kind === "foxears" || kind === "horns") {
      ctx.fillStyle = ghost ? "#a5f3fc" : (kind === "foxears" ? "#ea580c" : "#fef3c7");
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.45, y - r * 0.7);
        ctx.lineTo(s * r * 1.05, y - r * 1.75);
        ctx.lineTo(s * r * 1.15, y - r * 0.45);
        ctx.closePath(); ctx.fill();
      });
    } else if (kind === "halo") {
      ctx.strokeStyle = ghost ? "#a5f3fc" : "#fde68a";
      ctx.lineWidth = w * 0.035;
      ctx.beginPath();
      ctx.ellipse(0, y - r * 1.45, r * 0.95, r * 0.34, 0, 0, 7);
      ctx.stroke();
    } else if (kind === "mohawk" || kind === "plume") {
      ctx.fillStyle = ghost ? "#a5f3fc" : (kind === "plume" ? "#22d3ee" : "#dc2626");
      for (var i = 0; i < 5; i++) {
        var a = Math.PI * (1.15 + i * 0.175);
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 1.05,
          w * 0.035, w * 0.11, a + Math.PI / 2, 0, 7);
        ctx.fill();
      }
    } else if (kind === "star") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#fde68a";
      star(ctx, 0, y - r * 1.5, r * 0.75);
    } else if (kind === "scarf") {
      ctx.strokeStyle = ghost ? "#a5f3fc" : "#f8fafc";
      ctx.lineWidth = w * 0.07; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(r * 0.6, y + r * 0.7);
      ctx.quadraticCurveTo(r * 2.1, y + r * 0.5, r * 2.5, y + r * 1.5);
      ctx.stroke();
    } else if (kind === "leaf") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#22c55e";
      ctx.beginPath();
      ctx.ellipse(r * 0.5, y - r * 1.35, r * 0.85, r * 0.38, -0.6, 0, 7);
      ctx.fill();
    } else if (kind === "cap") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#164e63";
      ctx.beginPath();
      ctx.arc(0, y - r * 0.25, r * 1.02, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-r * 1.25, y - r * 0.32, r * 2.5, r * 0.22);
    } else if (kind === "bow") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#f472b6";
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.ellipse(s * r * 0.75, y - r * 1.25, r * 0.7, r * 0.42,
          s * 0.5, 0, 7);
        ctx.fill();
      });
    } else if (kind === "fin") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#0284c7";
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, y - r * 0.8);
      ctx.quadraticCurveTo(r * 0.4, y - r * 2.0, r * 0.95, y - r * 0.75);
      ctx.closePath(); ctx.fill();
    } else if (kind === "bell") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#facc15";
      ctx.beginPath(); ctx.arc(0, y - r * 1.45, r * 0.62, 0, 7); ctx.fill();
      ctx.fillStyle = "#92400e";
      ctx.fillRect(-r * 0.5, y - r * 1.05, r, r * 0.16);
    } else if (kind === "moon") {
      ctx.fillStyle = ghost ? "#a5f3fc" : "#fde68a";
      ctx.beginPath(); ctx.arc(0, y - r * 1.5, r * 0.7, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath(); ctx.arc(r * 0.42, y - r * 1.68, r * 0.58, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();
  }

  // Drift stars bursting off the rear wheels.
  function driftStars(ctx, x, y, w, t) {
    ctx.fillStyle = "#fde68a";
    for (var i = 0; i < 7; i++) {
      var a = (i / 7) * Math.PI + t * 2;
      var sx = x + Math.cos(a) * w * (0.42 + (i % 3) * 0.09);
      var sy = y - Math.abs(Math.sin(a)) * w * 0.20 - (i % 2) * 8;
      star(ctx, sx, sy, 7 + (i % 3) * 3);
    }
    ctx.strokeStyle = "rgba(248,250,252,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y + 4, w * 0.55, w * 0.13, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Item box: glowing cube with ? — on the cut line only.
  function itemBox(ctx, x, y, s, t) {
    var bob = Math.sin(t * 3 + x * 0.05) * 4;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.shadowColor = "#f472b6"; ctx.shadowBlur = 18;
    var g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    g.addColorStop(0, "#fdf4ff");
    g.addColorStop(0.5, "#f0abfc");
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
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#a16207"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.36, s * 0.5, 0, 0, 7);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.2, s * 0.34, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  // Gantry arch with the lap chain painted on its beam —
  // architecture, not a banner.
  function gantry(ctx, lines, accent) {
    var l = project(-1.12, 0.86), r = project(1.12, 0.86);
    var topY = 96;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(l.x - 13, topY, 26, l.y - topY);
    ctx.fillRect(r.x - 13, topY, 26, r.y - topY);
    ctx.fillStyle = accent || "#0f766e";
    ctx.fillRect(l.x - 13, topY, 26, 26);
    ctx.fillRect(r.x - 13, topY, 26, 26);
    var bg = ctx.createLinearGradient(0, topY, 0, topY + 64);
    bg.addColorStop(0, "#164e63");
    bg.addColorStop(1, "#0e3a4a");
    ctx.fillStyle = bg;
    rr(ctx, l.x - 20, topY, r.x - l.x + 40, 64, 10); ctx.fill();
    ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 3;
    rr(ctx, l.x - 20, topY, r.x - l.x + 40, 64, 10); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lines.forEach(function (ln, i) {
      var size = ln.size;
      ctx.font = "900 " + size + "px system-ui, sans-serif";
      while (ctx.measureText(ln.text).width > (r.x - l.x) + 8 && size > 13) {
        size -= 1;
        ctx.font = "900 " + size + "px system-ui, sans-serif";
      }
      ctx.fillStyle = ln.colour || "#ecfeff";
      ctx.fillText(ln.text, (l.x + r.x) / 2, topY + 20 + i * 30);
    });
    // pennant string
    for (var i = 0; i < 12; i++) {
      var fx = l.x + (r.x - l.x) * (i + 0.5) / 12;
      ctx.fillStyle = ["#22d3ee", "#f472b6", "#fbbf24", "#34d399"][i % 4];
      ctx.beginPath();
      ctx.moveTo(fx - 13, topY + 64);
      ctx.lineTo(fx + 13, topY + 64);
      ctx.lineTo(fx, topY + 88);
      ctx.closePath(); ctx.fill();
    }
  }

  // Painted roadside sign (diegetic). lines: {text,size,colour}
  function sign(ctx, x, y, w, lines, postH) {
    var h = 26 + lines.length * 34;
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x + w / 2 - 6, y + h, 12, postH || 70);
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#78350f");
    g.addColorStop(1, "#572a08");
    ctx.fillStyle = g;
    rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 4;
    rr(ctx, x, y, w, h, 12); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lines.forEach(function (ln, i) {
      var size = ln.size || 26;
      ctx.font = "900 " + size + "px system-ui, sans-serif";
      while (ctx.measureText(ln.text).width > w - 22 && size > 12) {
        size -= 2;
        ctx.font = "900 " + size + "px system-ui, sans-serif";
      }
      ctx.fillStyle = ln.colour || "#fffbeb";
      ctx.fillText(ln.text, x + w / 2, y + 30 + i * 34);
    });
    return h;
  }

  // Name plate beside (never over) a kart.
  function plate(ctx, x, y, text, colour) {
    ctx.font = "900 21px system-ui, sans-serif";
    var w = ctx.measureText(text).width + 24;
    ctx.fillStyle = "rgba(8,47,73,0.88)";
    rr(ctx, x - w / 2, y - 16, w, 32, 9); ctx.fill();
    ctx.strokeStyle = colour || "#67e8f9"; ctx.lineWidth = 2.5;
    rr(ctx, x - w / 2, y - 16, w, 32, 9); ctx.stroke();
    ctx.fillStyle = "#ecfeff";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 1);
  }

  // Road-painted gap readout at the split line.
  function roadPaint(ctx, x, y, text, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || -0.06);
    ctx.transform(1, 0, -0.25, 0.55, 0, 0);
    ctx.font = "900 64px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(103,232,249,0.92)";
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Trackside standings tower (in-world, lap-3 proof).
  function tower(ctx, x, y, w, title, rows) {
    var rowH = 27, h = 40 + rows.length * rowH + 10;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x + w / 2 - 8, y + h, 16, 90);
    ctx.fillStyle = "rgba(15,23,42,0.94)";
    rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 12); ctx.stroke();
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillStyle = "#fde68a";
    ctx.fillText(title, x + 14, y + 21);
    rows.forEach(function (row, i) {
      var ry = y + 40 + i * rowH + rowH / 2;
      if (row.hot) {
        ctx.fillStyle = "rgba(34,211,238,0.28)";
        rr(ctx, x + 6, ry - rowH / 2 + 2, w - 12, rowH - 4, 7); ctx.fill();
      }
      ctx.fillStyle = row.colour || "#e2e8f0";
      ctx.beginPath(); ctx.arc(x + 24, ry, 8, 0, 7); ctx.fill();
      ctx.font = "800 19px system-ui, sans-serif";
      ctx.fillStyle = row.hot ? "#ecfeff" : "#cbd5e1";
      ctx.fillText(row.text, x + 42, ry);
    });
    return h;
  }

  function trophy(ctx, x, y, s, colour) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = colour || "#facc15";
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, -s * 0.5);
    ctx.lineTo(s * 0.32, -s * 0.5);
    ctx.quadraticCurveTo(s * 0.30, s * 0.05, 0, s * 0.12);
    ctx.quadraticCurveTo(-s * 0.30, s * 0.05, -s * 0.32, -s * 0.5);
    ctx.fill();
    ctx.strokeStyle = colour || "#facc15"; ctx.lineWidth = s * 0.09;
    [-1, 1].forEach(function (sd) {
      ctx.beginPath();
      ctx.arc(sd * s * 0.38, -s * 0.32, s * 0.16, 0, 7);
      ctx.stroke();
    });
    ctx.fillRect(-s * 0.07, s * 0.12, s * 0.14, s * 0.22);
    ctx.fillRect(-s * 0.24, s * 0.34, s * 0.48, s * 0.12);
    ctx.restore();
  }

  // Lantern posts lining the causeway.
  function lanterns(ctx, t) {
    for (var i = 0; i < 7; i++) {
      var d = 0.06 + i * 0.14;
      [-1.18, 1.18].forEach(function (lane) {
        var p = project(lane, d);
        var ph = 120 * p.scale;
        ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 5 * p.scale + 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - ph); ctx.stroke();
        ctx.save();
        ctx.shadowColor = "#fbbf24"; ctx.shadowBlur = 16 * p.scale;
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(p.x, p.y - ph - 8 * p.scale, 11 * p.scale + 2, 0, 7);
        ctx.fill();
        ctx.restore();
      });
    }
  }

  window.GGP_RENDER = {
    rr: rr, project: project, sky: sky, road: road, wake: wake,
    shadow: shadow, kart: kart, star: star, driftStars: driftStars,
    itemBox: itemBox, coin: coin, gantry: gantry, sign: sign,
    plate: plate, roadPaint: roadPaint, tower: tower,
    trophy: trophy, lanterns: lanterns
  };
})();
