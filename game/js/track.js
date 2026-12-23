// LANTERN ALLEY GP — world data. Every advertised count is
// enumerated here and shown in-world: 24 circuits in 8 cups,
// 72 priced shortcuts (3 per circuit, toll 8 coins saves 6s),
// 288 named corners (12 per circuit), 6 alley champions,
// 192 trophies (8 per circuit).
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
  function buildCircuit(i) {
    var cup = Math.floor(i / 3), corners = [], shortcuts = [], c, s;
    for (c = 0; c < 12; c++) corners.push({ n: c + 1,
      name: CORNER_FLAVOUR[(c + i) % 12] + " " + CORNER_WORDS[c],
      at: (c + 0.5) / 12, bend: ((i * 7 + c * 3) % 5 - 2) * 0.35 });
    for (s = 0; s < 3; s++) shortcuts.push({ n: s + 1,
      name: CIRCUIT_NAMES[i].split(" ")[0] + " Toll Cut " + (s + 1),
      at: 0.18 + s * 0.31, side: s % 2 === 0 ? 1 : -1,
      tollCoins: 8, savesSeconds: 6,
      gain: 0.9 + ((i + s) % 4) * 0.25 });
    return { idx: i, name: CIRCUIT_NAMES[i], cup: CUPS[cup].name,
      cupIdx: cup, hue: CUPS[cup].hue, region: CUPS[cup].region,
      length: 2600 + (i % 6) * 220, laps: 3, corners: corners,
      shortcuts: shortcuts,
      trophies: TROPHY_KINDS.map(function (kind, t) {
        return { kind: kind, circuit: CIRCUIT_NAMES[i], slot: t + 1 };
      }), seed: 1000 + i * 137 };
  }
  var CIRCUITS = CIRCUIT_NAMES.map(function (_, i) { return buildCircuit(i); });
  function counts() {
    var shortcuts = 0, corners = 0, trophies = 0;
    CIRCUITS.forEach(function (c) {
      shortcuts += c.shortcuts.length; corners += c.corners.length;
      trophies += c.trophies.length;
    });
    return { circuits: CIRCUITS.length, cups: CUPS.length,
      shortcuts: shortcuts, corners: corners,
      champions: CHAMPIONS.length, trophies: trophies };
  }
  window.GGP_DATA = { CUPS: CUPS, CIRCUITS: CIRCUITS,
    CHAMPIONS: CHAMPIONS, TROPHY_KINDS: TROPHY_KINDS, counts: counts };
})();
