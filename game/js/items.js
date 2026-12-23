// LANTERN ALLEY GP — 24 items, each with its own icon,
// colour and strength. Items are EARNED BY PLAY: a tier-3
// drift release earns one wherever you are, and item boxes
// sit on the FREE alley line — pay the 8-coin toll to cut
// 84m and save 6 seconds, or run free past the boxes and
// your soup slicks. Soup slicks stay on the road and spin
// whoever leads into them.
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
    { name: "Golden Lantern", icon: "∞", hue: "#fde68a", effect: "boost" },
    { name: "Pepper Chain", icon: "≋", hue: "#ef4444", effect: "spin", power: 2 },
    { name: "Lantern Wing", icon: "≫", hue: "#fbbf24", effect: "boost", power: 2 },
    { name: "Coin Kettle", icon: "⬢", hue: "#facc15", effect: "coins", power: 2 },
    { name: "Rubble Drop", icon: "▦", hue: "#fb923c", effect: "reblock" },
    { name: "Soup Ladle", icon: "◐", hue: "#fef3c7", effect: "slick", power: 2 },
    { name: "Toll Dividend", icon: "⬣", hue: "#34d399", effect: "dividend" },
    { name: "Drift Ribbon", icon: "∿", hue: "#f472b6", effect: "tier" },
    { name: "Moon Mirror", icon: "☾", hue: "#93c5fd", effect: "shield", power: 2 }
  ];
  function draw(place, rng) {
    var r = (rng || Math.random)();
    var pool = place <= 3 ? [4, 5, 6, 11, 14, 2, 18, 20, 23]
      : place <= 8 ? [0, 2, 3, 6, 7, 10, 12, 19, 21, 22]
      : [1, 3, 8, 9, 10, 13, 15, 0, 16, 17, 19];
    return pool[Math.floor(r * pool.length) % pool.length];
  }
  window.GGP_ITEMS = { ITEMS: ITEMS, draw: draw };
})();
