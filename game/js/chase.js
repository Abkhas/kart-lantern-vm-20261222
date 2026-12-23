// LANTERN ALLEY GP — in-world live scenes, the full loop
// arc in bright dawn daylight: grid countdown 3-2-1 huge
// with all 16 in 1.9s; cover lap 3 mid-decision at the
// giant floodgate — the keeper has opened the gate, the
// low alley is a flooded teal TIDE LINE (-2.4s, spin
// risk) with your kart carving it, the dry HIGH LINE
// lantern stairs (+1.1s, safe) carry Vex on the right,
// comeback P8→P3 and VEX SPUN +6s in the standings,
// item table and glowing discovered alley mouth in the
// world; then the floodgate-opens cell with named-corner
// minimap, and the podium: 1ST PLACE, tide line held,
// won by 0.4s. <=4 cover text blocks, zero text over
// any kart, one huge state per small-row cell.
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
    R.road(ctx, t, opts || {});
    R.stalls(ctx, t);
  }

  // Toll fork: booth island between a gold toll gate (left,
  // coin line) and the free alley (right, item box). The
  // sign above it is the cover's one diegetic legend.
  function tollFork(ctx, t) {
    var booth = R.project(0.08, 0.52);
    [[-0.52, "#d97706"], [0.68, "#059669"]].forEach(function (g) {
      var p = R.project(g[0], 0.50);
      ctx.strokeStyle = g[1]; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x - 78, p.y);
      ctx.quadraticCurveTo(p.x, p.y - 142, p.x + 78, p.y);
      ctx.stroke();
      R.lantern(ctx, p.x, p.y - 126, 15, g[1]);
    });
    ctx.fillStyle = "#92400e";
    ctx.fillRect(booth.x - 34, booth.y - 62, 68, 62);
    ctx.fillStyle = "#fef3c7";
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
    [0.34, 0.48].forEach(function (d) {
      var p = R.project(-0.40, d);
      R.coin(ctx, p.x, p.y - 18 * p.scale, 36 * p.scale + 10);
    });
    var pb = R.project(0.92, 0.42);
    R.itemBox(ctx, pb.x, pb.y - 30, 48, t);
  }

  // Giant lantern arch over Lantern Bend: the festival
  // landmark the whole alley races under — two timber
  // posts, a curved beam, five oversized glowing paper
  // lanterns. World identity, not a panel.
  function lanternArch(ctx, t) {
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(64, 96, 26, 300);
    ctx.fillRect(634, 96, 26, 300);
    ctx.fillStyle = "#451a03";
    ctx.fillRect(52, 384, 50, 22);
    ctx.fillRect(622, 384, 50, 22);
    ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(77, 110);
    ctx.quadraticCurveTo(362, 18, 647, 110);
    ctx.stroke();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(77, 96);
    ctx.quadraticCurveTo(362, 6, 647, 96);
    ctx.stroke();
    var cols = ["#ef4444", "#f59e0b", "#ec4899", "#22c55e",
      "#3b82f6"];
    for (var i = 0; i < 5; i++) {
      var f = i / 4, lx = 120 + f * 484;
      var ly = 118 - Math.sin(f * Math.PI) * 52;
      ctx.strokeStyle = "#451a03"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx, ly - 34);
      ctx.lineTo(lx, ly - 12); ctx.stroke();
      R.lantern(ctx, lx, ly + 26, 58 - Math.abs(i - 2) * 7,
        cols[i]);
    }
  }

  // Checkered road edges: black/white kerb blocks running
  // down both sides of the alley in perspective.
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

  // Hidden alley mouth at Soup Hairpin: a dark opening
  // between the stalls with a gold glow rim and a dashed
  // gold route spilling onto the road — discovered.
  function alleyMouth(ctx, x, y) {
    var g = ctx.createRadialGradient(x, y, 8, x, y, 120);
    g.addColorStop(0, "rgba(251,191,36,0.85)");
    g.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 120, 0, 7); ctx.fill();
    ctx.fillStyle = "#292524";
    ctx.beginPath();
    ctx.moveTo(x - 52, y + 86); ctx.lineTo(x - 52, y - 30);
    ctx.quadraticCurveTo(x, y - 96, x + 52, y - 30);
    ctx.lineTo(x + 52, y + 86); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.arc(x, y + 18, 20, 0, 7); ctx.fill();
    R.lantern(ctx, x - 66, y - 44, 22, "#f59e0b");
    R.lantern(ctx, x + 66, y - 44, 22, "#ec4899");
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 9;
    ctx.setLineDash([22, 16]); ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y + 92);
    ctx.quadraticCurveTo(x - 60, y + 150, x - 150, y + 168);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Distinct character dressing: a steaming soup bowl on
  // your rear deck, a giant magenta lantern over Vex.
  function soupBowl(ctx, x, y, s) {
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.arc(x, y, s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d97706"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.08, s * 0.92, s * 0.24, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 5;
    ctx.lineCap = "round";
    [-0.4, 0.1, 0.55].forEach(function (f) {
      ctx.beginPath();
      ctx.moveTo(x + f * s, y - s * 0.25);
      ctx.quadraticCurveTo(x + f * s - 9, y - s * 0.75,
        x + f * s + 4, y - s * 1.15);
      ctx.stroke();
    });
  }

  // Boost-tier staircase: three ascending gold steps,
  // +9 then +18 then +27, numerals growing with the tier.
  function boostStairs(ctx, x, yBase) {
    var steps = [[64, 30, "+9", 22], [64, 56, "+18", 26],
                 [72, 88, "+27", 34]];
    steps.forEach(function (s, i) {
      var sx = x + i * 68, sy = yBase - s[1];
      ctx.fillStyle = ["#fcd34d", "#f59e0b", "#d97706"][i];
      ctx.fillRect(sx, sy, s[0], s[1]);
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 3;
      ctx.strokeRect(sx, sy, s[0], s[1]);
      ctx.fillStyle = "#451a03";
      ctx.font = "900 " + s[3] + "px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(s[2], sx + s[0] / 2, sy + s[1] / 2);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(sx + s[0] / 2 - 8 - i * 3, sy - 2);
      ctx.quadraticCurveTo(sx + s[0] / 2, sy - 26 - i * 12,
        sx + s[0] / 2 + 8 + i * 3, sy - 2);
      ctx.closePath(); ctx.fill();
    });
  }

  // Route sign on posts, coloured for its line: teal for
  // the tide, amber for the dry high stairs.
  function routeSign(ctx, x, y, w, lines, border) {
    var h = 24 + lines.length * 40;
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x + 24, y + h, 12, 54);
    ctx.fillRect(x + w - 36, y + h, 12, 54);
    ctx.fillStyle = "#fffbeb";
    R.rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = border; ctx.lineWidth = 7;
    R.rr(ctx, x, y, w, h, 12); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lines.forEach(function (ln, i) {
      var size = ln.size || 30;
      ctx.font = "900 " + size + "px system-ui, sans-serif";
      while (ctx.measureText(ln.text).width > w - 22 &&
             size > 12) {
        size -= 2;
        ctx.font = "900 " + size + "px system-ui, sans-serif";
      }
      ctx.fillStyle = ln.colour;
      ctx.fillText(ln.text, x + w / 2, y + 32 + i * 40);
    });
    return h;
  }

  // The lantern-keeper: giant gatekeeper character on the
  // floodgate beam — straw hat, teal coat, one hand on
  // the crank wheel that opened the gate, lantern staff.
  function keeper(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // coat
    ctx.fillStyle = "#0f766e";
    ctx.beginPath();
    ctx.moveTo(-34, 96); ctx.lineTo(-20, 8);
    ctx.lineTo(20, 8); ctx.lineTo(34, 96);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-22, 52, 44, 10);
    // arms: left to crank, right holding staff
    ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 17;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-16, 22);
    ctx.lineTo(-62, 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 22);
    ctx.lineTo(54, 44); ctx.stroke();
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath(); ctx.arc(-64, 54, 11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(56, 46, 11, 0, 7); ctx.fill();
    // crank wheel
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(-84, 66, 30, 0, 7); ctx.stroke();
    ctx.lineWidth = 7;
    [0, 1.57, 3.14, 4.71].forEach(function (a) {
      ctx.beginPath(); ctx.moveTo(-84, 66);
      ctx.lineTo(-84 + Math.cos(a) * 30,
        66 + Math.sin(a) * 30); ctx.stroke();
    });
    ctx.fillStyle = "#451a03";
    ctx.beginPath(); ctx.arc(-84, 66, 8, 0, 7); ctx.fill();
    // staff + lantern
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(56, 96);
    ctx.lineTo(62, -52); ctx.stroke();
    // head + straw hat + beard
    ctx.fillStyle = "#fcd9b8";
    ctx.beginPath(); ctx.arc(0, -16, 27, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-20, -2); ctx.quadraticCurveTo(0, 34, 20, -2);
    ctx.quadraticCurveTo(0, 12, -20, -2); ctx.fill();
    ctx.fillStyle = "#1c1917";
    ctx.beginPath(); ctx.arc(-9, -20, 3.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -20, 3.6, 0, 7); ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.ellipse(0, -38, 52, 13, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#d97706";
    ctx.beginPath();
    ctx.moveTo(-26, -38); ctx.quadraticCurveTo(0, -72, 26, -38);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    R.lantern(ctx, x + 62 * s, y - 34 * s, 30 * s, "#f59e0b");
  }

  // Giant floodgate: two stone towers, timber beam with
  // five lanterns, chains, open gate doors, water pouring
  // through the mouth. The keeper stands on the beam.
  function floodgate(ctx, t, cx, topY, w) {
    var tw = w * 0.16, beamY = topY + 54;
    // pouring water sheet behind the mouth
    var g = ctx.createLinearGradient(0, beamY, 0, beamY + 260);
    g.addColorStop(0, "rgba(45,212,191,0.95)");
    g.addColorStop(1, "rgba(13,148,136,0.55)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - w / 2 + tw, beamY + 26,
      w - tw * 2, 252);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 5; ctx.lineCap = "round";
    for (var i = 0; i < 9; i++) {
      var wx = cx - w / 2 + tw + 18 + i * (w - tw * 2 - 36) / 8;
      ctx.beginPath();
      ctx.moveTo(wx, beamY + 40 + (i % 3) * 22);
      ctx.lineTo(wx - 8, beamY + 150 + (i % 2) * 60);
      ctx.stroke();
    }
    // open gate doors, swung outward
    [[-1, cx - w / 2 + tw], [1, cx + w / 2 - tw]]
      .forEach(function (d) {
        ctx.fillStyle = "#78350f";
        ctx.beginPath();
        ctx.moveTo(d[1], beamY + 30);
        ctx.lineTo(d[1] + d[0] * 74, beamY + 74);
        ctx.lineTo(d[1] + d[0] * 74, beamY + 268);
        ctx.lineTo(d[1], beamY + 278);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#451a03"; ctx.lineWidth = 5;
        for (var j = 1; j < 4; j++) {
          ctx.beginPath();
          ctx.moveTo(d[1], beamY + 30 + j * 62);
          ctx.lineTo(d[1] + d[0] * 74, beamY + 74 + j * 48);
          ctx.stroke();
        }
      });
    // stone towers with brick courses + caps
    [-1, 1].forEach(function (sd) {
      var tx = cx + sd * (w / 2) - (sd < 0 ? tw : 0);
      ctx.fillStyle = "#78716c";
      ctx.fillRect(tx, topY, tw, 330);
      ctx.fillStyle = "#57534e";
      for (var r = 0; r < 8; r++)
        ctx.fillRect(tx, topY + 36 + r * 40, tw, 5);
      ctx.fillStyle = "#44403c";
      ctx.fillRect(tx - 8, topY - 14, tw + 16, 20);
      ctx.fillStyle = "#292524";
      ctx.beginPath();
      ctx.arc(tx + tw / 2, topY + 92, 17, 0, 7); ctx.fill();
      R.lantern(ctx, tx + tw / 2, topY + 92, 24,
        sd < 0 ? "#2dd4bf" : "#f59e0b");
      // chain from beam to door
      ctx.strokeStyle = "#292524"; ctx.lineWidth = 5;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.moveTo(tx + tw / 2, beamY);
      ctx.lineTo(cx + sd * (w / 2 - tw) + sd * 60,
        beamY + 96);
      ctx.stroke(); ctx.setLineDash([]);
    });
    // beam + lanterns
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(cx - w / 2 - 16, beamY - 16, w + 32, 30);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(cx - w / 2 - 16, beamY - 16, w + 32, 6);
    var cols = ["#ef4444", "#f59e0b", "#ec4899", "#22c55e",
      "#3b82f6"];
    for (var k = 0; k < 5; k++) {
      var lx = cx - w / 2 + 52 + k * (w - 104) / 4;
      if (Math.abs(lx - cx) < 70) continue;
      R.lantern(ctx, lx, beamY + 42, 34, cols[k]);
    }
    keeper(ctx, cx, topY - 28, 0.92);
  }

  // Flooded tide channel, foreground left: teal water
  // over the low alley, foam edge, white current chevrons
  // racing toward the viewer, spray flecks.
  function tideChannel(ctx, t) {
    var g = ctx.createLinearGradient(0, 330, 0, 592);
    g.addColorStop(0, "#2dd4bf");
    g.addColorStop(0.55, "#0d9488");
    g.addColorStop(1, "#0f766e");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 592); ctx.lineTo(0, 448);
    ctx.lineTo(196, 362); ctx.lineTo(452, 336);
    ctx.lineTo(574, 438); ctx.lineTo(528, 592);
    ctx.closePath(); ctx.fill();
    // foam along the divider edge
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(574, 438); ctx.lineTo(528, 592); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(452, 336); ctx.lineTo(574, 438); ctx.stroke();
    // current chevrons
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 11;
    [[150, 420, 34], [300, 452, 42], [120, 512, 46],
     [356, 528, 52], [452, 452, 36]].forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(c[0] - c[2], c[1] - c[2] * 0.55);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0] + c[2], c[1] - c[2] * 0.55);
      ctx.stroke();
    });
    // sparkle flecks
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (var i = 0; i < 26; i++) {
      var fx = (i * 173) % 500 + 14;
      var fy = 392 + ((i * 97) % 188);
      ctx.beginPath();
      ctx.ellipse(fx, fy, 13, 4, -0.2, 0, 7); ctx.fill();
    }
  }

  // Dry high line: amber stone lantern stairs climbing
  // the right side, a lantern on every step, checkered
  // kerb along the divider.
  function highStairs(ctx, t) {
    for (var i = 0; i < 6; i++) {
      var sx = 548 + i * 74, sy = 592 - i * 46;
      ctx.fillStyle = i % 2 ? "#d6a860" : "#e7c07a";
      ctx.beginPath();
      ctx.moveTo(sx, 592); ctx.lineTo(sx, sy);
      ctx.lineTo(sx + 150, sy - 26); ctx.lineTo(sx + 150, 592);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#92400e";
      ctx.fillRect(sx, sy - 5, 150, 9);
      ctx.fillStyle = "rgba(146,64,14,0.55)";
      ctx.fillRect(sx + 12, sy + 26, 126, 6);
      ctx.fillRect(sx + 12, sy + 58, 126, 6);
      R.lantern(ctx, sx + 128, sy - 44, 21,
        ["#f59e0b", "#ec4899", "#ef4444"][i % 3]);
      ctx.fillStyle = "#451a03";
      ctx.fillRect(sx + 124, sy - 26, 7, 26);
    }
    // checkered divider kerb between water and stairs
    for (var j = 0; j < 7; j++) {
      var ky = 438 + j * 23, kx = 574 - j * 7;
      ctx.fillStyle = j % 2 ? "#1c1917" : "#fffbeb";
      ctx.fillRect(kx - 13, ky, 26, 23);
    }
  }

  // Spray burst around a kart carving the tide.
  function spray(ctx, x, y, w) {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (var i = 0; i < 22; i++) {
      var a = (i / 22) * Math.PI - Math.PI;
      var r = w * (0.34 + (i % 5) * 0.07);
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r,
        y + Math.sin(a) * r * 0.42 - 6,
        5 + (i % 4) * 3, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 8; ctx.lineCap = "round";
    [-1, 1].forEach(function (sd) {
      ctx.beginPath();
      ctx.moveTo(x + sd * w * 0.30, y + 8);
      ctx.quadraticCurveTo(x + sd * w * 0.62, y - 26,
        x + sd * w * 0.80, y + 16);
      ctx.stroke();
    });
  }

  // Market item table: striped awning, wooden counter,
  // eight item icons in coloured bowls — the 24-item
  // table in-world, not a menu.
  function itemTable(ctx, x, y, w) {
    var icons = [["◉", "#fde68a"], ["✺", "#fb7185"],
      ["★", "#fbbf24"], ["⬡", "#93c5fd"], ["◎", "#facc15"],
      ["✦", "#34d399"], ["♨", "#f87171"], ["☾", "#93c5fd"]];
    ctx.fillStyle = "#451a03";
    ctx.fillRect(x + 6, y + 26, 9, 92);
    ctx.fillRect(x + w - 15, y + 26, 9, 92);
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "#fff7ed" : "#0d9488";
      ctx.beginPath();
      ctx.moveTo(x - 4 + i * (w + 8) / 6, y + 30);
      ctx.lineTo(x - 4 + (i + 1) * (w + 8) / 6, y + 30);
      ctx.lineTo(x + 8 + (i + 1) * (w - 16) / 6, y);
      ctx.lineTo(x + 8 + i * (w - 16) / 6, y);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#92400e";
    ctx.fillRect(x, y + 96, w, 34);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(x - 4, y + 90, w + 8, 12);
    icons.forEach(function (it, n) {
      var ix = x + 20 + (n % 4) * (w - 36) / 3;
      var iy = y + 48 + Math.floor(n / 4) * 30;
      ctx.fillStyle = "#fffbeb";
      ctx.beginPath(); ctx.arc(ix, iy, 15, 0, 7); ctx.fill();
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = it[1] === "#fde68a" ? "#d97706" : it[1];
      ctx.font = "900 19px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(it[0], ix, iy + 1);
    });
    ctx.fillStyle = "#fffbeb";
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("24 ITEMS", x + w / 2, y + 114);
  }

  // SHOT 1 — COVER, LAP 3 mid-decision: split scene.
  // Left/foreground the flooded teal TIDE LINE with your
  // kart carving it, spray and current chevrons; right
  // the dry amber HIGH LINE lantern stairs with Vex on
  // them; giant floodgate + keeper looming behind, gate
  // open, water pouring; discovered alley mouth glowing
  // at the gate base; item table foreground right. Two
  // route signs, standings carry the consequence and the
  // comeback (P8→P3, VEX SPUN +6s), TIER 3 +27 small.
  function cover(ctx, t) {
    base(ctx, t, {});
    checkerEdges(ctx);
    floodgate(ctx, t, 462, 118, 560);
    alleyMouth(ctx, 118, 352);
    tideChannel(ctx, t);
    highStairs(ctx, t);
    // Chili ahead in the tide, holding the channel
    R.shadow(ctx, 462, 416, 144);
    R.kart(ctx, K[4], 462, 408, 144, { lean: -0.06 });
    spray(ctx, 462, 424, 140);
    // Vex on the dry high stairs, safe and losing time
    R.shadow(ctx, 752, 544, 212);
    R.kart(ctx, K[1], 752, 534, 212, { lean: 0.04 });
    R.lantern(ctx, 752, 434, 36, "#ec4899");
    // YOU large in the foreground tide, carving spray
    spray(ctx, 300, 566, 340);
    R.shadow(ctx, 300, 572, 330);
    R.kart(ctx, K[0], 300, 556, 340,
      { lean: -0.10, flame: true });
    soupBowl(ctx, 176, 452, 36);
    spray(ctx, 300, 580, 360);
    R.driftStars(ctx, 268, 548, 340, t);
    itemTable(ctx, 888, 452, 128);
    R.roadPaint(ctx, 548, 578, "TIER 3 +27", 34,
      "#ffffff", -0.08);
    routeSign(ctx, 22, 132, 392, [
      { text: "LAP 3 · TIDE LINE -2.4s", size: 36,
        colour: "#0f766e" },
      { text: "SPIN RISK · HOLD IT!", size: 31,
        colour: "#dc2626" }
    ], "#0d9488");
    routeSign(ctx, 612, 262, 368, [
      { text: "HIGH LINE +1.1s", size: 38,
        colour: "#92400e" },
      { text: "SAFE · DRY STAIRS", size: 30,
        colour: "#047857" }
    ], "#d97706");
    R.tower(ctx, 724, 14, 288, "P8→P3 · VEX SPUN +6s", [
      { text: "1 CHILI · TIDE", colour: "#dc2626" },
      { text: "2 YOU · TIDE -2.4s", colour: "#0d9488",
        hot: true },
      { text: "3 VEX · HIGH +1.1s", colour: "#c026d3" },
      { text: "4 MOON · MAGNET", colour: "#2563eb" }
    ], "72 LAYOUTS · 24 ITEMS");
  }

  // SHOT 2 — GRID COUNTDOWN, one huge state: 3-2-1 lights
  // big enough to read in the small row, all 16 karts on
  // the grid launching inside 1.9s, counts in one sign.
  function grid(ctx, t) {
    base(ctx, t, { checker: 0.04, oil: false });
    R.gantry(ctx, [{ text: "MARKET CHICANE · GRID", size: 28,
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
    R.countdownLights(ctx, 322, 258, 2, 1.35);
    R.sign(ctx, 588, 196, 400, [
      { text: "ALL 16 IN 1.9s", size: 46, colour: "#92400e" },
      { text: "72 LAYOUTS · 24 CUPS", size: 30, colour: "#047857" }
    ], 64);
  }

  // SHOT 3 — FLOODGATE OPENS, lap 3 at Soup Hairpin:
  // keeper on the beam, water pouring, both lines live —
  // you carving the tide, Vex safe on the high stairs,
  // Chili spinning in the deep current, discovered alley
  // mouth glowing, named-corner minimap, item table.
  function comeback(ctx, t) {
    base(ctx, t, { checker: 0.16 });
    checkerEdges(ctx);
    floodgate(ctx, t, 470, 128, 620);
    alleyMouth(ctx, 150, 366);
    tideChannel(ctx, t);
    highStairs(ctx, t);
    // Chili spun in the deep current against the wall
    spray(ctx, 196, 486, 190);
    R.shadow(ctx, 196, 492, 180);
    R.kart(ctx, K[4], 196, 482, 190, { spin: 0.7 });
    R.driftStars(ctx, 196, 466, 190, t);
    // Vex high and safe
    R.shadow(ctx, 768, 544, 206);
    R.kart(ctx, K[1], 768, 534, 206, { lean: 0.04 });
    R.lantern(ctx, 768, 438, 34, "#ec4899");
    // YOU holding the tide channel
    spray(ctx, 420, 566, 320);
    R.shadow(ctx, 420, 572, 316);
    R.kart(ctx, K[0], 420, 556, 320,
      { lean: -0.10, flame: true });
    soupBowl(ctx, 302, 456, 34);
    spray(ctx, 420, 580, 340);
    itemTable(ctx, 888, 452, 128);
    R.minimap(ctx, 14, 118, 216, 154);
    R.sign(ctx, 300, 150, 452, [
      { text: "FLOODGATE OPENS!", size: 44,
        colour: "#0f766e" },
      { text: "TIDE LINE OR HIGH LINE?", size: 31,
        colour: "#92400e" }
    ], 34);
    R.tower(ctx, 744, 14, 268, "LAP 3 · THE CHOICE", [
      { text: "1 YOU · TIDE -2.4s", colour: "#0d9488",
        hot: true },
      { text: "2 VEX · HIGH +1.1s", colour: "#c026d3" },
      { text: "3 CHILI · SPUN!", colour: "#dc2626" }
    ], "ALLEY FOUND · SOUP HAIRPIN");
  }

  // SHOT 4 — 1ST PLACE podium under a bronze-to-gold
  // medal arch: the win acted in-world and unmissable —
  // giant 1ST PLACE sign, checkered flags, confetti, you
  // on the top step, TOP 4 board, medal counts. The tide
  // line held is why you won, by 0.4s.
  function finish(ctx, t) {
    base(ctx, t, { checker: 0.10, oil: false });
    R.gantry(ctx, [{ text: "★ FINISH · 1ST PLACE ★",
      size: 30, colour: "#fde68a" }]);
    // confetti over the podium
    var confCols = ["#ef4444", "#f59e0b", "#22c55e",
      "#3b82f6", "#ec4899", "#2dd4bf"];
    for (var ci = 0; ci < 70; ci++) {
      ctx.fillStyle = confCols[ci % 6];
      ctx.save();
      ctx.translate(90 + (ci * 137) % 860,
        196 + (ci * 89) % 300);
      ctx.rotate(ci * 0.7);
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
    // checkered flags on poles flanking the podium
    [86, 938].forEach(function (fx) {
      ctx.fillStyle = "#451a03";
      ctx.fillRect(fx, 252, 8, 300);
      for (var fr = 0; fr < 4; fr++)
        for (var fc = 0; fc < 5; fc++) {
          ctx.fillStyle = (fr + fc) % 2 ? "#1c1917" : "#fffbeb";
          ctx.fillRect(fx + 8 + fc * 17, 252 + fr * 17 +
            Math.sin(fc * 1.2) * 4, 17, 17);
        }
    });
    var archCols = ["#d97706", "#d97706", "#e2e8f0", "#e2e8f0",
      "#facc15", "#e2e8f0", "#e2e8f0", "#d97706", "#d97706"];
    archCols.forEach(function (c, i) {
      var f = i / 8, a = Math.PI * (1 - f);
      var mx = 462 + Math.cos(a) * 308;
      var my = 452 - Math.sin(a) * 238;
      R.medal(ctx, mx, my, 30 + Math.sin(f * Math.PI) * 26, c);
    });
    R.trophy(ctx, 128, 486, 104);
    R.trophy(ctx, 880, 486, 104);
    [[258, 452, 160, 96, "#94a3b8", "2"],
     [418, 404, 180, 144, "#f59e0b", "1"],
     [598, 472, 160, 76, "#b45309", "3"]].forEach(function (s) {
      ctx.fillStyle = "rgba(120,53,15,0.30)";
      ctx.fillRect(s[0] + 8, s[1] + 10, s[2], s[3]);
      ctx.fillStyle = s[4];
      ctx.fillRect(s[0], s[1], s[2], s[3]);
      ctx.fillStyle = "#fffbeb";
      ctx.font = "900 56px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(s[5], s[0] + s[2] / 2, s[1] + s[3] / 2);
    });
    R.kart(ctx, K[2], 678, 462, 158, {});
    R.kart(ctx, K[1], 338, 442, 176, { lean: 0.05 });
    R.kart(ctx, K[0], 508, 394, 228, { flame: true });
    R.driftStars(ctx, 508, 326, 228, t);
    R.sign(ctx, 186, 182, 524, [
      { text: "★ 1ST PLACE ★", size: 62,
        colour: "#92400e" },
      { text: "TIDE LINE HELD · WON BY 0.4s", size: 33,
        colour: "#0f766e" }
    ], 26);
    R.tower(ctx, 730, 150, 282, "TOP 4 · RESULTS", [
      { text: "1 YOU · 1ST +0.4s", colour: "#d97706",
        hot: true },
      { text: "2 MADAME VEX", colour: "#c026d3" },
      { text: "3 CAPTAIN MOCHI", colour: "#0891b2" },
      { text: "4 SISTER CHILI", colour: "#dc2626" }
    ], "864 MEDALS · 192 TROPHIES");
  }

  window.GGP_SCENES = {
    cover: cover, grid: grid, comeback: comeback, finish: finish
  };
})();
