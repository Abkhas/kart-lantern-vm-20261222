// LANTERN ALLEY GP — BREAKWALL GP. Race state, the
// breakable-wall shortcut ledger, drift tiers, persistent
// soup slicks, AI, items, input, staged scenes
// (?shot=1..4, all live race frames).
//
// BREAKWALL, the primary lever: every circuit has 3
// cracked brick walls (24 circuits x 3 = 72 player-made
// shortcuts, enumerated in track.js). Ram a wall at speed
// on the wall lane and it SMASHES open permanently —
// impact costs you 0.8s, the cut through it saves 3.2s
// every lap after. But the hole stays for everyone:
// rivals take YOUR cut on later laps and gain the same
// 3.2s against you (VEX USED YOUR CUT), unless you drop
// Rubble to re-block it for a lap. Every wall state,
// breaker, gain, impact loss and rival use is written to
// the breakwall ledger. Soup comeback stays secondary:
// your old soup still spins the leader for 6s, P8 to P3.
//
// The continuous mechanic: drifting spills lantern oil in
// your colour (gold you, magenta Madame Vex). The lane
// stays all race; riding your own oil boosts, rival oil
// drags, repainting a rival tile contests it. Drift has
// three tiers — tier 1/2/3 release for +9/+18/+27 km/h,
// and a tier-3 release EARNS an item by play. Every lap
// the fork asks again: PAY 8 COINS and the toll cut cuts
// 84m, saving 6 seconds, while every rival who painted
// oil collects a +1 contested-toll dividend; or run the
// FREE alley past the item boxes — and your soup slicks,
// dropped laps ago, still spin whoever leads into them.
// Grid countdown 3-2-1 launches all 16 inside 1.9s, and
// the finish records the photo-finish gap in hundredths.
// COMEBACK causality is tracked live: your worst place and
// place history, the gap to the leader in seconds (it
// closes as you climb), and the lap-scaled soup spin that
// stops the leader — a slick you dropped laps ago spins
// Madame Vex ahead of you and costs her 6 seconds, which
// is how P8 becomes P3. Hidden alley mouths glow at the
// named corners until discovered by driving them.
// LANTERN TIDE: at lap 3 the giant floodgate at Soup
// Hairpin opens and the low alley floods into a tide
// channel. Steer left into the TIDE LINE (-2.4s if held,
// but hug the deep current at the wall and it spins you)
// or right up the dry HIGH LINE lantern stairs (+1.1s,
// safe). Rivals choose too: a deep-tide rival visibly
// spins in the current, a high-line rival visibly loses
// the gap. The tide ledger records every choice, gain,
// loss and spin, and holding the tide line to the finish
// is how the comeback ends in 1ST PLACE.
(function () {
  "use strict";
  var D = window.GGP_DATA;
  var K = window.GGP_KARTS.ROSTER;
  var I = window.GGP_ITEMS;
  var A = window.GGP_AUDIO;
  var R = window.GGP_RENDER;
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");

  var race = null;
  var keys = {};
  var shot = null;
  var shotT = 2.4;

  function newRace(circuitIdx) {
    var karts = K.map(function (r, i) {
      return {
        idx: i, name: r.name, skill: r.skill,
        s: -i * 24, lane: (i % 4 - 1.5) * 0.42,
        speed: 0, speedKmh: 0, lap: 1, lapStart: 0,
        coins: i === 0 ? 9 : 6, item: null,
        boostT: 0, spinT: 0, shieldT: 0, tollPass: false,
        driftCharge: 0, drifting: false, lastPaintS: -999,
        finished: false, finishTime: 0,
        tideLine: null, tideKey: "", inTide: false,
        tollKey: "", boxKey: "", slickCooldown: 0
      };
    });
    return {
      state: "cover", circuit: circuitIdx, time: 0,
      countdownT: 0, gapSpread: 1.9, finishGap: null,
      karts: karts, place: 8, message: "", messageT: 0,
      driftCharge: 0, driftTier: 0, onOil: false,
      cutsFound: {},     // wall id -> best split seconds
      cutTimer: null,    // {id, zone, lap, start} while in a cut
      lastSplit: null,   // {id, split} most recent cut run
      gapDisplay: null,  // staged HUD gap override (shots)
      breakwall: {       // BREAKWALL ledger, 72 walls total
        walls: {},       // wall id -> {brokenBy, lap, reblockedUntilLap}
        total: 72, brokenCount: 0, yourCuts: [],
        rivalUses: [],   // {name, wallId, lap, gain}
        vexUsedYourCut: false, impactLoss: 0,
        cutGain: 0, lastEvent: ""
      },
      comeback: {        // live P8 -> P3 causality ledger
        worstPlace: 1, placeHistory: [], gapStart: 0,
        gapToLeader: 0, leaderName: "", leaderSpun: false,
        leaderSpinLoss: 0, soupOwner: null, climbed: 0
      },
      tide: {            // LANTERN TIDE lap-3 ledger
        tideOpen: false, openedAtLap: 0, waterLevel: 0,
        lineChosen: null, tideGain: 0, tideLoss: 0,
        rivalTideSpin: false, rivalTideName: "",
        rivalHighLoss: 0, rivalHighName: "",
        choices: {}, finishPlace: null, won: false
      },
      oil: [],           // {s, lane, owner} painted tiles
      slicks: [          // soup left on the road, all race
        { s: 780, lane: 0.2, owner: 0 },
        { s: 1430, lane: -0.3, owner: 2 },
        { s: 2080, lane: 0.45, owner: 0 }
      ]
    };
  }

  function circ() { return D.CIRCUITS[race.circuit]; }
  function lapFrac(k) {
    var L = circ().length;
    return ((k.s % L) + L) % L / L;
  }

  function standings() {
    return race.karts.slice()
      .sort(function (a, b) { return b.s - a.s; })
      .map(function (k) {
        return { name: k.name, s: k.s, idx: k.idx,
          item: k.item === null ? null : I.ITEMS[k.item].name,
          spinT: k.spinT };
      });
  }

  function computePlace() {
    var sorted = race.karts.slice().sort(function (a, b) {
      return b.s - a.s;
    });
    race.place = sorted.indexOf(race.karts[0]) + 1;
    // COMEBACK ledger: worst place, every place change in
    // order, and the live gap to the leader in seconds.
    var cb = race.comeback, me = race.karts[0];
    if (race.state === "race" || race.state === "finish") {
      if (race.place > cb.worstPlace) cb.worstPlace = race.place;
      var hist = cb.placeHistory;
      if (!hist.length || hist[hist.length - 1] !== race.place)
        hist.push(race.place);
      var leader = sorted[0];
      cb.leaderName = leader.name;
      cb.gapToLeader = leader === me ? 0 : Math.round(
        (leader.s - me.s) / Math.max(18, me.speed) * 10) / 10;
      if (cb.gapToLeader > cb.gapStart) cb.gapStart = cb.gapToLeader;
      cb.climbed = Math.max(0, cb.worstPlace - race.place);
    }
    return sorted;
  }

  function say(msg) { race.message = msg; race.messageT = 2.6; }

  // Paint one oil tile under a drifting kart; repainting a
  // rival tile contests it to the new owner's colour.
  function paintOil(k) {
    if (k.s - k.lastPaintS < 26) return;
    k.lastPaintS = k.s;
    for (var i = 0; i < race.oil.length; i++) {
      var t = race.oil[i];
      if (Math.abs(t.s - k.s) < 26 && Math.abs(t.lane - k.lane) < 0.4) {
        t.owner = k.idx; t.lane = k.lane; t.s = k.s;
        return;
      }
    }
    race.oil.push({ s: k.s, lane: k.lane, owner: k.idx });
    if (race.oil.length > 900) race.oil.splice(0, 100);
  }

  function oilAt(k) {
    var best = null, bestD = 1e9;
    race.oil.forEach(function (t) {
      var ds = Math.abs(t.s - k.s);
      if (ds < 34 && Math.abs(t.lane - k.lane) < 0.38 && ds < bestD) {
        best = t; bestD = ds;
      }
    });
    return best;
  }

  function oilShares() {
    var mine = 0, vex = 0;
    race.oil.forEach(function (t) {
      if (t.owner === 0) mine++;
      if (t.owner === 1) vex++;
    });
    return { you: mine, vex: vex, total: race.oil.length };
  }

  function useItem(k) {
    if (k.item === null || k.spinT > 0) return;
    var it = I.ITEMS[k.item];
    var power = it.power || 1;
    k.item = null;
    if (it.effect === "boost") {
      k.boostT = 2.2 * power;
      if (k.idx === 0) { A.draft(); say(it.name.toUpperCase() + "!"); }
    } else if (it.effect === "coins") {
      k.coins += 5 * power;
      if (k.idx === 0) { A.coin(); say("+" + 5 * power + " COINS"); }
    } else if (it.effect === "shield") {
      k.shieldT = 6 * power;
      if (k.idx === 0) say(it.name.toUpperCase() + " UP");
    } else if (it.effect === "tollpass") {
      k.tollPass = true;
      if (k.idx === 0) say("TOLL PASS — NEXT GATE FREE");
    } else if (it.effect === "slick") {
      race.slicks.push({ s: k.s - 30, lane: k.lane, owner: k.idx });
      if (power > 1) race.slicks.push(
        { s: k.s - 90, lane: -k.lane, owner: k.idx });
      if (k.idx === 0) say("SOUP SLICK DROPPED — IT STAYS");
    } else if (it.effect === "reblock") {
      // Rubble Drop: re-block your nearest cut for a lap
      // so rivals cannot use the shortcut you made.
      var bw2 = race.breakwall, blocked = null;
      Object.keys(bw2.walls).forEach(function (wid) {
        if (bw2.walls[wid].brokenBy === k.idx && !blocked)
          blocked = wid;
      });
      if (blocked) {
        bw2.walls[blocked].reblockedUntilLap = k.lap + 1;
        bw2.lastEvent = "CUT RE-BLOCKED";
        if (k.idx === 0) say("RUBBLE — YOUR CUT RE-BLOCKED");
      } else if (k.idx === 0) say("RUBBLE — NO CUT TO BLOCK");
    } else if (it.effect === "dividend") {
      var paid = 0;
      race.karts.forEach(function (o) {
        if (o !== k && o.coins > 0) { o.coins -= 1; paid++; }
      });
      k.coins += paid;
      if (k.idx === 0) { A.coin(); say("TOLL DIVIDEND +" + paid); }
    } else if (it.effect === "tier") {
      k.driftCharge = 1; k.boostT = Math.max(k.boostT, 2.6);
      if (k.idx === 0) say("DRIFT RIBBON — TIER 3 +27 km/h");
    } else { // spin / decoy: hit the kart ahead
      var ahead = null;
      race.karts.forEach(function (o) {
        if (o !== k && o.s > k.s && o.s - k.s < 260 &&
            (!ahead || o.s < ahead.s)) ahead = o;
      });
      if (ahead && ahead.shieldT <= 0) {
        ahead.spinT = 1.8 * power; ahead.speed *= 0.3;
        if (k.idx === 0) { A.spin(); say(ahead.name + " SPUN!"); }
        if (ahead.idx === 0) { A.spin(); say("SPUN BY " + k.name); }
      } else if (k.idx === 0) say(it.name.toUpperCase() + " FIZZLES");
    }
  }

  function stepKart(k, dt) {
    var c = circ(), L = c.length;
    var isPlayer = k.idx === 0;
    var steer = 0;
    if (isPlayer && race.state === "race") {
      if (keys.ArrowLeft || keys.KeyA) steer -= 1;
      if (keys.ArrowRight || keys.KeyD) steer += 1;
      k.lane += steer * dt * 1.7;
      if (keys.ShiftLeft || keys.ShiftRight) useItem(k);
      if (keys.Space && k.item !== null) useItem(k);
    } else if (race.state === "race") {
      var target = Math.sin(race.time * 0.35 + k.idx * 1.7) * 0.6;
      // AI sometimes takes the toll lane, sometimes free
      var fracA = lapFrac(k);
      if (fracA > 0.1 && fracA < 0.45)
        target = (k.idx + k.lap) % 3 === 0 ? 0.85 : -0.8;
      // LANTERN TIDE: on lap 3 rivals visibly choose —
      // most hold the tide channel, some climb the safe
      // high stairs, and one greedy rival hugs the deep
      // current at the wall, where it will spin them.
      if (k.lap >= 3 && fracA > 0.30 && fracA < 0.66) {
        if (k.idx % 5 === 3) target = -0.92;      // deep: spins
        else if (k.idx % 3 === 1) target = 0.68;  // high: safe
        else target = -0.52;                      // tide: held
      }
      steer = Math.max(-1, Math.min(1, (target - k.lane) * 2));
      k.lane += steer * dt * 1.15;
      if (k.item !== null && Math.random() < dt * 0.25) useItem(k);
    }
    k.lane = Math.max(-1.05, Math.min(1.05, k.lane));

    // DRIFT TIERS: hard steering spills oil and charges the
    // meter through tier 1 (+9 km/h), tier 2 (+18), tier 3
    // (+27). Release pays the tier; a tier-3 release also
    // EARNS an item by play, no box needed.
    var wasDrifting = k.drifting;
    k.drifting = race.state === "race" && k.spinT <= 0 &&
      Math.abs(steer) > 0.55 && k.speed > 22;
    if (k.drifting) {
      k.driftCharge = Math.min(1, k.driftCharge + dt * 0.55);
      paintOil(k);
    } else {
      var tier = k.driftCharge >= 0.92 ? 3
        : k.driftCharge >= 0.66 ? 2
        : k.driftCharge >= 0.33 ? 1 : 0;
      if (wasDrifting && tier > 0) {
        k.boostT = Math.max(k.boostT, 0.8 + tier * 0.7);
        k.speed += tier * 2.5;   // +9 / +18 / +27 km/h
        if (tier === 3 && k.item === null) {
          k.item = I.draw(computePlace().indexOf(k) + 1);
          if (isPlayer) {
            A.item();
            say("TIER 3 +27 — EARNED " +
              I.ITEMS[k.item].name.toUpperCase());
          }
        } else if (isPlayer) {
          A.draft(); say("TIER " + tier + " +" + tier * 9 + " km/h");
        }
      }
      k.driftCharge = Math.max(0, k.driftCharge - dt * 1.4);
    }
    if (isPlayer) {
      race.driftCharge = k.driftCharge;
      race.driftTier = k.driftCharge >= 0.92 ? 3
        : k.driftCharge >= 0.66 ? 2
        : k.driftCharge >= 0.33 ? 1 : 0;
    }

    var top = 52 * (0.82 + k.skill * 0.24);
    if (k.boostT > 0) { top += 14; k.boostT -= dt; }
    if (k.shieldT > 0) k.shieldT -= dt;
    if (k.slickCooldown > 0) k.slickCooldown -= dt;

    // OIL LANE: own colour boosts, rival colour drags.
    var tile = oilAt(k);
    var onOwnOil = tile && tile.owner === k.idx;
    if (onOwnOil) top += 9;
    else if (tile) top -= 8;
    if (isPlayer) race.onOil = !!onOwnOil;

    // THE FORK: toll lane (left) vs free alley (right),
    // at each of the circuit's 3 priced shortcuts.
    var frac = lapFrac(k);
    var zone = -1;
    c.shortcuts.forEach(function (sc, i) {
      if (Math.abs(frac - sc.at) < 0.09) zone = i;
    });
    // SPLIT TIMER: leaving a timed cut posts the split vs
    // the free-alley par and stamps the discovery ledger.
    if (isPlayer && race.cutTimer && zone !== race.cutTimer.zone) {
      var ct = race.cutTimer; race.cutTimer = null;
      var cutTime = Math.max(1.2, race.time - ct.start);
      var split = Math.round((cutTime - ct.par) * 10) / 10;
      if (race.cutsFound[ct.id] === undefined ||
          split < race.cutsFound[ct.id])
        race.cutsFound[ct.id] = split;
      race.lastSplit = { id: ct.id, split: split,
        found: Object.keys(race.cutsFound).length };
      say("ALLEY " + ct.id + "/72 " +
        (split < 0 ? "" : "+") + split.toFixed(1) + "s vs FREE");
    }
    if (zone >= 0 && race.state === "race") {
      var key = k.lap + ":" + zone;
      if (k.lane < -0.55) {           // BREAKWALL lane
        var sc0 = c.shortcuts[zone];
        var bw = race.breakwall;
        var wall = bw.walls[sc0.id];
        var reblocked = wall &&
          wall.reblockedUntilLap >= k.lap;
        if (k.tollKey !== key) {
          k.tollKey = key;
          if (isPlayer && !race.cutTimer) {
            race.cutTimer = { id: sc0.id, zone: zone, lap: k.lap,
              start: race.time, par: sc0.parSeconds };
          }
          if (!wall) {
            // RAM IT: wall smashes open permanently.
            // Impact costs 0.8s once; the cut then saves
            // 3.2s a lap — for EVERYONE, rivals included.
            bw.walls[sc0.id] = { brokenBy: k.idx, lap: k.lap,
              reblockedUntilLap: 0 };
            bw.brokenCount =
              Object.keys(bw.walls).length;
            k.speed *= 0.55;          // impact cost
            k.boostT = Math.max(k.boostT, 1.6);
            if (isPlayer) {
              bw.yourCuts.push(sc0.id);
              bw.impactLoss = sc0.impactCostSeconds;
              bw.cutGain = sc0.savesSeconds;
              bw.lastEvent = "YOUR CUT OPEN -3.2s";
              race.cutsFound[sc0.id] = -3.2;
              A.spin();
              say("SMASH! YOUR CUT OPEN -3.2s — " +
                "RIVALS USE IT TOO");
            } else {
              bw.lastEvent = k.name + " BROKE A WALL";
              say(k.name.replace("MADAME ", "") +
                " SMASHED A WALL OPEN!");
            }
          } else if (reblocked) {
            k.speed *= 0.7;           // rubble blocks the cut
            if (isPlayer) say("RUBBLE BLOCKS THE CUT!");
          } else {
            // Cut is open: gain 3.2s. If a rival takes a
            // cut YOU made, that is the loss, recorded.
            k.boostT = Math.max(k.boostT, 2.4);
            k.speed += 5;
            if (!isPlayer && wall.brokenBy === 0) {
              bw.rivalUses.push({ name: k.name,
                wallId: sc0.id, lap: k.lap, gain: 3.2 });
              if (k.idx === 1) bw.vexUsedYourCut = true;
              bw.lastEvent = k.name + " USED YOUR CUT";
              say(k.name.replace("MADAME ", "") +
                " USED YOUR CUT -3.2s!");
            } else if (isPlayer) {
              bw.cutGain = sc0.savesSeconds;
              say("YOUR CUT -3.2s");
            }
          }
        }
        if (!reblocked) top += 9;     // cut is the fast line
      } else if (k.lane > 0.55) {     // free alley: boxes
        top -= 3;                     // the long way round
        if (k.boxKey !== key) {
          k.boxKey = key;
          k.item = I.draw(computePlace().indexOf(k) + 1);
          k.coins += 2;
          if (isPlayer) {
            A.item(); say("FREE ALLEY — " + I.ITEMS[k.item].name);
          }
        }
      }
    }

    // LANTERN TIDE — lap 3 floodgate at Soup Hairpin.
    // The gate opens as the field reaches lap 3 and the
    // low alley floods (waterLevel rises 0 -> 1). In the
    // flooded segment steering IS the decision: left of
    // the divider is the TIDE LINE, a fast current worth
    // -2.4s if held in the channel, but the deep water
    // against the wall (lane < -0.82) grabs and SPINS
    // you; right is the HIGH LINE, dry lantern stairs,
    // safe and +1.1s slower. Every kart's choice, gain,
    // loss and spin is written to the tide ledger once
    // per lap, and the speed effect runs the whole
    // segment, so the standings visibly react.
    var td = race.tide;
    if (!td.tideOpen && race.state === "race" &&
        race.karts.some(function (o) { return o.lap >= 3; })) {
      td.tideOpen = true; td.openedAtLap = 3;
      say("LAP 3 — FLOODGATE OPENS! TIDE OR HIGH?");
    }
    if (td.tideOpen && td.waterLevel < 1)
      td.waterLevel = Math.min(1, td.waterLevel + dt * 0.45);
    k.inTide = false;
    if (td.tideOpen && k.lap >= 3 && race.state === "race" &&
        frac > 0.42 && frac < 0.62) {
      var tideKey = k.lap + ":tide";
      if (k.lane < -0.25) {              // TIDE LINE
        k.inTide = true; top += 13;      // current carries you
        if (k.tideKey !== tideKey) {
          k.tideKey = tideKey; k.tideLine = "tide";
          td.choices[k.name] = "tide";
          if (k.lane < -0.82 && k.spinT <= 0 &&
              k.shieldT <= 0) {          // deep current grabs
            k.spinT = 2.4; k.speed *= 0.3;
            if (isPlayer) {
              td.lineChosen = "tide-deep";
              td.tideLoss = 2.4;
              A.spin();
              say("DEEP CURRENT SPUN YOU — TIDE LINE LOST");
            } else {
              td.rivalTideSpin = true;
              td.rivalTideName = k.name;
              say(k.name.replace("MADAME ", "") +
                " SPUN IN THE TIDE CURRENT!");
            }
          } else {
            k.boostT = Math.max(k.boostT, 2.6);
            k.speed += 6;
            if (isPlayer) {
              td.lineChosen = "tide"; td.tideGain = 2.4;
              A.draft();
              say("TIDE LINE HELD -2.4s — HOLD THE CHANNEL!");
            }
          }
        }
      } else if (k.lane > 0.25) {        // HIGH LINE
        top -= 7;                        // dry stairs, slower
        if (k.tideKey !== tideKey) {
          k.tideKey = tideKey; k.tideLine = "high";
          td.choices[k.name] = "high";
          k.speed *= 0.92;
          if (isPlayer) {
            td.lineChosen = "high"; td.tideLoss = 1.1;
            say("HIGH LINE +1.1s — SAFE, BUT SLOW");
          } else if (!td.rivalHighName) {
            td.rivalHighLoss = 1.1;
            td.rivalHighName = k.name;
            say(k.name.replace("MADAME ", "") +
              " TOOK THE HIGH LINE +1.1s");
          }
        }
      }
    }

    // SOUP SLICKS stay: leader into one spins, place lost.
    if (race.state === "race" && k.spinT <= 0 &&
        k.slickCooldown <= 0 && k.shieldT <= 0) {
      for (var si = 0; si < race.slicks.length; si++) {
        var sl = race.slicks[si];
        var lapS = ((k.s % L) + L) % L;
        var slickLapS = ((sl.s % L) + L) % L;
        if (sl.owner !== k.idx && Math.abs(lapS - slickLapS) < 22 &&
            Math.abs(k.lane - sl.lane) < 0.34 && k.s > L * 0.5) {
          // Lap-scaled: a leader who hits your old soup on
          // lap 2/3 spins longer and loses 6 seconds of
          // pace — the comeback swing, recorded live.
          var sortedNow = race.karts.slice().sort(
            function (a, b) { return b.s - a.s; });
          var wasLeader = sortedNow[0] === k && !isPlayer;
          k.spinT = wasLeader ? 2.2 + k.lap * 0.7 : 1.9;
          k.speed *= 0.3; k.slickCooldown = 4;
          if (wasLeader && sl.owner === 0) {
            race.comeback.leaderSpun = true;
            race.comeback.leaderSpinLoss = 6;
            race.comeback.soupOwner = 0;
            A.spin();
            say(k.name.replace("MADAME ", "") +
              " SPUN +6s — COMEBACK P" +
              race.comeback.worstPlace + "→P" + race.place);
          } else if (k.idx === 1) say("VEX SPUN ON THE SOUP!");
          else if (isPlayer) { A.spin(); say("SPUN ON A SOUP SLICK!"); }
          break;
        }
      }
    }

    if (k.spinT > 0) { k.spinT -= dt; top *= 0.3; }
    var accel = race.state === "race" ? 26 : 0;
    k.speed += Math.max(-40 * dt, Math.min(accel * dt, top - k.speed));
    if (race.state === "race") k.s += k.speed * dt;
    k.speedKmh = Math.round(k.speed * 3.6);

    var newLap = Math.floor(k.s / L) + 1;
    if (newLap !== k.lap && k.s > 0) {
      k.lap = newLap; k.lapStart = race.time;
      if (isPlayer) {
        A.lap();
        say(k.lap === 2 ? "LAP 2 — YOUR OIL LANE IS DOWN"
          : k.lap === 3
            ? "LAP 3 — FLOODGATE OPENS! TIDE OR HIGH?"
            : "FINISH!");
        if (k.lap > 3 && !k.finished) {
          k.finished = true; k.finishTime = race.time;
          computePlace();
          race.tide.finishPlace = race.place;
          race.tide.won = race.place === 1;
          race.state = "finish"; A.finish();
          say(race.place === 1
            ? "1ST PLACE — TIDE LINE HELD, YOU WIN!"
            : "FINISH — P" + race.place);
          // photo-finish gap to the nearest rival, hundredths
          var rival = race.karts[1];
          race.finishGap = Math.abs(
            (rival.s - k.s) / Math.max(1, k.speed));
        }
      } else if (k.lap > 3 && !k.finished) {
        k.finished = true; k.finishTime = race.time;
      }
    }
  }

  function step(dt) {
    if (!race) return;
    if (race.state === "countdown") {
      // 3-2-1 on the grid: all 16 launch inside 1.9s.
      race.countdownT -= dt;
      race.gapSpread = 1.9;
      if (race.countdownT <= 0) {
        race.state = "race"; say("GO — ALL 16 IN 1.9s");
      }
      return;
    }
    if (race.state === "race" || race.state === "finish") {
      race.time += dt;
      race.karts.forEach(function (k) { stepKart(k, dt); });
      computePlace();
      if (race.messageT > 0) {
        race.messageT -= dt;
        if (race.messageT <= 0) race.message = "";
      }
    }
  }

  function drawRace(t) {
    R.sky(ctx, t);
    R.road(ctx, t, {});
    R.stalls(ctx, t);
    var me = race.karts[0];
    if (lapFrac(me) < 0.08 || lapFrac(me) > 0.94)
      R.gantry(ctx, [{ text: "★ FINISH ★", size: 27, colour: "#fde68a" }]);
    // soup slicks ahead, in-world
    race.slicks.forEach(function (sl) {
      var ds = sl.s - me.s;
      if (ds > 0 && ds < 620) {
        var p = R.project(sl.lane, 0.10 + ds / 900);
        R.soupPool(ctx, p.x, p.y + 6, 190 * p.scale + 40);
      }
    });
    var drawables = race.karts.filter(function (k) {
      return k.idx !== 0 && k.s - me.s > -40 && k.s - me.s < 620;
    }).sort(function (a, b) { return b.s - a.s; });
    drawables.forEach(function (k) {
      var depth = 0.10 + Math.max(0, k.s - me.s) / 900;
      var p = R.project(k.lane, depth);
      var w = 250 * p.scale + 30;
      R.shadow(ctx, p.x, p.y + 5, w);
      R.kart(ctx, K[k.idx], p.x, p.y, w, {
        lean: k.drifting ? 0.09 : 0.02,
        flame: k.boostT > 0,
        spin: k.spinT > 0 ? t * 9 % 6.28 : 0
      });
      if (k.spinT > 0) R.driftStars(ctx, p.x, p.y - 6, w, t);
    });
    var px = 452 + me.lane * 170;
    R.shadow(ctx, px, 532, 310);
    R.kart(ctx, K[0], px, 520, 310, {
      lean: me.drifting ? -0.10 : (keys.ArrowRight ? 0.06 : -0.03),
      flame: me.boostT > 0 || race.onOil,
      soup: me.item === 0,
      spin: me.spinT > 0 ? t * 9 % 6.28 : 0
    });
    if (me.drifting || me.spinT > 0)
      R.driftStars(ctx, px - 30, 506, 310, t);
    // Decluttered: no tower, no corner minimap panel.
    // Instruments live in the bottom HUD strip only.
    if (race.message) {
      ctx.font = "900 30px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.strokeStyle = "rgba(69,26,3,0.9)"; ctx.lineWidth = 7;
      ctx.lineJoin = "round";
      ctx.strokeText(race.message, 512, 150);
      ctx.fillStyle = "#fde047";
      ctx.fillText(race.message, 512, 150);
    }
    if (race.state === "finish")
      R.sign(ctx, 262, 190, 500, [
        { text: race.place === 1 ? "★ 1ST PLACE ★"
            : "FINISH — P" + race.place,
          size: 52, colour: "#92400e" },
        { text: race.place === 1
            ? "TIDE LINE HELD · YOU WIN · R AGAIN"
            : "PRESS R TO RACE AGAIN", size: 26,
          colour: "#047857" }
      ], 60);
    window.GGP_HUD.strip(ctx, race);
  }

  function drawShot(n) {
    var S = window.GGP_SCENES;
    var stubs = {
      1: { lap: 2, place: 3, coins: 9, item: 0, kmh: 172, drift: 0.97, oil: true, gap: 0.4, message: "" },
      2: { lap: 1, place: 8, coins: 9, item: null, kmh: 96, drift: 0.3, oil: false, gap: 1.9, message: "" },
      3: { lap: 3, place: 2, coins: 12, item: 0, kmh: 168, drift: 0.97, oil: true, gap: 0.4, message: "" },
      4: { lap: 3, place: 1, coins: 14, item: 0, kmh: 161, drift: 0.5, oil: false, gap: 0, message: "" }
    };
    var st = stubs[n];
    if (n === 1) S.cover(ctx, shotT);
    else if (n === 2) S.grid(ctx, shotT);
    else if (n === 3) S.comeback(ctx, shotT);
    else S.finish(ctx, shotT);
    race.karts[0].lap = st.lap;
    race.karts[0].coins = st.coins;
    race.karts[0].item = st.item;
    race.karts[0].speedKmh = st.kmh;
    race.place = st.place;
    race.driftCharge = st.drift;
    race.driftTier = st.drift >= 0.92 ? 3 : st.drift >= 0.66 ? 2 : 0;
    race.onOil = st.oil;
    race.message = st.message;
    race.gapDisplay = st.gap;
    if (n === 1 || n === 3) {
      // staged ledger state: your wall is already broken
      race.breakwall.walls[1] = { brokenBy: 0, lap: 1,
        reblockedUntilLap: 0 };
      race.breakwall.brokenCount = 1;
      race.breakwall.yourCuts = [1];
      if (n === 3) race.breakwall.vexUsedYourCut = true;
    }
    window.GGP_HUD.strip(ctx, race);
  }

  function frame(now) {
    if (shot) { drawShot(shot); return; }
    step(1 / 60);
    if (race.state === "cover") drawShot(1);
    else drawRace(now / 1000);
    requestAnimationFrame(frame);
  }

  function start(circuitIdx) {
    race = newRace(circuitIdx || 0);
    race.state = "countdown";
    race.countdownT = 3.2;
    computePlace();
  }

  var params = new URLSearchParams(location.search);
  if (params.has("shot")) shot = Math.max(1, Math.min(4,
    parseInt(params.get("shot"), 10) || 1));
  race = newRace(0);
  computePlace();

  document.addEventListener("keydown", function (e) {
    keys[e.code] = true;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"]
        .indexOf(e.code) >= 0) e.preventDefault();
    if (e.code === "Enter" && race.state === "cover") start(race.circuit);
    if (e.code === "KeyR") start(race.circuit);
    if (e.code === "KeyC" && race.state === "cover") {
      race = newRace((race.circuit + 1) % D.CIRCUITS.length);
      computePlace();
    }
    if (/^Digit[1-8]$/.test(e.code) && race.state === "cover") {
      race = newRace((parseInt(e.code.slice(5), 10) - 1) * 3);
      computePlace();
    }
  });
  document.addEventListener("keyup", function (e) { keys[e.code] = false; });
  canvas.addEventListener("pointerdown", function () {
    if (race.state === "cover") start(race.circuit);
  });
  document.querySelectorAll("#touch button").forEach(function (btn) {
    var code = btn.getAttribute("data-key");
    btn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      keys[code] = true;
      if (race.state === "cover") start(race.circuit);
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
      btn.addEventListener(ev, function () { keys[code] = false; });
    });
  });

  window.GGP = {
    race: function () { return race; },
    standings: standings,
    oilShares: oilShares,
    counts: function () {
      var c = D.counts();
      c.karts = K.length;
      c.items = I.ITEMS.length;
      c.cutsFound = Object.keys(race.cutsFound).length;
      c.lastSplit = race.lastSplit;
      c.comeback = race.comeback;
      c.breakwall = race.breakwall;
      c.tide = race.tide;
      c.namedCorners = circ().corners.filter(function (cn) {
        return cn.signposted; }).map(function (cn) {
        return cn.name; });
      return c;
    },
    start: start,
    step: step
  };

  requestAnimationFrame(frame);
})();
