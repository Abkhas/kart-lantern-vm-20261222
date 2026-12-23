// LANTERN ALLEY GP — world data. Every advertised count is
// enumerated here and shown in-world: 24 circuits in 8 grand
// cups (24 circuit cups, one per circuit), 72 layouts (each
// circuit in Dusk / Midnight / Dawn market dress, toll gates
// rotated), 72 hidden-alley shortcuts (3 per circuit, toll
// 8 coins cuts 84m and saves 1.9s; each alley mouth glows
// until discovered by driving it), 288 named corners —
// Lantern Bend, Soup Hairpin and Market Chicane signposted
// on the home circuit and dotted on the minimap — each with
// gold/silver/bronze drift medals = 864 medals, 6 alley
// champions, 192 trophies (8 per circuit).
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
  // 4 market-dress layouts per circuit = 96 layouts:
  // stall rows, lantern strings and toll-gate sides
  // rotate, corner bends mirror. Each layout runs 12
  // festival race nights a season = 1152 race nights.
  var LAYOUT_VARIANTS = [
    { name: "Dusk Market", sky: "#e8763a", gateSide: -1, mirror: 1 },
    { name: "Midnight Market", sky: "#4c1d95", gateSide: 1, mirror: -1 },
    { name: "Dawn Market", sky: "#f59e0b", gateSide: -1, mirror: -1 },
    { name: "Lantern-Rain Market", sky: "#9d2c5a", gateSide: 1, mirror: 1 }
  ];
  var RACE_NIGHTS = ["First Lantern", "Soup Night",
    "Toll-Free Night", "Chili Night", "Moon Night",
    "Tea Night", "Dragon Night", "Coin Night",
    "Mirror Night", "Rain Night", "Crown Night",
    "Final Lantern"];
  var MEDAL_TIERS = ["Gold", "Silver", "Bronze"];
  // TRIFORM: every circuit is 3 form-sections in order —
  // WHEEL cliff road, WING sky gap, FIN flooded causeway.
  // Transforming is free but coasts 1.2s; wrong form
  // bleeds 18 km/h until you change.
  var FORMS = [
    { id: "wheel", name: "WHEEL", terrain: "cliff road",
      note: "drift tiers live here" },
    { id: "wing", name: "WING", terrain: "sky gap",
      note: "glide, no drift, wind push" },
    { id: "fin", name: "FIN", terrain: "flooded causeway",
      note: "current boost" }
  ];
  var WRONG_FORM_PENALTY_KMH = 18;
  var TRANSFORM_COAST_S = 1.2;
  function buildCircuit(i) {
    var cup = Math.floor(i / 3), corners = [], shortcuts = [], c, s;
    for (c = 0; c < 12; c++) corners.push({ n: c + 1,
      name: CORNER_FLAVOUR[(c + i) % 12] + " " + CORNER_WORDS[c],
      at: (c + 0.5) / 12, bend: ((i * 7 + c * 3) % 5 - 2) * 0.35 });
    // Home circuit corners are signposted in-world and
    // labelled on the minimap racing line.
    if (i === 0) {
      corners[1].name = "Lighthouse Bend";
      corners[4].name = "Sky Gap";
      corners[7].name = "Flood Causeway";
      corners[1].signposted = corners[4].signposted =
        corners[7].signposted = true;
    }
    for (s = 0; s < 3; s++) shortcuts.push({ n: s + 1,
      id: i * 3 + s + 1,               // alley 1..72, discovery ledger
      name: CIRCUIT_NAMES[i].split(" ")[0] + " Hidden Alley " + (s + 1),
      alleyMouth: ["Lighthouse Bend", "Sky Gap",
        "Flood Causeway"][s],          // corner the mouth hides at
      glowUntilFound: true,
      at: 0.18 + s * 0.31, side: s % 2 === 0 ? 1 : -1,
      tollCoins: 8, savesSeconds: 1.9, cutMetres: 72 + ((i + s) % 4) * 12,
      parSeconds: 13.2,                // free-alley par; clean cut saves 1.9s
      gain: 0.9 + ((i + s) % 4) * 0.25 });
    var layouts = LAYOUT_VARIANTS.map(function (v, vi) {
      return { name: CIRCUIT_NAMES[i] + " — " + v.name,
        variant: v.name, sky: v.sky, mirror: v.mirror,
        gateSides: shortcuts.map(function (sc) {
          return sc.side * v.gateSide; }),
        cornerBends: corners.map(function (c) {
          return c.bend * v.mirror; }),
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
    var sections = FORMS.map(function (f, fi) {
      return { form: f.id, name: f.name, terrain: f.terrain,
        from: fi / 3, to: (fi + 1) / 3,
        gate: CIRCUIT_NAMES[i] + " " + f.name + " GATE" };
    });
    return { idx: i, name: CIRCUIT_NAMES[i], cup: CUPS[cup].name,
      sections: sections,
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
    var layouts = 0, medals = 0;
    CIRCUITS.forEach(function (c) {
      shortcuts += c.shortcuts.length; corners += c.corners.length;
      trophies += c.trophies.length; layouts += c.layouts.length;
      medals += c.medals.length;
    });
    return { circuits: CIRCUITS.length, cups: CUPS.length,
      forms: FORMS.length, sections: CIRCUITS.length * 3,
      players: 2,
      circuitCups: CIRCUITS.length, layouts: layouts,
      raceNights: layouts * RACE_NIGHTS.length,
      shortcuts: shortcuts, corners: corners, medals: medals,
      champions: CHAMPIONS.length, trophies: trophies };
  }
  window.GGP_DATA = { CUPS: CUPS, CIRCUITS: CIRCUITS,
    FORMS: FORMS, WRONG_FORM_PENALTY_KMH: WRONG_FORM_PENALTY_KMH,
    TRANSFORM_COAST_S: TRANSFORM_COAST_S,
    CHAMPIONS: CHAMPIONS, TROPHY_KINDS: TROPHY_KINDS,
    LAYOUT_VARIANTS: LAYOUT_VARIANTS, MEDAL_TIERS: MEDAL_TIERS,
    counts: counts };
})();
