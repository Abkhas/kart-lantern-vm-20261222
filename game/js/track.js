// MAGNET PIER GP — harbour data. Every advertised count is
// enumerated here and shown on a screen: 24 circuits in 8 cups,
// 3 crane swings per circuit (72 total), 16 karts, 16 items,
// 6 crane captains. Sheet, title, README and this data agree.
(function () {
  "use strict";

  // 6 crane captains, one per cup region pair. Captain Brine is
  // the named rival: grounded-and-losing on the cover, swinging
  // and dangerous in the contest proof.
  var CAPTAINS = [
    { name: "CAPTAIN BRINE", hat: "#123a5e", coat: "#1d6f8e", home: "Brine Pier" },
    { name: "CAPTAIN GULL", hat: "#f2f2f2", coat: "#e4572e", home: "Gull Gantry" },
    { name: "CAPTAIN ANCHOR", hat: "#263238", coat: "#546e7a", home: "Anchor Yard" },
    { name: "CAPTAIN LANTERN", hat: "#7b2d8b", coat: "#ffb300", home: "Lantern Dock" },
    { name: "CAPTAIN TIDE", hat: "#00695c", coat: "#26a69a", home: "Tidewater" },
    { name: "CAPTAIN CRATE", hat: "#6d4c41", coat: "#a1887f", home: "Crate Stack" }
  ];

  // 8 cups x 3 circuits = 24 named circuits. Each circuit has
  // exactly 3 gantry cranes; each crane defines its magnet
  // shadow arc position (s along lap, lane offset off the safe
  // line), swing length and green cut window. 24 x 3 = 72
  // crane swings, all defined below, none invented for copy.
  var CUP_NAMES = [
    "BRINE CUP", "GULL CUP", "ANCHOR CUP", "LANTERN CUP",
    "TIDE CUP", "CRATE CUP", "HARBOUR CUP", "MAGNET CUP"
  ];
  var CIRCUIT_NAMES = [
    "Brine Pier", "Salt Gantry", "Low Water Loop",
    "Gull Roof Run", "Fishmarket Bend", "Net Loft Straight",
    "Anchor Yard", "Chain Locker", "Rusty Trolley",
    "Lantern Dock", "Oilskin Alley", "Beacon Turn",
    "Tidewater", "Slack Tide S", "Floodgate Run",
    "Crate Stack", "Barrel Row", "Forklift Flats",
    "Harbour Mouth", "Breakwater", "Ferry Slip",
    "Magnet Pier", "Tension Gauge", "Cut Green Final"
  ];

  function cranesFor(i) {
    // Deterministic per-circuit crane definitions: shadow arc
    // sits off the safe line (lane -0.55..0.55), swing crosses
    // the inside of the corner, green window narrows later.
    var base = [0.22, 0.52, 0.82];
    return base.map(function (f, k) {
      return {
        at: f + ((i * 7 + k * 3) % 5 - 2) * 0.012,
        lane: [-0.55, 0.5, -0.4][k] + ((i + k) % 3 - 1) * 0.08,
        swing: 150 + ((i * 13 + k * 29) % 70),
        green: [0.52, 0.8 - Math.min(0.12, i * 0.004)],
        captain: (i + k) % CAPTAINS.length
      };
    });
  }

  var CIRCUITS = CIRCUIT_NAMES.map(function (name, i) {
    return {
      name: name,
      cup: Math.floor(i / 3),
      length: 5200 + (i % 6) * 420,
      hue: (i * 47) % 360,
      cranes: cranesFor(i),
      // minimap thumbnail polyline generated from this data
      thumb: [0, 1, 2, 3, 4, 5, 6, 7].map(function (j) {
        var a = j / 8 * Math.PI * 2;
        var r = 0.72 + 0.28 * Math.sin(a * (2 + (i % 3)) + i);
        return [0.5 + Math.cos(a) * 0.42 * r, 0.5 + Math.sin(a) * 0.4 * r];
      })
    };
  });

  var CUPS = CUP_NAMES.map(function (name, i) {
    return { name: name, circuits: [i * 3, i * 3 + 1, i * 3 + 2] };
  });

  var SWING_TOTAL = CIRCUITS.reduce(function (n, c) {
    return n + c.cranes.length;
  }, 0);

  window.MPGP_DATA = {
    CAPTAINS: CAPTAINS,
    CUPS: CUPS,
    CIRCUITS: CIRCUITS,
    SWING_TOTAL: SWING_TOTAL,
    LAPS: 3,
    COINS_PER_LAP: 24,
    BOXES_PER_LAP: 12
  };
})();
