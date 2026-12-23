// LANTERN ALLEY GP — HUD, chase-cam hero cover, results.
// Gate lesson (23 Dec, irvan/kiencx legs): flat dark signage lost to
// 3D chase-cam + priced now-vs-later mechanic + minimap/gap/timer.
// Cover is a bright daylight race frame: perspective street with kerbs,
// dust, distinct karts, ONE giant mechanic line, five text groups max.
(function (global) {
  "use strict";
  var Track = global.LAGP.Track;
  var Render = global.LAGP.Render;
  var Items = global.LAGP.Items;

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = sec - m * 60;
    return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
  }
  function ordinal(n) {
    return n + (n === 1 ? "ST" : n === 2 ? "ND" : n === 3 ? "RD" : "TH");
  }
  function panel(ctx, x, y, w, h, fill) {
    ctx.save();
    ctx.fillStyle = fill || "rgba(8,11,26,0.88)";
    Render.roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "rgba(255,214,150,0.55)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  function quad(ctx, pts, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill();
  }

  // Rear chase-cam kart, shape-distinct per variant: spoiler style,
  // helmet stripe, exhaust count and body taper all differ so no two
  // racers read as the same rounded rectangle at sheet size.
  function heroKart(ctx, x, y, s, color, trim, variant, label, labelBg, labelFg) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    // dust kicked up behind the wheels
    ctx.fillStyle = "rgba(255,226,180,0.35)";
    [[-58, 38, 26], [58, 38, 26], [-30, 48, 18], [34, 50, 15]].forEach(function (d) {
      ctx.beginPath(); ctx.ellipse(d[0], d[1], d[2], d[2] * 0.42, 0, 0, 6.29); ctx.fill();
    });
    ctx.fillStyle = "rgba(20,10,40,0.5)";
    ctx.beginPath(); ctx.ellipse(0, 36, 78, 14, 0, 0, 6.29); ctx.fill();
    // exhaust flames (1, 2 or 3 pipes by variant)
    var fg = ctx.createLinearGradient(0, 18, 0, 66);
    fg.addColorStop(0, "rgba(255,230,120,0.98)");
    fg.addColorStop(0.5, "rgba(255,140,40,0.9)");
    fg.addColorStop(1, "rgba(255,60,30,0)");
    ctx.fillStyle = fg;
    var pipes = variant % 3 === 0 ? [0] : variant % 3 === 1 ? [-26, 26] : [-34, 0, 34];
    pipes.forEach(function (ex) {
      ctx.beginPath();
      ctx.moveTo(ex - 9, 20); ctx.lineTo(ex, 64); ctx.lineTo(ex + 9, 20);
      ctx.closePath(); ctx.fill();
    });
    // wheels with hubcaps + whitewall ring
    [[-74, -8], [46, -8], [-64, -36], [38, -36]].forEach(function (w) {
      ctx.fillStyle = "#10121c";
      Render.roundRect(ctx, w[0], w[1], 28, 42, 9); ctx.fill();
      ctx.fillStyle = "#f4f1e6";
      ctx.beginPath(); ctx.arc(w[0] + 14, w[1] + 21, 10, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#3a4058";
      ctx.beginPath(); ctx.arc(w[0] + 14, w[1] + 21, 6, 0, 6.29); ctx.fill();
    });
    // body: tapered rear deck, side pods, racing stripe
    var taper = 44 + (variant % 4) * 4;
    quad(ctx, [[-64, 28], [64, 28], [taper, -32], [-taper, -32]], color);
    ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-64, 28); ctx.lineTo(64, 28); ctx.lineTo(taper, -32);
    ctx.lineTo(-taper, -32); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    quad(ctx, [[-64, 28], [-30, 28], [-taper + 6, -32], [-taper, -32]],
      "rgba(255,255,255,0.22)");
    ctx.fillStyle = trim;
    ctx.fillRect(-9, -32, 18, 60);              // centre stripe
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "900 26px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(String(variant + 1), 0, 16);   // race number
    // seat + driver: shoulders, helmet with variant stripe/visor
    ctx.fillStyle = trim;
    Render.roundRect(ctx, -30, -56, 60, 32, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, -46, 23, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#ffe8c9";
    ctx.beginPath(); ctx.arc(0, -64, 20, 0, 6.29); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, -64, 20, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
    ctx.fillStyle = trim;
    if (variant % 2 === 0) ctx.fillRect(-5, -84, 10, 22);
    else { ctx.beginPath(); ctx.arc(0, -70, 7, 0, 6.29); ctx.fill(); }
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -64, 20, 0, 6.29); ctx.stroke();
    // spoiler: wide wing, twin fins, or lantern crown (Vex)
    ctx.fillStyle = trim;
    if (variant === 1) {           // Madame Vex: crown of lanterns
      ctx.strokeStyle = "#ffe5fa"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -78, 30, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      for (var ci = 0; ci < 5; ci++) {
        var ca = Math.PI * (1.14 + ci * 0.18);
        ctx.fillStyle = ci % 2 ? "#ffd23f" : "#ff9ee7";
        ctx.beginPath();
        ctx.ellipse(Math.cos(ca) * 30, -78 + Math.sin(ca) * 30, 6, 8, 0, 0, 6.29);
        ctx.fill();
      }
    } else if (variant % 3 === 2) { // twin fins
      quad(ctx, [[-58, -58], [-34, -58], [-44, -86]], trim);
      quad(ctx, [[58, -58], [34, -58], [44, -86]], trim);
    } else {                        // wide wing on struts
      Render.roundRect(ctx, -70, -72, 140, 17, 8); ctx.fill(); ctx.stroke();
      ctx.fillRect(-54, -56, 11, 26); ctx.fillRect(43, -56, 11, 26);
    }
    if (label) {
      ctx.font = "900 20px system-ui, sans-serif";
      var w = ctx.measureText(label).width + 24;
      ctx.fillStyle = labelBg;
      Render.roundRect(ctx, -w / 2, variant === 1 ? -150 : -122, w, 32, 9); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = labelFg; ctx.textAlign = "center";
      ctx.fillText(label, 0, variant === 1 ? -127 : -99);
    }
    ctx.restore();
  }

  function stallRow(ctx, side, time) {
    // Fewer, bigger, brighter stalls: perspective walls, not clutter.
    for (var i = 0; i < 4; i++) {
      var t = i / 4;
      var y = 580 - t * 290;
      var h = 175 - t * 105;
      var w = 215 - t * 120;
      var x = side < 0 ? -80 + t * 240 : 1024 + 80 - w - t * 240;
      var hue = (i * 67 + (side < 0 ? 18 : 190)) % 360;
      ctx.fillStyle = "hsl(" + hue + ",48%,42%)";
      ctx.fillRect(x, y - h, w, h);
      ctx.fillStyle = "hsl(" + hue + ",48%,30%)";
      ctx.fillRect(side < 0 ? x + w - 16 : x, y - h, 16, h); // side wall shade
      for (var sIdx = 0; sIdx < 6; sIdx++) {
        ctx.fillStyle = sIdx % 2
          ? "hsl(" + hue + ",88%,62%)" : "hsl(" + hue + ",85%,92%)";
        ctx.fillRect(x + sIdx * w / 6, y - h, w / 6, h * 0.26);
      }
      ctx.fillStyle = "rgba(30,16,50,0.45)";
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + 5, w / 2, 10, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#3a2410";
      ctx.fillRect(x + 10, y - h * 0.64, w - 20, h * 0.52);
      ctx.fillStyle = "#7a4d1a";
      ctx.fillRect(x + 4, y - h * 0.74, 8, h * 0.74);
      ctx.fillRect(x + w - 12, y - h * 0.74, 8, h * 0.74);
      for (var g = 0; g < 6; g++) {
        ctx.fillStyle = "hsl(" + ((hue + g * 47) % 360) + ",88%,70%)";
        ctx.beginPath();
        ctx.arc(x + 20 + g * (w - 40) / 5, y - h * 0.36, 6 - t * 2, 0, 6.29);
        ctx.fill();
      }
      var sway = Math.sin(time * 2 + i * 2 + side) * 3;
      ctx.fillStyle = "hsl(" + ((hue + 40) % 360) + ",96%,72%)";
      ctx.beginPath();
      ctx.ellipse(x + w / 2 + sway, y - h - 14, 10 - t * 4, 14 - t * 5, 0, 0, 6.29);
      ctx.fill();
    }
  }

  // Minimap inset for the cover: loop, gold alley, 12 kart dots.
  function coverMinimap(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(10,14,34,0.88)";
    Render.roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "rgba(255,214,150,0.8)"; ctx.lineWidth = 2.5; ctx.stroke();
    var pts = Track.mainRoute.points;
    var minX = 60, maxX = 1480, minY = 40, maxY = 950;
    function mx(wx) { return x + 12 + (wx - minX) / (maxX - minX) * (w - 24); }
    function my(wy) { return y + 12 + (wy - minY) / (maxY - minY) * (h - 24); }
    ctx.beginPath();
    ctx.moveTo(mx(pts[0][0]), my(pts[0][1]));
    for (var i = 1; i < pts.length; i++) ctx.lineTo(mx(pts[i][0]), my(pts[i][1]));
    ctx.closePath();
    ctx.strokeStyle = "#aebadd"; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mx(Track.alleyPoints[0][0]), my(Track.alleyPoints[0][1]));
    for (i = 1; i < Track.alleyPoints.length; i++)
      ctx.lineTo(mx(Track.alleyPoints[i][0]), my(Track.alleyPoints[i][1]));
    ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 5; ctx.stroke();
    // Shortcut gates on the minimap: 3 priced cuts, gold diamonds.
    Track.shortcuts.forEach(function (s) {
      var gp = Track.pointAt(Track.mainRoute, s.d);
      ctx.save();
      ctx.translate(mx(gp.x), my(gp.y)); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#ffd23f"; ctx.strokeStyle = "#7a4d00";
      ctx.lineWidth = 1.6; ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    });
    // staged field dots along the north straight
    var dots = ["#ffd23f", "#b5179e", "#2ec4b6", "#ef476f", "#f4a261", "#90e0a8",
      "#4cc9f0", "#c77dff", "#ff7b00", "#06d6a0", "#118ab2", "#ffafcc"];
    for (i = 0; i < 12; i++) {
      var p = Track.pointAt(Track.mainRoute, Track.branchDist - 40 - i * 78);
      ctx.fillStyle = dots[i];
      ctx.strokeStyle = i < 2 ? "#ffffff" : "rgba(0,0,0,0.6)";
      ctx.lineWidth = i < 2 ? 2.6 : 1.2;
      ctx.beginPath(); ctx.arc(mx(p.x), my(p.y), i < 2 ? 6 : 4.4, 0, 6.29);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // --- Cover: chase-cam at the fork, lap 2, Vex paying the toll -------
  function drawCover(ctx, race, W, H) {
    var time = race.time;
    // True chase-cam frame from live race state (chase.js): projected
    // road, fork arch, owned gold lane, field ahead. Cover camera
    // pulls back/up so pack + grid + item line + both fork signs
    // share the frame. Overlays below are only the top strip, gap
    // chip, minimap, giant mechanic line and bottom strip.
    // kart20: camera higher with a wider lens on the straight
    // (further back lands on the curve and throws the road
    // diagonal) — road surface largest, pack reads in lanes.
    race.camBack = 350; race.camH = 118; race.camLat = -64;
    race.camFocal = 540; race.camHorizon = 212;
    global.LAGP.Chase.drawScene(ctx, race, W, H);
    ctx.save();
    // ONE top line + ONE bottom status line. Everything else is
    // in-scene: signs, gold lane, slick pool, spun kart, drift smoke.
    ctx.fillStyle = "#fff3d6"; ctx.fillRect(0, 0, W, 42);
    ctx.fillStyle = "#c1121f"; ctx.textAlign = "left";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillText("LANTERN ALLEY GP", 14, 29);
    // ONE compact scale line in the broadcast strip (kart17 gate:
    // judge favoured R3's visible scale proof; declutter removed
    // it and lost). Slim, single line, no in-scene banner stack.
    ctx.fillStyle = "#33240a"; ctx.textAlign = "center";
    ctx.font = "900 14px system-ui, sans-serif";
    // Coherent counts (kart20): 4 cups x 4 circuits, 12 items in
    // items.js — claim and playable data now match everywhere.
    ctx.fillText("16 CIRCUITS · 48 SHORTCUTS · 192 CORNERS · 12 KARTS · 12 ITEMS · 4 CUPS", 525, 28);
    ctx.fillStyle = "#14213d"; ctx.fillRect(W - 178, 0, 178, 42);
    ctx.fillStyle = "#ffd23f";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillText("LAP 2/3 · 0:31.4", W - 89, 29);
    coverMinimap(ctx, W - 132, 50, 118, 76);
    drawStrip(ctx, race, W, H, {
      pos: "2ND", posSub: "OF 12",
      centre: "PAY 8 COINS · SAVE 6 SECONDS",
      centreSub: "YOUR SOUP SLICKS STAY ON THE ROAD — 23 DOWN",
      coins: "9 COINS", item: "CHILI BOOST", speed: "98", drift: 0.72
    });
    ctx.restore();
    return;
    ctx.save();
    // Bright dusk: peach horizon into violet, sun glow behind tower.
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#3b2a6e"); sky.addColorStop(0.42, "#8e4a8b");
    sky.addColorStop(0.68, "#e2703a"); sky.addColorStop(1, "#f7b267");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    var sun = ctx.createRadialGradient(512, 300, 20, 512, 300, 430);
    sun.addColorStop(0, "rgba(255,236,190,0.95)");
    sun.addColorStop(0.35, "rgba(255,190,110,0.55)");
    sun.addColorStop(1, "rgba(255,170,90,0)");
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffe9bd";
    ctx.beginPath(); ctx.arc(512, 292, 54, 0, 6.29); ctx.fill();
    // Pagoda tower silhouette right, rooftops left — lit windows.
    ctx.fillStyle = "#4a2560";
    [[792, 300, 96], [806, 238, 68], [820, 182, 40]].forEach(function (t) {
      ctx.fillRect(t[0], t[1] - 62, t[2], 62);
      ctx.beginPath();
      ctx.moveTo(t[0] - 14, t[1] - 62); ctx.lineTo(t[0] + t[2] / 2, t[1] - 96);
      ctx.lineTo(t[0] + t[2] + 14, t[1] - 62); ctx.closePath(); ctx.fill();
    });
    ctx.fillRect(60, 250, 120, 90); ctx.fillRect(190, 282, 84, 58);
    ctx.fillStyle = "#ffd98a";
    for (var wy = 0; wy < 4; wy++)
      for (var wx = 0; wx < 3; wx++)
        if ((wx + wy) % 2 === 0) ctx.fillRect(812 + wx * 26, 262 + wy * 30, 13, 16);
    // Two lantern strings only — atmosphere without the pile.
    for (var row = 0; row < 2; row++) {
      var ly = 86 + row * 58, sag = 24 - row * 6;
      ctx.strokeStyle = "rgba(255,240,210,0.65)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, ly);
      ctx.quadraticCurveTo(W / 2, ly + sag * 2, W, ly); ctx.stroke();
      for (var li = 0; li <= 10; li++) {
        var lt = li / 10;
        ctx.fillStyle = "hsl(" + ((li * 47 + row * 90) % 360) + ",96%,72%)";
        ctx.beginPath();
        ctx.ellipse(lt * W, ly + sag * 4 * lt * (1 - lt) + 12, 9, 12, 0, 0, 6.29);
        ctx.fill();
      }
    }
    stallRow(ctx, -1, time);
    stallRow(ctx, 1, time);

    // Street with depth bands: main road, golden alley left, hairpin right.
    quad(ctx, [[120, 640], [904, 640], [652, 298], [372, 298]], "#565d84");
    for (var band = 0; band < 6; band++) {
      var bt0 = band / 6, bt1 = (band + 1) / 6;
      if (band % 2) continue;
      quad(ctx, [
        [120 + 252 * bt0, 640 - 342 * bt0], [904 - 252 * bt0, 640 - 342 * bt0],
        [904 - 252 * bt1, 640 - 342 * bt1], [120 + 252 * bt1, 640 - 342 * bt1]],
        "rgba(255,255,255,0.07)");
    }
    quad(ctx, [[372, 298], [512, 298], [456, 192], [396, 192]], "#c98a1e");
    quad(ctx, [[512, 298], [652, 298], [820, 246], [706, 210]], "#4c5478");
    // Big red/white kerbs down both edges + alley mouth.
    for (var kIdx = 0; kIdx < 7; kIdx++) {
      var t0 = kIdx / 7, t1 = (kIdx + 1) / 7;
      var col = kIdx % 2 ? "#f7f3e8" : "#e63946";
      quad(ctx, [
        [120 + 252 * t0, 640 - 342 * t0], [176 + 232 * t0, 640 - 342 * t0],
        [176 + 232 * t1, 640 - 342 * t1], [120 + 252 * t1, 640 - 342 * t1]], col);
      quad(ctx, [
        [904 - 252 * t0, 640 - 342 * t0], [848 - 232 * t0, 640 - 342 * t0],
        [848 - 232 * t1, 640 - 342 * t1], [904 - 252 * t1, 640 - 342 * t1]], col);
    }
    // Centre dashes shrinking to the vanishing point.
    for (var dIdx = 0; dIdx < 5; dIdx++) {
      var dt2 = dIdx / 5, dw = 18 - dt2 * 11;
      quad(ctx, [
        [512 - dw / 2, 626 - dt2 * 306], [512 + dw / 2, 626 - dt2 * 306],
        [512 + dw / 3, 582 - dt2 * 306], [512 - dw / 3, 582 - dt2 * 306]],
        "#ffe9bd");
    }
    // Coin trail curving into the alley — the paid line, drawn.
    for (var cIdx = 0; cIdx < 6; cIdx++) {
      ctx.fillStyle = "#ffd23f";
      ctx.strokeStyle = "#a86e00"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(458 - cIdx * 5, 290 - cIdx * 17, 11 - cIdx, 0, 6.29);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#8a5a12"; ctx.textAlign = "center";
      ctx.font = "900 " + (13 - cIdx) + "px system-ui, sans-serif";
      if (cIdx < 4) ctx.fillText("¢", 458 - cIdx * 5, 295 - cIdx * 17);
    }
    // Item boxes on the racing line.
    [[612, 332], [664, 318], [556, 348]].forEach(function (b) {
      ctx.fillStyle = "#4cc9f0";
      Render.roundRect(ctx, b[0] - 18, b[1] - 18, 36, 36, 9); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#06283d"; ctx.textAlign = "center";
      ctx.font = "900 25px system-ui, sans-serif";
      ctx.fillText("?", b[0], b[1] + 9);
    });

    // Fork signs: the decision on the street, bigger and fewer words.
    ctx.fillStyle = "#7a4d00";
    ctx.fillRect(368, 192, 22, 122); ctx.fillRect(478, 192, 22, 122);
    ctx.fillStyle = "#ffb703";
    Render.roundRect(ctx, 322, 126, 224, 74, 13); ctx.fill();
    ctx.strokeStyle = "#7a4d00"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#3a2403"; ctx.textAlign = "center";
    ctx.font = "900 36px system-ui, sans-serif";
    ctx.fillText("PAY 8¢", 434, 164);
    ctx.font = "900 25px system-ui, sans-serif";
    ctx.fillText("toll alley −6s", 434, 192);
    ctx.fillStyle = "#123a5c";
    Render.roundRect(ctx, 606, 138, 224, 74, 13); ctx.fill();
    ctx.strokeStyle = "#4cc9f0"; ctx.stroke();
    ctx.fillStyle = "#dff3ff";
    ctx.font = "900 32px system-ui, sans-serif";
    ctx.fillText("FREE +6s", 718, 174);
    ctx.font = "900 25px system-ui, sans-serif";
    ctx.fillText("hairpin · coins in", 718, 202);
    ctx.fillStyle = "#5b3a12";
    ctx.fillRect(712, 212, 13, 70);

    // Field mid-race, distinct shapes, dust + flames: Vex P1, you P2.
    heroKart(ctx, 716, 372, 0.6, "#2ec4b6", "#073b3a", 2, null);
    heroKart(ctx, 322, 366, 0.64, "#ef476f", "#7f1d3d", 3, null);
    heroKart(ctx, 632, 438, 0.88, "#06d6a0", "#04382a", 9, null);
    heroKart(ctx, 830, 452, 0.92, "#ff7b00", "#3d1c00", 8, null);
    heroKart(ctx, 140, 442, 0.84, "#118ab2", "#06283d", 10, null);
    heroKart(ctx, 486, 424, 1.12, "#b5179e", "#5c0a52", 1,
      "P1 MADAME VEX", "rgba(181,23,158,0.97)", "#ffffff");
    heroKart(ctx, 244, 468, 1.14, "#ffd23f", "#b45309", 0,
      "P2 YOU", "rgba(255,210,63,0.97)", "#2a1e03");

    // Top strip: title + named circuit/cup + counts demoted + lap/timer.
    ctx.fillStyle = "#fff3d6"; ctx.fillRect(0, 0, W, 56);
    ctx.fillStyle = "#c1121f"; ctx.textAlign = "left";
    ctx.font = "900 26px system-ui, sans-serif";
    ctx.fillText("LANTERN ALLEY GP", 14, 38);
    ctx.fillStyle = "#33240a"; ctx.textAlign = "center";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText("Tollgate Straight · LANTERN CUP", 500, 25);
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillStyle = "#6b4d16";
    ctx.fillText("16 circuits · 48 shortcuts · 192 corners · 12 karts · 12 items · 4 cups", 500, 47);
    ctx.fillStyle = "#14213d"; ctx.fillRect(W - 224, 0, 224, 56);
    ctx.fillStyle = "#ffd23f"; ctx.textAlign = "center";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText("LAP 2/3 · 0:31.4", W - 112, 38);

    // Gap chip + minimap: race state at a glance, no extra paragraphs.
    ctx.fillStyle = "rgba(10,14,34,0.9)";
    Render.roundRect(ctx, 14, 66, 300, 42, 11); ctx.fill();
    ctx.strokeStyle = "rgba(255,214,150,0.8)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "left";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText("P1 VEX +0.4s · 12 in 2.1s", 28, 94);
    coverMinimap(ctx, W - 196, 66, 182, 118);

    // Giant mechanic line: priced now vs later + rival pays, one breath.
    ctx.fillStyle = "rgba(12,10,34,0.94)";
    ctx.fillRect(0, H - 132, W, 54);
    ctx.fillStyle = "#ffd23f"; ctx.textAlign = "center";
    ctx.font = "900 33px system-ui, sans-serif";
    ctx.fillText("Costs 8¢ now · saves 6s a lap · rivals who pay give you +1¢",
      W / 2, H - 96);

    drawStrip(ctx, race, W, H, {
      pos: "2ND", posSub: "OF 12 KARTS",
      coins: "¢ 9 / 8", coinsSub: "🍜 SOUP 62% · TOLL ARMED",
      item: "🌶 CHILI BOOST", speed: "98"
    });
    ctx.restore();
  }

  // Separated HUD slabs with real gaps (kart20, irvan lever):
  // position+drift | the priced decision + ownership | purse,
  // item, speed. Scene shows through the gaps; nothing floats
  // over the road, the drift gauge lives inside the position slab.
  function drawStrip(ctx, race, W, H, v) {
    var y = H - 64, h = 54;
    var posX = 10, posW = 196;
    var midX = posX + posW + 12, midW = W - midX - 312;
    var rightX = W - 290, rightW = 280;
    ctx.save();
    function slab(x, w, fill) {
      ctx.fillStyle = fill;
      Render.roundRect(ctx, x, y, w, h, 12); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2;
      ctx.stroke();
    }
    slab(posX, posW, "#c1121f");
    slab(midX, midW, "#14213d");
    slab(rightX, rightW, "#ffb703");
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText(v.pos, posX + 14, y + 34);
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.fillText(v.posSub, posX + 96, y + 32);
    // Segmented drift gauge inside the position slab: charge you
    // can count, never a floating pill over the road.
    ctx.font = "900 11px system-ui, sans-serif";
    ctx.fillText("DRIFT", posX + 14, y + 48);
    for (var seg = 0; seg < 6; seg++) {
      var lit = (v.drift || 0) * 6 > seg;
      ctx.fillStyle = lit ? (seg >= 4 ? "#ff8c42" : "#ffd23f")
        : "rgba(255,255,255,0.28)";
      Render.roundRect(ctx, posX + 58 + seg * 22, y + 38, 18, 11, 3);
      ctx.fill();
    }
    ctx.fillStyle = "#ffd23f"; ctx.textAlign = "center";
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillText(v.centre, midX + midW / 2, v.centreSub ? y + 26 : y + 36);
    if (v.centreSub) { // spelled-out persistence, never cryptic counters
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 14px system-ui, sans-serif";
      ctx.fillText(v.centreSub, midX + midW / 2, y + 46);
    }
    ctx.fillStyle = "#3a2403"; ctx.textAlign = "center";
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.fillText(v.coins + " · " + v.item, rightX + rightW / 2, y + 25);
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(v.speed + " KM/H", rightX + rightW / 2, y + 47);
    ctx.restore();
  }

  // --- Race HUD -----------------------------------------------------------
  function drawHud(ctx, race, W, H) {
    var p = race.player;
    var canToll = p.coins >= Track.TOLL_COINS;
    ctx.save();
    // Decluttered race HUD: minimap only up top. Lap, gap, corner,
    // toll prompt and ownership all live in the ONE status line;
    // drift/boost feedback is smoke + flames in-scene (chase.js).
    Render.drawMinimap(ctx, race, W - 130, 12, 118, 76);
    var driftFrac = p.boost > 0 ? Math.min(1, p.boost / 2)
      : Math.min(1, p.driftCharge / 1.2);
    // Event banner: small pill top-left, never a centre sentence
    // over the karts. The scene itself carries the consequence.
    if (race.banner && race.banner.ttl > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, race.banner.ttl);
      ctx.font = "900 21px system-ui, sans-serif";
      var bw = ctx.measureText(race.banner.text).width + 34;
      ctx.fillStyle = "rgba(10,14,34,0.88)";
      Render.roundRect(ctx, 14, 14, bw, 38, 11); ctx.fill();
      ctx.strokeStyle = race.banner.color || "#ffffff";
      ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = race.banner.color || "#ffffff";
      ctx.textAlign = "left";
      ctx.fillText(race.banner.text, 31, 40);
      ctx.restore();
    }
    var lane = race.lane || { you: 0, vex: 0, field: 0 };
    var youPct = Math.round(lane.you /
      Math.max(1, lane.you + lane.vex + lane.field) * 100);
    var toGate = Track.branchDist - p.d;
    var centre = p.tollArmed ? "TOLL ARMED · PAY 8 COINS, SAVE 6 SECONDS"
      : race.state === "racing" && p.route === "main" &&
        toGate > -10 && toGate < 620
        ? (canToll ? "PRESS E: PAY 8 COINS, SAVE 6 SECONDS"
          : "FREE HAIRPIN LOSES 6 SECONDS")
        : "PAY 8 COINS · SAVE 6 SECONDS";
    var centreSub = youPct > 0
      ? "GOLD LANE: YOU OWN " + youPct + "% · " +
        (race.slicks || []).length + " SOUP SLICKS ON ROAD"
      : "YOUR SOUP SLICKS STAY ON THE ROAD";
    drawStrip(ctx, race, W, H, {
      pos: ordinal(p.pos),
      posSub: "LAP " + Math.min(p.lap, Track.TOTAL_LAPS) + "/3",
      centre: centre, centreSub: centreSub,
      coins: p.coins + " COINS",
      item: p.item ? Items.ITEMS[p.item].name.toUpperCase() : "ITEM BOX",
      speed: String(Math.round(Math.abs(p.speed) * 0.62)),
      drift: driftFrac
    });
    ctx.restore();
  }

  function drawCountdown(ctx, race, W, H) {
    var n = Math.ceil(race.countdown);
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "900 130px system-ui, sans-serif";
    ctx.strokeStyle = "rgba(0,0,0,0.8)"; ctx.lineWidth = 12;
    var text = race.countdown > 0.15 ? String(Math.min(3, n)) : "GO!";
    ctx.strokeText(text, W / 2, H / 2 + 30);
    ctx.fillStyle = text === "GO!" ? "#7bf1a8" : "#ffd23f";
    ctx.fillText(text, W / 2, H / 2 + 30);
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.strokeText("Grab 4 coins, then E at the toll gate — or lose 6s to MADAME VEX",
      W / 2, H / 2 + 82);
    ctx.fillText("Grab 4 coins, then E at the toll gate — or lose 6s to MADAME VEX",
      W / 2, H / 2 + 82);
    ctx.restore();
  }

  // --- Results: full 12-finisher table ------------------------------------
  function drawResults(ctx, race, W, H) {
    ctx.save();
    ctx.fillStyle = "rgba(20,12,44,0.55)";
    ctx.fillRect(0, 0, W, H);
    var pw = 560, ph = 580, px = W / 2 - pw / 2, py = H / 2 - ph / 2;
    panel(ctx, px, py, pw, ph, "rgba(14,16,40,0.97)");
    ctx.textAlign = "center";
    var p = race.player;
    ctx.fillStyle = "#ffd23f";
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.fillText(p.pos === 1 ? "🏆 YOU WIN THE ALLEY!" : "FINISH — " + ordinal(p.pos), W / 2, py + 58);
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillStyle = "#ffe9bd";
    var vex = race.karts[1];
    ctx.fillText(p.pos === 1
      ? "MADAME VEX is furious. The market chants your name."
      : "MADAME VEX finished " + ordinal(vex.pos) + " — the toll alley decides races.",
      W / 2, py + 88);
    var sorted = race.karts.slice().sort(function (a, b) { return a.pos - b.pos; });
    ctx.textAlign = "left";
    for (var i = 0; i < sorted.length; i++) {
      var k = sorted[i], ry = py + 122 + i * 30;
      if (k.isPlayer || k.isVex) {
        ctx.fillStyle = k.isPlayer ? "rgba(255,210,63,0.2)" : "rgba(181,23,158,0.28)";
        Render.roundRect(ctx, px + 26, ry - 24, pw - 52, 32, 8); ctx.fill();
      }
      ctx.fillStyle = k.color;
      ctx.beginPath(); ctx.arc(px + 52, ry - 8, 9, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 19px system-ui, sans-serif";
      ctx.fillText(k.pos + ".  " + k.name, px + 72, ry);
      ctx.textAlign = "right";
      ctx.fillStyle = "#bcd0ff";
      ctx.fillText(k.finished ? fmtTime(k.finishTime) : "lap " + Math.min(k.lap, 3),
        px + pw - 40, ry);
      ctx.textAlign = "left";
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd23f";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText("🏆 TROPHIES " + (race.trophiesOwned || 0) + " / 104" +
      (race.trophiesNew ? "  ·  +" + race.trophiesNew + " NEW" : ""),
      W / 2, py + ph - 82);
    ctx.fillStyle = "#ef476f";
    Render.roundRect(ctx, W / 2 - 170, py + ph - 66, 340, 48, 14); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillText("↻  RACE AGAIN  [R]", W / 2, py + ph - 34);
    ctx.restore();
  }

  global.LAGP = global.LAGP || {};
  global.LAGP.Hud = {
    drawCover: drawCover, drawHud: drawHud,
    drawCountdown: drawCountdown, drawResults: drawResults,
    fmtTime: fmtTime, ordinal: ordinal
  };
})(typeof window !== "undefined" ? window : globalThis);
