// GHOSTLINE GP — one thin bottom strip only (<=48px at
// 1024): lap, place, coins, held item, speed. No top strip,
// no banner, no stacked counters — the wake, the road paint
// and the standings tower carry the proof in-world.
(function () {
  "use strict";
  var R = window.GGP_RENDER;
  var I = window.GGP_ITEMS;

  function strip(ctx, race) {
    var y = 640 - 46;
    ctx.fillStyle = "rgba(8,25,47,0.92)";
    ctx.fillRect(0, y, 1024, 46);
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(0, y, 1024, 3);
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillStyle = "#ecfeff";
    var p = race.karts[0];
    ctx.fillText("LAP " + Math.min(3, p.lap) + "/3", 22, y + 24);
    ctx.fillStyle = "#fde68a";
    ctx.fillText("P" + race.place, 150, y + 24);
    // coins
    R.coin(ctx, 232, y + 23, 30);
    ctx.fillStyle = "#ecfeff";
    ctx.fillText("×" + p.coins, 252, y + 24);
    // drafting state, words only when true
    if (race.drafting) {
      ctx.fillStyle = "#67e8f9";
      ctx.fillText("DRAFTING ECHO +18", 340, y + 24);
    } else if (race.message) {
      ctx.fillStyle = "#f9a8d4";
      ctx.fillText(race.message, 340, y + 24);
    }
    // held item slot
    ctx.textAlign = "right";
    if (p.item !== null && p.item !== undefined) {
      var it = I.ITEMS[p.item];
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      R.rr(ctx, 1024 - 210, y + 6, 196, 34, 9); ctx.fill();
      ctx.font = "800 20px system-ui, sans-serif";
      ctx.fillStyle = it.hue;
      ctx.fillText(it.icon + " " + it.name, 1024 - 24, y + 24);
    }
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillStyle = "#ecfeff";
    ctx.fillText(Math.round(p.speedKmh || 0) + " km/h", 1024 - 228, y + 24);
  }

  // Title as a painted sign top-left (cover only).
  function title(ctx) {
    ctx.save();
    ctx.translate(26, 22);
    ctx.rotate(-0.02);
    ctx.fillStyle = "rgba(8,47,73,0.88)";
    R.rr(ctx, 0, 0, 372, 96, 14); ctx.fill();
    ctx.strokeStyle = "#67e8f9"; ctx.lineWidth = 3;
    R.rr(ctx, 0, 0, 372, 96, 14); ctx.stroke();
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.font = "900 47px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("GHOSTLINE GP", 20, 34);
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillStyle = "#a5f3fc";
    ctx.fillText("DRAFT YOUR ECHO. DON'T LET IT WIN.", 20, 72);
    ctx.restore();
  }

  window.GGP_HUD = { strip: strip, title: title };
})();
