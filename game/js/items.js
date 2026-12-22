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
                  blurb: "Fired forward — spins the kart it catches" },
    magnet:     { name: "COIN MAGNET",    icon: "🧲", color: "#e63946",
                  blurb: "Pulls 3 coins straight into your purse" },
    star:       { name: "MOONCAKE STAR",  icon: "⭐", color: "#ffd23f",
                  blurb: "Invincible boost — ram through the pack" },
    lightning:  { name: "FIREWORK RAIN",  icon: "🎆", color: "#c77dff",
                  blurb: "Rains on the leader — P1 spins, soup for all" },
    ingot:      { name: "GOLD INGOT",     icon: "🪙", color: "#ffb703",
                  blurb: "+6 coins — the next toll is already paid" },
    cat:        { name: "LUCKY CAT",      icon: "🐱", color: "#ffafcc",
                  blurb: "Double coins for 12 seconds" },
    fan:        { name: "FAN GUST",       icon: "🪭", color: "#4cc9f0",
                  blurb: "Blows the karts ahead off their line" },
    net:        { name: "SILK NET",       icon: "🕸", color: "#90e0a8",
                  blurb: "Dropped behind — slows whoever tangles" },
    steam:      { name: "TEA STEAM",      icon: "🍵", color: "#f1fa8c",
                  blurb: "Steam cloud ahead — rivals crawl through it" }
  };
  var KEYS = Object.keys(ITEMS);

  // Weighted draw by race position (1 = leading … 8 = last).
  function drawItem(pos, total) {
    var t = total > 1 ? (pos - 1) / (total - 1) : 0; // 0 leader, 1 last
    var weights = {
      chili:       14 + t * 30,        // trailers get the boost
      shield:      34 - t * 16,        // leaders get defence
      dumpling:    30 - t * 12,        // leaders drop hazards
      firecracker: 4 + t * 34,         // trailers get the shot
      magnet: 10 + t * 14, star: 2 + t * 26, lightning: 1 + t * 20,
      ingot: 8 + t * 16, cat: 8 + t * 8, fan: 6 + t * 18,
      net: 22 - t * 10, steam: 16 - t * 4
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
    } else if (key === "magnet") {
      k.coins = Math.min(30, k.coins + 3);
    } else if (key === "star") {
      k.star = 5; k.shield = Math.max(k.shield, 5);
      k.boost = Math.max(k.boost, 3.2);
    } else if (key === "lightning") {
      var leader = null;
      race.karts.forEach(function (o) { if (o.pos === 1 && o !== k) leader = o; });
      if (leader) applyHit(leader, race, "firework rain");
      else k.boost = Math.max(k.boost, 1.6);
    } else if (key === "ingot") {
      k.coins = Math.min(30, k.coins + 6);
    } else if (key === "cat") {
      k.cat = 12;
    } else if (key === "fan") {
      race.karts.forEach(function (o) {
        if (o !== k && o.route === k.route && o.d > k.d && o.d - k.d < 320) {
          o.latVel += (o.lat >= k.lat ? 130 : -130);
          o.speed = Math.max(52, o.speed - 26);
        }
      });
    } else if (key === "net" || key === "steam") {
      race.hazards.push({
        route: k.route, d: key === "net" ? k.d - 34 : k.d + 190,
        lat: k.lat, owner: k.idx, ttl: 22, arm: 0.5,
        wobble: Math.random() * 6.28, slow: true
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

  // --- Persistent toll slicks -------------------------------------------
  // Every toll paid paints the gold lane AND drops a soup slick /
  // coin spill that STAYS on the road all race, flagged with the lap
  // it was dropped. Any kart — leader, owner, anyone — who hits an
  // armed slick spins; the slick itself is never consumed, so lap 1
  // decisions keep biting on lap 3. Per-kart cooldown stops a kart
  // re-triggering the same slick while recovering on top of it.
  var slickSeq = 0;
  function dropSlick(race, owner, route, d, lat, lap) {
    var slick = { id: ++slickSeq, owner: owner, route: route,
      d: d, lat: lat, lap: lap, arm: 2.5, wobble: (slickSeq * 1.7) % 6.28 };
    race.slicks.push(slick);
    return slick;
  }
  function stepSlicks(race, dt, wrapGap, routeLen) {
    var hits = [];
    race.slicks.forEach(function (sl) { if (sl.arm > 0) sl.arm -= dt; });
    race.karts.forEach(function (k) {
      if (k.slickCd > 0) k.slickCd -= dt;
      if (k.finished || k.spin > 0 || k.slickCd > 0) return;
      for (var i = 0; i < race.slicks.length; i++) {
        var sl = race.slicks[i];
        if (sl.arm > 0 || sl.route !== k.route) continue;
        if (Math.abs(wrapGap(k.d, sl.d, routeLen(k.route))) < 28 &&
            Math.abs(k.lat - sl.lat) < 32) {
          k.slickCd = 3;
          hits.push({ kart: k, slick: sl,
            result: applyHit(k, race, "soup slick") });
          break;
        }
      }
    });
    return hits;
  }

  global.LAGP = global.LAGP || {};
  global.LAGP.Items = {
    ITEMS: ITEMS, KEYS: KEYS, drawItem: drawItem,
    useItem: useItem, applyHit: applyHit,
    dropSlick: dropSlick, stepSlicks: stepSlicks
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = global.LAGP.Items;
  }
})(typeof window !== "undefined" ? window : globalThis);
