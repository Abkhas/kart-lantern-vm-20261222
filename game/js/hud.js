// LANTERN ALLEY GP — HUD, cover decision screen, standings, results.
// Rule for every panel: the toll decision and Madame Vex stay readable
// at 384px wide, so type is big, blocks are few, contrast is hard.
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

  function panel(ctx, x, y, w, h, fill) {
    ctx.save();
    ctx.fillStyle = fill || "rgba(8,11,26,0.84)";
    Render.roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "rgba(255,214,150,0.55)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // --- Cover / decision scene -------------------------------------------
  // Drawn over the live grid scene: title, the 8-coin decision banner,
  // Madame Vex, the rule counts, controls, and a big start button.
  function drawCover(ctx, race, W, H) {
    ctx.save();
    var shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(6,8,20,0.62)");
    shade.addColorStop(0.55, "rgba(6,8,20,0.30)");
    shade.addColorStop(1, "rgba(6,8,20,0.72)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd23f";
    ctx.strokeStyle = "rgba(0,0,0,0.7)"; ctx.lineWidth = 7;
    ctx.font = "900 64px system-ui, sans-serif";
    ctx.strokeText("LANTERN ALLEY GP", W / 2, 78);
    ctx.fillText("LANTERN ALLEY GP", W / 2, 78);
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillStyle = "#ffe9bd";
    ctx.fillText("Night-market street circuit · beat MADAME VEX over 3 laps", W / 2, 108);

    // The decision banner: two priced options, side by side.
    var bw = 400, bh = 104, by = 128;
    // Gold toll option.
    ctx.fillStyle = "#ffb703";
    Render.roundRect(ctx, W / 2 - bw - 12, by, bw, bh, 16); ctx.fill();
    ctx.strokeStyle = "#7a4d00"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#3a2403";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.fillText("PAY 8 COINS", W / 2 - bw / 2 - 12, by + 42);
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("toll-alley cut  −6s", W / 2 - bw / 2 - 12, by + 76);
    // Blue hairpin option.
    ctx.fillStyle = "#123a5c";
    Render.roundRect(ctx, W / 2 + 12, by, bw, bh, 16); ctx.fill();
    ctx.strokeStyle = "#4cc9f0"; ctx.stroke();
    ctx.fillStyle = "#dff3ff";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.fillText("FREE HAIRPIN", W / 2 + bw / 2 + 12, by + 42);
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("around the tower  +6s", W / 2 + bw / 2 + 12, by + 76);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(W / 2, by + bh / 2, 25, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#14161f";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText("VS", W / 2, by + bh / 2 + 7);

    // Rule panel with the real counts.
    panel(ctx, W / 2 - 330, by + bh + 16, 660, 58);
    ctx.fillStyle = "#fff3d6";
    ctx.font = "bold 21px system-ui, sans-serif";
    ctx.fillText("8 karts · 3 laps · 24 item boxes · 72 coins · 36 night-market stalls",
      W / 2, by + bh + 52);
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillStyle = "#ffb3e6";
    ctx.fillText("MADAME VEX tolls the alley every lap. You start with 4 coins — grab 4 more or eat the hairpin.",
      W / 2, by + bh + 96);

    // Start button (also Enter / click anywhere).
    var pulse = 1 + Math.sin(race.time * 4) * 0.02;
    ctx.save();
    ctx.translate(W / 2, H - 108); ctx.scale(pulse, pulse);
    ctx.fillStyle = "#ef476f";
    Render.roundRect(ctx, -190, -34, 380, 68, 18); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText("▶  START RACE", 0, 11);
    ctx.restore();

    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillStyle = "#e8ecff";
    ctx.fillText("Drive ↑↓←→ / WASD · E = arm toll alley · SPACE = item · SHIFT = drift · R = restart",
      W / 2, H - 28);
    ctx.restore();
  }

  // --- Race HUD -----------------------------------------------------------
  function drawHud(ctx, race, W, H) {
    var p = race.player;
    ctx.save();
    ctx.textAlign = "left";

    // Top-left: position + lap, big.
    panel(ctx, 14, 12, 210, 92);
    ctx.fillStyle = "#ffd23f";
    ctx.font = "900 40px system-ui, sans-serif";
    ctx.fillText(ordinal(p.pos), 26, 60);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText("LAP " + Math.min(p.lap, Track.TOTAL_LAPS) + "/" + Track.TOTAL_LAPS, 124, 44);
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillStyle = "#bcd0ff";
    ctx.fillText(fmtTime(race.time), 124, 70);
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(p.bestLap ? "best " + fmtTime(p.bestLap) : "of 8 karts", 28, 94);

    // Top-centre: coin purse vs toll price — the decision meter.
    var canToll = p.coins >= Track.TOLL_COINS;
    panel(ctx, W / 2 - 168, 12, 336, 64,
      canToll ? "rgba(90,58,4,0.9)" : "rgba(8,11,26,0.84)");
    ctx.textAlign = "center";
    ctx.fillStyle = canToll ? "#ffd23f" : "#e8ecff";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText("¢ " + p.coins + " / " + Track.TOLL_COINS + " COINS", W / 2, 44);
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillStyle = canToll ? "#ffe9bd" : "#9fb2dd";
    ctx.fillText(canToll ? "toll alley affordable — press E at the gate"
                         : "need " + (Track.TOLL_COINS - p.coins) + " more for the toll alley",
      W / 2, 66);
    ctx.textAlign = "left";

    // Top-right: standings, all 8, Vex highlighted.
    var sx = W - 224, sy = 12;
    panel(ctx, sx, sy, 210, 30 + race.karts.length * 24);
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillStyle = "#ffe9bd";
    ctx.fillText("STANDINGS", sx + 14, sy + 21);
    var sorted = race.karts.slice().sort(function (a, b) { return a.pos - b.pos; });
    for (var i = 0; i < sorted.length; i++) {
      var k = sorted[i], ry = sy + 46 + i * 24;
      if (k.isPlayer || k.isVex) {
        ctx.fillStyle = k.isPlayer ? "rgba(255,210,63,0.22)" : "rgba(181,23,158,0.30)";
        Render.roundRect(ctx, sx + 6, ry - 16, 198, 21, 6); ctx.fill();
      }
      ctx.fillStyle = k.color;
      ctx.beginPath(); ctx.arc(sx + 20, ry - 5, 6, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.fillText(k.pos + "  " + k.name, sx + 34, ry);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffd23f";
      ctx.fillText("¢" + k.coins, sx + 198, ry);
      ctx.textAlign = "left";
    }

    // Bottom-left: held item + drift charge.
    panel(ctx, 14, H - 104, 250, 90);
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillStyle = "#9fb2dd";
    ctx.fillText("ITEM  [SPACE]", 28, H - 80);
    if (p.item) {
      ctx.font = "30px system-ui, sans-serif";
      ctx.fillText(Items.ITEMS[p.item].icon, 28, H - 42);
      ctx.font = "900 19px system-ui, sans-serif";
      ctx.fillStyle = Items.ITEMS[p.item].color;
      ctx.fillText(Items.ITEMS[p.item].name, 70, H - 44);
    } else {
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillStyle = "#5f6f9e";
      ctx.fillText("— drive through a ? box —", 28, H - 44);
    }
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillStyle = "#9fb2dd";
    ctx.fillText("DRIFT [SHIFT] — release for boost", 28, H - 34);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    Render.roundRect(ctx, 28, H - 28, 222, 10, 5); ctx.fill();
    if (p.driftCharge > 0) {
      ctx.fillStyle = p.driftCharge > 0.45 ? "#ffd23f" : "#9be7ff";
      Render.roundRect(ctx, 28, H - 28, 222 * Math.min(1, p.driftCharge / 1.2), 10, 5);
      ctx.fill();
    }

    // Bottom-right: speed + controls reminder.
    panel(ctx, W - 224, H - 104, 210, 90);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 38px system-ui, sans-serif";
    ctx.fillText(Math.round(Math.abs(p.speed) * 0.62) + "", W - 119, H - 58);
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.fillStyle = "#9fb2dd";
    ctx.fillText("km/h · E toll · SPACE item", W - 119, H - 34);
    ctx.fillText("SHIFT drift · R restart", W - 119, H - 16);
    ctx.textAlign = "left";

    // Minimap bottom-centre-right, clear of the speed panel.
    Render.drawMinimap(ctx, race, W - 224, H - 104 - 158, 210, 146);

    // Centre message feed (toll paid, Vex taunts, final lap…).
    if (race.banner && race.banner.ttl > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, race.banner.ttl);
      ctx.textAlign = "center";
      ctx.font = "900 34px system-ui, sans-serif";
      ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.lineWidth = 7;
      ctx.strokeText(race.banner.text, W / 2, 128);
      ctx.fillStyle = race.banner.color || "#ffffff";
      ctx.fillText(race.banner.text, W / 2, 128);
      if (race.banner.sub) {
        ctx.font = "bold 19px system-ui, sans-serif";
        ctx.strokeText(race.banner.sub, W / 2, 156);
        ctx.fillStyle = "#ffe9bd";
        ctx.fillText(race.banner.sub, W / 2, 156);
      }
      ctx.restore();
    }

    // Toll approach prompt: the decision, in your face, with a countdown
    // of metres to the gate so the choice is a real timed decision.
    var toGate = Track.branchDist - p.d;
    if (race.state === "racing" && p.route === "main" && toGate > -10 && toGate < 620) {
      var armed = p.tollArmed;
      ctx.save();
      ctx.textAlign = "center";
      var label = armed
        ? "TOLL ARMED — 8 coins at the gate · alley cut −6s"
        : canToll
          ? "TOLL GATE " + Math.max(0, Math.round(toGate / 10)) + "m — press E to pay 8 coins, cut −6s"
          : "TOLL GATE " + Math.max(0, Math.round(toGate / 10)) + "m — only " + p.coins +
            " coins: FREE HAIRPIN +6s";
      ctx.font = "900 22px system-ui, sans-serif";
      var w = ctx.measureText(label).width + 44;
      ctx.fillStyle = armed ? "#ffb703" : canToll ? "rgba(90,58,4,0.94)" : "rgba(18,58,92,0.94)";
      Render.roundRect(ctx, W / 2 - w / 2, H - 158, w, 46, 12); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = armed ? "#3a2403" : "#ffffff";
      ctx.fillText(label, W / 2, H - 128);
      ctx.restore();
    }
    ctx.restore();
  }

  function ordinal(n) {
    return n + (n === 1 ? "ST" : n === 2 ? "ND" : n === 3 ? "RD" : "TH");
  }

  function drawCountdown(ctx, race, W, H) {
    var n = Math.ceil(race.countdown);
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "900 120px system-ui, sans-serif";
    ctx.strokeStyle = "rgba(0,0,0,0.8)"; ctx.lineWidth = 12;
    var text = race.countdown > 0.15 ? String(Math.min(3, n)) : "GO!";
    ctx.strokeText(text, W / 2, H / 2 + 30);
    ctx.fillStyle = text === "GO!" ? "#7bf1a8" : "#ffd23f";
    ctx.fillText(text, W / 2, H / 2 + 30);
    ctx.font = "bold 21px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.strokeText("Grab 4 coins, then press E at the toll gate — or lose 6s to MADAME VEX",
      W / 2, H / 2 + 78);
    ctx.fillText("Grab 4 coins, then press E at the toll gate — or lose 6s to MADAME VEX",
      W / 2, H / 2 + 78);
    ctx.restore();
  }

  // --- Results --------------------------------------------------------------
  function drawResults(ctx, race, W, H) {
    ctx.save();
    ctx.fillStyle = "rgba(6,8,20,0.66)";
    ctx.fillRect(0, 0, W, H);
    var pw = 560, ph = 470, px = W / 2 - pw / 2, py = H / 2 - ph / 2;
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
      var k = sorted[i], ry = py + 128 + i * 36;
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
