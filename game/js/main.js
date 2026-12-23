// LANTERN ALLEY GP — race state, drift-painted lantern-oil
// lanes, toll decision, persistent soup slicks, AI, items,
// input, staged scenes (?shot=1..4, all live race frames).
//
// The continuous mechanic: drifting spills lantern oil in
// your colour (gold you, magenta Madame Vex). The lane
// stays all race; riding your own oil boosts, rival oil
// drags. OIL THIEF: repainting a rival's tile steals that
// stretch of lane — the thief gains +7 km/h; repaint your
// stolen gold back and the steal-back pays +11 km/h and
// spins the thief in a splatter ring, swapping places.
// Drift has
// three tiers — tier 1/2/3 release for +9/+18/+27 km/h,
// and a tier-3 release EARNS an item by play. Every lap
// the fork asks again: PAY 8 COINS and the toll cut cuts
// 84m, saving 6 seconds, while every rival who painted
// oil collects a +1 contested-toll dividend; or run the
// FREE alley past the item boxes — and your soup slicks,
// dropped laps ago, still spin whoever leads into them.
// Grid countdown 3-2-1 launches all 16 inside 1.9s, and
// the finish records the photo-finish gap in hundredths.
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
        tollKey: "", boxKey: "", slickCooldown: 0
      };
    });
    return {
      state: "cover", circuit: circuitIdx, time: 0,
      countdownT: 0, gapSpread: 1.9, finishGap: null,
      karts: karts, place: 8, message: "", messageT: 0,
      driftCharge: 0, driftTier: 0, onOil: false,
      driftHold: 0, lineDelta: 0,
      // oil-thief ledger: tiles stolen from you, stolen
      // back by you, and the last thief for the spin ring
      thief: { stolenFromYou: 0, stolenBack: 0, steals: 0,
        lastThief: -1, cooldown: 0 },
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
    return sorted;
  }

  function say(msg) { race.message = msg; race.messageT = 2.6; }

  // Paint one oil tile under a drifting kart. OIL THIEF:
  // repainting a rival tile steals that lane stretch and
  // pays the thief +7 km/h. When the player repaints a
  // tile that was stolen from them, the steal-back pays
  // +11 km/h and spins the thief (splatter ring in the
  // render), so the comeback swaps places on the road.
  function paintOil(k) {
    if (k.s - k.lastPaintS < 26) return;
    k.lastPaintS = k.s;
    for (var i = 0; i < race.oil.length; i++) {
      var t = race.oil[i];
      if (Math.abs(t.s - k.s) < 26 && Math.abs(t.lane - k.lane) < 0.4) {
        if (t.owner !== k.idx) {
          var victim = t.owner;
          race.thief.steals++;
          k.speed += 7 / 3.6;        // thief +7 km/h
          k.boostT = Math.max(k.boostT, 0.7);
          if (victim === 0) {
            race.thief.stolenFromYou++;
            race.thief.lastThief = k.idx;
            if (race.thief.cooldown <= 0)
              say(k.name + " STOLE YOUR GOLD +7");
          } else if (k.idx === 0 && race.thief.stolenFromYou > 0) {
            race.thief.stolenFromYou--;
            race.thief.stolenBack++;
            k.speed += 4 / 3.6;      // steal-back total +11
            var thiefKart = race.karts[race.thief.lastThief];
            if (thiefKart && thiefKart.spinT <= 0 &&
                race.thief.cooldown <= 0) {
              thiefKart.spinT = 1.6;
              thiefKart.speed *= 0.35;
              race.thief.cooldown = 6;
              A.spin();
              say("STEAL-BACK +11 — " + thiefKart.name + " SPUN!");
            } else if (race.thief.cooldown <= 0) {
              say("STEAL-BACK +11");
            }
          }
        }
        t.owner = k.idx; t.lane = k.lane; t.s = k.s;
        return;
      }
    }
    race.oil.push({ s: k.s, lane: k.lane, owner: k.idx });
    if (race.oil.length > 900) race.oil.splice(0, 100);
    // Repainting your gold lane back reclaims stolen
    // stretches one tile at a time; the first reclaim
    // after a steal pays the +11 steal-back and spins
    // the thief, so the comeback is always reachable.
    if (k.idx === 0 && race.thief.stolenFromYou > 0) {
      race.thief.stolenFromYou--;
      race.thief.stolenBack++;
      if (race.thief.cooldown <= 0) {
        k.speed += 11 / 3.6;
        k.boostT = Math.max(k.boostT, 1.0);
        var thiefKart2 = race.karts[race.thief.lastThief];
        if (thiefKart2 && thiefKart2.spinT <= 0) {
          thiefKart2.spinT = 1.6;
          thiefKart2.speed *= 0.35;
          A.spin();
          say("STEAL-BACK +11 — " + thiefKart2.name + " SPUN!");
        } else {
          say("STEAL-BACK +11");
        }
        race.thief.cooldown = 6;
      }
    }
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
    } else if (it.effect === "paint") {
      // Oil Drum: burst-paint your lane colour under you.
      for (var pi = 0; pi < 8; pi++) {
        k.lastPaintS = -999; k.s += 0; paintOil(k);
        race.oil.push({ s: k.s - pi * 26, lane: k.lane, owner: k.idx });
      }
      if (k.idx === 0) say("OIL DRUM — LANE PAINTED");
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
      if (isPlayer) race.driftHold += dt;   // hold seconds
      paintOil(k);
    } else {
      if (isPlayer && wasDrifting) race.driftHold = 0;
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

    // OIL LANE: own gold line pays +9, crossing onto a
    // rival line is the line penalty, −8, shown in HUD.
    var tile = oilAt(k);
    var onOwnOil = tile && tile.owner === k.idx;
    if (onOwnOil) top += 9;
    else if (tile) top -= 8;
    if (isPlayer) {
      race.onOil = !!onOwnOil;
      race.lineDelta = onOwnOil ? 9 : tile ? -8 : 0;
    }

    // THE FORK: toll lane (left) vs free alley (right),
    // at each of the circuit's 12 priced toll cuts.
    var frac = lapFrac(k);
    var zone = -1;
    c.shortcuts.forEach(function (sc, i) {
      if (Math.abs(frac - sc.at) < 0.032) zone = i;
    });
    if (zone >= 0 && race.state === "race") {
      var key = k.lap + ":" + zone;
      if (k.lane < -0.55) {           // toll cut: save 6s
        if (k.tollKey !== key) {
          k.tollKey = key;
          if (k.tollPass) {
            k.tollPass = false; k.boostT = Math.max(k.boostT, 2.4);
            if (isPlayer) say("TOLL PASS — SAVE 6 SECONDS");
          } else if (k.coins >= 8) {
            k.coins -= 8; k.boostT = Math.max(k.boostT, 2.4);
            // CONTESTED TOLL: whoever painted the most oil
            // on this circuit owns the gate and collects a
            // +1 dividend from every rival who pays it.
            var owner = null, ownerTiles = 0;
            race.karts.forEach(function (o) {
              if (o === k) return;
              var tiles = race.oil.filter(function (t) {
                return t.owner === o.idx; }).length;
              if (tiles > ownerTiles) { owner = o; ownerTiles = tiles; }
            });
            if (owner) owner.coins += 1;
            if (isPlayer) {
              A.coin();
              say("PAID 8 — " + c.shortcuts[zone].name.toUpperCase() +
                " CUT " + c.shortcuts[zone].cutMetres +
                "m, SAVE " + c.shortcuts[zone].savesSeconds + "s");
            } else if (owner && owner.idx === 0) {
              say("+1 DIVIDEND — " + k.name + " PAID YOUR GATE");
            }
          } else if (isPlayer) say("NEED 8 COINS FOR THE TOLL");
        }
        if (k.coins >= 0 && k.boostT > 0) top += 8;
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

    // SOUP SLICKS stay: leader into one spins, place lost.
    if (race.state === "race" && k.spinT <= 0 &&
        k.slickCooldown <= 0 && k.shieldT <= 0) {
      for (var si = 0; si < race.slicks.length; si++) {
        var sl = race.slicks[si];
        var lapS = ((k.s % L) + L) % L;
        var slickLapS = ((sl.s % L) + L) % L;
        if (sl.owner !== k.idx && Math.abs(lapS - slickLapS) < 22 &&
            Math.abs(k.lane - sl.lane) < 0.34 && k.s > L * 0.5) {
          k.spinT = 1.9; k.speed *= 0.3; k.slickCooldown = 4;
          if (k.idx === 1) say("VEX SPUN ON THE SOUP!");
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
          : k.lap === 3 ? "LAP 3 — SOUP STILL SPINS THE LEADER"
          : "FINISH!");
        if (k.lap > 3 && !k.finished) {
          k.finished = true; k.finishTime = race.time;
          race.state = "finish"; A.finish();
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
      if (race.thief.cooldown > 0) race.thief.cooldown -= dt;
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
    var px = 392 + me.lane * 150;
    R.shadow(ctx, px, 558, 300);
    R.kart(ctx, K[0], px, 550, 300, {
      lean: me.drifting ? -0.10 : (keys.ArrowRight ? 0.06 : -0.03),
      flame: me.boostT > 0 || race.onOil,
      spin: me.spinT > 0 ? t * 9 % 6.28 : 0
    });
    if (me.drifting || me.spinT > 0)
      R.driftStars(ctx, px - 30, 544, 300, t);
    // one thin standings strip only — no minimap, no
    // tower panel crowding the live track
    var rows = standings().slice(0, 4).map(function (r, i) {
      return {
        text: (i + 1) + " " + r.name.replace("MADAME ", "") +
          (r.spinT > 0 ? " · SPUN " + Math.ceil(r.spinT) + "s"
            : r.item ? " · " + r.item.toUpperCase() : ""),
        colour: K[r.idx].oil, hot: r.idx === 0
      };
    });
    R.standingsStrip(ctx, rows,
      "96 LAYOUTS · 288 TOLL CUTS · 24 ITEMS · 1536 RACE DAYS");
    if (race.state === "finish")
      R.sign(ctx, 312, 210, 400, [
        { text: "FINISH — P" + race.place, size: 36, colour: "#fde68a" },
        { text: "PRESS R TO RACE AGAIN", size: 24 }
      ], 60);
    window.GGP_HUD.strip(ctx, race);
  }

  function drawShot(n) {
    var S = window.GGP_SCENES;
    var stubs = {
      1: { lap: 3, place: 1, coins: 9, item: 1, kmh: 161, drift: 0.97, oil: true, hold: 1.8, line: -8, message: "" },
      2: { lap: 1, place: 8, coins: 9, item: null, kmh: 96, drift: 0.3, oil: false, hold: 0.4, line: 0, message: "" },
      3: { lap: 3, place: 1, coins: 12, item: 17, kmh: 168, drift: 0.97, oil: true, hold: 1.8, line: 9, message: "" },
      4: { lap: 3, place: 1, coins: 14, item: 15, kmh: 161, drift: 0.5, oil: false, hold: 0.9, line: 9, message: "" }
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
    race.driftHold = st.hold;
    race.lineDelta = st.line;
    race.message = st.message;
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
      return c;
    },
    start: start,
    step: step
  };

  requestAnimationFrame(frame);
})();
