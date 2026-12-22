// LANTERN ALLEY GP — track geometry, stalls, coins, item boxes.
// The circuit is a closed loop through a night market. One sector offers a
// choice: pay the 8-coin toll and cut through Lantern Alley, or take the
// free hairpin around the lantern tower and lose about six seconds.
(function (global) {
  "use strict";

  var TOLL_COINS = 8;
  var TOTAL_LAPS = 3;
  var KART_COUNT = 8;
  var ROAD_HALF = 62; // half-width of the drivable street, world units

  // --- Centreline -------------------------------------------------------
  // Hand-placed control points, smoothed with a Catmull-Rom spline.
  // Index BRANCH is where the toll alley leaves the main street;
  // index REJOIN is where it comes back. Between them the main street
  // loops out around the lantern tower (the hairpin).
  var CONTROL = [
    [300, 820], [560, 860], [830, 845], [1080, 800], [1280, 700],
    [1390, 540], [1360, 380], [1210, 270],           // east sweep up
    [1010, 215], [820, 230],                          // north straight
    [660, 300],                                       // <- BRANCH (10)
    [520, 210], [400, 110], [250, 120], [160, 250],   // hairpin loop
    [230, 400], [380, 470],                           // <- REJOIN (16)
    [300, 600], [215, 730]                            // west descent home
  ];
  var BRANCH = 10;
  var REJOIN = 16;

  // The alley itself: a lantern-strung cut straight across the market.
  var ALLEY_CONTROL = [
    [660, 300], [575, 360], [490, 420], [380, 470]
  ];

  function catmull(p0, p1, p2, p3, t) {
    var t2 = t * t, t3 = t2 * t;
    return [
      0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
    ];
  }

  // Sample a closed loop through `pts`, `per` samples per segment.
  function sampleClosed(pts, per) {
    var out = [], n = pts.length, i, j;
    for (i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i];
      var p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (j = 0; j < per; j++) out.push(catmull(p0, p1, p2, p3, j / per));
    }
    return out;
  }

  // Sample an open chain (used for the alley between its two endpoints).
  function sampleOpen(pts, per) {
    var out = [], i, j;
    var ext = [pts[0]].concat(pts, [pts[pts.length - 1]]);
    for (i = 0; i < pts.length - 1; i++) {
      for (j = 0; j < per; j++) {
        out.push(catmull(ext[i], ext[i + 1], ext[i + 2], ext[i + 3], j / per));
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }

  function buildRoute(points) {
    var cum = [0], i, dx, dy;
    for (i = 1; i <= points.length; i++) {
      var a = points[i - 1], b = points[i % points.length];
      dx = b[0] - a[0]; dy = b[1] - a[1];
      cum.push(cum[i - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    return { points: points, cum: cum, length: cum[points.length] };
  }

  var PER = 14; // samples per control segment
  var mainPoints = sampleClosed(CONTROL, PER);
  var mainRoute = buildRoute(mainPoints);

  // Shortcut route: identical prefix up to the branch point, the alley,
  // then the identical suffix from the rejoin point. Sharing prefix/suffix
  // means a kart can switch routes at the toll gate with no teleport.
  var branchIdx = BRANCH * PER;
  var rejoinIdx = REJOIN * PER;
  var alleyPoints = sampleOpen(ALLEY_CONTROL, 16);
  var shortPoints = mainPoints.slice(0, branchIdx)
    .concat(alleyPoints.slice(0, -1))
    .concat(mainPoints.slice(rejoinIdx));
  var shortRoute = buildRoute(shortPoints);

  var branchDist = mainRoute.cum[branchIdx];   // toll gate position (main)
  var rejoinDistMain = mainRoute.cum[rejoinIdx];
  var hairpinLen = rejoinDistMain - branchDist;
  var alleyLen = 0;
  (function () {
    for (var i = 1; i < alleyPoints.length; i++) {
      var dx = alleyPoints[i][0] - alleyPoints[i - 1][0];
      var dy = alleyPoints[i][1] - alleyPoints[i - 1][1];
      alleyLen += Math.sqrt(dx * dx + dy * dy);
    }
  })();
  // The hairpin is a slow, tight loop (~140 units/s through it) while the
  // alley is a fast straight (~235 units/s), so the cut saves ~6 seconds.
  var shortcutSavingSec = hairpinLen / 140 - alleyLen / 235;

  // Position + heading + curvature at arc distance `d` on a route.
  function pointAt(route, d) {
    var L = route.length;
    d = ((d % L) + L) % L;
    var lo = 0, hi = route.points.length;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (route.cum[mid + 1] < d) lo = mid + 1; else hi = mid;
    }
    var i = lo, segLen = route.cum[i + 1] - route.cum[i] || 1;
    var t = (d - route.cum[i]) / segLen;
    var a = route.points[i], b = route.points[(i + 1) % route.points.length];
    var x = a[0] + (b[0] - a[0]) * t;
    var y = a[1] + (b[1] - a[1]) * t;
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    // Curvature from heading change over the next few samples (drift zones).
    var ahead = route.points[(i + 6) % route.points.length];
    var ang2 = Math.atan2(ahead[1] - y, ahead[0] - x);
    var turn = ang2 - ang;
    while (turn > Math.PI) turn -= 2 * Math.PI;
    while (turn < -Math.PI) turn += 2 * Math.PI;
    return { x: x, y: y, ang: ang, turn: turn };
  }

  // World position for a kart at distance d with lateral offset `lat`
  // (positive = left of travel direction).
  function kartPos(route, d, lat) {
    var p = pointAt(route, d);
    var nx = -Math.sin(p.ang), ny = Math.cos(p.ang);
    return { x: p.x + nx * lat, y: p.y + ny * lat, ang: p.ang, turn: p.turn };
  }

  // --- Deterministic scatter helpers ------------------------------------
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // --- 36 night-market stalls -------------------------------------------
  // Each stall sits just off the street, facing it, with a striped awning,
  // a name board and a string of lanterns. Names make them countable.
  var STALL_NAMES = [
    "DUMPLING", "NOODLE", "TEA", "SKEWER", "MOCHI", "LANTERN",
    "SPICE", "MELON", "TOFU", "PASTRY", "HERB", "SILK",
    "BAMBOO", "PEPPER", "HONEY", "RICE", "PLUM", "GINGER",
    "SESAME", "WONTON", "BARLEY", "MINT", "CITRUS", "ALMOND",
    "CHILI", "SOUP", "CAKE", "FRUIT", "NUTS", "BROTH",
    "JELLY", "GRILL", "SWEETS", "TONIC", "FAN", "CHARM"
  ];
  var STALL_HUES = [8, 32, 48, 96, 150, 190, 265, 320];
  var stalls = [];
  (function buildStalls() {
    var rand = rng(20261222);
    for (var i = 0; i < 36; i++) {
      // Spread evenly around the main route, alternating sides; a few
      // line the alley so the shortcut reads as a market lane too.
      var onAlley = i >= 30;
      var route = onAlley ? shortRoute : mainRoute;
      var frac = onAlley ? (branchDist + 60 + (i - 30) * 55) / route.length
                         : (i + 0.5) / 30;
      var d = frac * route.length;
      var side = i % 2 === 0 ? 1 : -1;
      var lat = side * (ROAD_HALF + (onAlley ? 40 : 60) + rand() * 26);
      var p = kartPos(route, d, lat);
      stalls.push({
        name: STALL_NAMES[i], x: p.x, y: p.y, ang: p.ang,
        side: side, hue: STALL_HUES[i % STALL_HUES.length],
        w: (onAlley ? 58 : 74) + rand() * 18, seed: rand()
      });
    }
  })();

  // --- 72 coins ----------------------------------------------------------
  // Lines of coins reward the racing line; a rich seam runs through the
  // hairpin so the free route still pays you back toward the next toll.
  var coins = [];
  (function buildCoins() {
    var rand = rng(777);
    var i, d, lat;
    for (i = 0; i < 48; i++) {           // main street lines
      d = (i + 0.5) / 48 * mainRoute.length;
      lat = Math.sin(i * 1.7) * 34;
      coins.push({ route: "main", d: d, lat: lat, taken: 0, spin: rand() * 6 });
    }
    for (i = 0; i < 14; i++) {           // hairpin seam (free route pays)
      d = branchDist + 40 + i * (hairpinLen - 80) / 13;
      lat = (i % 2 === 0 ? -26 : 26);
      coins.push({ route: "main", d: d, lat: lat, taken: 0, spin: rand() * 6 });
    }
    for (i = 0; i < 10; i++) {           // alley crumbs
      d = branchDist + 30 + i * (alleyLen - 60) / 9;
      lat = Math.sin(i * 2.1) * 20;
      coins.push({ route: "short", d: d, lat: lat, taken: 0, spin: rand() * 6 });
    }
  })();

  // --- 24 item boxes ------------------------------------------------------
  var itemBoxes = [];
  (function buildBoxes() {
    for (var i = 0; i < 24; i++) {
      var onAlley = i >= 21;
      var d = onAlley
        ? branchDist + 70 + (i - 21) * 90
        : (i + 0.25) / 21 * mainRoute.length;
      itemBoxes.push({
        route: onAlley ? "short" : "main", d: d,
        lat: (i % 3 - 1) * 34, cooldown: 0, bob: i * 0.7
      });
    }
  })();

  // Lantern strings + crowd dots for atmosphere (deterministic).
  var lanterns = [];
  var crowd = [];
  (function buildAmbience() {
    var rand = rng(4242), i, p;
    for (i = 0; i < 130; i++) {
      var d = i / 130 * mainRoute.length;
      var side = i % 2 === 0 ? 1 : -1;
      p = kartPos(mainRoute, d, side * (ROAD_HALF + 14));
      lanterns.push({ x: p.x, y: p.y, hue: STALL_HUES[i % 8], r: 5 + rand() * 4, ph: rand() * 6 });
    }
    for (i = 0; i < 46; i++) { // alley lanterns, denser and golden
      var dd = branchDist + i / 46 * alleyLen;
      var s2 = i % 2 === 0 ? 1 : -1;
      p = kartPos(shortRoute, dd, s2 * (ROAD_HALF - 6));
      lanterns.push({ x: p.x, y: p.y, hue: 42, r: 6 + rand() * 4, ph: rand() * 6 });
    }
    for (i = 0; i < 260; i++) {
      var cd = rand() * mainRoute.length;
      var cs = rand() > 0.5 ? 1 : -1;
      p = kartPos(mainRoute, cd, cs * (ROAD_HALF + 24 + rand() * 70));
      crowd.push({ x: p.x, y: p.y, hue: Math.floor(rand() * 360), ph: rand() * 6 });
    }
  })();

  var Track = {
    TOLL_COINS: TOLL_COINS, TOTAL_LAPS: TOTAL_LAPS, KART_COUNT: KART_COUNT,
    ROAD_HALF: ROAD_HALF,
    mainRoute: mainRoute, shortRoute: shortRoute,
    branchDist: branchDist, rejoinDistMain: rejoinDistMain,
    hairpinLen: hairpinLen, alleyLen: alleyLen,
    shortcutSavingSec: shortcutSavingSec,
    stalls: stalls, coins: coins, itemBoxes: itemBoxes,
    lanterns: lanterns, crowd: crowd,
    alleyPoints: alleyPoints,
    pointAt: pointAt, kartPos: kartPos,
    routeFor: function (name) { return name === "short" ? shortRoute : mainRoute; }
  };

  global.LAGP = global.LAGP || {};
  global.LAGP.Track = Track;
  if (typeof module !== "undefined" && module.exports) module.exports = Track;
})(typeof window !== "undefined" ? window : globalThis);
