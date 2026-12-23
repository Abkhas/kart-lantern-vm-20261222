// SOUPBOUND GP (kart31 proof) — live scenes. Structure
// proof first: complete loop grid -> shortcut discovery
// -> lap-phased soup comeback spins leader -> item table
// -> 2P -> 1ST PLACE win, in one bright cohesive
// cliff-harbour world. Cover <=4 text blocks, hero kart
// large and uncovered, checkered track edges, spacious
// one-row HUD (hud.js). Transform wheel/wing/fin is a
// supporting system, wrong form -18 km/h.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var K = window.GGP_KARTS.ROSTER;

  function at(ctx, idx, x, y, w, opts) {
    R.shadow(ctx, x, y + 6, w);
    R.kart(ctx, K[idx], x, y, w, opts || {});
  }
  function text(ctx, s, x, y, size, colour, align) {
    ctx.font = "900 " + size + "px system-ui, sans-serif";
    ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(3, size / 10);
    ctx.strokeStyle = "rgba(30,10,50,0.85)";
    ctx.strokeText(s, x, y);
    ctx.fillStyle = colour;
    ctx.fillText(s, x, y);
  }
  // Transform dressing drawn around any kart: wings,
  // fin + wake, or chunky road wheels + dust.
  function formGear(ctx, form, x, y, w, colour) {
    ctx.save(); ctx.translate(x, y);
    if (form === "wing") {
      [-1, 1].forEach(function (sd) {
        var g = ctx.createLinearGradient(0, 0, sd * w * 0.85, 0);
        g.addColorStop(0, colour); g.addColorStop(1, "#fef3c7");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sd * w * 0.18, -w * 0.30);
        ctx.quadraticCurveTo(sd * w * 0.72, -w * 0.62,
          sd * w * 0.92, -w * 0.34);
        ctx.quadraticCurveTo(sd * w * 0.62, -w * 0.16,
          sd * w * 0.20, -w * 0.10);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#78350f"; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = "rgba(120,53,15,0.6)"; ctx.lineWidth = 4;
        [0.38, 0.58, 0.76].forEach(function (f) {
          ctx.beginPath();
          ctx.moveTo(sd * w * 0.20, -w * 0.24);
          ctx.lineTo(sd * w * f, -w * (0.30 + f * 0.22));
          ctx.stroke();
        });
      });
    } else if (form === "fin") {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(-w * 0.06, -w * 0.34);
      ctx.quadraticCurveTo(w * 0.10, -w * 0.78, w * 0.30, -w * 0.72);
      ctx.quadraticCurveTo(w * 0.16, -w * 0.44, w * 0.20, -w * 0.30);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#082f49"; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 8;
      ctx.lineCap = "round";
      [-1, 1].forEach(function (sd) {
        ctx.beginPath();
        ctx.moveTo(sd * w * 0.28, w * 0.10);
        ctx.quadraticCurveTo(sd * w * 0.66, -w * 0.08,
          sd * w * 0.86, w * 0.16);
        ctx.stroke();
      });
    } else {
      ctx.fillStyle = "rgba(254,243,199,0.85)";
      for (var i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(-w * 0.42 - i * w * 0.045,
          w * 0.08 - (i % 3) * w * 0.05,
          w * (0.05 + (i % 4) * 0.018), 0, 7);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function lighthouse(ctx, x, y, s) {
    ctx.fillStyle = "#78716c";
    ctx.beginPath();
    ctx.moveTo(x - 90 * s, y + 300 * s);
    ctx.lineTo(x - 34 * s, y + 90 * s);
    ctx.lineTo(x + 60 * s, y + 90 * s);
    ctx.lineTo(x + 110 * s, y + 300 * s);
    ctx.closePath(); ctx.fill();
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#dc2626" : "#fffbeb";
      var w0 = (46 - i * 4) * s;
      ctx.fillRect(x - w0 / 2, y + (90 - i * 34) * s, w0, 34 * s);
    }
    ctx.fillStyle = "#1c1917";
    ctx.fillRect(x - 30 * s, y - 108 * s, 60 * s, 30 * s);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(x, y - 93 * s, 17 * s, 0, 7); ctx.fill();
    var g = ctx.createLinearGradient(x, y, x + 420 * s, y);
    g.addColorStop(0, "rgba(253,230,138,0.75)");
    g.addColorStop(1, "rgba(253,230,138,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + 16 * s, y - 93 * s);
    ctx.lineTo(x + 430 * s, y - 150 * s);
    ctx.lineTo(x + 430 * s, y - 20 * s);
    ctx.closePath(); ctx.fill();
  }
  function crane(ctx, x, y, s, colour) {
    ctx.strokeStyle = colour; ctx.lineWidth = 13 * s;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 230 * s);
    ctx.lineTo(x + 210 * s, y - 230 * s); ctx.stroke();
    ctx.lineWidth = 6 * s;
    ctx.beginPath(); ctx.moveTo(x, y - 230 * s);
    ctx.lineTo(x + 120 * s, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 180 * s, y - 230 * s);
    ctx.lineTo(x + 180 * s, y - 130 * s); ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(x + 148 * s, y - 130 * s, 64 * s, 48 * s);
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 4 * s;
    ctx.strokeRect(x + 148 * s, y - 130 * s, 64 * s, 48 * s);
  }
  function harbour(ctx, t) {
    R.sky(ctx, t);
    // sea + flooded causeway foreground
    var g = ctx.createLinearGradient(0, 430, 0, 592);
    g.addColorStop(0, "#38bdf8"); g.addColorStop(1, "#0369a1");
    ctx.fillStyle = g; ctx.fillRect(0, 452, 1024, 140);
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (var i = 0; i < 14; i++) {
      var wx = 30 + (i * 149) % 960, wy = 478 + (i * 53) % 96;
      ctx.beginPath(); ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 26, wy - 12, wx + 52, wy);
      ctx.stroke();
    }
    lighthouse(ctx, 118, 190, 0.92);
    crane(ctx, 806, 452, 0.95, "#0f766e");
    crane(ctx, 668, 452, 0.62, "#b45309");
    // cliff road with checkered edges, broken by sky gap
    ctx.fillStyle = "#57534e";
    ctx.beginPath();
    ctx.moveTo(0, 592); ctx.lineTo(210, 372); ctx.lineTo(430, 372);
    ctx.lineTo(360, 592); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(640, 372); ctx.lineTo(1024, 372);
    ctx.lineTo(1024, 592); ctx.lineTo(760, 592);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#44403c";
    ctx.fillRect(210, 360, 220, 20); ctx.fillRect(640, 360, 384, 20);
    for (var j = 0; j < 12; j++) {
      ctx.fillStyle = j % 2 ? "#1c1917" : "#fffbeb";
      if (j < 4) ctx.fillRect(216 + j * 54, 360, 54, 20);
      ctx.fillRect(646 + j * 32, 360, 32, 20);
    }
    // form gates: wing arch over gap, fin arch over water
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(430, 372);
    ctx.quadraticCurveTo(535, 238, 640, 372); ctx.stroke();
    ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(96, 592);
    ctx.quadraticCurveTo(300, 438, 512, 592); ctx.stroke();
  }
  function formIcons(ctx, x, y, active) {
    var forms = [["●", "WHEEL", "#f97316"],
      ["≫", "WING", "#f59e0b"], ["▲", "FIN", "#0284c7"]];
    forms.forEach(function (f, i) {
      var cx = x + i * 128;
      ctx.fillStyle = f[1] === active ? f[2] : "rgba(255,251,235,0.92)";
      R.rr(ctx, cx - 58, y - 27, 116, 54, 14); ctx.fill();
      ctx.strokeStyle = "#451a03"; ctx.lineWidth = 4;
      R.rr(ctx, cx - 58, y - 27, 116, 54, 14); ctx.stroke();
      text(ctx, f[0] + " " + f[1], cx, y + 1, 24,
        f[1] === active ? "#ffffff" : "#451a03");
    });
  }
  function proofPanel(ctx, x, y, w, title, lines, border) {
    var h = 52 + lines.length * 34;
    ctx.fillStyle = "rgba(255,251,235,0.96)";
    R.rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = border; ctx.lineWidth = 6;
    R.rr(ctx, x, y, w, h, 14); ctx.stroke();
    text(ctx, title, x + w / 2, y + 27, 27, border);
    lines.forEach(function (ln, i) {
      text(ctx, ln, x + w / 2, y + 68 + i * 34, 24, "#292524");
    });
    return h;
  }

  // SHOT 1 COVER: lap-3 moment — your soup spins the
  // leader, you pass now. Hero uncovered, 3 text blocks.
  function cover(ctx, t) {
    harbour(ctx, t);
    // leader spun on your soup slick, left, in the flood
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.ellipse(196, 536, 150, 34, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 6; ctx.stroke();
    formGear(ctx, "fin", 196, 478, 210, "#0891b2");
    at(ctx, 2, 196, 486, 210, { spin: 0.85 });
    R.driftStars(ctx, 196, 428, 210, t);
    // rival winged behind right, distinct silhouette
    formGear(ctx, "wing", 852, 330, 190, "#ec4899");
    at(ctx, 1, 852, 338, 190, { lean: 0.05 });
    // HERO centre, large, flame boost, nothing over it
    formGear(ctx, "wing", 512, 430, 360, "#f97316");
    R.shadow(ctx, 512, 548, 340);
    R.kart(ctx, K[0], 512, 448, 360, { lean: -0.05, flame: true });
    text(ctx, "SOUP SPINS THE LEADER", 512, 52, 64, "#fde047");
    text(ctx, "LAP 1 SPILL · LAP 2 KEEPS · LAP 3 PASS NOW!",
      512, 112, 34, "#ffffff");
    R.minimap(ctx, 20, 140, 196, 138);
    text(ctx, "24 CIRCUITS · 72 SHORTCUTS · 288 CORNERS",
      640, 566, 28, "#ffffff");
  }

  // SHOT 2 GRID + proof cells: shortcut found, item table.
  function grid(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { checker: 0.04, oil: false });
    R.stalls(ctx, t);
    R.gantry(ctx, [{ text: "TRIFORM GP · GRID", size: 30,
      colour: "#fde68a" }]);
    var order = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    var lanes = [-0.80, -0.27, 0.27, 0.80];
    var depths = [0.68, 0.52, 0.34, 0.12];
    var widths = [92, 124, 168, 232];
    order.forEach(function (idx, n) {
      var row = Math.floor(n / 4), col = n % 4;
      var p = R.project(lanes[col], depths[row]);
      R.shadow(ctx, p.x, p.y + 6, widths[row]);
      R.kart(ctx, K[idx], p.x, p.y, widths[row],
        { flame: row === 3, lean: (col - 1.5) * 0.02 });
    });
    R.countdownLights(ctx, 412, 252, 2, 0.95);
    text(ctx, "GRID · ALL 16 IN", 512, 104, 52, "#fde047");
    proofPanel(ctx, 14, 150, 320, "SHORTCUT 1/3 FOUND",
      ["HIDDEN: SAVES 1.9s"], "#047857");
    proofPanel(ctx, 690, 150, 320, "12 ITEMS · SPIN",
      ["SOUP 2.0s · CHILI 1.8s"], "#b45309");
  }

  // SHOT 3 TRANSFORM GATE: Vex winged gains, you caught
  // wrong, comeback item spins leader, 2P split inset.
  function comeback(ctx, t) {
    harbour(ctx, t);
    formGear(ctx, "wing", 770, 300, 210, "#ec4899");
    at(ctx, 1, 770, 308, 210, { lean: 0.05, flame: true });
    // you still WHEEL over the gap: falling, -18
    formGear(ctx, "wheel", 500, 470, 330, "#f97316");
    R.kart(ctx, K[0], 500, 482, 330, { lean: 0.10 });
    R.driftStars(ctx, 500, 440, 330, t);
    // leader spun by your lap-2 soup, in the flood
    formGear(ctx, "fin", 196, 500, 200, "#0891b2");
    at(ctx, 2, 196, 508, 200, { spin: 0.8 });
    R.driftStars(ctx, 196, 470, 200, t);
    text(ctx, "LEADER SPUN · PASS NOW!", 512, 64, 54, "#fde047");
    proofPanel(ctx, 14, 110, 340, "LAP-PHASED SOUP",
      ["LAP 1 SPILL · LAP 2 KEEPS", "LAP 3 SPINS LEADER"], "#dc2626");
    proofPanel(ctx, 14, 300, 300, "ITEM TABLE · SPIN",
      ["SOUP 2.0s · CHILI 1.8s", "ICE TEA 1.4s · BELL 1.2s"],
      "#b45309");
    // 2P split-screen inset
    ctx.fillStyle = "#1c1917";
    R.rr(ctx, 700, 420, 306, 150, 12); ctx.fill();
    ctx.fillStyle = "#7dd3fc"; ctx.fillRect(712, 452, 134, 106);
    ctx.fillStyle = "#fda4af"; ctx.fillRect(858, 452, 134, 106);
    R.kart(ctx, K[0], 779, 522, 118, {});
    R.kart(ctx, K[1], 925, 522, 118, {});
    text(ctx, "2 PLAYERS SPLIT", 853, 438, 26, "#ffffff");
    formIcons(ctx, 300, 566, "WHEEL");
  }

  // SHOT 4 FINISH podium, win by 1.4s.
  function finish(ctx, t) {
    R.sky(ctx, t); R.road(ctx, t, { checker: 0.10, oil: false });
    R.stalls(ctx, t);
    R.gantry(ctx, [{ text: "★ FINISH · 1ST PLACE ★", size: 30,
      colour: "#fde68a" }]);
    var confCols = ["#ef4444", "#f59e0b", "#22c55e",
      "#3b82f6", "#ec4899", "#2dd4bf"];
    for (var ci = 0; ci < 70; ci++) {
      ctx.fillStyle = confCols[ci % 6];
      ctx.save();
      ctx.translate(90 + (ci * 137) % 860, 196 + (ci * 89) % 300);
      ctx.rotate(ci * 0.7); ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
    [86, 938].forEach(function (fx) {
      ctx.fillStyle = "#451a03"; ctx.fillRect(fx, 252, 8, 300);
      for (var fr = 0; fr < 4; fr++)
        for (var fc = 0; fc < 5; fc++) {
          ctx.fillStyle = (fr + fc) % 2 ? "#1c1917" : "#fffbeb";
          ctx.fillRect(fx + 8 + fc * 17,
            252 + fr * 17 + Math.sin(fc * 1.2) * 4, 17, 17);
        }
    });
    [[258, 452, 160, 96, "#94a3b8", "2"],
     [418, 404, 180, 144, "#f59e0b", "1"],
     [598, 472, 160, 76, "#b45309", "3"]].forEach(function (s) {
      ctx.fillStyle = s[4]; ctx.fillRect(s[0], s[1], s[2], s[3]);
      text(ctx, s[5], s[0] + s[2] / 2, s[1] + s[3] / 2, 56, "#fffbeb");
    });
    formGear(ctx, "fin", 678, 452, 158, "#0891b2");
    R.kart(ctx, K[2], 678, 462, 158, {});
    formGear(ctx, "wing", 338, 430, 176, "#ec4899");
    R.kart(ctx, K[1], 338, 442, 176, { lean: 0.05 });
    formGear(ctx, "wing", 508, 384, 248, "#f97316");
    R.kart(ctx, K[0], 508, 394, 248, { flame: true });
    R.driftStars(ctx, 508, 326, 248, t);
    text(ctx, "★ 1ST PLACE ★", 420, 216, 62, "#fde047");
    text(ctx, "RIGHT FORM · WON BY 1.4s", 420, 270, 34, "#ffffff");
    proofPanel(ctx, 730, 150, 282, "TOP 4 · RESULTS",
      ["1 YOU · WON BY 1.4s", "2 MADAME VEX", "3 CAPTAIN MOCHI"],
      "#b45309");
    text(ctx, "864 MEDALS · 192 TROPHIES · 16 KARTS",
      512, 566, 27, "#ffffff");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
