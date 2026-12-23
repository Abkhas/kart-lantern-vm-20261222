// GHOSTLINE GP — world data. Every advertised count is
// enumerated here and shown in-world: 24 circuits in 8 cups,
// 72 shortcuts (3 per circuit), 288 named corners (12 per
// circuit), 6 echo champions, 192 trophies (8 per circuit).
(function () {
  "use strict";

  var CUPS = [
    { name: "Echo Cup", hue: "#22d3ee", region: "Mirror Coast" },
    { name: "Vex Cup", hue: "#f472b6", region: "Violet Vale" },
    { name: "Lantern Cup", hue: "#fbbf24", region: "Amber Dunes" },
    { name: "Tide Cup", hue: "#34d399", region: "Saltmarsh" },
    { name: "Comet Cup", hue: "#a78bfa", region: "Starfall Ridge" },
    { name: "Ember Cup", hue: "#fb7185", region: "Cinder Flats" },
    { name: "Frost Cup", hue: "#93c5fd", region: "Glasswater" },
    { name: "Crown Cup", hue: "#facc15", region: "Champion's Loop" }
  ];

  var CIRCUIT_NAMES = [
    "Mirror Coast GP", "Echo Pier", "Second Self Sprint",
    "Vex's Violet Vale", "Madame's Shortcut", "Rejoin Ridge",
    "Lantern Hollow", "Amber Afterglow", "Draftline Dunes",
    "Saltmarsh Return", "Tide Echo Circuit", "Wakewater Bend",
    "Starfall Loop", "Comet's Tail GP", "Perihelion Pass",
    "Cinder Echo Flats", "Ember Rejoin", "Ashline Circuit",
    "Glasswater GP", "Frost Mirror Mile", "Stillwater Echo",
    "Champion's Loop", "Crown of Echoes", "Final Lap Falls"
  ];

  var CORNER_WORDS = [
    "Hairpin", "Sweeper", "Chicane", "Kink", "Carousel", "Esses",
    "Drop", "Climb", "Apex", "Slingshot", "Mirror Bend", "Rejoin"
  ];
  var CORNER_FLAVOUR = [
    "First Echo", "Vex", "Lantern", "Comet", "Tide", "Ember",
    "Frost", "Crown", "Draft", "Wake", "Ghost", "Final"
  ];

  // 6 echo champions. Madame Vex is the cover rival: her
  // lap-1 echo is famously perfect — and it blocks her.
  var CHAMPIONS = [
    { name: "Madame Vex", title: "Echo Champion", kart: 1,
      note: "Her lap-1 echo never lifts. Cut across it and it blocks." },
    { name: "Captain Echo", title: "Mirror Coast Champion", kart: 2,
      note: "Drafts his own wake down the pier straight." },
    { name: "Sister Comet", title: "Starfall Champion", kart: 4,
      note: "Lays a brave lap 1, then hunts it down." },
    { name: "Old Man Tide", title: "Saltmarsh Champion", kart: 7,
      note: "Slow lap 1, ruthless lap-3 echo." },
    { name: "Princess Frost", title: "Glasswater Champion", kart: 10,
      note: "Her echo holds the inside line like ice." },
    { name: "King Afterglow", title: "Crown Champion", kart: 13,
      note: "Beat his echo and the crown is yours." }
  ];

  var TROPHY_KINDS = [
    "Gold Echo", "Silver Wake", "Bronze Draft", "Clean Line",
    "Shortcut Star", "Comeback Crown", "No-Spin Shield", "Champion's Cup"
  ];

  function buildCircuit(i) {
    var cup = Math.floor(i / 3);
    var corners = [];
    for (var c = 0; c < 12; c++) {
      corners.push({
        n: c + 1,
        name: CORNER_FLAVOUR[(c + i) % 12] + " " + CORNER_WORDS[c],
        at: (c + 0.5) / 12,
        bend: ((i * 7 + c * 3) % 5 - 2) * 0.35
      });
    }
    var shortcuts = [];
    for (var sIdx = 0; sIdx < 3; sIdx++) {
      shortcuts.push({
        n: sIdx + 1,
        name: CIRCUIT_NAMES[i].split(" ")[0] + " Cut " + (sIdx + 1),
        at: 0.18 + sIdx * 0.31,
        side: sIdx % 2 === 0 ? 1 : -1,
        gain: 0.9 + ((i + sIdx) % 4) * 0.25
      });
    }
    var trophies = TROPHY_KINDS.map(function (kind, t) {
      return { kind: kind, circuit: CIRCUIT_NAMES[i], slot: t + 1 };
    });
    return {
      idx: i, name: CIRCUIT_NAMES[i], cup: CUPS[cup].name,
      cupIdx: cup, hue: CUPS[cup].hue, region: CUPS[cup].region,
      length: 2600 + (i % 6) * 220, laps: 3,
      corners: corners, shortcuts: shortcuts, trophies: trophies,
      seed: 1000 + i * 137
    };
  }

  var CIRCUITS = CIRCUIT_NAMES.map(function (_, i) { return buildCircuit(i); });

  function counts() {
    var shortcuts = 0, corners = 0, trophies = 0;
    CIRCUITS.forEach(function (c) {
      shortcuts += c.shortcuts.length;
      corners += c.corners.length;
      trophies += c.trophies.length;
    });
    return {
      circuits: CIRCUITS.length, cups: CUPS.length,
      shortcuts: shortcuts, corners: corners,
      champions: CHAMPIONS.length, trophies: trophies
    };
  }

  window.GGP_DATA = {
    CUPS: CUPS, CIRCUITS: CIRCUITS, CHAMPIONS: CHAMPIONS,
    TROPHY_KINDS: TROPHY_KINDS, counts: counts
  };
})();
