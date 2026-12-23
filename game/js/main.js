// GHOSTLINE GP — race state, echo record/replay physics,
// draft/block/cut decision, AI, items, input, staged scenes
// (?shot=1..4, all in-world live frames).
//
// The continuous mechanic: lap 1 records your driven line.
// Lap 2 your solid echo kart (same silhouette, "YOU · LAP 1"
// plate) replays it at your pace. Draft its wake for
// +18 km/h on your proven line (no items there), or cut
// across to the shortcut/item line while your echo keeps
// the place and blocks the rejoin. Lap 3 echoes hold real
// places in the standings and can steal P1; the leader's
// echo replays at 97% pace, so a comeback is always live.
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
  var shotT = 2.4; // frozen staged time: deterministic shots

  function newRace(circuitIdx) {
    var karts = K.map(function (r, i) {
      return {
        idx: i, name: r.name, skill: r.skill,
        s: -i * 24, lane: (i % 4 - 1.5) * 0.42,
        speed: 0, speedKmh: 0, lap: 1, lapStart: 0,
        coins: i === 0 ? 4 : 6, item: null,
        boostT: 0, spinT: 0, shieldT: 0,
        finished: false, finishTime: 0,
        // echo recording: lap-1 lane samples by lap fraction
        record: [], lap1Time: 0, echoFrac: 0, echoLane: 0,
        echoS: -9999, cutLap: -1, boxLap: -1, coinLap: -1
      };
    });
    return {
      state: "cover", circuit: circuitIdx, time: 0,
      karts: karts, place: 8, drafting: false, message: "",
      messageT: 0
    };
  }

  function circ() { return D.CIRCUITS[race.circuit]; }
  function lapFrac(k) {
    var L = circ().length;
    return ((k.s % L) + L) % L / L;
  }

  // Standings include lap-3 echoes as real racers.
  function standings() {
    var rows = race.karts.map(function (k) {
      return { name: k.name, s: k.s, echo: false, idx: k.idx };
    });
    race.karts.forEach(function (k) {
      if (k.lap >= 3 && k.lap1Time > 0) {
        rows.push({
          name: k.idx === 0 ? "YOUR ECHO" : k.name + " · LAP 1",
          s: k.echoS, echo: true, idx: k.idx
        });
      }
    });
    return rows.sort(function (a, b) { return b.s - a.s; });
  }

  function computePlace() {
    var sorted = race.karts.slice().sort(function (a, b) {
      return b.s - a.s;
    });
    race.place = sorted.indexOf(race.karts[0]) + 1;
    return sorted;
  }

  function sampleRecord(k, frac) {
    if (!k.record.length) return k.lane;
    var pos = Math.max(0, Math.min(0.999, frac)) * k.record.length;
    var i = Math.floor(pos), f = pos - i;
    var a = k.record[i], b = k.record[Math.min(k.record.length - 1, i + 1)];
    return a + (b - a) * f;
  }

  function say(msg) {
    race.message = msg;
    race.messageT = 2.6;
  }

  function useItem(k) {
    if (k.item === null || k.spinT > 0) return;
    var it = I.ITEMS[k.item];
    k.item = null;
    if (it.effect === "boost") {
      k.boostT = 2.2;
      if (k.idx === 0) { A.draft(); say(it.name.toUpperCase() + "!"); }
    } else if (it.effect === "coins") {
      k.coins += 5;
      if (k.idx === 0) { A.coin(); say("+5 COINS"); }
    } else if (it.effect === "shield") {
      k.shieldT = 6;
      if (k.idx === 0) say(it.name.toUpperCase() + " UP");
    } else { // spin / decoy: hit the kart ahead
      var ahead = null;
      race.karts.forEach(function (o) {
        if (o !== k && o.s > k.s && o.s - k.s < 260 &&
            (!ahead || o.s < ahead.s)) ahead = o;
      });
      if (ahead && ahead.shieldT <= 0) {
        ahead.spinT = 1.6;
        ahead.speed *= 0.35;
        if (k.idx === 0) { A.spin(); say(ahead.name + " SPUN!"); }
        if (ahead.idx === 0) { A.spin(); say("SPUN BY " + k.name); }
      } else if (k.idx === 0) say(it.name.toUpperCase() + " FIZZLES");
    }
  }

  function stepKart(k, dt) {
    var c = circ(), L = c.length;
    var isPlayer = k.idx === 0;
    // steering
    if (isPlayer && race.state === "race") {
      var steer = 0;
      if (keys.ArrowLeft || keys.KeyA) steer -= 1;
      if (keys.ArrowRight || keys.KeyD) steer += 1;
      k.lane += steer * dt * 1.7;
      if (keys.ShiftLeft || keys.ShiftRight) useItem(k);
    } else if (race.state === "race") {
      // AI: hunt the echo line on lap 2+, cut sometimes
      var target = k.lap >= 2 && k.lap1Time > 0
        ? sampleRecord(k, lapFrac(k))
        : Math.sin(race.time * 0.35 + k.idx * 1.7) * 0.55;
      if ((k.idx + k.lap) % 4 === 0 && lapFrac(k) > 0.15 &&
          lapFrac(k) < 0.4) target = 1.18; // cut for items
      k.lane += Math.max(-dt * 1.2, Math.min(dt * 1.2, target - k.lane));
    }
    k.lane = Math.max(-1.05, Math.min(1.35, k.lane));

    // speed: base by skill, draft +18 km/h, cut geometry,
    // spin/block losses. Units: metres/sec-ish.
    var top = 52 * (0.82 + k.skill * 0.24);
    if (k.boostT > 0) { top += 14; k.boostT -= dt; }
    if (k.shieldT > 0) k.shieldT -= dt;
    var drafting = false;
    if (k.lap >= 2 && k.lap1Time > 0) {
      var gap = k.echoS - k.s;
      if (gap > 8 && gap < 78 &&
          Math.abs(k.lane - k.echoLane) < 0.38) drafting = true;
    }
    if (drafting) top += 18 / 3.6 * 2.2; // +18 km/h in the wake
    if (isPlayer) {
      if (drafting && !race.drafting) A.draft();
      race.drafting = drafting;
    }
    // shortcut cut line: faster geometry + item boxes
    var frac = lapFrac(k);
    var onCut = k.lane > 0.98;
    var inCutZone = c.shortcuts.some(function (sc) {
      return Math.abs(frac - sc.at) < 0.09;
    });
    if (onCut && inCutZone) {
      top += 6;
      if (k.boxLap !== k.lap) {
        k.boxLap = k.lap;
        k.item = I.draw(computePlace().indexOf(k) + 1);
        if (isPlayer) { A.item(); say("ITEM: " + I.ITEMS[k.item].name); }
      }
      if (k.coinLap !== k.lap) {
        k.coinLap = k.lap;
        k.coins += 2;
        if (isPlayer) A.coin();
      }
    }
    // rejoin block: cut across, echo keeps the place and
    // blocks the merge — spin/slow, place bleeds.
    if (k.lap >= 2 && k.cutLap === k.lap && k.lane < 0.82 &&
        Math.abs(k.echoS - k.s) < 30 && k.spinT <= 0) {
      k.spinT = 1.1;
      k.speed *= 0.4;
      k.cutLap = -99;
      if (isPlayer) { A.block(); say("ECHO KEEPS THE PLACE — BLOCKED!"); }
    }
    if (onCut && inCutZone) k.cutLap = k.lap;

    if (k.spinT > 0) { k.spinT -= dt; top *= 0.3; }
    var accel = race.state === "race" ? 26 : 0;
    k.speed += Math.max(-40 * dt, Math.min(accel * dt, top - k.speed));
    if (race.state === "race") k.s += k.speed * dt;
    k.speedKmh = k.speed * 3.6 * (drafting ? 1 : 1) +
      (drafting ? 0 : 0);
    if (drafting) k.speedKmh = Math.round(k.speedKmh);

    // lap bookkeeping + echo record/replay
    var newLap = Math.floor(k.s / L) + 1;
    if (newLap !== k.lap && k.s > 0) {
      if (k.lap === 1) {
        k.lap1Time = Math.max(20, race.time - k.lapStart);
        k.echoFrac = 0;
      }
      k.lap = newLap;
      k.lapStart = race.time;
      if (isPlayer) {
        A.lap();
        say(k.lap === 2 ? "LAP 2 — YOUR ECHO IS SOLID"
          : k.lap === 3 ? "LAP 3 — ECHOES RACE FOR REAL"
          : "FINISH!");
        if (k.lap > 3 && !k.finished) {
          k.finished = true;
          k.finishTime = race.time;
          race.state = "finish";
          A.finish();
        }
      }
    }
    if (k.lap === 1 && race.state === "race") {
      var slot = Math.floor(frac * 240);
      k.record[slot] = k.lane;
      for (var i = 0; i < slot; i++) {
        if (k.record[i] === undefined) k.record[i] = k.lane;
      }
    }
    if (k.lap >= 2 && k.lap1Time > 0) {
      var pace = 1;
      if (k.lap >= 3 && computePlace()[0] === k) pace = 0.97;
      k.echoFrac += dt * pace / k.lap1Time;
      var ef = k.echoFrac % 1;
      k.echoLane = sampleRecord(k, ef);
      k.echoS = (k.lap - 2) * L + k.echoFrac * L + L;
      // echo runs one lap behind the owner's current lap
      k.echoS = (Math.floor(k.echoFrac) + 1) * L + ef * L;
    }
  }

  function step(dt) {
    if (!race) return;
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

  // Live chase view: player large, field + echoes projected
  // by relative distance. Same grammar as the staged shots.
  function drawRace(t) {
    var S = window.GGP_SCENES;
    R.sky(ctx, t);
    R.road(ctx, t, {});
    R.lanterns(ctx, t);
    var me = race.karts[0];
    if (lapFrac(me) < 0.08 || lapFrac(me) > 0.94) {
      R.gantry(ctx, [
        { text: "LAP 1 LAY IT · LAP 2 DRAFT IT", size: 27 },
        { text: "LAP 3 IT RACES YOU", size: 27, colour: "#fde68a" }
      ]);
    }
    var drawables = [];
    race.karts.forEach(function (k) {
      if (k.idx === 0) return;
      var ds = k.s - me.s;
      if (ds > -40 && ds < 620) {
        drawables.push({ idx: k.idx, ds: ds, lane: k.lane,
          ghost: false, spin: k.spinT > 0 ? t * 9 % 6.28 : 0 });
      }
      if (k.lap >= 2 && k.lap1Time > 0) {
        var eds = k.echoS - me.s;
        if (eds > -40 && eds < 620) {
          drawables.push({ idx: k.idx, ds: eds, lane: k.echoLane,
            ghost: true, spin: 0 });
        }
      }
    });
    drawables.sort(function (a, b) { return b.ds - a.ds; });
    // wake cone to your echo when it is ahead
    if (me.lap >= 2 && me.lap1Time > 0) {
      var gap = me.echoS - me.s;
      if (gap > 0 && gap < 400) {
        var ep = R.project(me.echoLane, 0.10 + gap / 900);
        R.wake(ctx, ep.x, ep.y - 30, 392, 480, 220);
      }
    }
    drawables.forEach(function (d) {
      var depth = 0.10 + Math.max(0, d.ds) / 900;
      var p = R.project(d.lane, depth);
      var w = 250 * p.scale + 30;
      R.shadow(ctx, p.x, p.y + 5, w);
      R.kart(ctx, K[d.idx], p.x, p.y, w,
        { ghost: d.ghost, spin: d.spin, lean: d.ghost ? 0 : 0.04 });
      if (d.ghost && d.idx === 0) R.plate(ctx, p.x, p.y - w * 0.95,
        "YOU · LAP 1");
    });
    // cut-line item boxes ahead
    [0.30, 0.48].forEach(function (d, i) {
      var p = R.project(1.28, d);
      R.itemBox(ctx, p.x, p.y - 30, 46 + i * 8, t + i);
    });
    var px = 392 + me.lane * 120;
    R.shadow(ctx, px, 556, 292);
    R.kart(ctx, K[0], px, 548, 292, {
      lean: (keys.ArrowLeft ? -0.10 : keys.ArrowRight ? 0.10 : -0.04),
      flame: race.drafting || me.boostT > 0,
      spin: me.spinT > 0 ? t * 9 % 6.28 : 0
    });
    if (me.spinT > 0) R.driftStars(ctx, px, 540, 300, t);
    if (race.state === "finish") {
      R.sign(ctx, 312, 210, 400, [
        { text: "FINISH — P" + race.place, size: 36, colour: "#fde68a" },
        { text: "PRESS R TO RACE AGAIN", size: 24 }
      ], 60);
    }
    window.GGP_HUD.strip(ctx, race);
  }

  function drawShot(n) {
    var S = window.GGP_SCENES;
    var stubs = {
      1: { lap: 2, place: 2, coins: 9, item: null, kmh: 148,
           drafting: true, message: "" },
      2: { lap: 1, place: 8, coins: 4, item: null, kmh: 96,
           drafting: false, message: "LAY YOUR LINE" },
      3: { lap: 3, place: 3, coins: 14, item: 0, kmh: 152,
           drafting: true, message: "" },
      4: { lap: 3, place: 1, coins: 18, item: 10, kmh: 161,
           drafting: false, message: "FINISH — P1" }
    };
    var st = stubs[n];
    if (n === 1) S.cover(ctx, shotT);
    else if (n === 2) S.grid(ctx, shotT);
    else if (n === 3) S.steal(ctx, shotT);
    else S.finish(ctx, shotT);
    race.karts[0].lap = st.lap;
    race.karts[0].coins = st.coins;
    race.karts[0].item = st.item;
    race.karts[0].speedKmh = st.kmh;
    race.place = st.place;
    race.drafting = st.drafting;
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
    race.state = "race";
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
