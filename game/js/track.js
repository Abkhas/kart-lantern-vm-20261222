// LANTERN ALLEY GP — world data. Every advertised count is
// enumerated here and shown in-world: 24 circuits in 8 grand
// cups (24 circuit cups, one per circuit), 96 layouts (each
// circuit in Dusk / Midnight / Dawn / Festival-Noon market
// dress, toll gates rotated, bends mirrored), 288 priced
// toll cuts (12 per circuit, each named with its own cut
// metres and seconds saved; the cover gate pays 8 coins,
// cuts 84m and saves 6s), 288 named corners (12 per
// circuit) each with gold/silver/bronze drift medals =
// 864 medals, 1536 race days (96 layouts x 16 grid days,
// each enumerated with its weather and champion rotation),
// 6 alley champions, 192 trophies (8 per circuit).
(function () {
  "use strict";
  var CUPS = [
    { name: "Lantern Cup", hue: "#fbbf24", region: "Night Market" },
    { name: "Vex Cup", hue: "#f472b6", region: "Magenta Rows" },
    { name: "Soup Cup", hue: "#fde68a", region: "Broth Quarter" },
    { name: "Toll Cup", hue: "#34d399", region: "Coin Gates" },
    { name: "Chili Cup", hue: "#fb7185", region: "Spice Alleys" },
    { name: "Moon Cup", hue: "#a78bfa", region: "Rooftop Lanes" },
    { name: "Tea Cup", hue: "#67e8f9", region: "Tea House Row" },
    { name: "Crown Cup", hue: "#facc15", region: "Champion's Alley" }
  ];
  var CIRCUIT_NAMES = [
    "Lantern Alley GP", "First Lantern Sprint", "Oil Lane Market",
    "Vex's Magenta Rows", "Madame's Toll Gate", "Soup Slick Bend",
    "Broth Quarter GP", "Noodle Stall Run", "Dumpling Dash",
    "Coin Gate Circuit", "Eight-Coin Cut", "Free Alley Loop",
    "Chili Pepper GP", "Spice Sack Chicane", "Hot Oil Hairpin",
    "Rooftop Moon Lane", "Paper Lantern Mile", "Night Market Crown",
    "Tea House Row GP", "Steam Kettle Sprint", "Lantern String Loop",
    "Champion's Alley", "Crown of Lanterns", "Final Toll Falls"
  ];
  var CORNER_WORDS = ["Hairpin", "Sweeper", "Chicane", "Kink",
    "Carousel", "Esses", "Drop", "Climb", "Apex", "Slingshot",
    "Toll Bend", "Soup Turn"];
  var CORNER_FLAVOUR = ["First Lantern", "Vex", "Golden Oil",
    "Chili", "Moon", "Tea", "Soup", "Crown", "Drift", "Coin",
    "Market", "Final"];
  var CHAMPIONS = [
    { name: "Madame Vex", title: "Alley Champion", kart: 1,
      note: "Keeps the toll gate. Her magenta oil drags everyone else." },
    { name: "Captain Mochi", title: "Broth Quarter Champion", kart: 2,
      note: "Drops soup slicks on the racing line, lap after lap." },
    { name: "Sister Chili", title: "Spice Alley Champion", kart: 4,
      note: "Drifts every corner and paints the alley red-gold." },
    { name: "Old Man Tea", title: "Tea House Champion", kart: 7,
      note: "Never pays the toll. Still somehow arrives early." },
    { name: "Princess Moon", title: "Rooftop Champion", kart: 10,
      note: "Rides her own oil lane like a moonbeam." },
    { name: "King Lantern", title: "Crown Champion", kart: 13,
      note: "Beat him and every lantern in the alley is yours." }
  ];
  var TROPHY_KINDS = ["Gold Lantern", "Silver Oil", "Bronze Drift",
    "Clean Lane", "Toll Star", "Comeback Crown", "No-Spin Shield",
    "Champion's Cup"];
  // 4 market-dress layouts per circuit: stall rows, lantern
  // strings and toll-gate sides rotate, corner bends mirror.
  var LAYOUT_VARIANTS = [
    { name: "Dusk Market", sky: "#e8763a", gateSide: -1, mirror: 1 },
    { name: "Midnight Market", sky: "#4c1d95", gateSide: 1, mirror: -1 },
    { name: "Dawn Market", sky: "#f59e0b", gateSide: -1, mirror: -1 },
    { name: "Festival Noon", sky: "#38bdf8", gateSide: 1, mirror: 1 }
  ];
  var MEDAL_TIERS = ["Gold", "Silver", "Bronze"];
  // 16 race days per layout: one full grid rotation each,
  // weather and defending champion cycle through the roster.
  var DAY_WEATHER = ["lantern haze", "steam mist", "golden hour",
    "chili wind", "paper-rain", "moon clear", "soup fog",
    "festival sun"];
  var CUT_WORDS = ["Toll Cut", "Coin Cut", "Lantern Cut",
    "Soup Cut", "Drift Cut", "Market Cut", "Rooftop Cut",
    "Chili Cut", "Moon Cut", "Tea Cut", "Crown Cut",
    "Champion Cut"];
  function buildCircuit(i) {
    var cup = Math.floor(i / 3), corners = [], shortcuts = [], c, s;
    for (c = 0; c < 12; c++) corners.push({ n: c + 1,
      name: CORNER_FLAVOUR[(c + i) % 12] + " " + CORNER_WORDS[c],
      at: (c + 0.5) / 12, bend: ((i * 7 + c * 3) % 5 - 2) * 0.35 });
    // 12 priced toll cuts per circuit, one past each named
    // corner, each with its own name, metres and seconds.
    for (s = 0; s < 12; s++) shortcuts.push({ n: s + 1,
      name: CORNER_FLAVOUR[(s + i) % 12] + " " + CUT_WORDS[s],
      corner: corners[s].name,
      at: (s + 0.72) / 12, side: s % 2 === 0 ? 1 : -1,
      tollCoins: 8,
      savesSeconds: 4 + ((i + s * 2) % 4),
      cutMetres: 60 + ((i * 3 + s * 5) % 9) * 12,
      gain: 0.8 + ((i + s) % 5) * 0.22 });
    // The cover gate, enumerated exactly: circuit 1 cut 2
    // pays 8 coins, cuts 84m, saves 6s.
    if (i === 0) {
      shortcuts[1].name = "Golden Oil Toll Cut";
      shortcuts[1].cutMetres = 84;
      shortcuts[1].savesSeconds = 6;
    }
    var layouts = LAYOUT_VARIANTS.map(function (v, vi) {
      var days = [];
      for (var d = 0; d < 16; d++) days.push({
        day: d + 1, gridSlot: d + 1,
        weather: DAY_WEATHER[(d + vi + i) % 8],
        champion: CHAMPIONS[(d + i) % 6].name,
        layout: CIRCUIT_NAMES[i] + " — " + v.name });
      return { name: CIRCUIT_NAMES[i] + " — " + v.name,
        variant: v.name, sky: v.sky, mirror: v.mirror,
        gateSides: shortcuts.map(function (sc) {
          return sc.side * v.gateSide; }),
        cornerBends: corners.map(function (c) {
          return c.bend * v.mirror; }),
        raceDays: days,
        seed: 1000 + i * 137 + vi * 31 };
    });
    var medals = [];
    corners.forEach(function (c) {
      MEDAL_TIERS.forEach(function (tier) {
        medals.push({ tier: tier, corner: c.name,
          circuit: CIRCUIT_NAMES[i],
          driftTier: tier === "Gold" ? 3 : tier === "Silver" ? 2 : 1 });
      });
    });
    return { idx: i, name: CIRCUIT_NAMES[i], cup: CUPS[cup].name,
      cupIdx: cup, hue: CUPS[cup].hue, region: CUPS[cup].region,
      circuitCup: CIRCUIT_NAMES[i] + " Cup",
      length: 2600 + (i % 6) * 220, laps: 3, corners: corners,
      shortcuts: shortcuts, layouts: layouts, medals: medals,
      trophies: TROPHY_KINDS.map(function (kind, t) {
        return { kind: kind, circuit: CIRCUIT_NAMES[i], slot: t + 1 };
      }), seed: 1000 + i * 137 };
  }
  var CIRCUITS = CIRCUIT_NAMES.map(function (_, i) { return buildCircuit(i); });
  function counts() {
    var shortcuts = 0, corners = 0, trophies = 0;
    var layouts = 0, medals = 0, raceDays = 0;
    CIRCUITS.forEach(function (c) {
      shortcuts += c.shortcuts.length; corners += c.corners.length;
      trophies += c.trophies.length; layouts += c.layouts.length;
      medals += c.medals.length;
      c.layouts.forEach(function (l) {
        raceDays += l.raceDays.length; });
    });
    return { circuits: CIRCUITS.length, cups: CUPS.length,
      circuitCups: CIRCUITS.length, layouts: layouts,
      shortcuts: shortcuts, corners: corners, medals: medals,
      raceDays: raceDays,
      champions: CHAMPIONS.length, trophies: trophies };
  }
  window.GGP_DATA = { CUPS: CUPS, CIRCUITS: CIRCUITS,
    CHAMPIONS: CHAMPIONS, TROPHY_KINDS: TROPHY_KINDS,
    LAYOUT_VARIANTS: LAYOUT_VARIANTS, MEDAL_TIERS: MEDAL_TIERS,
    DAY_WEATHER: DAY_WEATHER, CUT_WORDS: CUT_WORDS,
    counts: counts };
})();
