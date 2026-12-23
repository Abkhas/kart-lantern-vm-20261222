// TRIFORM GP — 12 items, each with a spin penalty in
// seconds shown on the item table. Earned by play: a
// tier-3 drift release earns one; glowing item boxes sit
// on the free alley and are picked up live in-world;
// line. The lap-2 soup you hold spins the leader on
// lap 3 — the comeback item.
(function () {
  "use strict";
  var ITEMS = [
    { name: "Chili-Oil Slick", icon: "◉", hue: "#fde68a", effect: "slick", spin: 2.0 },
    { name: "Chili-Oil Bomb", icon: "✺", hue: "#fb7185", effect: "spin", spin: 1.8 },
    { name: "Wing Gust", icon: "≫", hue: "#fbbf24", effect: "boost", spin: 0 },
    { name: "Fin Current", icon: "≋", hue: "#38bdf8", effect: "boost", spin: 0 },
    { name: "Wok Shield", icon: "⬡", hue: "#93c5fd", effect: "shield", spin: 0 },
    { name: "Second Bowl", icon: "↺", hue: "#a78bfa", effect: "shield", spin: 0 },
    { name: "Coin Magnet", icon: "◎", hue: "#facc15", effect: "coins", spin: 0 },
    { name: "Gate Pass", icon: "✦", hue: "#34d399", effect: "tollpass", spin: 0 },
    { name: "Ice Tea Slick", icon: "❄", hue: "#bfdbfe", effect: "slick", spin: 1.4 },
    { name: "Market Bell", icon: "♪", hue: "#f9a8d4", effect: "spin", spin: 1.2 },
    { name: "Drift Star", icon: "★", hue: "#fde68a", effect: "tier", spin: 0 },
    { name: "Moon Mirror", icon: "☾", hue: "#93c5fd", effect: "shield", spin: 0 },
    { name: "Dumpling Decoy", icon: "◐", hue: "#fde68a", effect: "shield", spin: 0 },
    { name: "Noodle Lasso", icon: "∿", hue: "#fbbf24", effect: "spin", spin: 1.6 },
    { name: "Lantern Flare", icon: "✺", hue: "#f59e0b", effect: "boost", spin: 0 },
    { name: "Toll Receipt", icon: "▤", hue: "#34d399", effect: "tollpass", spin: 0 },
    { name: "Broth Wave", icon: "≋", hue: "#67e8f9", effect: "slick", spin: 1.8 },
    { name: "Coin Purse", icon: "◎", hue: "#facc15", effect: "coins", spin: 0 },
    { name: "Dragon Kite", icon: "≫", hue: "#f43f5e", effect: "boost", spin: 0 },
    { name: "Tea Steam Veil", icon: "☁", hue: "#e2e8f0", effect: "shield", spin: 0 },
    { name: "Pepper Pot", icon: "✦", hue: "#fb7185", effect: "spin", spin: 2.2 },
    { name: "Mirror Alley", icon: "☾", hue: "#a78bfa", effect: "tollpass", spin: 0 },
    { name: "Festival Drum", icon: "♪", hue: "#f9a8d4", effect: "tier", spin: 0 },
    { name: "Golden Ladle", icon: "★", hue: "#fde047", effect: "coins", spin: 0 }
  ];
  function draw(place, rng) {
    var r = (rng || Math.random)();
    var pool = place <= 3 ? [4, 5, 6, 11, 2, 3, 12, 19, 15]
      : place <= 8 ? [0, 2, 3, 6, 7, 10, 8, 14, 16, 22, 18]
      : [1, 3, 8, 9, 10, 0, 2, 13, 20, 17, 23, 21];
    return pool[Math.floor(r * pool.length) % pool.length];
  }
  window.GGP_ITEMS = { ITEMS: ITEMS, draw: draw };
})();
