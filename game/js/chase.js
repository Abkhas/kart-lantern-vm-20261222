// LANTERN ALLEY GP — true perspective chase-cam renderer, rich dusk.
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
    // Rich dusk: violet-teal sky melting to peach at the rooftops,
    // low sun glow behind the market, first stars, lit windows.
    var sky = ctx.createLinearGradient(0, 0, 0, horizon + 60);
    sky.addColorStop(0, "#2b2a6e");
    sky.addColorStop(0.38, "#6d4a9e");
    sky.addColorStop(0.68, "#d96c7b");
    sky.addColorStop(0.9, "#ffb37a");
    sky.addColorStop(1, "#ffd9a0");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    var sun = ctx.createRadialGradient(512, horizon - 6, 10, 512, horizon - 6, 430);
    sun.addColorStop(0, "rgba(255,236,180,0.95)");
    sun.addColorStop(0.3, "rgba(255,180,110,0.5)");
    sun.addColorStop(1, "rgba(255,150,90,0)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, horizon + 90);
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(512, horizon - 4, 46, Math.PI, 0); ctx.fill();
    // Stars + dusk cloud bands (dark violet, peach-lit undersides).
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (var st = 0; st < 46; st++) {
      var stx = (st * 173) % W, sty = 58 + (st * 37) % 92;
      ctx.globalAlpha = 0.25 + (st % 5) * 0.14;
      ctx.fillRect(stx, sty, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    [[300, 92, 120], [660, 78, 140], [880, 112, 92]].forEach(function (cl) {
      ctx.fillStyle = "rgba(64,42,110,0.72)";
      ctx.beginPath();
      ctx.ellipse(cl[0], cl[1], cl[2], cl[2] * 0.2, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = "rgba(255,170,130,0.5)";
      ctx.beginPath();
      ctx.ellipse(cl[0], cl[1] + cl[2] * 0.14, cl[2] * 0.92, cl[2] * 0.1, 0, 0, 6.29);
      ctx.fill();
    });
    // Layered skyline: far rooftops, then nearer shopfront row with
    // lit windows + awnings, so the street sits in a real town.
    function skyline(base, col, seed, winCol) {
      var x = -20, i = 0;
      while (x < W + 40) {
        var bw = 74 + ((seed + i * 53) % 70);
        var bh = 52 + ((seed + i * 71) % 92);
        ctx.fillStyle = col;
        ctx.fillRect(x, base - bh, bw, bh);
        ctx.beginPath();
        ctx.moveTo(x - 6, base - bh); ctx.lineTo(x + bw / 2, base - bh - 22);
        ctx.lineTo(x + bw + 6, base - bh); ctx.closePath(); ctx.fill();
        ctx.fillStyle = winCol;
        for (var wy2 = 0; wy2 < 3; wy2++)
          for (var wx2 = 0; wx2 < 3; wx2++)
            if ((i + wx2 * 2 + wy2) % 3 !== 0)
              ctx.fillRect(x + 12 + wx2 * (bw - 24) / 3,
                base - bh + 16 + wy2 * 26, 11, 14);
        x += bw + 8; i++;
      }
    }
    skyline(horizon + 34, "rgba(58,38,96,0.88)", 29, "rgba(255,205,130,0.75)");
    skyline(horizon + 58, "#3d2b5c", 97, "rgba(255,214,150,0.95)");
    // Pagoda + rooftops on the horizon: dusk walls, glowing windows.
    ctx.fillStyle = "#7a4a72";
    ctx.fillRect(806, 150, 104, 112); ctx.fillRect(822, 96, 72, 58);
    ctx.fillRect(838, 52, 40, 48);
    ctx.fillStyle = "#c1121f";
    [[792, 150, 132], [810, 96, 96], [828, 52, 60]].forEach(function (t) {
      ctx.beginPath();
      ctx.moveTo(t[0], t[1]); ctx.lineTo(t[0] + t[2] / 2, t[1] - 30);
      ctx.lineTo(t[0] + t[2], t[1]); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#5c3d68";
    ctx.fillRect(48, 182, 132, 80); ctx.fillRect(196, 208, 88, 54);
    ctx.fillStyle = "#274b63";
    ctx.beginPath(); ctx.moveTo(38, 182); ctx.lineTo(114, 148);
    ctx.lineTo(190, 182); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd98a";
    for (var wy = 0; wy < 3; wy++)
      for (var wx = 0; wx < 3; wx++)
        if ((wx + wy) % 2 === 0) ctx.fillRect(828 + wx * 28, 172 + wy * 30, 14, 17);
    for (var i = 0; i < 5; i++) ctx.fillRect(70 + i * 26, 204 + (i % 2) * 26, 12, 15);
    // Ground plane: dusk market paving, plum-brown with warm lantern
    // reflections — the road and gold lane pop against it.
    var gnd = ctx.createLinearGradient(0, horizon, 0, H);
    gnd.addColorStop(0, "#8a5a63"); gnd.addColorStop(0.35, "#6e4557");
    gnd.addColorStop(1, "#4a2f47");
    ctx.fillStyle = gnd; ctx.fillRect(0, horizon, W, H - horizon);
    for (var pb = 0; pb < 7; pb++) {
      var py = horizon + 26 + pb * pb * 9 + (race.time * 90 % 34);
      ctx.fillStyle = pb % 2 ? "rgba(255,190,130,0.13)" : "rgba(30,16,48,0.2)";
      ctx.fillRect(0, py, W, 7 + pb * 3);
    }
    // Canal glints at both street edges (fish-market water).
    [[0, 62], [W - 62, 62]].forEach(function (cn) {
      var wg = ctx.createLinearGradient(cn[0], horizon, cn[0], H);
      wg.addColorStop(0, "rgba(90,170,200,0.55)");
      wg.addColorStop(1, "rgba(40,90,140,0.75)");
      ctx.fillStyle = wg;
      ctx.fillRect(cn[0], horizon + 66, cn[1], H - horizon - 66);
      ctx.fillStyle = "rgba(255,220,160,0.5)";
      for (var gl = 0; gl < 9; gl++)
        ctx.fillRect(cn[0] + 12 + (gl * 37) % 84,
          horizon + 84 + gl * 38 + (race.time * 60 % 30), 22, 3);
    });
    // Two lantern strings overhead: glowing paper orbs on catenary
    // wires — the alley's namesake, alive at dusk.
    var time = race.time;
    [[58, 44], [96, 34]].forEach(function (wire, wi) {
      ctx.strokeStyle = "rgba(30,18,48,0.8)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, wire[0]);
      ctx.quadraticCurveTo(W / 2, wire[0] + wire[1] * 2, W, wire[0]); ctx.stroke();
      for (var li = 0; li < 13; li++) {
        var lt = (li + 0.5) / 13;
        var bx = lt * W + (wi ? 26 : 0);
        var by = wire[0] + 4 * wire[1] * lt * (1 - lt);
        var sway = Math.sin(time * 2.2 + li * 1.3 + wi * 2) * 3;
        var hue = [18, 42, 350, 160, 200][(li + wi * 2) % 5];
        var glow = ctx.createRadialGradient(bx + sway, by + 14, 2,
          bx + sway, by + 14, 30);
        glow.addColorStop(0, "hsla(" + hue + ",100%,78%,0.85)");
        glow.addColorStop(1, "hsla(" + hue + ",100%,60%,0)");
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(bx + sway, by + 14, 30, 0, 6.29); ctx.fill();
        ctx.fillStyle = "hsl(" + hue + ",96%,68%)";
        ctx.beginPath();
        ctx.ellipse(bx + sway, by + 14, 11, 14, 0, 0, 6.29); ctx.fill();
        ctx.strokeStyle = "rgba(90,40,10,0.65)"; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = "#3a2403";
        ctx.fillRect(bx + sway - 5, by - 2, 10, 4);
        ctx.fillRect(bx + sway - 5, by + 26, 10, 4);
      }
    });
  }

  // Oil-lane colours: your lantern oil glows gold, Vex's burns
  // magenta, the field's is a muted teal. Painted ON the asphalt.
  function oilColour(owner, band) {
    if (owner === 0) return band ? "rgba(255,166,0,0.97)" : "rgba(255,196,26,0.97)";
    if (owner === 1) return band ? "rgba(206,24,172,0.95)" : "rgba(238,72,200,0.95)";
    return band ? "rgba(24,150,140,0.85)" : "rgba(48,182,166,0.85)";
  }
  function oilGlow(owner) {
    if (owner === 0) return "rgba(255,180,20,0.5)";
    if (owner === 1) return "rgba(230,50,195,0.45)";
    return "rgba(50,190,175,0.3)";
  }
  function oilEdge(owner) {
    if (owner === 0) return "#8a5200";
    if (owner === 1) return "#6d0a5c";
    return "#0b4f47";
  }

  // One oil tile as a projected quad lying on the road surface, with
  // a wider glow pass under it and a painted chevron every few tiles
  // pointing up-road: the lane reads as paint, not a HUD bar.
  function drawOilTile(ctx, cam, route, tile, W) {
    var half = 29, len = 16;
    function pt(d, lat) {
      var c = Track.kartPos(route, d, lat);
      return project(cam, c.x, c.y, W, true);
    }
    var glow = [pt(tile.d - len, tile.lat - half - 9),
      pt(tile.d - len, tile.lat + half + 9),
      pt(tile.d + len, tile.lat + half + 9),
      pt(tile.d + len, tile.lat - half - 9)];
    var body = [pt(tile.d - len, tile.lat - half),
      pt(tile.d - len, tile.lat + half),
      pt(tile.d + len, tile.lat + half),
      pt(tile.d + len, tile.lat - half)];
    if (glow.indexOf(null) >= 0 || body.indexOf(null) >= 0) return;
    quad(ctx, glow.map(function (p) { return [p.x, p.y]; }), oilGlow(tile.owner));
    var band = Math.round(tile.d / 26) % 2 === 0;
    quad(ctx, body.map(function (p) { return [p.x, p.y]; }),
      oilColour(tile.owner, band));
    // Dark painted edges so the band reads as a lane with borders.
    ctx.strokeStyle = oilEdge(tile.owner);
    ctx.lineWidth = Math.max(1.5, 3.2 * body[0].s);
    ctx.beginPath();
    ctx.moveTo(body[0].x, body[0].y); ctx.lineTo(body[3].x, body[3].y);
    ctx.moveTo(body[1].x, body[1].y); ctx.lineTo(body[2].x, body[2].y);
    ctx.stroke();
    // Wet shine streak down the middle of your gold paint.
    if (tile.owner === 0) {
      var s1 = pt(tile.d - len, tile.lat - 6), s2 = pt(tile.d - len, tile.lat + 6);
      var s3 = pt(tile.d + len, tile.lat + 6), s4 = pt(tile.d + len, tile.lat - 6);
      if (s1 && s2 && s3 && s4)
        quad(ctx, [[s1.x, s1.y], [s2.x, s2.y], [s3.x, s3.y], [s4.x, s4.y]],
          "rgba(255,246,200,0.55)");
    }
    if (Math.round(tile.d / 26) % 4 === 0) { // painted >> chevron
      var tip = pt(tile.d + 12, tile.lat);
      var bl = pt(tile.d - 8, tile.lat - 15), br = pt(tile.d - 8, tile.lat + 15);
      var mid = pt(tile.d - 1, tile.lat);
      if (tip && bl && br && mid) {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.moveTo(bl.x, bl.y); ctx.lineTo(tip.x, tip.y);
        ctx.lineTo(br.x, br.y); ctx.lineTo(mid.x, mid.y);
        ctx.closePath(); ctx.fill();
      }
    }
  }

  // Text painted flat on the asphalt (foreshortened like real road
  // paint), anchored to a track position so it sits in the world.
  function roadPaintText(ctx, cam, route, d, lat, text, size, fg, W) {
    var c = Track.kartPos(route, d, lat);
    var pr = project(cam, c.x, c.y, W);
    if (!pr || pr.s < 0.3) return;
    var sc = Math.min(pr.s, 1.35); // foreground paint stays legible
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.scale(sc, sc * 0.42); // lie flat on the road plane
    ctx.font = "900 " + size + "px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 7; ctx.strokeStyle = "rgba(40,20,0,0.85)";
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = fg;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // Road strips from the projected centreline, far to near, with the
  // drift-painted oil lanes lying on the asphalt between the kerbs.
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
        // Lantern posts just outside each kerb: gold left, magenta
        // right, lit in proportion to oil-lane ownership.
        pl: project(cam, c.x + nx * (half + 30), c.y + ny * (half + 30), W, true),
        pr2: project(cam, c.x - nx * (half + 30), c.y - ny * (half + 30), W, true)
      });
    }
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
        band ? "#5d6f9e" : "#6b7fae");
      var dd = ((a.d % route.length) + route.length) % route.length;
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
    // Drift-painted oil lanes ON the asphalt, far to near. Only the
    // tiles on this route within sight of the camera are drawn; the
    // rest of the painted road waits around the circuit, persistent.
    var routeName = route === Track.shortRoute ? "short" : "main";
    var tiles = (race.oilTiles || []).filter(function (t) {
      return t.route === routeName && t.d > cam.d - 240 &&
        t.d < cam.d + 1250;
    }).sort(function (a, b) { return b.d - a.d; });
    tiles.forEach(function (t) { drawOilTile(ctx, cam, route, t, W); });
    // Roadside lanterns: left posts burn gold, right posts magenta,
    // and how many are lit IS the ownership score — count the lights.
    var lane = race.lane || { you: 0, vex: 0 };
    for (var li = rows.length - 2; li >= 0; li -= 2) {
      var row = rows[li], slot = Math.abs(Math.round(row.d / 92)) % 10;
      [["pl", lane.you, "#ffb703"], ["pr2", lane.vex, "#f05acd"]]
        .forEach(function (side) {
          var pp = row[side[0]];
          if (!pp || pp.s < 0.18 || pp.s > 1.45) return;
          var lit = slot * 10 < side[1];
          var postH = 74 * pp.s;
          ctx.strokeStyle = "#3a2403";
          ctx.lineWidth = Math.max(1.5, 4 * pp.s);
          ctx.beginPath();
          ctx.moveTo(pp.x, pp.y); ctx.lineTo(pp.x, pp.y - postH);
          ctx.stroke();
          if (lit) {
            var lg = ctx.createRadialGradient(pp.x, pp.y - postH, 2,
              pp.x, pp.y - postH, 34 * pp.s);
            lg.addColorStop(0, side[2]);
            lg.addColorStop(1, "rgba(255,190,40,0)");
            ctx.globalAlpha = 0.75; ctx.fillStyle = lg;
            ctx.beginPath();
            ctx.arc(pp.x, pp.y - postH, 34 * pp.s, 0, 6.29); ctx.fill();
            ctx.globalAlpha = 1;
          }
          ctx.fillStyle = lit ? side[2] : "rgba(90,80,110,0.85)";
          ctx.beginPath();
          ctx.ellipse(pp.x, pp.y - postH, 12 * pp.s, 16 * pp.s, 0, 0, 6.29);
          ctx.fill();
          ctx.strokeStyle = "rgba(60,30,10,0.8)";
          ctx.lineWidth = Math.max(1, 1.8 * pp.s); ctx.stroke();
        });
    }
    race._oilTilesVisible = tiles.length;
    return rows;
  }

  // Painted-on-asphalt labels, drawn after the pack so the road
  // paint stays legible: the mechanic explained by the road itself,
  // contested shares as markings on each coloured lane.
  function drawOilLabels(ctx, cam, race, W) {
    if (!(race._oilTilesVisible > 6)) return;
    var p = race.player, lane = race.lane || { you: 0, vex: 0 };
    roadPaintText(ctx, cam, cam.route, p.d - 105, -38,
      "YOUR OIL LANE → BOOST", 36, "#fff7d6", W);
    roadPaintText(ctx, cam, cam.route, p.d + 6, 52,
      "YOU " + lane.you + "%", 42, "#fff7d6", W);
    roadPaintText(ctx, cam, cam.route, p.d + 128, -52,
      "VEX " + lane.vex + "%", 42, "#ffe0f7", W);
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
      var w = 178 * s, h = 66 * s;
      ctx.fillStyle = bg;
      Render.roundRect(ctx, cx - w / 2, cy - h, w, h, 12 * s); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(2, 4 * s); ctx.stroke();
      ctx.fillStyle = fg; ctx.textAlign = "center";
      ctx.font = "900 " + Math.round(34 * s) + "px system-ui, sans-serif";
      ctx.fillText(l1, cx, cy - h * 0.46);
      ctx.font = "900 " + Math.round(24 * s) + "px system-ui, sans-serif";
      ctx.fillText(l2, cx, cy - h * 0.14);
    }
    var s = Math.min(0.66, pc.s * 0.95);
    // Compact, spread apart, clear of minimap and the Vex pill;
    // the spelled-out price/loss lives in the bottom slab.
    sign(pl.x - 205 * s, pl.y - postH + 30 * s, s, "#ffb703", "#3a2403",
      "PAY 8¢", "alley −6s");
    sign(pr.x - 315 * s, pl.y - postH + 102 * s, s, "#123a5c", "#dff3ff",
      "FREE +6s", "coins inside");
  }

  // Rear chase-cam kart at projected position/scale. Shape-distinct:
  // spoiler variant, helmet stripe, exhaust count, race number.
  function kart3d(ctx, x, y, s, k, time, label) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    // Spun = visibly sideways, never upright under a banner.
    var tilt = k.spin > 0 ? 0.62 + Math.sin(time * 9) * 0.16
      : k.driftCharge > 0 ? -0.3 : (k.steerVis || 0) * 0.06;
    ctx.rotate(tilt);
    ctx.fillStyle = "rgba(255,210,160,0.22)";
    [[-58, 42, 26], [58, 42, 26]].forEach(function (d) {
      ctx.beginPath(); ctx.ellipse(d[0], d[1], d[2], d[2] * 0.38, 0, 0, 6.29); ctx.fill();
    });
    ctx.fillStyle = "rgba(16,8,32,0.62)";
    ctx.beginPath(); ctx.ellipse(0, 40, 82, 14, 0, 0, 6.29); ctx.fill();
    if (k.spin > 0) { // soup splash + skid ring: causality you can see
      ctx.fillStyle = "rgba(255,150,30,0.97)";
      ctx.strokeStyle = "#7a3a00"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 40, 118, 27, 0, 0, 6.29);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,240,200,0.95)";
      ctx.beginPath(); ctx.ellipse(-30, 34, 54, 12, -0.25, 0, 6.29); ctx.fill();
      ctx.fillStyle = "rgba(255,176,64,0.98)";
      for (var spl = 0; spl < 16; spl++) {
        var sang2 = spl * 0.39 + time * 6;
        var srad = 78 + (spl % 3) * 20;
        ctx.beginPath();
        ctx.ellipse(Math.cos(sang2) * srad, 30 + Math.sin(sang2) * 18,
          13, 6, sang2, 0, 6.29);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(30,16,48,0.85)"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(0, 42, 112, 24, 0, 0.3, 2.6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 42, 112, 24, 0, 3.4, 5.8); ctx.stroke();
    }
    if (k.driftCharge > 0 && k.spin <= 0) { // drift smoke + skid arcs
      ctx.strokeStyle = "rgba(30,16,48,0.8)"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.ellipse(-30, 46, 74, 16, 0, 2.8, 5.6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(34, 46, 74, 16, 0, 2.8, 5.6); ctx.stroke();
      for (var sm = 0; sm < 7; sm++) {
        ctx.fillStyle = "rgba(255,246,230," + (0.75 - sm * 0.08) + ")";
        ctx.beginPath();
        ctx.ellipse(-64 + sm * 20, 44 + (sm % 2) * 10,
          17 + sm * 3, 10 + sm * 2, 0, 0, 6.29);
        ctx.fill();
      }
    }
    if (k.boost > 0) { // speed lines: boost reads without a gauge
      ctx.strokeStyle = "rgba(255,230,160,0.9)"; ctx.lineWidth = 5;
      ctx.lineCap = "round";
      [[-96, -30], [-104, 6], [96, -30], [104, 6]].forEach(function (ln) {
        ctx.beginPath(); ctx.moveTo(ln[0], ln[1]);
        ctx.lineTo(ln[0] * 1.25, ln[1] + 52); ctx.stroke();
      });
    }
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
    // Side pods + exhaust stacks first: silhouette before paint.
    ctx.fillStyle = k.trim;
    Render.roundRect(ctx, -78, 2, 26, 30, 8); ctx.fill();
    Render.roundRect(ctx, 52, 2, 26, 30, 8); ctx.fill();
    ctx.strokeStyle = "#241536"; ctx.lineWidth = 3.5;
    Render.roundRect(ctx, -78, 2, 26, 30, 8); ctx.stroke();
    Render.roundRect(ctx, 52, 2, 26, 30, 8); ctx.stroke();
    ctx.fillStyle = "#2b2f42";
    [[-40], [40]].forEach(function (ex2) {
      ctx.fillRect(ex2[0] - 6, 24, 12, 16);
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath(); ctx.ellipse(ex2[0], 40, 6, 3, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#2b2f42";
    });
    quad(ctx, [[-64, 30], [64, 30], [taper, -32], [-taper, -32]], k.color);
    // Dark ink outline: karts read as machines at sheet size, not blobs.
    ctx.strokeStyle = "#241536";
    ctx.lineWidth = k.isPlayer ? 7.5 : 6.5;
    ctx.beginPath();
    ctx.moveTo(-64, 30); ctx.lineTo(64, 30); ctx.lineTo(taper, -32);
    ctx.lineTo(-taper, -32); ctx.closePath(); ctx.stroke();
    quad(ctx, [[-64, 30], [-30, 30], [-taper + 6, -32], [-taper, -32]],
      "rgba(255,255,255,0.28)");
    quad(ctx, [[30, 30], [64, 30], [taper, -32], [taper - 14, -32]],
      "rgba(20,10,40,0.28)");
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
    } else if ((k.idx + 1) % 4 === 2) { // twin fins
      quad(ctx, [[-62, -44], [-36, -44], [-48, -92]], k.trim);
      quad(ctx, [[62, -44], [36, -44], [48, -92]], k.trim);
      ctx.strokeStyle = "#241536"; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-62, -44); ctx.lineTo(-36, -44); ctx.lineTo(-48, -92);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(62, -44); ctx.lineTo(36, -44); ctx.lineTo(48, -92);
      ctx.closePath(); ctx.stroke();
    } else if ((k.idx + 1) % 4 === 0) { // wide rear wing on struts
      ctx.fillStyle = "#241536";
      ctx.fillRect(-46, -58, 9, 26); ctx.fillRect(37, -58, 9, 26);
      ctx.fillStyle = k.trim;
      Render.roundRect(ctx, -84, -74, 168, 18, 7); ctx.fill();
      ctx.strokeStyle = "#241536"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillRect(-84, -74, 168, 5);
    } else if ((k.idx + 1) % 4 === 1) { // roof lantern pole (player)
      ctx.strokeStyle = "#241536"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(38, -40); ctx.lineTo(52, -96); ctx.stroke();
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath(); ctx.ellipse(54, -104, 13, 16, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = "#a86e00"; ctx.lineWidth = 2.5; ctx.stroke();
    } else { // low side spoilers, clear of the driver's head
      ctx.strokeStyle = "#241536"; ctx.lineWidth = 3.5;
      Render.roundRect(ctx, -86, -52, 38, 15, 6); ctx.fill(); ctx.stroke();
      Render.roundRect(ctx, 48, -52, 38, 15, 6); ctx.fill(); ctx.stroke();
    }
    if (k.isPlayer || k.isVex) { // flowing scarf: hero silhouettes
      ctx.fillStyle = k.isPlayer ? "#ffd23f" : "#ff9ee7";
      var flut = Math.sin(time * 9 + k.idx) * 5;
      quad(ctx, [[14, -56], [58, -48 + flut], [62, -34 + flut], [16, -42]],
        k.isPlayer ? "#ffd23f" : "#ff9ee7");
      ctx.strokeStyle = "#241536"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(14, -56); ctx.lineTo(58, -48 + flut);
      ctx.lineTo(62, -34 + flut); ctx.lineTo(16, -42);
      ctx.closePath(); ctx.stroke();
    }
    if (k.shield > 0) {
      ctx.strokeStyle = "rgba(255,183,71,0.95)"; ctx.lineWidth = 4;
      ctx.fillStyle = "rgba(255,183,71,0.13)";
      ctx.beginPath(); ctx.arc(0, -26, 72 + Math.sin(time * 6) * 3, 0, 6.29);
      ctx.fill(); ctx.stroke();
    }
    if (label) { // ONE pill per kart, counter-rotated so it stays level
      var text = k.spin > 0 ? "P" + k.pos + " VEX SPUN ON YOUR SOUP!" : label;
      ctx.save();
      ctx.rotate(-tilt);
      ctx.font = "900 " + (k.spin > 0 ? 19 : 21) + "px system-ui, sans-serif";
      var w = ctx.measureText(text).width + 26;
      ctx.fillStyle = k.spin > 0 ? "#e63946"
        : k.isPlayer ? "rgba(255,210,63,0.97)" : "rgba(181,23,158,0.97)";
      Render.roundRect(ctx, -w / 2, k.isVex ? -132 : -118, w, 34, 9); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = k.isPlayer && k.spin <= 0 ? "#2a1e03" : "#ffffff";
      ctx.fillText(text, 0, k.isVex ? -108 : -94);
      ctx.restore();
    }
    ctx.restore();
  }

  function stall3d(ctx, x, y, s, hue, time, seed) {
    var w = 96 * s, h = 86 * s;
    ctx.fillStyle = "rgba(20,10,40,0.45)";
    ctx.beginPath(); ctx.ellipse(x, y + 4, w * 0.55, 9 * s, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = "hsl(" + hue + ",48%,42%)";
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.strokeStyle = "#241536"; ctx.lineWidth = Math.max(1.5, 3.5 * s);
    ctx.strokeRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = "hsl(" + hue + ",45%,30%)";
    ctx.fillRect(x + w / 2 - 16 * s, y - h, 16 * s, h);
    // Lit shop window + hanging sign: a business, not a pastel box.
    ctx.fillStyle = "rgba(255,214,150,0.95)";
    ctx.fillRect(x - w / 2 + 8 * s, y - h * 0.6, w * 0.42, h * 0.42);
    ctx.strokeStyle = "#241536"; ctx.lineWidth = Math.max(1, 2 * s);
    ctx.strokeRect(x - w / 2 + 8 * s, y - h * 0.6, w * 0.42, h * 0.42);
    ctx.fillStyle = "hsl(" + ((hue + 180) % 360) + ",85%,60%)";
    ctx.fillRect(x + w * 0.08, y - h * 0.62, w * 0.34, h * 0.2);
    ctx.strokeRect(x + w * 0.08, y - h * 0.62, w * 0.34, h * 0.2);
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
    [[-0.42], [0.42]].forEach(function (lp) { // twin glowing lanterns
      var lx = x + lp[0] * w + sway, ly = y - h - 13 * s;
      var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26 * s);
      lg.addColorStop(0, "hsla(" + ((hue + 40) % 360) + ",100%,78%,0.9)");
      lg.addColorStop(1, "hsla(" + ((hue + 40) % 360) + ",100%,60%,0)");
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, ly, 26 * s, 0, 6.29); ctx.fill();
      ctx.fillStyle = "hsl(" + ((hue + 40) % 360) + ",96%,68%)";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 9 * s, 13 * s, 0, 0, 6.29);
      ctx.fill();
      ctx.strokeStyle = "rgba(60,30,10,0.7)"; ctx.lineWidth = Math.max(1, 1.6 * s);
      ctx.stroke();
    });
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
      var maxFwd = kind === "stall" || kind === "crowd" ? (coverScene ? 680 : 520)
        : kind === "kart" ? 1050 : 720;
      var maxSide = kind === "stall" || kind === "crowd"
        ? (coverScene ? 370 : 300) : 380;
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
    actors.sort(function (a, b) {
      // A spun kart is the consequence: never buried behind the pack.
      var as = a.kind === "kart" && a.obj.spin > 0 ? 1 : 0;
      var bs = b.kind === "kart" && b.obj.spin > 0 ? 1 : 0;
      if (as !== bs) return as - bs;
      return b.pr.fwd - a.pr.fwd;
    });
    var slickFlagDrawn = false; // ONE lap flag per frame: declutter

    actors.forEach(function (a) {
      var pr = a.pr, s = pr.s;
      if (a.kind === "stall") {
        if (s > 0.16) stall3d(ctx, pr.x, pr.y, Math.min(0.8, s * 0.72),
          a.obj.hue, time, a.obj.seed);
      } else if (a.kind === "coin") {
        var r = Math.min(12, Math.max(2, 10 * s));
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
        var bs = Math.min(33, Math.max(5, 23 * s));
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
        var ss = Math.min(s, 0.95);
        var mine = a.obj.owner === 0;
        // Your pool still reads giant under the spun kart (splash
        // ring in kart3d); background slicks stop flooding the road.
        var sr = Math.max(4, (mine ? 50 : 24) * ss);
        ctx.fillStyle = mine ? "rgba(255,150,30,0.96)"
          : "rgba(255,190,90,0.55)";
        ctx.strokeStyle = "#7a3a00"; ctx.lineWidth = Math.max(2, 4 * s);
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
        if (!slickFlagDrawn && a.obj.owner === 0 && s > 0.5 && s < 1.35) {
          slickFlagDrawn = true; // your slick, flagged once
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
        // Pack karts big and distinct, lanes showing between them;
        // the spun kart keeps rider scale — consequence big.
        var ks = k.spin > 0 ? Math.min(1.16, s * 0.96)
          : Math.min(0.8, s * 0.7);
        kart3d(ctx, pr.x, pr.y, ks, k, time, s > 0.42 ? label : null);
      }
    });

    drawOilLabels(ctx, cam, race, W);

    // Player kart foreground-left on the cover (pack + fork stay
    // visible centre/right), centred in-race. Label always on:
    // P2 YOU is the cover's second character, not a blob.
    if (race.camD === undefined) {
      var p = race.player;
      var steer = (p.steerVis || 0) * 46;
      var cover = race.state === "cover";
      kart3d(ctx, (cover ? W / 2 - 256 : W / 2) + steer,
        cover ? H - 176 : H - 192, cover ? 1.0 : 1.12, p, time,
        cover ? "P2 YOU" : "P" + p.pos + " YOU");
    }

    // No gold/slick chip: ownership lives in the ONE status line
    // (hud.js); the gold lane + slick pools prove it in-scene.
  }

  global.LAGP = global.LAGP || {};
  global.LAGP.Chase = { drawScene: drawScene, kart3d: kart3d };
})(typeof window !== "undefined" ? window : globalThis);
