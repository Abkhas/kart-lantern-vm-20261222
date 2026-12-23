// MAGNET PIER GP — harbour scene primitives: dawn sky, water,
// pier road, gantry crane with lattice + trolley + cable,
// diegetic tension gauge on the crane leg, crate stack,
// containers, ships, painted signs. No HUD lives here; every
// decision cue is an object in the world.
(function () {
  "use strict";
  var rr = window.MPGP_KARTS.rr;

  function sky(ctx, t) {
    var g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, "#7fd1e8");
    g.addColorStop(0.55, "#cdeffb");
    g.addColorStop(1, "#ffe8c2");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 640);
    // sun + glow, upper right clear of the title sign
    var sg = ctx.createRadialGradient(880, 96, 8, 880, 96, 150);
    sg.addColorStop(0, "rgba(255,236,170,0.95)");
    sg.addColorStop(1, "rgba(255,236,170,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(700, 0, 324, 280);
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.arc(880, 96, 34, 0, 7); ctx.fill();
    // clouds
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    [[210, 70, 46], [470, 48, 36], [660, 120, 30], [90, 150, 30]].forEach(function (c, i) {
      var cx = c[0] + Math.sin(t * 0.12 + i * 2) * 8;
      ctx.beginPath();
      ctx.ellipse(cx, c[1], c[2] * 1.5, c[2] * 0.52, 0, 0, 7);
      ctx.ellipse(cx + c[2] * 0.7, c[1] + 6, c[2], c[2] * 0.42, 0, 0, 7);
      ctx.ellipse(cx - c[2] * 0.75, c[1] + 8, c[2] * 0.9, c[2] * 0.4, 0, 0, 7);
      ctx.fill();
    });
    // gulls
    ctx.strokeStyle = "rgba(38,70,83,0.75)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    [[350, 120], [410, 96], [760, 170], [300, 170]].forEach(function (p, i) {
      var f = Math.sin(t * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(p[0] - 13, p[1] + f);
      ctx.quadraticCurveTo(p[0] - 4, p[1] - 6, p[0], p[1]);
      ctx.quadraticCurveTo(p[0] + 4, p[1] - 6, p[0] + 13, p[1] + f);
      ctx.stroke();
    });
    // distant harbour skyline + ships on the horizon
    ctx.fillStyle = "rgba(70,120,150,0.55)";
    ctx.fillRect(0, 318, 1024, 26);
    ctx.fillStyle = "rgba(52,96,125,0.8)";
    [[40, 286, 70, 34], [150, 296, 46, 24], [820, 282, 84, 38], [930, 298, 54, 22]].forEach(function (b) {
      ctx.fillRect(b[0], b[1], b[2], b[3]);
    });
    ship(ctx, 250, 332, 120, "#31556e");
    ship(ctx, 700, 338, 92, "#3d6a86");
  }

  function ship(ctx, x, y, w, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0);
    ctx.lineTo(w * 0.38, w * 0.14); ctx.lineTo(-w * 0.36, w * 0.14);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-w * 0.3, -w * 0.16, w * 0.24, w * 0.16);
    ctx.fillRect(w * 0.08, -w * 0.11, w * 0.3, w * 0.11);
    ctx.fillRect(-w * 0.05, -w * 0.3, w * 0.035, w * 0.3);
    ctx.restore();
  }

  function water(ctx, t, top) {
    top = top || 344;
    var g = ctx.createLinearGradient(0, top, 0, 640);
    g.addColorStop(0, "#2e9db8");
    g.addColorStop(0.5, "#1d7f9e");
    g.addColorStop(1, "#14607e");
    ctx.fillStyle = g;
    ctx.fillRect(0, top, 1024, 640 - top);
    // sparkle rows, denser near the bottom
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    for (var i = 0; i < 46; i++) {
      var y = top + 14 + (i * 37) % (640 - top - 30);
      var x = (i * 173 + Math.sin(t * 1.4 + i) * 14 + 1024) % 1024;
      var len = 14 + (y - top) * 0.09;
      ctx.globalAlpha = 0.25 + ((i * 29) % 10) / 16;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // sun glitter path
    ctx.fillStyle = "rgba(255,240,180,0.20)";
    ctx.beginPath();
    ctx.moveTo(838, top); ctx.lineTo(922, top);
    ctx.lineTo(980, 640); ctx.lineTo(770, 640);
    ctx.closePath(); ctx.fill();
  }

  // Pier road: long grounded curve across the lower frame.
  // The swing cuts over the water inside it; the road below is
  // visibly the longer way round.
  function pierRoad(ctx) {
    ctx.save();
    // deck shadow edge over water
    ctx.fillStyle = "#5d4037";
    ctx.beginPath();
    ctx.moveTo(0, 640); ctx.lineTo(1024, 640); ctx.lineTo(1024, 486);
    ctx.quadraticCurveTo(760, 428, 560, 452);
    ctx.quadraticCurveTo(300, 482, 0, 548);
    ctx.closePath(); ctx.fill();
    // asphalt
    var g = ctx.createLinearGradient(0, 430, 0, 640);
    g.addColorStop(0, "#6b7c8d");
    g.addColorStop(1, "#46586a");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 640); ctx.lineTo(1024, 640); ctx.lineTo(1024, 472);
    ctx.quadraticCurveTo(760, 414, 560, 438);
    ctx.quadraticCurveTo(300, 468, 0, 534);
    ctx.closePath(); ctx.fill();
    // plank seams
    ctx.strokeStyle = "rgba(20,35,50,0.28)"; ctx.lineWidth = 2;
    for (var i = 0; i < 12; i++) {
      var x = i * 92 - 20;
      ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x + 130, 452); ctx.stroke();
    }
    // kerb: red/white blocks along the water edge
    for (var k = 0; k < 16; k++) {
      var f = k / 16;
      var kx = f * 1024;
      var ky = 534 - Math.sin(f * Math.PI * 0.92) * 96 + f * -58;
      ctx.fillStyle = k % 2 ? "#e63946" : "#f4f1de";
      ctx.save();
      ctx.translate(kx + 30, ky);
      ctx.rotate(-0.1 + f * 0.05);
      ctx.fillRect(-32, -7, 64, 14);
      ctx.restore();
    }
    // centre dashes following the long curve
    ctx.strokeStyle = "rgba(255,241,200,0.85)"; ctx.lineWidth = 6;
    ctx.setLineDash([34, 30]);
    ctx.beginPath();
    ctx.moveTo(-10, 592);
    ctx.quadraticCurveTo(320, 516, 580, 492);
    ctx.quadraticCurveTo(800, 474, 1034, 540);
    ctx.stroke();
    ctx.setLineDash([]);
    // pier posts into the water
    ctx.fillStyle = "#4e342e";
    [70, 250, 430, 610, 800, 960].forEach(function (x, i) {
      var y = 548 - Math.sin(x / 1024 * Math.PI * 0.92) * 92 - x * 0.055;
      ctx.fillRect(x, y, 15, 74);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath(); ctx.ellipse(x + 7, y + 76, 26, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#4e342e";
      void i;
    });
    ctx.restore();
  }

  // Magnet shadow: yellow arc painted on the road where the
  // latch happens, off the safe line. Cause stays visible.
  function magnetShadow(ctx, x, y, rx, ry, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(255,183,3,0.30)";
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, -0.06, 0, 7); ctx.fill();
    ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 7;
    ctx.setLineDash([22, 14]);
    ctx.lineDashOffset = -t * 40;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, -0.06, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    // horseshoe magnet glyph painted in the arc
    ctx.strokeStyle = "#d62828"; ctx.lineWidth = ry * 0.42; ctx.lineCap = "butt";
    ctx.beginPath(); ctx.arc(0, ry * 0.1, rx * 0.3, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
    ctx.fillStyle = "#f4f1de";
    ctx.fillRect(-rx * 0.3 - ry * 0.2, ry * 0.05, ry * 0.4, ry * 0.34);
    ctx.fillRect(rx * 0.3 - ry * 0.2, ry * 0.05, ry * 0.4, ry * 0.34);
    ctx.restore();
  }

  // Gantry crane: two lattice legs, top beam, trolley at tx.
  // Returns trolley anchor point for the cable.
  function crane(ctx, legL, legR, beamY, tx, captain) {
    ctx.save();
    var steel = "#e4572e", dark = "#b23c17";
    function leg(x) {
      ctx.fillStyle = steel;
      ctx.fillRect(x - 17, beamY, 13, 640 - beamY);
      ctx.fillRect(x + 5, beamY, 13, 640 - beamY);
      ctx.strokeStyle = dark; ctx.lineWidth = 5;
      for (var y = beamY + 16; y < 626; y += 44) {
        ctx.beginPath();
        ctx.moveTo(x - 15, y); ctx.lineTo(x + 17, y + 40);
        ctx.moveTo(x + 17, y); ctx.lineTo(x - 15, y + 40);
        ctx.stroke();
      }
      ctx.fillStyle = "#37474f";
      ctx.fillRect(x - 30, 612, 62, 28);
    }
    leg(legL); leg(legR);
    // beam with lattice
    ctx.fillStyle = steel;
    ctx.fillRect(legL - 34, beamY - 30, legR - legL + 68, 13);
    ctx.fillRect(legL - 34, beamY + 2, legR - legL + 68, 13);
    ctx.strokeStyle = dark; ctx.lineWidth = 5;
    for (var x = legL - 26; x < legR + 26; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, beamY + 12); ctx.lineTo(x + 42, beamY - 28);
      ctx.stroke();
    }
    // warning stripes on beam ends
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(legL - 34, beamY - 30, 26, 45);
    ctx.fillRect(legR + 8, beamY - 30, 26, 45);
    // trolley
    ctx.fillStyle = "#263238";
    rr(ctx, tx - 42, beamY - 38, 84, 52, 8); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(tx - 24, beamY - 44, 11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(tx + 24, beamY - 44, 11, 0, 7); ctx.fill();
    ctx.fillStyle = "#d62828";
    ctx.beginPath(); ctx.arc(tx, beamY - 12, 10, 0, 7); ctx.fill();
    // captain booth hanging off the right leg
    if (captain) booth(ctx, legR - 96, beamY + 66, captain);
    ctx.restore();
    return { x: tx, y: beamY + 14 };
  }

  function booth(ctx, x, y, captain) {
    ctx.save();
    ctx.fillStyle = "#f4f1de";
    rr(ctx, x, y, 88, 76, 8); ctx.fill();
    ctx.strokeStyle = "#37474f"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#bfe8f7";
    ctx.fillRect(x + 8, y + 8, 72, 40);
    // captain inside: hat + coat
    ctx.fillStyle = captain.coat;
    ctx.beginPath(); ctx.arc(x + 44, y + 52, 17, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#f2c29b";
    ctx.beginPath(); ctx.arc(x + 44, y + 34, 13, 0, 7); ctx.fill();
    ctx.fillStyle = captain.hat;
    ctx.beginPath(); ctx.arc(x + 44, y + 30, 13.5, Math.PI, 0); ctx.fill();
    ctx.fillRect(x + 28, y + 28, 32, 5);
    ctx.fillStyle = "#263238";
    ctx.font = "900 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(captain.name.replace("CAPTAIN ", "CAPT. "), x + 44, y + 68);
    ctx.restore();
  }

  // Cable + magnet head + sparks at the kart roof plate.
  function cable(ctx, from, to, t) {
    ctx.save();
    ctx.strokeStyle = "#263238"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y - 16); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(from.x - 2, from.y); ctx.lineTo(to.x - 2, to.y - 16); ctx.stroke();
    // horseshoe magnet gripping the roof plate, big enough to
    // read as the latch at sheet size
    ctx.strokeStyle = "#d62828"; ctx.lineWidth = 21;
    ctx.beginPath(); ctx.arc(to.x, to.y - 14, 34, Math.PI * 0.92, Math.PI * 2.08); ctx.stroke();
    ctx.fillStyle = "#eceff1";
    ctx.fillRect(to.x - 44, to.y - 24, 20, 26);
    ctx.fillRect(to.x + 24, to.y - 24, 20, 26);
    // sparks
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3.4;
    for (var i = 0; i < 7; i++) {
      var a = (i / 7) * Math.PI * 2 + Math.sin(t * 22 + i) * 0.5;
      var r1 = 30, r2 = 44 + ((i * 37 + Math.floor(t * 18)) % 16);
      ctx.beginPath();
      ctx.moveTo(to.x + Math.cos(a) * r1, to.y - 6 + Math.sin(a) * r1 * 0.7);
      ctx.lineTo(to.x + Math.cos(a) * r2, to.y - 6 + Math.sin(a) * r2 * 0.7);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Diegetic tension gauge painted on the crane leg: needle
  // sweeps green -> amber -> red as swing tension builds.
  // value 0..1, green zone marked. Readable at 384 wide.
  function gauge(ctx, x, y, w, h, value, green) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#f4f1de";
    rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fill();
    ctx.strokeStyle = "#263238"; ctx.lineWidth = 6; ctx.stroke();
    var cx = 0, cy = h * 0.18, r = w * 0.4;
    function arc(a0, a1, color, lw) {
      ctx.strokeStyle = color; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    }
    var A0 = Math.PI * 0.95, A1 = Math.PI * 2.05;
    arc(A0, A1, "#cfd8dc", w * 0.17);
    arc(A0 + (A1 - A0) * green[0], A0 + (A1 - A0) * green[1], "#2a9d4f", w * 0.19);
    arc(A0 + (A1 - A0) * green[1], A1, "#d62828", w * 0.19);
    arc(A0, A0 + (A1 - A0) * green[0], "#ffb703", w * 0.19);
    var na = A0 + (A1 - A0) * Math.max(0, Math.min(1, value));
    ctx.strokeStyle = "#17202a"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(na) * r * 0.92, cy + Math.sin(na) * r * 0.92);
    ctx.stroke();
    ctx.fillStyle = "#17202a";
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();
    ctx.font = "900 " + Math.round(w * 0.21) + "px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CUT", 0, h * 0.44);
    ctx.restore();
  }

  function crate(ctx, x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = "#b08968";
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.fillRect(-s / 2, -s / 2, s, s * 0.24);
    ctx.strokeStyle = "#5d4037"; ctx.lineWidth = Math.max(3, s * 0.05);
    ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.beginPath();
    ctx.moveTo(-s / 2, -s / 2); ctx.lineTo(s / 2, s / 2);
    ctx.moveTo(s / 2, -s / 2); ctx.lineTo(-s / 2, s / 2);
    ctx.stroke();
    ctx.restore();
  }

  function crateStack(ctx, x, y, s) {
    crate(ctx, x - s * 0.52, y, s, 0.02);
    crate(ctx, x + s * 0.52, y, s, -0.03);
    crate(ctx, x, y - s * 0.98, s * 0.92, 0.05);
    crate(ctx, x + s * 1.25, y + s * 0.18, s * 0.7, 0.3);
  }

  function containers(ctx, x, y, scale) {
    var cols = ["#2a9d8f", "#e4572e", "#4361ee", "#ffb703"];
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale, scale);
    cols.forEach(function (c, i) {
      var cx = (i % 2) * 118, cy = -Math.floor(i / 2) * 52;
      ctx.fillStyle = c;
      ctx.fillRect(cx, cy - 50, 112, 50);
      ctx.strokeStyle = "rgba(20,35,50,0.45)"; ctx.lineWidth = 3;
      ctx.strokeRect(cx, cy - 50, 112, 50);
      ctx.beginPath();
      for (var j = 1; j < 7; j++) {
        ctx.moveTo(cx + j * 16, cy - 50); ctx.lineTo(cx + j * 16, cy);
      }
      ctx.stroke();
    });
    ctx.restore();
  }

  // Painted harbour sign (diegetic text only).
  function sign(ctx, x, y, w, h, lines, opts) {
    opts = opts || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = opts.bg || "#123a5e";
    rr(ctx, 0, 0, w, h, 10); ctx.fill();
    ctx.strokeStyle = opts.border || "#ffd166"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = opts.fg || "#ffffff";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var n = lines.length;
    lines.forEach(function (ln, i) {
      // auto-fit: shrink until the line fits inside the sign
      var size = ln.size;
      ctx.font = "900 " + size + "px system-ui, sans-serif";
      while (ctx.measureText(ln.text).width > w - 22 && size > 11) {
        size -= 1;
        ctx.font = "900 " + size + "px system-ui, sans-serif";
      }
      if (ln.color) ctx.fillStyle = ln.color;
      ctx.fillText(ln.text, w / 2, h * (i + 0.5) / n + 1);
      ctx.fillStyle = opts.fg || "#ffffff";
    });
    ctx.restore();
  }

  // Spray arc under a swinging kart over water.
  function spray(ctx, x, y, w, t) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineCap = "round";
    for (var i = 0; i < 9; i++) {
      var f = i / 8;
      var px = x - w / 2 + f * w;
      var py = y + Math.sin(f * Math.PI) * -16 + Math.sin(t * 9 + i * 2) * 4;
      ctx.lineWidth = 3 + f * 3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + 16, py - 20 - f * 18, px + 38, py - 6);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath(); ctx.ellipse(x, y + 12, w * 0.55, 13, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  // Oil slick on the pier (item acting in scene, secondary).
  function slick(ctx, x, y, rx, ry) {
    ctx.save();
    ctx.translate(x, y);
    var g = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
    g.addColorStop(0, "rgba(30,30,60,0.92)");
    g.addColorStop(0.7, "rgba(20,40,70,0.85)");
    g.addColorStop(1, "rgba(20,40,70,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, -0.08, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(140,220,255,0.65)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-rx * 0.2, -ry * 0.2, rx * 0.45, ry * 0.4, -0.2, 3.4, 5.6); ctx.stroke();
    ctx.restore();
  }

  window.MPGP_RENDER = {
    sky: sky, water: water, pierRoad: pierRoad,
    magnetShadow: magnetShadow, crane: crane, booth: booth,
    cable: cable, gauge: gauge, crate: crate,
    crateStack: crateStack, containers: containers,
    sign: sign, spray: spray, slick: slick, ship: ship
  };
})();
