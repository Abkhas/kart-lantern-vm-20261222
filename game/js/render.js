// LANTERN ALLEY GP — canvas rendering: night market, street, stalls,
// lanterns, crowd, karts, pickups, toll gate and the minimap.
// The scene is deliberately big and readable; the HUD stays small.
(function (global) {
  "use strict";
  var Track = global.LAGP.Track;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function pathFrom(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
  }

  function strokeRoute(ctx, route, width, style, dash) {
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.lineWidth = width; ctx.strokeStyle = style;
    if (dash) ctx.setLineDash(dash);
    pathFrom(ctx, route.points);
    ctx.stroke();
    ctx.restore();
  }

  // Paved ground: deep indigo night with market-square paving rings,
  // rooftops silhouettes and warm pools of lantern light.
  function drawGround(ctx, cam, W, H, time, zoom) {
    zoom = zoom || 1;
    var g = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.75);
    g.addColorStop(0, "#6a5a9e");
    g.addColorStop(0.6, "#4c447e");
    g.addColorStop(1, "#352c5e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);
    // Market plaza: warm paving tiles, festival rugs and confetti so no
    // part of the frame is empty night — the market fills the square.
    var x0 = Math.floor(cam.x / 90) * 90, y0 = Math.floor(cam.y / 90) * 90;
    for (var x = x0; x < cam.x + W / zoom + 90; x += 90) {
      for (var y = y0; y < cam.y + H / zoom + 90; y += 90) {
        var j = ((x * 31 + y * 17) % 23) - 11;
        var tile = ((x / 90 + y / 90) % 2 + 2) % 2;
        ctx.fillStyle = tile ? "rgba(255,183,71,0.08)" : "rgba(76,201,240,0.06)";
        ctx.fillRect(x + 3, y + 3, 84, 84);
        ctx.fillStyle = "rgba(255,214,150,0.10)";
        ctx.beginPath(); ctx.arc(x + 45 + j, y + 45 - j, 15, 0, 6.29); ctx.fill();
        ctx.fillStyle = "hsla(" + ((x * 7 + y * 13) % 360) + ",90%,72%,0.75)";
        for (var cf = 0; cf < 5; cf++) {
          var cx = x + 12 + ((j + 23) * (cf + 3) * 7) % 66;
          var cy = y + 12 + ((j + 31) * (cf + 2) * 11) % 66;
          ctx.fillRect(cx, cy, 6, 3);
        }
      }
    }
    // The lantern tower inside the hairpin — the reason the free route
    // loops so far around. Big, glowing, unmissable.
    var tx = 330, ty = 285;
    var glow = ctx.createRadialGradient(tx, ty, 10, tx, ty, 210);
    glow.addColorStop(0, "rgba(255,183,71,0.5)");
    glow.addColorStop(1, "rgba(255,183,71,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(tx, ty, 210, 0, 6.29); ctx.fill();
    for (var tier = 0; tier < 4; tier++) {
      var r = 92 - tier * 19;
      ctx.fillStyle = tier % 2 ? "#7f1d3a" : "#9d2449";
      ctx.beginPath(); ctx.arc(tx, ty, r, 0, 6.29); ctx.fill();
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.stroke();
      for (var li = 0; li < 10; li++) {
        var a = li / 10 * 6.283 + tier * 0.3 + Math.sin(time * 1.4 + li) * 0.03;
        ctx.fillStyle = li % 2 ? "#ffe29a" : "#ff9e5e";
        ctx.beginPath();
        ctx.arc(tx + Math.cos(a) * r, ty + Math.sin(a) * r, 6.5, 0, 6.29);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 21px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LANTERN TOWER", tx, ty + 7);
    ctx.restore();
  }

  // Red/white kerbs: offset dashed strokes hugging both road edges,
  // so track limits read instantly at sheet size (kiencx lesson).
  function strokeOffset(ctx, route, offset, width, style, dash) {
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "butt";
    ctx.lineWidth = width; ctx.strokeStyle = style;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    for (var i = 0; i < route.points.length; i++) {
      var p = route.points[i], q = route.points[(i + 1) % route.points.length];
      var dx = q[0] - p[0], dy = q[1] - p[1];
      var len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len * offset, ny = dx / len * offset;
      if (i === 0) ctx.moveTo(p[0] + nx, p[1] + ny);
      else ctx.lineTo(p[0] + nx, p[1] + ny);
    }
    ctx.closePath(); ctx.stroke();
    ctx.restore();
  }

  function drawStreet(ctx, time) {
    // Kerbs first (under asphalt edge), then bright asphalt.
    strokeRoute(ctx, Track.mainRoute, Track.ROAD_HALF * 2 + 26, "#e63946");
    strokeRoute(ctx, Track.shortRoute, Track.ROAD_HALF * 2 + 26, "#e63946");
    strokeOffset(ctx, Track.mainRoute, Track.ROAD_HALF + 7, 13, "#f7f3e8", [34, 34]);
    strokeOffset(ctx, Track.mainRoute, -Track.ROAD_HALF - 7, 13, "#f7f3e8", [34, 34]);
    strokeOffset(ctx, Track.shortRoute, Track.ROAD_HALF + 7, 13, "#f7f3e8", [34, 34]);
    strokeOffset(ctx, Track.shortRoute, -Track.ROAD_HALF - 7, 13, "#f7f3e8", [34, 34]);
    strokeRoute(ctx, Track.mainRoute, Track.ROAD_HALF * 2, "#4a5070");
    strokeRoute(ctx, Track.shortRoute, Track.ROAD_HALF * 2, "#5c4c2a");
    // The alley surface is golden — the paid cut must read at a glance.
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.lineWidth = Track.ROAD_HALF * 2 - 14;
    ctx.strokeStyle = "rgba(255,183,71,0.20)";
    ctx.beginPath();
    var ap = Track.alleyPoints;
    ctx.moveTo(ap[0][0], ap[0][1]);
    for (var i = 1; i < ap.length; i++) ctx.lineTo(ap[i][0], ap[i][1]);
    ctx.stroke();
    ctx.restore();
    strokeRoute(ctx, Track.mainRoute, 4, "rgba(255,241,214,0.55)", [26, 30]);
    // Start / finish chequer band.
    var p = Track.pointAt(Track.mainRoute, 0);
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.ang);
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 ? "#f8f9fa" : "#14161f";
        ctx.fillRect(-14 + r * 7, -Track.ROAD_HALF + c * (Track.ROAD_HALF * 2 / 8),
          7, Track.ROAD_HALF * 2 / 8);
      }
    }
    ctx.restore();
    drawTollGate(ctx, time);
  }

  // The decision, drawn in the world: a golden toll arch over the alley
  // mouth and a blue hairpin sign over the free loop.
  function drawTollGate(ctx, time) {
    var gate = Track.pointAt(Track.mainRoute, Track.branchDist - 6);
    ctx.save();
    ctx.translate(gate.x, gate.y); ctx.rotate(gate.ang);
    var pulse = 0.75 + Math.sin(time * 4) * 0.25;
    ctx.fillStyle = "rgba(255,183,71," + (0.35 * pulse) + ")";
    ctx.fillRect(-8, -Track.ROAD_HALF, 16, Track.ROAD_HALF * 2);
    ctx.fillStyle = "#8a5a12";
    ctx.fillRect(-9, -Track.ROAD_HALF - 16, 18, 18);
    ctx.fillRect(-9, Track.ROAD_HALF - 2, 18, 18);
    ctx.restore();
    // Sign boards (screen-upright for legibility), offset into the
    // infield so market stalls never cover the decision.
    signBoard(ctx, gate.x - 130, gate.y - 96, "#ffb703", "#3a2403",
      "⬅ TOLL GATE 8¢ −6s", "pay here · press E");
    var hair = Track.pointAt(Track.mainRoute, Track.branchDist + 300);
    signBoard(ctx, hair.x + 96, hair.y - 70, "#4cc9f0", "#06283d",
      "FREE HAIRPIN +6s", "lose time · coins inside");
  }

  function signBoard(ctx, x, y, bg, fg, line1, line2) {
    ctx.save();
    ctx.font = "bold 19px system-ui, sans-serif";
    var w = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 30;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    roundRect(ctx, x - w / 2 + 3, y - 25 + 4, w, 54, 10); ctx.fill();
    ctx.fillStyle = bg;
    roundRect(ctx, x - w / 2, y - 25, w, 54, 10); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = "center";
    ctx.fillText(line1, x, y - 2);
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(line2, x, y + 19);
    ctx.restore();
  }

  function drawStalls(ctx, time) {
    for (var i = 0; i < Track.stalls.length; i++) {
      var s = Track.stalls[i];
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.ang + (s.side > 0 ? Math.PI : 0));
      var w = s.w, h = 52;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      roundRect(ctx, -w / 2 + 4, -h / 2 + 6, w, h, 8); ctx.fill();
      ctx.fillStyle = "hsl(" + s.hue + ",45%,26%)";
      roundRect(ctx, -w / 2, -h / 2, w, h, 8); ctx.fill();
      // Striped awning.
      for (var stripe = 0; stripe < 6; stripe++) {
        ctx.fillStyle = stripe % 2
          ? "hsl(" + s.hue + ",85%,58%)" : "hsl(" + s.hue + ",80%,88%)";
        ctx.fillRect(-w / 2 + stripe * w / 6, -h / 2, w / 6, 20);
      }
      ctx.fillStyle = "#2b1c10";
      ctx.fillRect(-w / 2 + 5, 2, w - 10, h / 2 - 6);
      // Goods dots on the counter.
      for (var gi = 0; gi < 7; gi++) {
        ctx.fillStyle = "hsl(" + ((s.hue + gi * 47) % 360) + ",85%,65%)";
        ctx.beginPath();
        ctx.arc(-w / 2 + 12 + gi * (w - 24) / 6, 12 + (gi % 2) * 7, 4.6, 0, 6.29);
        ctx.fill();
      }
      // (Name board is drawn upright in a second pass below, so every
      // one of the 36 stalls stays countable from any side of the street.)
      // Hanging lanterns, gently swinging.
      for (var li = 0; li < 3; li++) {
        var lx = -w / 2 + 12 + li * (w - 24) / 2;
        var sway = Math.sin(time * 2 + s.seed * 9 + li) * 2.5;
        ctx.strokeStyle = "rgba(255,230,180,0.7)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(lx, -h / 2 + 18); ctx.lineTo(lx + sway, -h / 2 + 27); ctx.stroke();
        ctx.fillStyle = "hsl(" + ((s.hue + 30) % 360) + ",95%,68%)";
        ctx.beginPath(); ctx.ellipse(lx + sway, -h / 2 + 32, 5, 6.5, 0, 0, 6.29); ctx.fill();
      }
      ctx.restore();
    }
    // No stall name boards: awnings + goods read as the market; boards
    // were pure clutter at sheet size (gate verdict, 23 Dec).
  }

  function drawAmbience(ctx, time) {
    var i, l, c;
    for (i = 0; i < Track.crowd.length; i++) {
      c = Track.crowd[i];
      var bob = Math.abs(Math.sin(time * 3.2 + c.ph)) * 3;
      ctx.fillStyle = "hsl(" + c.hue + ",55%,62%)";
      ctx.beginPath(); ctx.arc(c.x, c.y - bob, 4.6, 0, 6.29); ctx.fill();
      ctx.fillStyle = "hsl(" + c.hue + ",45%,38%)";
      ctx.beginPath(); ctx.arc(c.x, c.y - bob + 6, 5.4, 0, 6.29); ctx.fill();
    }
    for (i = 0; i < Track.lanterns.length; i++) {
      l = Track.lanterns[i];
      var flicker = 0.82 + Math.sin(time * 5 + l.ph * 7) * 0.18;
      ctx.save();
      ctx.globalAlpha = flicker;
      var g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.r * 4.2);
      g.addColorStop(0, "hsla(" + l.hue + ",100%,72%,0.55)");
      g.addColorStop(1, "hsla(" + l.hue + ",100%,72%,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(l.x, l.y, l.r * 4.2, 0, 6.29); ctx.fill();
      ctx.fillStyle = "hsl(" + l.hue + ",100%,76%)";
      ctx.beginPath(); ctx.ellipse(l.x, l.y, l.r * 0.72, l.r, 0, 0, 6.29); ctx.fill();
      ctx.restore();
    }
  }

  function drawPickups(ctx, race, time) {
    var i, coin, box, p;
    for (i = 0; i < Track.coins.length; i++) {
      coin = Track.coins[i];
      if (coin.taken > 0) continue;
      p = Track.kartPos(Track.routeFor(coin.route), coin.d, coin.lat);
      var squash = Math.abs(Math.cos(time * 3.4 + coin.spin));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath(); ctx.ellipse(2, 5, 10, 4, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath(); ctx.ellipse(0, 0, 4 + squash * 7, 11, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = "#b8860b"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#8a5a12";
      ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center";
      if (squash > 0.45) ctx.fillText("¢", 0, 4);
      ctx.restore();
    }
    for (i = 0; i < Track.itemBoxes.length; i++) {
      box = Track.itemBoxes[i];
      if (box.cooldown > 0) continue;
      p = Track.kartPos(Track.routeFor(box.route), box.d, box.lat);
      var bobY = Math.sin(time * 2.6 + box.bob) * 4;
      ctx.save();
      ctx.translate(p.x, p.y + bobY);
      ctx.rotate(Math.sin(time * 1.8 + box.bob) * 0.16);
      var g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      g.addColorStop(0, "rgba(76,201,240,0.5)");
      g.addColorStop(1, "rgba(76,201,240,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#123a5c";
      roundRect(ctx, -15, -15, 30, 30, 7); ctx.fill();
      ctx.strokeStyle = "#4cc9f0"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#eaf7ff";
      ctx.font = "bold 21px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("?", 0, 8);
      ctx.restore();
    }
    // Dumpling bombs on the street.
    for (i = 0; i < race.hazards.length; i++) {
      var hz = race.hazards[i];
      p = Track.kartPos(Track.routeFor(hz.route), hz.d, hz.lat);
      ctx.save(); ctx.translate(p.x, p.y);
      ctx.fillStyle = hz.arm > 0 ? "#cbbf9a" : "#fff3d6";
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 11, 0, 0, 6.29); ctx.fill();
      ctx.strokeStyle = "#a98a4b"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -3, 7, Math.PI, 0); ctx.stroke();
      if (hz.arm <= 0 && Math.sin(time * 9 + hz.wobble) > 0.3) {
        ctx.fillStyle = "#ff3b30";
        ctx.beginPath(); ctx.arc(0, -9, 3.4, 0, 6.29); ctx.fill();
      }
      ctx.restore();
    }
    // Firecrackers in flight.
    for (i = 0; i < race.shots.length; i++) {
      var sh = race.shots[i];
      p = Track.kartPos(Track.routeFor(sh.route), sh.d, sh.lat);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
      ctx.fillStyle = "#ff8500";
      roundRect(ctx, -13, -5, 26, 10, 4); ctx.fill();
      ctx.fillStyle = "#ffd23f";
      for (var sp = 0; sp < 6; sp++) {
        ctx.beginPath();
        ctx.arc(-15 - sp * 5, Math.sin(time * 30 + sp * 2) * 6, 3 - sp * 0.35, 0, 6.29);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawKart(ctx, k, time) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.scale(1.5, 1.5); // big readable karts — the racers ARE the scene
    // Shadow + boost flames + drift sparks under the kart.
    ctx.fillStyle = "rgba(20,10,40,0.45)";
    ctx.beginPath(); ctx.ellipse(4, 8, 25, 13, k.ang, 0, 6.29); ctx.fill();
    ctx.rotate(k.ang + (k.spin > 0 ? (1.35 - k.spin) * 9 : k.steerVis * 0.22));
    // Dust plume at speed / drift — motion you can see, not counters.
    if (Math.abs(k.speed) > 70 || k.drifting) {
      ctx.fillStyle = "rgba(255,226,180,0.4)";
      for (var du = 0; du < 4; du++) {
        ctx.beginPath();
        ctx.ellipse(-22 - du * 9, (du % 2 ? 9 : -9) + Math.sin(time * 18 + du + k.idx) * 3,
          7 + du * 2.4, 4.6 + du * 1.4, 0, 0, 6.29);
        ctx.fill();
      }
    }
    if (k.boost > 0) {
      var fl = 26 + Math.sin(time * 42 + k.idx) * 9;
      var fg = ctx.createLinearGradient(-18, 0, -18 - fl, 0);
      fg.addColorStop(0, "rgba(255,214,64,0.95)");
      fg.addColorStop(0.55, "rgba(255,110,40,0.8)");
      fg.addColorStop(1, "rgba(255,60,30,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(-17, -8); ctx.lineTo(-18 - fl, 0); ctx.lineTo(-17, 8);
      ctx.closePath(); ctx.fill();
    }
    if (k.drifting) {
      ctx.fillStyle = k.driftCharge > 0.45 ? "#ffd23f" : "#9be7ff";
      for (var sp = 0; sp < 5; sp++) {
        ctx.beginPath();
        ctx.arc(-16 - sp * 4, (sp % 2 ? 11 : -11) + Math.sin(time * 36 + sp) * 3,
          2.6, 0, 6.29);
        ctx.fill();
      }
    }
    // Wheels.
    ctx.fillStyle = "#14161f";
    [[13, -14], [13, 9], [-15, -15], [-15, 10]].forEach(function (w) {
      roundRect(ctx, w[0], w[1], 11, 6, 2); ctx.fill();
    });
    // Body: nose, cockpit, spoiler — a chunky readable kart.
    ctx.fillStyle = k.color;
    roundRect(ctx, -19, -12, 40, 24, 9); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -8); ctx.lineTo(30, 0); ctx.lineTo(20, 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = k.trim;
    roundRect(ctx, -8, -8, 17, 16, 6); ctx.fill();       // cockpit
    ctx.fillRect(-19, -3, 38, 6);                        // racing stripe
    // Spoiler shape by roster slot: wing / twin fins / tall blade.
    if (k.idx % 3 === 2) {
      ctx.beginPath();
      ctx.moveTo(-23, -15); ctx.lineTo(-15, -6); ctx.lineTo(-23, -2);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-23, 15); ctx.lineTo(-15, 6); ctx.lineTo(-23, 2);
      ctx.closePath(); ctx.fill();
    } else if (k.idx % 3 === 1) {
      roundRect(ctx, -26, -17, 6, 34, 3); ctx.fill();
    } else {
      roundRect(ctx, -23, -14, 7, 28, 3); ctx.fill();
    }
    // Race number on the nose.
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 11px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(String(k.idx + 1), 15, 4);
    ctx.fillStyle = "#ffe8c9";                            // driver helmet
    ctx.beginPath(); ctx.arc(1, 0, 6.4, 0, 6.29); ctx.fill();
    ctx.fillStyle = k.color;
    ctx.beginPath(); ctx.arc(1, 0, 6.4, Math.PI * 0.65, Math.PI * 1.5); ctx.fill();
    if (k.isVex) { // Madame Vex's violet crown of lanterns
      ctx.fillStyle = "#ffe5fa";
      for (var ci = 0; ci < 5; ci++) {
        ctx.beginPath();
        ctx.arc(-4 + ci * 2.6, -8 + Math.abs(ci - 2) * 1.6, 2.1, 0, 6.29);
        ctx.fill();
      }
    }
    ctx.restore();
    // Lantern shield bubble.
    if (k.shield > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,183,71,0.9)";
      ctx.fillStyle = "rgba(255,183,71,0.14)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(k.x, k.y, 34 + Math.sin(time * 6) * 2, 0, 6.29);
      ctx.fill(); ctx.stroke();
      ctx.font = "17px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("🏮", k.x, k.y - 36);
      ctx.restore();
    }
    // Name plate: P1/P2 principals only — six extra tags were a pile.
    if (!k.isPlayer && !k.isVex) return;
    ctx.save();
    ctx.font = "900 16px system-ui, sans-serif";
    var label = k.isVex ? "P" + k.pos + " MADAME VEX" : "P" + k.pos + " YOU";
    var w = ctx.measureText(label).width + 16;
    ctx.fillStyle = k.isPlayer ? "rgba(255,210,63,0.97)"
      : k.isVex ? "rgba(181,23,158,0.96)" : "rgba(10,14,30,0.85)";
    roundRect(ctx, k.x - w / 2, k.y - 66, w, 22, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = k.isPlayer ? "#2a1e03" : "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(label, k.x, k.y - 50);
    if (k.item) {
      ctx.font = "18px system-ui, sans-serif";
      ctx.fillText(global.LAGP.Items.ITEMS[k.item].icon, k.x + w / 2 + 4, k.y - 49);
    }
    ctx.restore();
  }

  // Full world frame. Camera follows the player (or a staged focus).
  function drawWorld(ctx, race, W, H) {
    var focus = race.cameraKart || race.player;
    var zoom = race.zoom || 1;
    var cam = {
      x: focus.x + (race.camOffX || 0) - W / (2 * zoom),
      y: focus.y + (race.camOffY || 0) - H / (2 * zoom)
    };
    drawGround(ctx, { x: cam.x, y: cam.y }, W, H, race.time, zoom);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);
    drawStreet(ctx, race.time);
    drawStalls(ctx, race.time);
    drawAmbience(ctx, race.time);
    drawPickups(ctx, race, race.time);
    var order = race.karts.slice().sort(function (a, b) { return a.y - b.y; });
    for (var i = 0; i < order.length; i++) drawKart(ctx, order[i], race.time);
    // Floating event text (+8 COINS, TOLL PAID, SPUN!).
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (i = 0; i < race.floaters.length; i++) {
      var f = race.floaters[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.ttl));
      ctx.fillStyle = f.color;
      ctx.strokeStyle = "rgba(0,0,0,0.65)"; ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
    ctx.restore();
  }

  // Minimap: whole circuit, alley in gold, karts as coloured dots.
  function drawMinimap(ctx, race, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(8,11,26,0.82)";
    roundRect(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = "rgba(255,214,150,0.5)"; ctx.lineWidth = 2; ctx.stroke();
    var minX = 60, maxX = 1480, minY = 40, maxY = 950;
    function mx(wx) { return x + 12 + (wx - minX) / (maxX - minX) * (w - 24); }
    function my(wy) { return y + 12 + (wy - minY) / (maxY - minY) * (h - 24); }
    function miniPath(points, style, width) {
      ctx.beginPath();
      ctx.moveTo(mx(points[0][0]), my(points[0][1]));
      for (var i = 1; i < points.length; i++) ctx.lineTo(mx(points[i][0]), my(points[i][1]));
      ctx.closePath();
      ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineJoin = "round";
      ctx.stroke();
    }
    miniPath(Track.mainRoute.points, "#8d99c9", 5);
    ctx.beginPath();
    ctx.moveTo(mx(Track.alleyPoints[0][0]), my(Track.alleyPoints[0][1]));
    for (var i = 1; i < Track.alleyPoints.length; i++) {
      ctx.lineTo(mx(Track.alleyPoints[i][0]), my(Track.alleyPoints[i][1]));
    }
    ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 4; ctx.stroke();
    var gate = Track.pointAt(Track.mainRoute, Track.branchDist);
    ctx.fillStyle = "#ffb703";
    ctx.font = "bold 10px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("8¢", mx(gate.x), my(gate.y) - 7);
    for (i = 0; i < race.karts.length; i++) {
      var k = race.karts[i];
      ctx.fillStyle = k.color;
      ctx.strokeStyle = k.isPlayer ? "#ffffff" : "rgba(0,0,0,0.6)";
      ctx.lineWidth = k.isPlayer ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.arc(mx(k.x), my(k.y), k.isPlayer || k.isVex ? 5.5 : 4.2, 0, 6.29);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  global.LAGP = global.LAGP || {};
  global.LAGP.Render = {
    drawWorld: drawWorld, drawMinimap: drawMinimap,
    roundRect: roundRect, signBoard: signBoard
  };
})(typeof window !== "undefined" ? window : globalThis);
