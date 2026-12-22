// LANTERN ALLEY GP — item boxes and the four market items.
// Comeback weighting: leaders mostly draw defence, trailing karts draw
// the big swings. Nobody in first place gets a free firecracker.
(function (global) {
  "use strict";

  var ITEMS = {
    chili:      { name: "CHILI BOOST",    icon: "🌶", color: "#ff3b30",
                  blurb: "Dragon-breath surge of speed" },
    shield:     { name: "LANTERN SHIELD", icon: "🏮", color: "#ffb703",
                  blurb: "A paper lantern that eats one hit" },
    dumpling:   { name: "DUMPLING BOMB",  icon: "🥟", color: "#f1fa8c",
                  blurb: "Dropped behind you — spins whoever eats it" },
    firecracker:{ name: "FIRECRACKER",    icon: "🧨", color: "#ff8500",
                  blurb: "Fired forward — spins the kart it catches" }
  };
  var KEYS = Object.keys(ITEMS);

  // Weighted draw by race position (1 = leading … 8 = last).
  function drawItem(pos, total) {
    var t = total > 1 ? (pos - 1) / (total - 1) : 0; // 0 leader, 1 last
    var weights = {
      chili:       14 + t * 30,        // trailers get the boost
      shield:      34 - t * 16,        // leaders get defence
      dumpling:    30 - t * 12,        // leaders drop hazards
      firecracker: 4 + t * 34          // trailers get the shot
    };
    var sum = 0, k;
    for (k in weights) sum += weights[k];
    var roll = Math.random() * sum;
    for (k in weights) { roll -= weights[k]; if (roll <= 0) return k; }
    return "chili";
  }

  // Apply `key` for kart `k` inside race state `race`.
  // Hazards and projectiles live in race.hazards / race.shots and are
  // resolved by the main loop so every hit goes through one shield check.
  function useItem(k, race) {
    var key = k.item;
    if (!key || k.spin > 0) return null;
    k.item = null;
    if (key === "chili") {
      k.boost = Math.max(k.boost, 1.9);
    } else if (key === "shield") {
      k.shield = 9;
    } else if (key === "dumpling") {
      race.hazards.push({
        route: k.route, d: k.d - 34, lat: k.lat, owner: k.idx,
        ttl: 26, arm: 0.8, wobble: Math.random() * 6.28
      });
    } else if (key === "firecracker") {
      race.shots.push({
        route: k.route, d: k.d + 30, lat: k.lat, owner: k.idx,
        speed: k.speed + 150, ttl: 2.6
      });
    }
    race.onItemUsed(k, key);
    return key;
  }

  // One hit resolution for every source. A lantern shield absorbs the
  // hit and pops; otherwise the victim spins and sheds speed.
  function applyHit(victim, race, sourceName) {
    if (victim.spin > 0 || victim.finished) return "immune";
    if (victim.shield > 0) {
      victim.shield = 0;
      race.onShieldPop(victim, sourceName);
      return "shielded";
    }
    victim.spin = 1.35;
    victim.speed = Math.min(victim.speed, 46);
    victim.driftCharge = 0;
    race.onSpin(victim, sourceName);
    return "spun";
  }

  global.LAGP = global.LAGP || {};
  global.LAGP.Items = {
    ITEMS: ITEMS, KEYS: KEYS, drawItem: drawItem,
    useItem: useItem, applyHit: applyHit
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = global.LAGP.Items;
  }
})(typeof window !== "undefined" ? window : globalThis);
