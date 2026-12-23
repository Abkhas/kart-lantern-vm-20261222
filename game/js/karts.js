// LANTERN ALLEY GP — kart roster, physics and AI drivers.
(function (global) {
  "use strict";
  global.LAGP = global.LAGP || {};
  if (!global.LAGP.Track && typeof require !== "undefined") {
    global.LAGP.Track = require("./track.js");
  }
  var Track = global.LAGP.Track;

  // Eight racers. MADAME VEX is the named rival: fastest AI, tolls the
  // alley every lap she can afford it, and taunts you on the HUD.
  // Distinct drivers: body colour, trim, skin, hair/hat style per racer
  // (hat: cap|bun|mohawk|band|chef|ears|crown|hood) — no kart blobs.
  var ROSTER = [
    { name: "YOU",          color: "#e63946", trim: "#ffffff", skin: "#f2c49b", hair: "#2b2118", hat: "cap",    skill: 1.00, player: true },
    { name: "MADAME VEX",   color: "#b5179e", trim: "#ffe5fa", skin: "#ffe8c9", hair: "#3a0a52", hat: "crown",  skill: 1.02, vex: true },
    { name: "OLD BAO",      color: "#2ec4b6", trim: "#073b3a", skin: "#e8b08a", hair: "#e8e8e8", hat: "bun",    skill: 0.995 },
    { name: "PEPPER LIN",   color: "#ff8fab", trim: "#7f1d3d", skin: "#ffd9b3", hair: "#c1121f", hat: "mohawk", skill: 0.985 },
    { name: "UNCLE MOCHI",  color: "#f4a261", trim: "#5f370e", skin: "#d99a68", hair: "#4a2c14", hat: "chef",   skill: 0.975 },
    { name: "SISTER TEA",   color: "#90e0a8", trim: "#14532d", skin: "#f7d7b0", hair: "#14532d", hat: "band",   skill: 0.965 },
    { name: "CAPTAIN SKEWER", color: "#4cc9f0", trim: "#0b2a4a", skin: "#c68642", hair: "#10121c", hat: "cap",  skill: 0.955 },
    { name: "LITTLE PLUM",  color: "#c77dff", trim: "#2d0a4e", skin: "#ffe0bd", hair: "#5c0a52", hat: "bun",    skill: 0.945 },
    { name: "GINGER FOX",   color: "#ff7b00", trim: "#3d1c00", skin: "#ffd9b3", hair: "#e85d04", hat: "ears",   skill: 0.940 },
    { name: "MINT BANDIT",  color: "#06d6a0", trim: "#04382a", skin: "#a9714b", hair: "#04382a", hat: "hood",   skill: 0.935 },
    { name: "BARON BROTH",  color: "#118ab2", trim: "#06283d", skin: "#f2c49b", hair: "#6b4d16", hat: "chef",   skill: 0.930 },
    { name: "PEACH PIRATE", color: "#ffb703", trim: "#5c1031", skin: "#8d5524", hair: "#10121c", hat: "band",   skill: 0.925 }
  ];

  var BASE_TOP = 150;      // units/s on a straight (~24s main-route lap)
  var ACCEL = 104;
  var BRAKE = 190;

  function makeKarts() {
    return ROSTER.map(function (r, i) {
      // Staggered grid just behind the start line (distance 0).
      var row = Math.floor(i / 2), col = i % 2;
      return {
        idx: i, name: r.name, color: r.color, trim: r.trim,
        skin: r.skin, hair: r.hair, hat: r.hat, slickCd: 0,
        skill: r.skill, isPlayer: !!r.player, isVex: !!r.vex,
        route: "main",
        d: -30 - row * 46,            // arc distance along current route
        lat: col === 0 ? -26 : 26,    // lateral offset from centreline
        latVel: 0, speed: 0, steerVis: 0,
        lap: 1, finished: false, finishTime: 0,
        coins: r.player ? 4 : 6,      // you start 4 short of the toll
        item: null, itemTimer: 0,
        boost: 0, shield: 0, spin: 0, driftCharge: 0, drifting: false,
        tollArmed: false, tollDecidedLap: 0, usedAlleyLap: 0,
        aiPhase: Math.random() * 6.28, aiItemDelay: 2 + Math.random() * 4,
        pos: 12, bestLap: 0, lapStart: 0, lastLapTime: 0, cat: 0, star: 0,
        x: 0, y: 0, ang: 0, wobble: Math.random() * 6.28
      };
    });
  }

  // Corner speed cap from curvature: the tight hairpin forces ~76-95,
  // sweepers allow near top speed. This is what makes the alley worth 8:
  // measured solo, the main lap is ~24s and the alley lap ~18s (−6s).
  function cornerCap(turn) {
    var t = Math.abs(turn);
    if (t < 0.12) return BASE_TOP;
    return Math.max(76, BASE_TOP - (t - 0.12) * 255);
  }

  function progressScore(k) {
    var route = Track.routeFor(k.route);
    var frac = Math.max(0, k.d) / route.length;
    return (k.lap - 1) * 10000 + frac * 10000 + (k.finished ? 50000 - k.finishTime : 0);
  }

  // One physics step. `input` = {throttle:-1..1, steer:-1..1, drift:bool}
  // for the player; AI builds its own input in aiInput().
  function stepKart(k, input, dt, race) {
    var route = Track.routeFor(k.route);
    var here = Track.pointAt(route, k.d);
    var ahead = Track.pointAt(route, k.d + 90 + k.speed * 0.35);
    var cap = Math.min(cornerCap(here.turn), cornerCap(ahead.turn) + 26);
    cap *= k.skill;
    if (race && race.rubberBand && !k.isPlayer) cap *= race.rubberBand(k);
    if (k.boost > 0) { cap += 68; k.boost -= dt; }
    if (k.shield > 0) k.shield -= dt;
    if (k.spin > 0) {
      k.spin -= dt;
      cap = Math.min(cap, 28);
      k.latVel += Math.sin(race.time * 22 + k.idx) * 160 * dt;
    }
    var offRoad = Math.abs(k.lat) > Track.ROAD_HALF;
    if (offRoad) cap = Math.min(cap, 72);

    if (input.throttle > 0) {
      k.speed += ACCEL * input.throttle * dt * (k.speed < cap ? 1 : 0.25);
    } else if (input.throttle < 0) {
      k.speed += (k.speed > 4 ? -BRAKE : -70) * dt;
    } else {
      k.speed -= 34 * dt; // coast drag
    }
    // Ease toward the corner cap instead of slamming into it.
    if (k.speed > cap) k.speed = Math.max(cap, k.speed - 190 * dt);
    k.speed = Math.max(-34, Math.min(BASE_TOP + 76, k.speed));

    // Steering moves you across the street; faster = wider, drifting
    // holds a tighter line and banks charge in real corners.
    var cornering = Math.abs(here.turn) > 0.16 && k.speed > 62;
    k.drifting = !!(input.drift && cornering && Math.abs(input.steer) > 0.1 && k.spin <= 0);
    if (k.drifting) {
      k.driftCharge = Math.min(1.6, k.driftCharge + dt * 0.85);
      k.speed = Math.max(k.speed - 14 * dt, cap * 0.94);
    } else if (k.driftCharge > 0) {
      if (k.driftCharge > 0.45) {
        k.boost = Math.max(k.boost, 0.55 + k.driftCharge * 0.55);
        if (race) race.onDriftBoost(k);
      }
      k.driftCharge = 0;
    }
    var steerPower = 86 + Math.min(56, Math.abs(k.speed) * 0.42);
    if (k.drifting) steerPower *= 1.35;
    k.latVel += input.steer * steerPower * 3.1 * dt;
    k.latVel *= Math.pow(0.0018, dt); // lateral grip
    k.lat += k.latVel * dt;
    var latLimit = Track.ROAD_HALF + 34;
    if (k.lat > latLimit) { k.lat = latLimit; k.latVel = Math.min(k.latVel, 0); }
    if (k.lat < -latLimit) { k.lat = -latLimit; k.latVel = Math.max(k.latVel, 0); }
    k.steerVis += ((input.steer || 0) - k.steerVis) * Math.min(1, dt * 9);

    k.d += k.speed * dt;
    var p = Track.kartPos(route, k.d, k.lat);
    k.x = p.x; k.y = p.y; k.ang = p.ang;
    k.offRoad = offRoad;
    return here;
  }

  // AI driver: follows a wandering racing line, brakes for corners via
  // the shared corner cap, drifts the hairpin, and decides on the toll.
  function aiInput(k, dt, race) {
    var route = Track.routeFor(k.route);
    var ahead = Track.pointAt(route, k.d + 130);
    // Racing line: lean to the inside of the coming corner, plus a
    // personal wander so the pack does not stack into one file.
    var targetLat = Math.max(-38, Math.min(38, -ahead.turn * 150))
      + Math.sin(race.time * 0.55 + k.aiPhase) * 13;
    // Avoid the kart directly ahead by slipping to the other side.
    for (var i = 0; i < race.karts.length; i++) {
      var o = race.karts[i];
      if (o === k || o.route !== k.route) continue;
      var gap = o.d - k.d;
      if (gap > 0 && gap < 64 && Math.abs(o.lat - k.lat) < 26) {
        targetLat = o.lat + (k.lat >= o.lat ? 34 : -34);
      }
    }
    var steer = Math.max(-1, Math.min(1, (targetLat - k.lat) / 30));
    // AI drifts through real corners, spilling its oil lane as it goes.
    var drift = Math.abs(ahead.turn) > 0.2 && k.speed > 68;
    return { throttle: 1, steer: steer, drift: drift };
  }

  // Toll decision for an AI kart reaching the gate approach.
  // Madame Vex tolls every lap she can afford; others weigh coins and
  // position — trailing karts gamble on the cut more often.
  function aiWantsToll(k) {
    if (k.coins < Track.TOLL_COINS) return false;
    if (k.isVex) return true;
    var gamble = 0.34 + (k.pos - 1) * 0.07; // comeback pressure
    return Math.random() < gamble;
  }

  global.LAGP.Karts = {
    ROSTER: ROSTER, BASE_TOP: BASE_TOP,
    makeKarts: makeKarts, stepKart: stepKart, aiInput: aiInput,
    aiWantsToll: aiWantsToll, progressScore: progressScore, cornerCap: cornerCap
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = global.LAGP.Karts;
  }
})(typeof window !== "undefined" ? window : globalThis);
