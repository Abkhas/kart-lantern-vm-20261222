// LANTERN ALLEY GP — HUD, in-race hero cover, results.
// Gate lesson (23 Dec): no menu read. The cover IS a race frame —
// perspective street, fork, toll arch, big karts, five text blocks max.
// Race HUD is one bottom strip + two top chips, legible at 384px.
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

  // Rear-view kart for the hero frame: wheels, body, spoiler, helmet.
  function heroKart(ctx, x, y, s, color, trim, label, labelBg, labelFg) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath(); ctx.ellipse(0, 34, 74, 14, 0, 0, 6.29); ctx.fill();
    // exhaust flames
    var fg = ctx.createLinearGradient(0, 18, 0, 62);
    fg.addColorStop(0, "rgba(255,214,64,0.95)");
    fg.addColorStop(1, "rgba(255,60,30,0)");
    ctx.fillStyle = fg;
    [-26, 26].forEach(function (ex) {
      ctx.beginPath();
      ctx.moveTo(ex - 9, 20); ctx.lineTo(ex, 60); ctx.lineTo(ex + 9, 20);
      ctx.closePath(); ctx.fill();
    });
    // wheels
    ctx.fillStyle = "#14161f";
    [[-72, -6], [44, -6], [-64, -34], [40, -34]].forEach(function (w) {
      Render.roundRect(ctx, w[0], w[1], 28, 40, 8); ctx.fill();
      ctx.fillStyle = "#3a4058";
      ctx.beginPath(); ctx.arc(w[0] + 14, w[1] + 20, 8, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#14161f";
    });
    // body: tapered rear deck, narrower at the seat
    ctx.fillStyle = color;
    quad(ctx, [[-62, 26], [62, 26], [48, -30], [-48, -30]], color);
    ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-62, 26); ctx.lineTo(62, 26); ctx.lineTo(48, -30);
    ctx.lineTo(-48, -30); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(-62, 12, 124, 7);
    ctx.fillStyle = trim;
    Render.roundRect(ctx, -30, -54, 60, 30, 12); ctx.fill(); ctx.stroke();
    // spoiler
    ctx.fillStyle = trim;
    Render.roundRect(ctx, -66, -66, 132, 16, 7); ctx.fill(); ctx.stroke();
    ctx.fillRect(-52, -52, 10, 22); ctx.fillRect(42, -52, 10, 22);
    // driver helmet + shoulders
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, -44, 21, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#ffe8c9";
    ctx.beginPath(); ctx.arc(0, -62, 19, 0, 6.29); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, -62, 19, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -62, 19, 0, 6.29); ctx.stroke();
    if (label) {
      ctx.font = "900 19px system-ui, sans-serif";
      var w = ctx.measureText(label).width + 22;
      ctx.fillStyle = labelBg;
      Render.roundRect(ctx, -w / 2, -112, w, 30, 9); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = labelFg; ctx.textAlign = "center";
      ctx.fillText(label, 0, -90);
    }
    ctx.restore();
  }

  function stallRow(ctx, side, time) {
    // Perspective market stalls lining both kerbs, awnings + lanterns.
    for (var i = 0; i < 5; i++) {
      var t = i / 5;
      var y = 560 - t * 300;
      var h = 150 - t * 92;
      var w = 190 - t * 105;
      var x = side < 0 ? -70 + t * 225 : 1024 + 70 - w - t * 225;
      var hue = (i * 67 + (side < 0 ? 18 : 190)) % 360;
      ctx.fillStyle = "hsl(" + hue + ",45%,34%)";
      ctx.fillRect(x, y - h, w, h);
      for (var sIdx = 0; sIdx < 6; sIdx++) {
        ctx.fillStyle = sIdx % 2
          ? "hsl(" + hue + ",85%,58%)" : "hsl(" + hue + ",80%,88%)";
        ctx.fillRect(x + sIdx * w / 6, y - h, w / 6, h * 0.24);
      }
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + 4, w / 2, 9, 0, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#241708";
      ctx.fillRect(x + 8, y - h * 0.62, w - 16, h * 0.5);
      ctx.fillStyle = "#5b3a12";
      ctx.fillRect(x + 4, y - h * 0.72, 7, h * 0.72);
      ctx.fillRect(x + w - 11, y - h * 0.72, 7, h * 0.72);
      for (var g = 0; g < 6; g++) {
        ctx.fillStyle = "hsl(" + ((hue + g * 47) % 360) + ",85%,65%)";
        ctx.beginPath();
        ctx.arc(x + 18 + g * (w - 36) / 5, y - h * 0.34, 5 - t * 2, 0, 6.29);
        ctx.fill();
      }
      var sway = Math.sin(time * 2 + i * 2 + side) * 3;
      ctx.fillStyle = "hsl(" + ((hue + 40) % 360) + ",95%,68%)";
      ctx.beginPath();
      ctx.ellipse(x + w / 2 + sway, y - h - 12, 9 - t * 4, 12 - t * 5, 0, 0, 6.29);
      ctx.fill();
    }
  }

  // --- Cover: mid-race at the fork, lap 2, Vex paying the toll --------
  function drawCover(ctx, race, W, H) {
    var time = race.time;
    ctx.save();
    // Night sky + tower silhouette.
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#1b2350"); sky.addColorStop(0.55, "#33255e");
    sky.addColorStop(1, "#241a3e");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#141b3d";
    ctx.fillRect(792, 96, 86, 210);
    ctx.beginPath();
    ctx.moveTo(782, 96); ctx.lineTo(835, 48); ctx.lineTo(888, 96);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd98a";
    for (var wy = 0; wy < 5; wy++)
      for (var wx = 0; wx < 3; wx++)
        if ((wx + wy) % 2 === 0) ctx.fillRect(806 + wx * 24, 122 + wy * 34, 12, 16);
    // Lantern strings across the street.
    for (var row = 0; row < 3; row++) {
      var ly = 92 + row * 52, sag = 26 - row * 5;
      ctx.strokeStyle = "rgba(255,230,180,0.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, ly);
      ctx.quadraticCurveTo(W / 2, ly + sag * 2, W, ly); ctx.stroke();
      for (var li = 0; li <= 12; li++) {
        var lt = li / 12;
        var lx = lt * W;
        var lyy = ly + sag * 2 * 2 * lt * (1 - lt) + 10;
        ctx.fillStyle = "hsl(" + ((li * 47 + row * 90) % 360) + ",95%,68%)";
        ctx.beginPath(); ctx.ellipse(lx, lyy, 8, 11, 0, 0, 6.29); ctx.fill();
      }
    }
    stallRow(ctx, -1, time);
    stallRow(ctx, 1, time);

    // Street: main road to the fork, golden alley left, hairpin right.
    quad(ctx, [[150, 640], [874, 640], [640, 300], [384, 300]], "#3d4266");
    quad(ctx, [[384, 300], [512, 300], [452, 196], [398, 196]], "#8a6420");
    quad(ctx, [[512, 300], [640, 300], [806, 250], [700, 214]], "#39415f");
    // Kerbs: red/white segments down both main edges.
    for (var kIdx = 0; kIdx < 7; kIdx++) {
      var t0 = kIdx / 7, t1 = (kIdx + 1) / 7;
      var col = kIdx % 2 ? "#f4f1e6" : "#e63946";
      quad(ctx, [
        [150 + 234 * t0, 640 - 340 * t0], [196 + 216 * t0, 640 - 340 * t0],
        [196 + 216 * t1, 640 - 340 * t1], [150 + 234 * t1, 640 - 340 * t1]], col);
      quad(ctx, [
        [874 - 234 * t0, 640 - 340 * t0], [828 - 216 * t0, 640 - 340 * t0],
        [828 - 216 * t1, 640 - 340 * t1], [874 - 234 * t1, 640 - 340 * t1]], col);
    }
    // Centre dashes + coin trail into the alley.
    ctx.fillStyle = "#ffe9bd";
    for (var dIdx = 0; dIdx < 5; dIdx++) {
      var dt2 = dIdx / 5;
      var dw = 16 - dt2 * 10;
      quad(ctx, [
        [512 - dw / 2, 620 - dt2 * 300], [512 + dw / 2, 620 - dt2 * 300],
        [512 + dw / 3, 578 - dt2 * 300], [512 - dw / 3, 578 - dt2 * 300]],
        "#ffe9bd");
    }
    for (var cIdx = 0; cIdx < 6; cIdx++) {
      ctx.fillStyle = "#ffd23f";
      ctx.strokeStyle = "#a86e00"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(452 - cIdx * 4, 292 - cIdx * 17, 10 - cIdx, 0, 6.29);
      ctx.fill(); ctx.stroke();
    }
    // Item boxes on the racing line.
    [[600, 330], [652, 318], [548, 344]].forEach(function (b) {
      ctx.fillStyle = "#4cc9f0";
      Render.roundRect(ctx, b[0] - 17, b[1] - 17, 34, 34, 8); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#06283d"; ctx.textAlign = "center";
      ctx.font = "900 24px system-ui, sans-serif";
      ctx.fillText("?", b[0], b[1] + 9);
    });

    // Toll arch over the alley mouth + hairpin sign: the decision,
    // written on the street itself.
    ctx.fillStyle = "#7a4d00";
    ctx.fillRect(372, 196, 20, 118); ctx.fillRect(478, 196, 20, 118);
    ctx.fillStyle = "#ffb703";
    Render.roundRect(ctx, 338, 138, 196, 66, 12); ctx.fill();
    ctx.strokeStyle = "#7a4d00"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#3a2403"; ctx.textAlign = "center";
    ctx.font = "900 31px system-ui, sans-serif";
    ctx.fillText("PAY 8 COINS", 436, 170);
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText("toll alley −6s", 436, 197);
    ctx.fillStyle = "#123a5c";
    Render.roundRect(ctx, 612, 150, 208, 66, 12); ctx.fill();
    ctx.strokeStyle = "#4cc9f0"; ctx.stroke();
    ctx.fillStyle = "#dff3ff";
    ctx.font = "900 28px system-ui, sans-serif";
    ctx.fillText("FREE HAIRPIN", 716, 181);
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText("around tower +6s", 716, 208);
    ctx.fillStyle = "#5b3a12";
    ctx.fillRect(708, 216, 12, 66);

    // The field, mid-race: Vex P1 at the gate, you P2 armed behind.
    heroKart(ctx, 700, 392, 0.62, "#2ec4b6", "#0b5563", null);
    heroKart(ctx, 330, 386, 0.66, "#ef476f", "#7f1d3d", null);
    heroKart(ctx, 618, 452, 0.92, "#06d6a0", "#065f46", null);
    heroKart(ctx, 812, 468, 0.98, "#ff7b00", "#3d1c00", null);
    heroKart(ctx, 150, 452, 0.88, "#118ab2", "#06283d", null);
    heroKart(ctx, 742, 350, 0.5, "#ffafcc", "#5c1031", null);
    heroKart(ctx, 486, 438, 1.18, "#b5179e", "#5c0a52",
      "P1 MADAME VEX", "rgba(181,23,158,0.97)", "#ffffff");
    heroKart(ctx, 252, 522, 1.42, "#ffd23f", "#b45309",
      "P2 YOU", "rgba(255,210,63,0.97)", "#2a1e03");
    // Consequence floater on Vex's line.
    ctx.save();
    ctx.translate(486, 252); ctx.rotate(-0.04);
    ctx.font = "900 25px system-ui, sans-serif";
    var fw = ctx.measureText("VEX PAYS −6s →").width + 30;
    ctx.fillStyle = "#ffffff";
    Render.roundRect(ctx, -fw / 2, -20, fw, 40, 10); ctx.fill();
    ctx.fillStyle = "#b5179e"; ctx.textAlign = "center";
    ctx.fillText("VEX PAYS −6s →", 0, 9);
    ctx.restore();

    // Top strip: title + honest counts + lap.
    ctx.fillStyle = "#fff3d6"; ctx.fillRect(0, 0, W, 54);
    ctx.fillStyle = "#c1121f"; ctx.textAlign = "left";
    ctx.font = "900 29px system-ui, sans-serif";
    ctx.fillText("LANTERN ALLEY", 16, 38);
    ctx.fillStyle = "#33240a"; ctx.textAlign = "center";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText("12 circuits · 36 shortcuts · 12 karts · 12 items · 4 cups", 590, 36);
    ctx.fillStyle = "#14213d"; ctx.fillRect(W - 138, 0, 138, 54);
    ctx.fillStyle = "#ffd23f"; ctx.textAlign = "center";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText("LAP 2/3", W - 69, 39);

    drawStrip(ctx, race, W, H, {
      pos: "2ND", posSub: "OF 12 KARTS",
      coins: "¢ 9 / 8", coinsSub: "🍜 SOUP 62% · TOLL ARMED",
      item: "🌶 CHILI BOOST", speed: "98"
    });
    ctx.restore();
  }

  // Bottom HUD strip, shared by cover + race: position, purse, item, speed.
  function drawStrip(ctx, race, W, H, v) {
    var y = H - 78;
    ctx.save();
    ctx.fillStyle = "#c1121f"; ctx.fillRect(0, y, 218, 78);
    ctx.fillStyle = "#fff3d6"; ctx.fillRect(218, y, 252, 78);
    ctx.fillStyle = "#ffb703"; ctx.fillRect(470, y, 336, 78);
    ctx.fillStyle = "#14213d"; ctx.fillRect(806, y, W - 806, 78);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 46px system-ui, sans-serif";
    ctx.fillText(v.pos, 18, y + 54);
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.fillText(v.posSub, 122, y + 38);
    ctx.fillStyle = "#3a2403";
    ctx.font = "900 38px system-ui, sans-serif";
    ctx.fillText(v.coins, 238, y + 42);
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.fillText(v.coinsSub, 240, y + 66);
    ctx.fillStyle = "#3a2403";
    ctx.font = "900 27px system-ui, sans-serif";
    ctx.fillText(v.item, 492, y + 50);
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.font = "900 42px system-ui, sans-serif";
    ctx.fillText(v.speed, 914, y + 44);
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.fillStyle = "#bcd0ff";
    ctx.fillText("KM/H", 914, y + 68);
    ctx.restore();
  }

  // --- Race HUD -----------------------------------------------------------
  function drawHud(ctx, race, W, H) {
    var p = race.player;
    var canToll = p.coins >= Track.TOLL_COINS;
    ctx.save();
    // Top-left: lap + clock chip.
    panel(ctx, 14, 12, 196, 62);
    ctx.fillStyle = "#ffd23f"; ctx.textAlign = "left";
    ctx.font = "900 27px system-ui, sans-serif";
    ctx.fillText("LAP " + Math.min(p.lap, Track.TOTAL_LAPS) + "/" + Track.TOTAL_LAPS, 28, 42);
    ctx.fillStyle = "#bcd0ff";
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillText(fmtTime(race.time) + (p.bestLap ? " · best " + fmtTime(p.bestLap) : ""), 28, 65);
    // Top-right: drift gauge chip.
    panel(ctx, W - 224, 12, 210, 62);
    ctx.fillStyle = "#9fb2dd";
    ctx.font = "900 15px system-ui, sans-serif";
    ctx.fillText("DRIFT [SHIFT]", W - 208, 36);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    Render.roundRect(ctx, W - 208, 46, 178, 13, 6); ctx.fill();
    if (p.driftCharge > 0) {
      ctx.fillStyle = p.driftCharge > 0.45 ? "#ffd23f" : "#9be7ff";
      Render.roundRect(ctx, W - 208, 46, 178 * Math.min(1, p.driftCharge / 1.2), 13, 6);
      ctx.fill();
    }
    // Centre banner: one idea, huge.
    if (race.banner && race.banner.ttl > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, race.banner.ttl);
      ctx.textAlign = "center";
      ctx.font = "900 42px system-ui, sans-serif";
      ctx.strokeStyle = "rgba(0,0,0,0.8)"; ctx.lineWidth = 8;
      ctx.strokeText(race.banner.text, W / 2, 122);
      ctx.fillStyle = race.banner.color || "#ffffff";
      ctx.fillText(race.banner.text, W / 2, 122);
      if (race.banner.sub) {
        ctx.font = "900 21px system-ui, sans-serif";
        ctx.strokeText(race.banner.sub, W / 2, 154);
        ctx.fillStyle = "#ffe9bd";
        ctx.fillText(race.banner.sub, W / 2, 154);
      }
      ctx.restore();
    }
    // Toll approach prompt above the strip.
    var toGate = Track.branchDist - p.d;
    if (race.state === "racing" && p.route === "main" && toGate > -10 && toGate < 620) {
      var label = p.tollArmed
        ? "TOLL ARMED — 8 coins at the gate · alley −6s"
        : canToll
          ? "TOLL GATE " + Math.max(0, Math.round(toGate / 10)) + "m — E pays 8, cut −6s"
          : "TOLL GATE " + Math.max(0, Math.round(toGate / 10)) + "m — only " + p.coins +
            " coins: FREE HAIRPIN +6s";
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "900 24px system-ui, sans-serif";
      var w = ctx.measureText(label).width + 48;
      ctx.fillStyle = p.tollArmed || canToll ? "#ffb703" : "#123a5c";
      Render.roundRect(ctx, W / 2 - w / 2, H - 142, w, 50, 12); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = p.tollArmed || canToll ? "#3a2403" : "#ffffff";
      ctx.fillText(label, W / 2, H - 109);
      ctx.restore();
    }
    drawStrip(ctx, race, W, H, {
      pos: ordinal(p.pos), posSub: "OF 12 KARTS",
      coins: "¢ " + p.coins + " / " + Track.TOLL_COINS,
      coinsSub: "🍜 SOUP " + Math.round(race.soup || 0) + "% · " +
        (canToll ? "TOLL READY — E" : "NEED " + (Track.TOLL_COINS - p.coins) + " MORE"),
      item: p.item ? Items.ITEMS[p.item].icon + " " + Items.ITEMS[p.item].name
                   : "? ITEM BOX AHEAD",
      speed: String(Math.round(Math.abs(p.speed) * 0.62))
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

  // --- Results --------------------------------------------------------------
  function drawResults(ctx, race, W, H) {
    ctx.save();
    ctx.fillStyle = "rgba(6,8,20,0.66)";
    ctx.fillRect(0, 0, W, H);
    var pw = 560, ph = 580, px = W / 2 - pw / 2, py = H / 2 - ph / 2;
    panel(ctx, px, py, pw, ph, "rgba(10,13,32,0.96)");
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
