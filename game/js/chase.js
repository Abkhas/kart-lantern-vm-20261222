// LANTERN ALLEY GP — true perspective chase-cam renderer, bright daylight.
// Every road strip, stall, coin and kart is projected from the real
// race state: camera sits behind the player, world points are rotated
// into camera space and divided by depth. No flat rear sprites, no
// staged backdrop — the fork, the golden toll lane you own, and the
// rival who pays are all geometry in play.
(function (global) {
  "use strict";
  var Track = global.LAGP.Track;
  var Render = global.LAGP.Render;

  var HORIZON = 238;      // screen y of the vanishing line
  var FOCAL = 620;        // projection focal length, px
  var CAM_H = 64;         // camera height above the street, world units
  var CAM_BACK = 150;     // camera distance behind the player kart

  function quad(ctx, pts, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill();
  }

  // Camera frame for this tick: position + heading, from the player
  // (or a staged override for grid / finish proof shots).
  function makeCam(race) {
    var p = race.player;
    var route = Track.routeFor(race.camRoute || p.route);
    // Cover pulls back/up (race.camBack/camH/camFocal/camHorizon) so
    // the whole pack, fork signs and item line share one frame; the
    // in-race chase keeps the tight default behind the player.
    var back = race.camBack !== undefined ? race.camBack : CAM_BACK;
    var d = (race.camD !== undefined ? race.camD : p.d) - back;
    var lat = race.camLat !== undefined ? race.camLat : p.lat * 0.55;
    var c = Track.kartPos(route, d, lat);
    return {
      x: c.x, y: c.y, ang: c.ang,
      cos: Math.cos(c.ang), sin: Math.sin(c.ang),
      route: route, d: d, lat: lat,
      h: race.camH !== undefined ? race.camH : CAM_H,
      focal: race.camFocal !== undefined ? race.camFocal : FOCAL,
      horizon: race.camHorizon !== undefined ? race.camHorizon : HORIZON
    };
  }

  // World point -> screen. Returns null behind the camera.
  function project(cam, wx, wy, W, clampNear) {
    var dx = wx - cam.x, dy = wy - cam.y;
    var fwd = dx * cam.cos + dy * cam.sin;          // depth ahead
    var side = -dx * cam.sin + dy * cam.cos;        // left positive
    if (fwd < 24 && !clampNear) return null;
    var s = cam.focal / Math.max(34, fwd);
    return {
      x: W / 2 - side * s,                          // left = screen left
      y: cam.horizon + cam.h * s,
      s: s, fwd: fwd, side: side
    };
  }

  function skyAndTown(ctx, race, W, H, horizon) {
    // Bright daylight: blue-peach sky, white clouds, high sun.
    var sky = ctx.createLinearGradient(0, 0, 0, horizon + 60);
    sky.addColorStop(0, "#4db8e8");
    sky.addColorStop(0.55, "#9fdcf5");
    sky.addColorStop(0.85, "#ffe3c2");
    sky.addColorStop(1, "#ffd9a8");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    var sun = ctx.createRadialGradient(150, 92, 8, 150, 92, 300);
    sun.addColorStop(0, "rgba(255,252,220,0.98)");
    sun.addColorStop(0.35, "rgba(255,236,170,0.55)");
    sun.addColorStop(1, "rgba(255,236,170,0)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, horizon + 80);
    ctx.fillStyle = "#fffbe8";
    ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(150, 92, 34, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    [[330, 78, 52], [392, 88, 38], [640, 64, 46], [700, 76, 34],
     [880, 104, 42]].forEach(function (cl) {
      ctx.beginPath();
      ctx.ellipse(cl[0], cl[1], cl[2], cl[2] * 0.38, 0, 0, 6.29); ctx.fill();
    });
    // Pagoda + rooftops on the horizon: bright painted walls, tiled roofs.
    ctx.fillStyle = "#ff9e7d";
    ctx.fillRect(806, 150, 104, 112); ctx.fillRect(822, 96, 72, 58);
    ctx.fillRect(838, 52, 40, 48);
    ctx.fillStyle = "#c1121f";
    [[792, 150, 132], [810, 96, 96], [828, 52, 60]].forEach(function (t) {
      ctx.beginPath();
      ctx.moveTo(t[0], t[1]); ctx.lineTo(t[0] + t[2] / 2, t[1] - 30);
      ctx.lineTo(t[0] + t[2], t[1]); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#ffe8c9";
    ctx.fillRect(48, 182, 132, 80); ctx.fillRect(196, 208, 88, 54);
    ctx.fillStyle = "#2a9d8f";
    ctx.beginPath(); ctx.moveTo(38, 182); ctx.lineTo(114, 148);
    ctx.lineTo(190, 182); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7fd4e8";
    for (var wy = 0; wy < 3; wy++)
      for (var wx = 0; wx < 3; wx++)
        if ((wx + wy) % 2 === 0) ctx.fillRect(828 + wx * 28, 172 + wy * 30, 14, 17);
    for (var i = 0; i < 5; i++) ctx.fillRect(70 + i * 26, 204 + (i % 2) * 26, 12, 15);
    // Ground plane: sunlit market paving, pale peach to warm sand.
    var gnd = ctx.createLinearGradient(0, horizon, 0, H);
    gnd.addColorStop(0, "#f2cf9e"); gnd.addColorStop(0.35, "#eec27f");
    gnd.addColorStop(1, "#dfa95e");
    ctx.fillStyle = gnd; ctx.fillRect(0, horizon, W, H - horizon);
    for (var pb = 0; pb < 7; pb++) {
      var py = horizon + 26 + pb * pb * 9 + (race.time * 90 % 34);
      ctx.fillStyle = pb % 2 ? "rgba(255,255,255,0.16)" : "rgba(160,90,30,0.14)";
      ctx.fillRect(0, py, W, 7 + pb * 3);
    }
    // Bunting overhead: hand-drawn festival triangles, not lanterns.
    var time = race.time;
    ctx.strokeStyle = "rgba(90,50,20,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 66);
    ctx.quadraticCurveTo(W / 2, 116, W, 66); ctx.stroke();
    for (var li = 0; li < 16; li++) {
      var lt = (li + 0.5) / 16;
      var bx = lt * W, by = 66 + 100 * lt * (1 - lt);
      var sway = Math.sin(time * 2.4 + li) * 2;
      ctx.fillStyle = "hsl(" + ((li * 47) % 360) + ",92%,62%)";
      ctx.beginPath();
      ctx.moveTo(bx - 13, by); ctx.lineTo(bx + 13, by);
      ctx.lineTo(bx + sway, by + 24); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }

  // Road strips from the projected centreline, far to near. The golden
  // toll lane is painted on the left half wherever the alley sector is
  // ahead (or while you are in it): ownership you can see, sized by
  // how much of the lane your tolls have bought this race.
  function drawRoad(ctx, cam, race, W) {
    var route = cam.route;
    var STEP = 46, N = 26;
    var rows = [];
    for (var i = -3; i <= N; i++) {
      var d = cam.d + i * STEP;
      var c = Track.pointAt(route, d);
      var nx = -Math.sin(c.ang), ny = Math.cos(c.ang);
      var half = Track.ROAD_HALF;
      rows.push({
        d: d,
        l: project(cam, c.x + nx * half, c.y + ny * half, W, true),
        r: project(cam, c.x - nx * half, c.y - ny * half, W, true),
        kl: project(cam, c.x + nx * (half + 17), c.y + ny * (half + 17), W, true),
        kr: project(cam, c.x - nx * (half + 17), c.y - ny * (half + 17), W, true),
        lane: project(cam, c.x - nx * half * 0.28, c.y - ny * half * 0.28, W, true)
      });
    }
    var inAlley = race.player.route === "short";
    for (var j = rows.length - 2; j >= 0; j--) {
      var a = rows[j], b = rows[j + 1];
      if (!a.l || !a.r || !b.l || !b.r) continue;
      var band = Math.floor(a.d / STEP) % 2 === 0;
      // Kerbs: big red/white blocks hugging both edges.
      if (a.kl && b.kl) quad(ctx,
        [[a.kl.x, a.kl.y], [a.l.x, a.l.y], [b.l.x, b.l.y], [b.kl.x, b.kl.y]],
        band ? "#e63946" : "#f7f3e8");
      if (a.kr && b.kr) quad(ctx,
        [[a.r.x, a.r.y], [a.kr.x, a.kr.y], [b.kr.x, b.kr.y], [b.r.x, b.r.y]],
        band ? "#f7f3e8" : "#e63946");
      // Asphalt with depth banding so speed reads.
      quad(ctx, [[a.l.x, a.l.y], [a.r.x, a.r.y], [b.r.x, b.r.y], [b.l.x, b.l.y]],
        band ? "#7787ad" : "#8494b8");
      // Golden owned lane: left half, from the fork sector onward.
      var dd = ((a.d % route.length) + route.length) % route.length;
      var laneHere = inAlley ||
        (dd > Track.branchDist - 760 && dd < Track.rejoinDistMain + 200);
      if (laneHere && a.lane && b.lane) {
        quad(ctx, [[a.l.x, a.l.y], [a.lane.x, a.lane.y],
                   [b.lane.x, b.lane.y], [b.l.x, b.l.y]],
          band ? "rgba(255,183,3,0.92)" : "rgba(255,205,60,0.92)");
      }
      // Centre dashes.
      if (band) {
        var mx1 = (a.l.x + a.r.x) / 2, mx2 = (b.l.x + b.r.x) / 2;
        var w1 = Math.max(2, 7 * a.l.s), w2 = Math.max(1, 7 * b.l.s);
        quad(ctx, [[mx1 - w1, a.l.y], [mx1 + w1, a.l.y],
                   [mx2 + w2, b.l.y], [mx2 - w2, b.l.y]], "#ffe9bd");
      }
      // Start/finish chequer band where the lap wraps.
      if (dd < STEP && a.l.s > 0.4) {
        for (var sq = 0; sq < 8; sq++) {
          var t0 = sq / 8, t1 = (sq + 1) / 8;
          quad(ctx, [
            [a.l.x + (a.r.x - a.l.x) * t0, a.l.y],
            [a.l.x + (a.r.x - a.l.x) * t1, a.l.y],
            [b.l.x + (b.r.x - b.l.x) * t1, b.l.y],
            [b.l.x + (b.r.x - b.l.x) * t0, b.l.y]],
            sq % 2 ? "#f8f9fa" : "#14161f");
        }
      }
    }
    return rows;
  }

  // Fork arch + signs, projected at the real gate position.
  function drawFork(ctx, cam, race, W) {
    var route = Track.mainRoute;
    var gateD = Track.branchDist;
    var rel = gateD - ((cam.d % route.length) + route.length) % route.length;
    if (rel < -80 || rel > 980) return;
    var g = Track.pointAt(route, gateD);
    var nx = -Math.sin(g.ang), ny = Math.cos(g.ang);
    var half = Track.ROAD_HALF;
    var pl = project(cam, g.x + nx * (half + 26), g.y + ny * (half + 26), W);
    var pr = project(cam, g.x - nx * (half + 26), g.y - ny * (half + 26), W);
    var pc = project(cam, g.x, g.y, W);
    if (!pl || !pr || !pc) return;
    var postH = 196 * pc.s;
    ctx.fillStyle = "#7a4d00";
    ctx.fillRect(pl.x - 7 * pc.s, pl.y - postH, 14 * pc.s, postH);
    ctx.fillRect(pr.x - 7 * pc.s, pr.y - postH, 14 * pc.s, postH);
    // Two signs high on the arch, pushed outward: pay left (gold),
    // free right (blue) — clear of the P1 VEX tag between them.
    function sign(cx, cy, s, bg, fg, l1, l2) {
      var w = 196 * s, h = 78 * s;
      ctx.fillStyle = bg;
      Render.roundRect(ctx, cx - w / 2, cy - h, w, h, 14 * s); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(2, 4 * s); ctx.stroke();
      ctx.fillStyle = fg; ctx.textAlign = "center";
      ctx.font = "900 " + Math.round(42 * s) + "px system-ui, sans-serif";
      ctx.fillText(l1, cx, cy - h * 0.44);
      ctx.font = "900 " + Math.round(28 * s) + "px system-ui, sans-serif";
      ctx.fillText(l2, cx, cy - h * 0.12);
    }
    var s = Math.min(0.74, pc.s * 1.05);
    sign(pl.x - 170 * s, pl.y - postH + 80 * s, s, "#ffb703", "#3a2403",
      "PAY 8¢", "alley −6s");
    sign(pr.x - 275 * s, pr.y - postH + 80 * s, s, "#123a5c", "#dff3ff",
      "FREE +6s", "coins inside");
  }

  // Rear chase-cam kart at projected position/scale. Shape-distinct:
  // spoiler variant, helmet stripe, exhaust count, race number.
  function kart3d(ctx, x, y, s, k, time, label) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    if (k.spin > 0) ctx.rotate(Math.sin((1.35 - k.spin) * 9) * 0.5);
    else ctx.rotate((k.steerVis || 0) * 0.06);
    ctx.fillStyle = "rgba(255,226,180,0.35)";
    [[-56, 40, 24], [56, 40, 24]].forEach(function (d) {
      ctx.beginPath(); ctx.ellipse(d[0], d[1], d[2], d[2] * 0.4, 0, 0, 6.29); ctx.fill();
    });
    ctx.fillStyle = "rgba(20,10,40,0.5)";
    ctx.beginPath(); ctx.ellipse(0, 38, 76, 13, 0, 0, 6.29); ctx.fill();
    if (k.boost > 0) {
      var fg = ctx.createLinearGradient(0, 16, 0, 70);
      fg.addColorStop(0, "rgba(255,230,120,0.98)");
      fg.addColorStop(0.55, "rgba(255,140,40,0.9)");
      fg.addColorStop(1, "rgba(255,60,30,0)");
      ctx.fillStyle = fg;
      var pipes = k.idx % 3 === 0 ? [0] : k.idx % 3 === 1 ? [-25, 25] : [-33, 0, 33];
      pipes.forEach(function (ex) {
        ctx.beginPath();
        ctx.moveTo(ex - 9, 18); ctx.lineTo(ex, 68); ctx.lineTo(ex + 9, 18);
        ctx.closePath(); ctx.fill();
      });
    }
    [[-72, -6], [44, -6], [-62, -34], [36, -34]].forEach(function (w) {
      ctx.fillStyle = "#10121c";
      Render.roundRect(ctx, w[0], w[1], 28, 44, 9); ctx.fill();
      ctx.fillStyle = "#f4f1e6";
      ctx.beginPath(); ctx.arc(w[0] + 14, w[1] + 22, 10, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#3a4058";
      ctx.beginPath(); ctx.arc(w[0] + 14, w[1] + 22, 6, 0, 6.29); ctx.fill();
    });
    var taper = 44 + (k.idx % 4) * 4;
    quad(ctx, [[-64, 30], [64, 30], [taper, -32], [-taper, -32]], k.color);
    // White outline on every kart: hand-drawn sticker look in daylight.
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = k.isPlayer ? 6 : 4.5;
    ctx.beginPath();
    ctx.moveTo(-64, 30); ctx.lineTo(64, 30); ctx.lineTo(taper, -32);
    ctx.lineTo(-taper, -32); ctx.closePath(); ctx.stroke();
    quad(ctx, [[-64, 30], [-30, 30], [-taper + 6, -32], [-taper, -32]],
      "rgba(255,255,255,0.22)");
    ctx.fillStyle = k.trim;
    ctx.fillRect(-9, -32, 18, 62);
    // White number plate on every kart.
    ctx.fillStyle = "#ffffff";
    Render.roundRect(ctx, -17, -8, 34, 34, 7); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#c1121f"; ctx.textAlign = "center";
    ctx.font = "900 26px system-ui, sans-serif";
    ctx.fillText(String(k.idx + 1), 0, 18);
    // Driver: shoulders in trim, big head, skin + hair + hat per racer.
    ctx.fillStyle = k.trim;
    Render.roundRect(ctx, -32, -58, 64, 34, 13); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = k.skin || "#ffe8c9";
    ctx.beginPath(); ctx.arc(0, -68, 23, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "rgba(90,50,20,0.55)"; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = k.hair || "#2b2118";
    ctx.beginPath(); ctx.arc(0, -72, 23, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    var hat = k.hat || "cap";
    if (hat === "cap") {
      ctx.fillStyle = k.color;
      ctx.beginPath(); ctx.arc(0, -76, 20, Math.PI, 0); ctx.fill();
      ctx.fillRect(-26, -78, 52, 7);
    } else if (hat === "bun") {
      ctx.beginPath(); ctx.arc(0, -94, 10, 0, 6.29); ctx.fill();
    } else if (hat === "mohawk") {
      ctx.fillRect(-5, -104, 10, 26);
    } else if (hat === "band") {
      ctx.fillStyle = k.color; ctx.fillRect(-23, -82, 46, 9);
    } else if (hat === "chef") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(0, -92, 19, 13, 0, 0, 6.29); ctx.fill();
      ctx.fillRect(-16, -88, 32, 9);
    } else if (hat === "ears") {
      quad(ctx, [[-22, -82], [-8, -84], [-20, -104]], k.hair || "#e85d04");
      quad(ctx, [[22, -82], [8, -84], [20, -104]], k.hair || "#e85d04");
    } else if (hat === "hood") {
      ctx.strokeStyle = k.color; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(0, -68, 25, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
    }
    if (k.spin > 0) { // orbiting stars: spun reads at sheet size
      ctx.fillStyle = "#ffd23f"; ctx.strokeStyle = "#a86e00"; ctx.lineWidth = 1.6;
      for (var sti = 0; sti < 4; sti++) {
        var sa = time * 7 + sti * 1.57;
        var sx = Math.cos(sa) * 36, sy = -92 + Math.sin(sa) * 10;
        ctx.beginPath();
        for (var sp2 = 0; sp2 < 10; sp2++) {
          var sr = sp2 % 2 ? 4.5 : 10, sang = sp2 * 0.628 - 1.57;
          var px2 = sx + Math.cos(sang) * sr, py2 = sy + Math.sin(sang) * sr;
          if (sp2 === 0) ctx.moveTo(px2, py2); else ctx.lineTo(px2, py2);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.fillStyle = k.trim;
    if (k.isVex) {
      ctx.strokeStyle = "#ffe5fa"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -78, 30, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      for (var ci = 0; ci < 5; ci++) {
        var ca = Math.PI * (1.14 + ci * 0.18);
        ctx.fillStyle = ci % 2 ? "#ffd23f" : "#ff9ee7";
        ctx.beginPath();
        ctx.ellipse(Math.cos(ca) * 30, -78 + Math.sin(ca) * 30, 6, 8, 0, 0, 6.29);
        ctx.fill();
      }
    } else if (k.idx % 3 === 2) {
      quad(ctx, [[-58, -58], [-34, -58], [-44, -88]], k.trim);
      quad(ctx, [[58, -58], [34, -58], [44, -88]], k.trim);
    } else { // low side spoilers, clear of the driver's head
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      Render.roundRect(ctx, -82, -52, 34, 14, 6); ctx.fill(); ctx.stroke();
      Render.roundRect(ctx, 48, -52, 34, 14, 6); ctx.fill(); ctx.stroke();
    }
    if (k.shield > 0) {
      ctx.strokeStyle = "rgba(255,183,71,0.95)"; ctx.lineWidth = 4;
      ctx.fillStyle = "rgba(255,183,71,0.13)";
      ctx.beginPath(); ctx.arc(0, -26, 72 + Math.sin(time * 6) * 3, 0, 6.29);
      ctx.fill(); ctx.stroke();
    }
    if (label) {
      ctx.font = "900 21px system-ui, sans-serif";
      var w = ctx.measureText(label).width + 26;
      ctx.fillStyle = k.isPlayer ? "rgba(255,210,63,0.97)" : "rgba(181,23,158,0.97)";
      Render.roundRect(ctx, -w / 2, k.isVex ? -132 : -118, w, 34, 9); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = k.isPlayer ? "#2a1e03" : "#ffffff";
      ctx.fillText(label, 0, k.isVex ? -108 : -94);
      if (k.spin > 0) {
        ctx.font = "900 19px system-ui, sans-serif";
        var sw = ctx.measureText("💫 SPUN! LAP-1 SLICK").width + 22;
        ctx.fillStyle = "#e63946";
        Render.roundRect(ctx, -sw / 2 - 64, k.isVex ? -168 : -154, sw, 30, 8); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.fillText("💫 SPUN! LAP-1 SLICK", -64, k.isVex ? -146 : -132);
      }
    }
    ctx.restore();
  }

  function stall3d(ctx, x, y, s, hue, time, seed) {
    var w = 96 * s, h = 86 * s;
    ctx.fillStyle = "rgba(20,10,40,0.45)";
    ctx.beginPath(); ctx.ellipse(x, y + 4, w * 0.55, 9 * s, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = "hsl(" + hue + ",72%,78%)";
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = Math.max(1.5, 3 * s);
    ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = "hsl(" + hue + ",55%,58%)";
    ctx.fillRect(x + w / 2 - 16 * s, y - h, 16 * s, h);
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? "hsl(" + hue + ",88%,62%)" : "hsl(" + hue + ",85%,92%)";
      ctx.fillRect(x - w / 2 + i * w / 6, y - h, w / 6, h * 0.27);
    }
    ctx.fillStyle = "#fff6e3";
    ctx.fillRect(x - w / 2 + 10 * s, y - h * 0.64, w - 20 * s, h * 0.52);
    for (var g = 0; g < 6; g++) {
      ctx.fillStyle = "hsl(" + ((hue + g * 47) % 360) + ",88%,70%)";
      ctx.beginPath();
      ctx.arc(x - w / 2 + 20 * s + g * (w - 40 * s) / 5, y - h * 0.36,
        Math.max(1.6, 6 * s), 0, 6.29);
      ctx.fill();
    }
    var sway = Math.sin(time * 2 + seed * 9) * 3 * s;
    ctx.fillStyle = "hsl(" + ((hue + 40) % 360) + ",96%,72%)";
    ctx.beginPath();
    ctx.ellipse(x + sway, y - h - 15 * s, 10 * s, 14 * s, 0, 0, 6.29);
    ctx.fill();
  }

  // Full chase frame: sky, road, fork, then every actor far-to-near.
  function drawScene(ctx, race, W, H) {
    var cam = makeCam(race);
    var time = race.time;
    skyAndTown(ctx, race, W, H, cam.horizon);
    drawRoad(ctx, cam, race, W);
    drawFork(ctx, cam, race, W);

    var actors = [];
    function add(wx, wy, kind, obj) {
      var pr = project(cam, wx, wy, W);
      if (!pr) return;
      // Depth + side culling: stalls on far loop arms must not pile
      // through the curve into the chase frame (declutter verdict).
      var coverScene = race.state === "cover";
      var maxFwd = kind === "stall" || kind === "crowd" ? (coverScene ? 640 : 440)
        : kind === "kart" ? 1050 : 720;
      var maxSide = kind === "stall" || kind === "crowd"
        ? (coverScene ? 310 : 260) : 380;
      var minFwd = (kind === "coin" || kind === "box") ? 95 : 24;
      if (pr.fwd > minFwd && pr.fwd < maxFwd && Math.abs(pr.side) < maxSide) {
        actors.push({ pr: pr, kind: kind, obj: obj });
      }
    }
    Track.stalls.forEach(function (s) { add(s.x, s.y, "stall", s); });
    Track.coins.forEach(function (c) {
      if (c.taken > 0) return;
      var p = Track.kartPos(Track.routeFor(c.route), c.d, c.lat);
      add(p.x, p.y, "coin", c);
    });
    Track.itemBoxes.forEach(function (b) {
      if (b.cooldown > 0) return;
      var p = Track.kartPos(Track.routeFor(b.route), b.d, b.lat);
      add(p.x, p.y, "box", b);
    });
    race.hazards.forEach(function (hz) {
      var p = Track.kartPos(Track.routeFor(hz.route), hz.d, hz.lat);
      add(p.x, p.y, "hazard", hz);
    });
    (race.slicks || []).forEach(function (sl) {
      var p = Track.kartPos(Track.routeFor(sl.route), sl.d, sl.lat);
      add(p.x, p.y, "slick", sl);
    });
    Track.crowd.forEach(function (cf, ci) {
      if (ci % 3 === 0) add(cf.x, cf.y, "crowd", cf);
    });
    race.karts.forEach(function (k) {
      if (!k.isPlayer || race.camD !== undefined) add(k.x, k.y, "kart", k);
    });
    actors.sort(function (a, b) { return b.pr.fwd - a.pr.fwd; });

    actors.forEach(function (a) {
      var pr = a.pr, s = pr.s;
      if (a.kind === "stall") {
        if (s > 0.16) stall3d(ctx, pr.x, pr.y, Math.min(0.8, s * 0.72),
          a.obj.hue, time, a.obj.seed);
      } else if (a.kind === "coin") {
        var r = Math.min(22, Math.max(2, 15 * s));
        var squash = Math.abs(Math.cos(time * 3.4 + a.obj.spin));
        ctx.fillStyle = "#ffd23f";
        ctx.strokeStyle = "#a86e00"; ctx.lineWidth = Math.max(1, 2.4 * s);
        ctx.beginPath();
        ctx.ellipse(pr.x, pr.y - r, Math.max(1.6, r * squash), r, 0, 0, 6.29);
        ctx.fill(); ctx.stroke();
        if (s > 0.55 && squash > 0.45) {
          ctx.fillStyle = "#8a5a12"; ctx.textAlign = "center";
          ctx.font = "900 " + Math.round(17 * s) + "px system-ui, sans-serif";
          ctx.fillText("¢", pr.x, pr.y - r + 6 * s);
        }
      } else if (a.kind === "box") {
        var bs = Math.min(40, Math.max(5, 27 * s));
        var bob = Math.sin(time * 2.6 + a.obj.bob) * 7 * s;
        ctx.fillStyle = "#4cc9f0";
        Render.roundRect(ctx, pr.x - bs / 2, pr.y - bs - bob, bs, bs, bs * 0.24);
        ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, 3.4 * s); ctx.stroke();
        ctx.fillStyle = "#06283d"; ctx.textAlign = "center";
        ctx.font = "900 " + Math.round(bs * 0.72) + "px system-ui, sans-serif";
        ctx.fillText("?", pr.x, pr.y - bob - bs * 0.24);
      } else if (a.kind === "hazard") {
        var hr = Math.max(3, 19 * s);
        ctx.fillStyle = "#fff3d6";
        ctx.strokeStyle = "#a98a4b"; ctx.lineWidth = Math.max(1, 2.4 * s);
        ctx.beginPath(); ctx.ellipse(pr.x, pr.y - hr * 0.6, hr, hr * 0.72, 0, 0, 6.29);
        ctx.fill(); ctx.stroke();
        if (Math.sin(time * 9 + a.obj.wobble) > 0.3) {
          ctx.fillStyle = "#ff3b30";
          ctx.beginPath(); ctx.arc(pr.x, pr.y - hr * 1.25, Math.max(1.6, 4 * s), 0, 6.29);
          ctx.fill();
        }
      } else if (a.kind === "slick") {
        // Persistent soup slick: glossy pool, coin spill, lap flag.
        var ss = Math.min(s, 0.8);
        var sr = Math.max(4, 30 * ss);
        ctx.fillStyle = "rgba(255,170,40,0.92)";
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.5, 3 * s);
        ctx.beginPath();
        ctx.ellipse(pr.x, pr.y, sr, sr * 0.42, 0, 0, 6.29);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,240,200,0.95)";
        ctx.beginPath();
        ctx.ellipse(pr.x - sr * 0.3, pr.y - sr * 0.12, sr * 0.42, sr * 0.16, -0.3, 0, 6.29);
        ctx.fill();
        ctx.fillStyle = "#ffd23f"; ctx.strokeStyle = "#a86e00";
        ctx.lineWidth = Math.max(1, 1.6 * s);
        [[-0.5, 0.1], [0.15, -0.15], [0.55, 0.12]].forEach(function (co) {
          ctx.beginPath();
          ctx.arc(pr.x + co[0] * sr, pr.y + co[1] * sr,
            Math.max(1.6, 5.5 * s), 0, 6.29);
          ctx.fill(); ctx.stroke();
        });
        if (s > 0.34 && s < 1.05) { // lap flag, capped: never buries track
          var fh = 40 * ss;
          ctx.strokeStyle = "#5b3a12"; ctx.lineWidth = Math.max(1.5, 3 * ss);
          ctx.beginPath(); ctx.moveTo(pr.x + sr * 0.7, pr.y);
          ctx.lineTo(pr.x + sr * 0.7, pr.y - fh); ctx.stroke();
          ctx.fillStyle = a.obj.owner === 0 ? "#e63946" : "#ffb703";
          var fw = 46 * ss;
          ctx.fillRect(pr.x + sr * 0.7, pr.y - fh, fw, 18 * ss);
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, 2 * ss);
          ctx.strokeRect(pr.x + sr * 0.7, pr.y - fh, fw, 18 * ss);
          ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
          ctx.font = "900 " + Math.round(13 * ss) + "px system-ui, sans-serif";
          ctx.fillText("LAP " + a.obj.lap, pr.x + sr * 0.7 + fw / 2,
            pr.y - fh + 14 * ss);
        }
      } else if (a.kind === "crowd") {
        if (s > 0.2) { // cheering figure: head, body, raised arms
          var cs = Math.min(0.85, s);
          var bob2 = Math.abs(Math.sin(time * 5 + a.obj.ph)) * 7 * cs;
          ctx.strokeStyle = "hsl(" + a.obj.hue + ",80%,42%)";
          ctx.lineWidth = Math.max(2, 6 * cs); ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(pr.x, pr.y - 26 * cs - bob2);
          ctx.lineTo(pr.x - 15 * cs, pr.y - 48 * cs - bob2);
          ctx.moveTo(pr.x, pr.y - 26 * cs - bob2);
          ctx.lineTo(pr.x + 15 * cs, pr.y - 48 * cs - bob2);
          ctx.stroke();
          ctx.fillStyle = "hsl(" + a.obj.hue + ",85%,58%)";
          Render.roundRect(ctx, pr.x - 10 * cs, pr.y - 34 * cs - bob2,
            20 * cs, 34 * cs, 7 * cs); ctx.fill();
          ctx.fillStyle = "#ffd9b3";
          ctx.beginPath();
          ctx.arc(pr.x, pr.y - 44 * cs - bob2, 9 * cs, 0, 6.29); ctx.fill();
        }
      } else if (a.kind === "kart") {
        var k = a.obj;
        var label = k.isVex ? "P" + k.pos + " MADAME VEX"
          : k.isPlayer ? "P" + k.pos + " YOU" : null;
        kart3d(ctx, pr.x, pr.y, Math.min(1.05, s * 0.82), k, time,
          s > 0.42 ? label : null);
      }
    });

    // Player kart foreground-left on the cover (pack + fork stay
    // visible centre/right), centred in-race. Label always on:
    // P2 YOU is the cover's second character, not a blob.
    if (race.camD === undefined) {
      var p = race.player;
      var steer = (p.steerVis || 0) * 46;
      var cover = race.state === "cover";
      kart3d(ctx, (cover ? W / 2 - 232 : W / 2) + steer,
        cover ? H - 186 : H - 192, cover ? 0.95 : 1.0, p, time,
        cover ? "P2 YOU" : "P" + p.pos + " YOU");
    }

    // Decluttered consequence chips, one slim row: gold-lane
    // ownership % + persistent slick counter. No stacked panels.
    var lane = race.lane || { you: 0, vex: 0, field: 0 };
    var total = Math.max(1, lane.you + lane.vex + lane.field);
    var youPct = Math.round(lane.you / total * 100);
    var vexPct = Math.round(lane.vex / total * 100);
    var slickN = (race.slicks || []).length;
    ctx.save();
    var coverGold = race.state === "cover";
    if (coverGold) { // narrow two-line chip, clear of the PAY sign
      ctx.fillStyle = "rgba(20,33,61,0.92)";
      Render.roundRect(ctx, 14, 66, 296, 54, 11); ctx.fill();
      ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.textAlign = "left";
      ctx.font = "900 20px system-ui, sans-serif";
      ctx.fillStyle = "#ffd23f";
      ctx.fillText("GOLD YOU " + youPct + "%", 26, 90);
      ctx.fillStyle = "#ff9ee7";
      ctx.fillText("VEX " + vexPct + "%", 196, 90);
      ctx.fillStyle = "#ffb703"; ctx.fillRect(26, 96, 180 * youPct / 100, 5);
      ctx.fillStyle = "#b5179e";
      ctx.fillRect(26 + 180 * youPct / 100, 96, 180 * vexPct / 100, 5);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.fillText("🍜 " + slickN + " SLICKS ON ROAD", 26, 115);
    } else {
      var gx = W - 470, gy = H - 196;
      ctx.fillStyle = "rgba(20,33,61,0.92)";
      Render.roundRect(ctx, gx, gy, 456, 40, 11); ctx.fill();
      ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.textAlign = "left";
      ctx.font = "900 20px system-ui, sans-serif";
      ctx.fillStyle = "#ffd23f";
      ctx.fillText("GOLD LANE YOU " + youPct + "%", gx + 12, gy + 27);
      ctx.fillStyle = "#ff9ee7";
      ctx.fillText("VEX " + vexPct + "%", gx + 218, gy + 27);
      ctx.fillStyle = "#ffb703"; ctx.fillRect(gx + 12, gy + 32, 200 * youPct / 100, 5);
      ctx.fillStyle = "#b5179e";
      ctx.fillRect(gx + 12 + 200 * youPct / 100, gy + 32, 200 * vexPct / 100, 5);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 19px system-ui, sans-serif";
      ctx.fillText("🍜 " + slickN + " SLICKS ON ROAD", gx + 292, gy + 27);
    }
    ctx.restore();
  }

  global.LAGP = global.LAGP || {};
  global.LAGP.Chase = { drawScene: drawScene, kart3d: kart3d };
})(typeof window !== "undefined" ? window : globalThis);
