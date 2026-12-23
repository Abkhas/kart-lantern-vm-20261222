// MAGNET PIER GP — 16 distinct karts. Identity is silhouette
// + accessory + colour, never a number on a capsule: captain
// hat, barrel, lantern, anchor, sail, buoy, gull, crate, rope
// coil, lighthouse, fish, shell, ship wheel, flag, bell, net.
(function () {
  "use strict";

  var ROSTER = [
    { name: "YOU",          body: "#e63946", trim: "#ffd166", skin: "#f2c29b", acc: "flag",       skill: 1.0 },
    { name: "CAPT. BRINE",  body: "#1d6f8e", trim: "#f4f1de", skin: "#c68642", acc: "captain",    skill: 1.04 },
    { name: "BARREL BEX",   body: "#8d5a2b", trim: "#e9c46a", skin: "#8d5524", acc: "barrel",     skill: 0.99 },
    { name: "LANTERN LOU",  body: "#7b2d8b", trim: "#ffb300", skin: "#ffdbac", acc: "lantern",    skill: 1.0 },
    { name: "ANCHOR ASH",   body: "#37474f", trim: "#90a4ae", skin: "#e0ac69", acc: "anchor",     skill: 0.98 },
    { name: "SAILOR SUE",   body: "#f4f1de", trim: "#e4572e", skin: "#f2c29b", acc: "sail",       skill: 1.01 },
    { name: "BUOY BO",      body: "#fb8500", trim: "#ffffff", skin: "#c68642", acc: "buoy",       skill: 0.97 },
    { name: "GULL GIA",     body: "#eef6f9", trim: "#ffb703", skin: "#ffdbac", acc: "gull",       skill: 1.0 },
    { name: "CRATE KAI",    body: "#a1887f", trim: "#5d4037", skin: "#8d5524", acc: "crate",      skill: 0.98 },
    { name: "ROPE ROSA",    body: "#2a9d8f", trim: "#e9c46a", skin: "#e0ac69", acc: "rope",       skill: 1.0 },
    { name: "LIGHT LENA",   body: "#d62828", trim: "#ffffff", skin: "#f2c29b", acc: "lighthouse", skill: 0.99 },
    { name: "FISH FINN",    body: "#4361ee", trim: "#4cc9f0", skin: "#ffdbac", acc: "fish",       skill: 0.98 },
    { name: "SHELL SHAY",   body: "#f7a8b8", trim: "#fff1f2", skin: "#c68642", acc: "shell",      skill: 0.97 },
    { name: "WHEEL WREN",   body: "#6a4c93", trim: "#ffd166", skin: "#f2c29b", acc: "wheel",      skill: 1.0 },
    { name: "BELL BORIS",   body: "#bc6c25", trim: "#ffe6a7", skin: "#e0ac69", acc: "bell",       skill: 0.98 },
    { name: "NET NIA",      body: "#386641", trim: "#a7c957", skin: "#8d5524", acc: "net",        skill: 0.99 }
  ];

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Draw one kart facing right, centred at (x, y) = ground
  // contact centre, w = body width. opts: lean (rad), lift
  // (two wheels up: rear down, nose up), spin (rad), lookUp,
  // boost (flames), shadow (bool).
  function drawKart(ctx, kart, x, y, w, opts) {
    opts = opts || {};
    var h = w * 0.6;
    ctx.save();
    if (opts.shadow !== false) {
      ctx.fillStyle = "rgba(10,30,45,0.30)";
      ctx.beginPath();
      ctx.ellipse(x, y + h * 0.06, w * 0.52, h * 0.13, 0, 0, 7);
      ctx.fill();
    }
    ctx.translate(x, y - h * 0.32);
    ctx.rotate((opts.lean || 0) + (opts.spin || 0));
    if (opts.lift) ctx.rotate(-0.16);

    var bw = w, bh = h * 0.5;
    // boost flames behind
    if (opts.boost) {
      for (var f = 0; f < 3; f++) {
        var fl = w * (0.34 - f * 0.08);
        ctx.fillStyle = ["#ff8500", "#ffb703", "#fff3b0"][f];
        ctx.beginPath();
        ctx.moveTo(-bw * 0.48, bh * 0.1 + f * bh * 0.16);
        ctx.lineTo(-bw * 0.48 - fl, bh * 0.24 + f * bh * 0.1);
        ctx.lineTo(-bw * 0.48, bh * 0.42 + f * bh * 0.08);
        ctx.closePath(); ctx.fill();
      }
    }
    // wheels (rear big, front small; lifted pair leaves ground)
    function wheel(wx, wy, r) {
      ctx.fillStyle = "#17202a";
      ctx.beginPath(); ctx.arc(wx, wy, r, 0, 7); ctx.fill();
      ctx.fillStyle = "#cfd8dc";
      ctx.beginPath(); ctx.arc(wx, wy, r * 0.45, 0, 7); ctx.fill();
      ctx.fillStyle = "#37474f";
      ctx.beginPath(); ctx.arc(wx, wy, r * 0.18, 0, 7); ctx.fill();
    }
    var liftY = opts.lift ? -h * 0.14 : 0;
    wheel(-bw * 0.34, bh * 0.55, w * 0.135);
    wheel(bw * 0.36, bh * 0.55 + liftY, w * 0.11);
    // body: boat-hull kart with bow
    ctx.fillStyle = kart.body;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.52, -bh * 0.1);
    ctx.lineTo(bw * 0.34, -bh * 0.16);
    ctx.quadraticCurveTo(bw * 0.58, -bh * 0.05, bw * 0.52, bh * 0.34);
    ctx.lineTo(bw * 0.3, bh * 0.55);
    ctx.lineTo(-bw * 0.42, bh * 0.55);
    ctx.quadraticCurveTo(-bw * 0.56, bh * 0.25, -bw * 0.52, -bh * 0.1);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = kart.trim;
    ctx.fillRect(-bw * 0.5, bh * 0.3, bw * 0.98, bh * 0.13);
    // rear spoiler + nose cone: reads kart, not boat
    ctx.fillStyle = kart.trim;
    ctx.fillRect(-bw * 0.56, -bh * 0.62, bw * 0.2, bh * 0.13);
    ctx.fillRect(-bw * 0.47, -bh * 0.5, bw * 0.05, bh * 0.42);
    ctx.beginPath();
    ctx.moveTo(bw * 0.34, -bh * 0.16);
    ctx.lineTo(bw * 0.55, bh * 0.1);
    ctx.lineTo(bw * 0.34, bh * 0.3);
    ctx.closePath(); ctx.fill();
    // roof plate the magnet latches onto
    ctx.fillStyle = "#455a64";
    rr(ctx, -bw * 0.08, -bh * 0.78, bw * 0.3, bh * 0.16, bh * 0.06);
    ctx.fill();
    ctx.fillStyle = "#90a4ae";
    ctx.fillRect(-bw * 0.02, -bh * 0.62, bw * 0.05, bh * 0.3);
    ctx.fillRect(bw * 0.14, -bh * 0.62, bw * 0.05, bh * 0.3);
    // seat + driver torso
    ctx.fillStyle = kart.trim;
    rr(ctx, -bw * 0.3, -bh * 0.55, bw * 0.34, bh * 0.5, bh * 0.12); ctx.fill();
    ctx.fillStyle = kart.body;
    rr(ctx, -bw * 0.18, -bh * 0.72, bw * 0.26, bh * 0.62, bh * 0.14); ctx.fill();
    // head
    var hx = bw * 0.02, hy = -bh * 0.98, hr = w * 0.092;
    ctx.fillStyle = kart.skin;
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.fill();
    // eyes (look up at the swinger when beaten to the magnet)
    var ey = opts.lookUp ? -hr * 0.28 : 0;
    ctx.fillStyle = "#17202a";
    ctx.beginPath(); ctx.arc(hx + hr * 0.42, hy + ey, hr * 0.13, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(hx + hr * 0.78, hy + ey, hr * 0.13, 0, 7); ctx.fill();
    ctx.strokeStyle = "#17202a"; ctx.lineWidth = Math.max(1.4, w * 0.008);
    ctx.beginPath();
    if (opts.lookUp) ctx.arc(hx + hr * 0.55, hy + hr * 0.62, hr * 0.3, 0.2, 2.6);
    else ctx.arc(hx + hr * 0.5, hy + hr * 0.25, hr * 0.42, 0.15, 1.5);
    ctx.stroke();
    // steering arm to wheel
    ctx.strokeStyle = kart.skin; ctx.lineWidth = w * 0.045; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bw * 0.02, -bh * 0.45);
    ctx.lineTo(bw * 0.3, -bh * 0.28);
    ctx.stroke();
    ctx.strokeStyle = "#263238"; ctx.lineWidth = w * 0.02;
    ctx.beginPath(); ctx.arc(bw * 0.33, -bh * 0.3, w * 0.055, 0, 7); ctx.stroke();

    drawAccessory(ctx, kart, bw, bh, hx, hy, hr, w);
    ctx.restore();
  }

  function drawAccessory(ctx, kart, bw, bh, hx, hy, hr, w) {
    var ax = -bw * 0.42, ay = -bh * 0.55, s = w * 0.16;
    ctx.save();
    switch (kart.acc) {
      case "captain":
        ctx.fillStyle = "#123a5e";
        ctx.beginPath(); ctx.arc(hx, hy - hr * 0.35, hr * 1.02, Math.PI, 0); ctx.fill();
        ctx.fillRect(hx - hr * 1.15, hy - hr * 0.42, hr * 2.3, hr * 0.3);
        ctx.fillStyle = "#ffd166";
        ctx.beginPath(); ctx.arc(hx, hy - hr * 0.95, hr * 0.22, 0, 7); ctx.fill();
        break;
      case "flag":
        ctx.strokeStyle = "#5d4037"; ctx.lineWidth = w * 0.018;
        ctx.beginPath(); ctx.moveTo(ax, ay + s * 0.6); ctx.lineTo(ax, ay - s * 1.5); ctx.stroke();
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.moveTo(ax, ay - s * 1.5); ctx.lineTo(ax + s * 1.15, ay - s * 1.18);
        ctx.lineTo(ax, ay - s * 0.85); ctx.closePath(); ctx.fill();
        break;
      case "barrel":
        ctx.fillStyle = "#8d5a2b";
        rr(ctx, ax - s * 0.42, ay - s * 0.75, s * 0.84, s * 1.25, s * 0.2); ctx.fill();
        ctx.strokeStyle = "#5d4037"; ctx.lineWidth = w * 0.014;
        [-0.4, 0, 0.4].forEach(function (o) {
          ctx.beginPath(); ctx.moveTo(ax - s * 0.42, ay + o * s);
          ctx.lineTo(ax + s * 0.42, ay + o * s); ctx.stroke();
        });
        break;
      case "lantern":
        ctx.strokeStyle = "#37474f"; ctx.lineWidth = w * 0.014;
        ctx.beginPath(); ctx.moveTo(ax, ay + s * 0.5); ctx.lineTo(ax, ay - s * 0.9); ctx.stroke();
        ctx.fillStyle = "#ffb300";
        rr(ctx, ax - s * 0.34, ay - s * 0.9, s * 0.68, s * 0.85, s * 0.16); ctx.fill();
        ctx.fillStyle = "#fff3b0";
        ctx.beginPath(); ctx.arc(ax, ay - s * 0.48, s * 0.2, 0, 7); ctx.fill();
        break;
      case "anchor":
        ctx.strokeStyle = "#263238"; ctx.lineWidth = w * 0.03; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(ax, ay - s * 0.9); ctx.lineTo(ax, ay + s * 0.55); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ax - s * 0.45, ay - s * 0.55);
        ctx.lineTo(ax + s * 0.45, ay - s * 0.55); ctx.stroke();
        ctx.beginPath(); ctx.arc(ax, ay + s * 0.05, s * 0.52, 0.25, Math.PI - 0.25); ctx.stroke();
        ctx.beginPath(); ctx.arc(ax, ay - s * 1.02, s * 0.17, 0, 7); ctx.stroke();
        break;
      case "sail":
        ctx.strokeStyle = "#5d4037"; ctx.lineWidth = w * 0.016;
        ctx.beginPath(); ctx.moveTo(ax, ay + s * 0.6); ctx.lineTo(ax, ay - s * 1.6); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(ax + s * 0.06, ay - s * 1.55);
        ctx.quadraticCurveTo(ax + s * 1.05, ay - s * 0.8, ax + s * 0.06, ay - s * 0.1);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#e4572e";
        ctx.fillRect(ax + s * 0.06, ay - s * 0.95, s * 0.55, s * 0.2);
        break;
      case "buoy":
        ctx.fillStyle = "#fb8500";
        ctx.beginPath(); ctx.arc(ax, ay - s * 0.25, s * 0.52, 0, 7); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(ax - s * 0.52, ay - s * 0.38, s * 1.04, s * 0.26);
        break;
      case "gull":
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.ellipse(ax, ay - s * 0.55, s * 0.55, s * 0.34, -0.25, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(ax + s * 0.48, ay - s * 0.85, s * 0.26, 0, 7); ctx.fill();
        ctx.fillStyle = "#ffb703";
        ctx.beginPath();
        ctx.moveTo(ax + s * 0.7, ay - s * 0.85);
        ctx.lineTo(ax + s * 1.05, ay - s * 0.72);
        ctx.lineTo(ax + s * 0.68, ay - s * 0.62);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#b0bec5"; ctx.lineWidth = w * 0.016;
        ctx.beginPath(); ctx.arc(ax - s * 0.1, ay - s * 0.7, s * 0.42, 3.4, 5.6); ctx.stroke();
        break;
      case "crate":
        ctx.fillStyle = "#b08968";
        ctx.fillRect(ax - s * 0.5, ay - s * 0.85, s, s);
        ctx.strokeStyle = "#5d4037"; ctx.lineWidth = w * 0.016;
        ctx.strokeRect(ax - s * 0.5, ay - s * 0.85, s, s);
        ctx.beginPath();
        ctx.moveTo(ax - s * 0.5, ay - s * 0.85); ctx.lineTo(ax + s * 0.5, ay + s * 0.15);
        ctx.moveTo(ax + s * 0.5, ay - s * 0.85); ctx.lineTo(ax - s * 0.5, ay + s * 0.15);
        ctx.stroke();
        break;
      case "rope":
        ctx.strokeStyle = "#c9a227"; ctx.lineWidth = w * 0.035;
        [0.5, 0.36, 0.22].forEach(function (r) {
          ctx.beginPath(); ctx.arc(ax, ay - s * 0.3, s * r, 0, 7); ctx.stroke();
        });
        break;
      case "lighthouse":
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(ax - s * 0.34, ay + s * 0.55); ctx.lineTo(ax - s * 0.22, ay - s * 1.0);
        ctx.lineTo(ax + s * 0.22, ay - s * 1.0); ctx.lineTo(ax + s * 0.34, ay + s * 0.55);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#d62828";
        ctx.fillRect(ax - s * 0.28, ay - s * 0.45, s * 0.56, s * 0.3);
        ctx.fillRect(ax - s * 0.32, ay + s * 0.12, s * 0.64, s * 0.3);
        ctx.fillStyle = "#ffd166";
        ctx.beginPath(); ctx.arc(ax, ay - s * 1.12, s * 0.2, 0, 7); ctx.fill();
        break;
      case "fish":
        ctx.fillStyle = "#4cc9f0";
        ctx.beginPath(); ctx.ellipse(ax, ay - s * 0.45, s * 0.62, s * 0.34, -0.35, 0, 7); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(ax - s * 0.5, ay - s * 0.25);
        ctx.lineTo(ax - s * 0.95, ay - s * 0.75);
        ctx.lineTo(ax - s * 0.85, ay + s * 0.05);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#17202a";
        ctx.beginPath(); ctx.arc(ax + s * 0.35, ay - s * 0.6, s * 0.08, 0, 7); ctx.fill();
        break;
      case "shell":
        ctx.fillStyle = "#f7a8b8";
        ctx.beginPath(); ctx.arc(ax, ay - s * 0.1, s * 0.58, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = "#e56b8c"; ctx.lineWidth = w * 0.014;
        for (var i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(ax, ay - s * 0.1);
          ctx.lineTo(ax + i * s * 0.26, ay - s * 0.62); ctx.stroke();
        }
        break;
      case "wheel":
        ctx.strokeStyle = "#5d4037"; ctx.lineWidth = w * 0.022;
        ctx.beginPath(); ctx.arc(ax, ay - s * 0.45, s * 0.5, 0, 7); ctx.stroke();
        for (var j = 0; j < 6; j++) {
          var a = j * Math.PI / 3;
          ctx.beginPath();
          ctx.moveTo(ax - Math.cos(a) * s * 0.62, ay - s * 0.45 - Math.sin(a) * s * 0.62);
          ctx.lineTo(ax + Math.cos(a) * s * 0.62, ay - s * 0.45 + Math.sin(a) * s * 0.62);
          ctx.stroke();
        }
        break;
      case "bell":
        ctx.fillStyle = "#e9c46a";
        ctx.beginPath();
        ctx.arc(ax, ay - s * 0.35, s * 0.46, Math.PI, 0);
        ctx.lineTo(ax + s * 0.58, ay + s * 0.28);
        ctx.lineTo(ax - s * 0.58, ay + s * 0.28);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#bc6c25";
        ctx.beginPath(); ctx.arc(ax, ay + s * 0.42, s * 0.16, 0, 7); ctx.fill();
        break;
      case "net":
        ctx.strokeStyle = "#a7c957"; ctx.lineWidth = w * 0.012;
        for (var n = -2; n <= 2; n++) {
          ctx.beginPath();
          ctx.moveTo(ax + n * s * 0.24, ay - s * 0.95);
          ctx.lineTo(ax + n * s * 0.34, ay + s * 0.45); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ax - s * 0.62, ay - s * 0.3 + n * s * 0.24);
          ctx.lineTo(ax + s * 0.62, ay - s * 0.3 + n * s * 0.24); ctx.stroke();
        }
        break;
    }
    ctx.restore();
  }

  window.MPGP_KARTS = { ROSTER: ROSTER, drawKart: drawKart, rr: rr };
})();
