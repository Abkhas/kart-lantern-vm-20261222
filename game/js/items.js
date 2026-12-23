// MAGNET PIER GP — 16 harbour items. Item boxes sit on the
// grounded line only: swing for speed, stay grounded for items.
// Every item below is drawable, drawable in the proof strip,
// and usable in the race with the effect named here.
(function () {
  "use strict";

  var ITEMS = [
    { id: "oil",      name: "OIL CAN",    icon: "🛢", glyph: "O", color: "#37474f", fx: "slick" },
    { id: "boost",    name: "DIESEL",     icon: "⛽", glyph: "D", color: "#e4572e", fx: "boost" },
    { id: "magnet2",  name: "SPARE MAGNET", icon: "🧲", glyph: "U", color: "#d62828", fx: "latch" },
    { id: "anchor",   name: "ANCHOR",     icon: "⚓", glyph: "⚓", color: "#455a64", fx: "slow-leader" },
    { id: "gull",     name: "GULL SQUAD", icon: "🕊", glyph: "G", color: "#90a4ae", fx: "blind" },
    { id: "wave",     name: "HARBOUR WAVE", icon: "🌊", glyph: "≈", color: "#1d6f8e", fx: "push" },
    { id: "shield",   name: "BUOY SHIELD", icon: "🛟", glyph: "+", color: "#fb8500", fx: "shield" },
    { id: "crate",    name: "CRATE DROP", icon: "📦", glyph: "▦", color: "#a1887f", fx: "block" },
    { id: "rope",     name: "TOW ROPE",   icon: "🪢", glyph: "◎", color: "#c9a227", fx: "tow" },
    { id: "lantern",  name: "LANTERN",    icon: "🏮", glyph: "◐", color: "#ffb300", fx: "reveal" },
    { id: "fish",     name: "SLIPPERY FISH", icon: "🐟", glyph: "F", color: "#4cc9f0", fx: "slick" },
    { id: "bell",     name: "FOG BELL",   icon: "🔔", glyph: "♪", color: "#e9c46a", fx: "stun" },
    { id: "sail",     name: "TAIL SAIL",  icon: "⛵", glyph: "S", color: "#2a9d8f", fx: "boost" },
    { id: "coinbag",  name: "COIN BAG",   icon: "🪙", glyph: "¢", color: "#b08900", fx: "coins" },
    { id: "chain",    name: "CHAIN LINK", icon: "⛓", glyph: "∞", color: "#607d8b", fx: "slow-leader" },
    { id: "star",     name: "COMPASS STAR", icon: "🧭", glyph: "★", color: "#7b2d8b", fx: "boost" }
  ];

  // Comeback weighting by place (1 = leader): leaders draw
  // defence, the back of the pack draws the big swings.
  function draw(place, rnd) {
    var pool;
    if (place <= 3) pool = ["shield", "oil", "crate", "lantern", "coinbag", "bell"];
    else if (place <= 9) pool = ["boost", "oil", "gull", "rope", "fish", "sail", "chain", "wave"];
    else pool = ["magnet2", "star", "anchor", "wave", "boost", "gull", "sail", "chain"];
    var id = pool[Math.floor((rnd || Math.random)() * pool.length)];
    return ITEMS.filter(function (i) { return i.id === id; })[0];
  }

  function drawBox(ctx, x, y, s, t) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 3 + x) * 3);
    ctx.fillStyle = "rgba(255,209,102,0.35)";
    ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeStyle = "#b08900"; ctx.lineWidth = 3;
    ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.beginPath();
    ctx.moveTo(-s / 2, 0); ctx.lineTo(s / 2, 0);
    ctx.moveTo(0, -s / 2); ctx.lineTo(0, s / 2);
    ctx.stroke();
    ctx.fillStyle = "#7a4d00";
    ctx.font = "900 " + Math.round(s * 0.62) + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("?", 0, 2);
    ctx.restore();
  }

  function drawCoin(ctx, x, y, r, t) {
    var sq = Math.abs(Math.cos(t * 4 + x * 0.05)) * 0.7 + 0.3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sq, 1);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.strokeStyle = "#b08900"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#b08900";
    ctx.font = "900 " + Math.round(r * 1.15) + "px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("¢", 0, 1);
    ctx.restore();
  }

  window.MPGP_ITEMS = { ITEMS: ITEMS, draw: draw, drawBox: drawBox, drawCoin: drawCoin };
})();
