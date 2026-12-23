// LANTERN ALLEY GP — 16 items. Item boxes sit on the FREE
// alley line: pay the 8-coin toll to save 6 seconds, or run
// free past the boxes and your soup slicks. Soup slicks
// stay on the road and spin whoever leads into them.
(function () {
  "use strict";
  var ITEMS = [
    { name: "Soup Slick", icon: "◉", hue: "#fde68a", effect: "slick" },
    { name: "Chili Bomb", icon: "✺", hue: "#fb7185", effect: "spin" },
    { name: "Lantern Oil", icon: "⛵", hue: "#fbbf24", effect: "boost" },
    { name: "Ghost Pepper", icon: "♨", hue: "#f87171", effect: "boost" },
    { name: "Wok Shield", icon: "⬡", hue: "#93c5fd", effect: "shield" },
    { name: "Second Bowl", icon: "↺", hue: "#a78bfa", effect: "shield" },
    { name: "Coin Magnet", icon: "◎", hue: "#facc15", effect: "coins" },
    { name: "Toll Pass", icon: "✦", hue: "#34d399", effect: "tollpass" },
    { name: "Paper Decoy", icon: "♟", hue: "#67e8f9", effect: "decoy" },
    { name: "Bamboo Ramp", icon: "▲", hue: "#fdba74", effect: "boost" },
    { name: "Drift Star", icon: "★", hue: "#fde68a", effect: "boost" },
    { name: "Market Bell", icon: "♪", hue: "#f9a8d4", effect: "coins" },
    { name: "Ice Tea Slick", icon: "❄", hue: "#bfdbfe", effect: "slick" },
    { name: "Firework Trail", icon: "☄", hue: "#c4b5fd", effect: "boost" },
    { name: "Trophy Magnet", icon: "♛", hue: "#f59e0b", effect: "coins" },
    { name: "Golden Lantern", icon: "∞", hue: "#fde68a", effect: "boost" }
  ];
  function draw(place, rng) {
    var r = (rng || Math.random)();
    var pool = place <= 3 ? [4, 5, 6, 11, 14, 2]
      : place <= 8 ? [0, 2, 3, 6, 7, 10, 12]
      : [1, 3, 8, 9, 10, 13, 15, 0];
    return pool[Math.floor(r * pool.length) % pool.length];
  }
  window.GGP_ITEMS = { ITEMS: ITEMS, draw: draw };
})();
