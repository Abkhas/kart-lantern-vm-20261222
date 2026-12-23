// GHOSTLINE GP — 16 items. Item boxes sit on the CUT line
// only: draft your echo for +18 km/h with no items, or cut
// across for the boxes while your echo keeps your place.
// Every item is drawable and usable with the effect named.
(function () {
  "use strict";

  var ITEMS = [
    { name: "Echo Shell", icon: "◉", hue: "#22d3ee", effect: "spin" },
    { name: "Wake Bomb", icon: "✺", hue: "#f472b6", effect: "spin" },
    { name: "Draft Sail", icon: "⛵", hue: "#fbbf24", effect: "boost" },
    { name: "Ghost Pepper", icon: "♨", hue: "#fb7185", effect: "boost" },
    { name: "Mirror Shield", icon: "⬡", hue: "#93c5fd", effect: "shield" },
    { name: "Second Chance", icon: "↺", hue: "#a78bfa", effect: "shield" },
    { name: "Coin Magnet", icon: "◎", hue: "#facc15", effect: "coins" },
    { name: "Shortcut Map", icon: "✦", hue: "#34d399", effect: "boost" },
    { name: "Echo Decoy", icon: "♟", hue: "#67e8f9", effect: "decoy" },
    { name: "Rejoin Ramp", icon: "▲", hue: "#fdba74", effect: "boost" },
    { name: "Slipstream Star", icon: "★", hue: "#fde68a", effect: "boost" },
    { name: "Lap Bell", icon: "♪", hue: "#f9a8d4", effect: "coins" },
    { name: "Frost Slick", icon: "❄", hue: "#bfdbfe", effect: "spin" },
    { name: "Comet Trail", icon: "☄", hue: "#c4b5fd", effect: "boost" },
    { name: "Trophy Magnet", icon: "♛", hue: "#f59e0b", effect: "coins" },
    { name: "Final Echo", icon: "∞", hue: "#e2e8f0", effect: "decoy" }
  ];

  // Comeback-weighted draw: trailing racers draw stronger.
  function draw(place, rng) {
    var r = (rng || Math.random)();
    var pool = place <= 3 ? [4, 5, 6, 11, 14, 2]
      : place <= 8 ? [0, 2, 3, 6, 7, 10, 12]
      : [1, 3, 8, 9, 10, 13, 15, 0];
    return pool[Math.floor(r * pool.length) % pool.length];
  }

  window.GGP_ITEMS = { ITEMS: ITEMS, draw: draw };
})();
