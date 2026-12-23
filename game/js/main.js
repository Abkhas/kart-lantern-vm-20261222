// MAGNET PIER GP — race state, latch/swing/cut physics, AI,
// items, input, staged screenshot scenes (?shot=1..4).
//
// The continuous mechanic: drive through a crane's magnet
// shadow (painted yellow arc, off the safe line) and latch —
// the cable lifts you two-wheels-up and the trolley swings
// you over the water inside the corner, shorter than the
// grounded pier road. Tension builds on the crane-leg gauge.
// Cut in the green: slingshot boost. Cut late/red: crate
// stack, spin, place lost. Refuse: safe, slow, grounded
// item line. One magnet per crane — first kart takes it,
// the rival behind stays grounded. P1's trolley runs slower.
(function () {
  "use strict";
  var D = window.MPGP_DATA;
  var K = window.MPGP_KARTS;
  var I = window.MPGP_ITEMS;
  var A = window.MPGP_AUDIO;
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");

  var race = null;
  var keys = {};
  var shot = null;
  var shotT = 2.4; // frozen staged time: deterministic shots

  function newRace(circuitIdx) {
    var circ = D.CIRCUITS[circuitIdx];
    var karts = K.ROSTER.map(function (r, i) {
      return {
        idx: i, name: r.name, skill: r.skill,
        s: -i * 26, lane: (i % 4 - 1.5) * 0.4,
        speed: 0, lap: 1, coins: i === 0 ? 4 : 6,
        item: null, swinging: false, swingT: 0, swingCrane: -1,
        boostT: 0, spinT: 0, finished: false, finishTime: 0,
        craneCooldown: {}
      };
    });
    return {
      state: "cover", circuit: circuitIdx, time: 0,
      karts: karts, place: 8, nearestCrane: 0,
      magnetTaken: false, magnetHolder: -1,
      slicks: [], message: ""
    };
  }

  function circ() { return D.CIRCUITS[race.circuit]; }
  function lapFrac(k) {
    var L = circ().length;
    return ((k.s % L) + L) % L / L;
  }

  function computePlace() {
    var sorted = race.karts.slice().sort(function (a, b) { return b.s - a.s; });
    race.place = sorted.indexOf(race.karts[0]) + 1;
    return sorted;
  }

  // Latch attempt: in the shadow arc, lane committed wide,
  // magnet free. First kart in the shadow takes the crane.
  function tryLatch(k) {
    if (k.swinging || k.spinT > 0) return false;
    var c = circ();
    for (var i = 0; i < c.cranes.length; i++) {
      var cr = c.cranes[i];
      var key = k.lap + ":" + i;
      if (k.craneCooldown[key]) continue;
      if (Math.abs(lapFrac(k) - cr.at) < 0.035 &&
          Math.abs(k.lane - cr.lane) < 0.85) {
        if (race.magnetHolder !== -1 && race.magnetHolder !== k.idx) {
          return false; // contested: rival already holds it
        }
        k.swinging = true;
        k.swingT = 0;
        k.swingCrane = i;
        k.craneCooldown[key] = true;
        race.magnetHolder = k.idx;
        race.magnetTaken = true;
        if (k.idx === 0) A.latch();
        return true;
      }
    }
    return false;
  }

  // Cut the cable. Green = slingshot; early = small hop;
  // late/red = crate stack spin and place lost.
  function cut(k) {
    if (!k.swinging) return;
    var cr = circ().cranes[k.swingCrane];
    var t = k.swingT;
    k.swinging = false;
    if (race.magnetHolder === k.idx) {
      race.magnetHolder = -1;
      race.magnetTaken = false;
    }
    if (t >= cr.green[0] && t <= cr.green[1]) {
      k.boostT = 2.2;
      k.s += cr.swing; // the swing shortcut, banked
      if (k.idx === 0) { A.cutGreen(); race.message = "CUT GREEN — SLINGSHOT!"; }
    } else if (t < cr.green[0]) {
      k.s += cr.swing * t * 0.7;
      k.boostT = 0.6;
      if (k.idx === 0) race.message = "CUT EARLY — SMALL HOP";
    } else {
      k.spinT = 1.6;
      k.speed *= 0.25;
      if (k.idx === 0) { A.cutRed(); race.message = "CUT RED — CRATE STACK!"; }
    }
    k.swingT = 0;
  }

  function useItem(k) {
    if (!k.item) return;
    var fx = k.item.fx;
    k.item = null;
    if (fx === "boost" || fx === "tow") k.boostT = 2.4;
    else if (fx === "coins") k.coins += 5;
    else if (fx === "latch") { k.swinging = true; k.swingT = 0.1; k.swingCrane = race.nearestCrane; }
    else if (fx === "slick" || fx === "block") {
      race.slicks.push({ s: k.s - 40, lane: k.lane, lap: k.lap });
    } else if (fx === "slow-leader" || fx === "stun" || fx === "blind" || fx === "push") {
      var sorted = computePlace();
      var leader = sorted[0] === k ? sorted[1] : sorted[0];
      if (leader) leader.spinT = Math.max(leader.spinT, 1.1);
    }
    if (k.idx === 0) A.item();
  }

  function step(dt) {
    if (race.state !== "race") return;
    race.time += dt;
    var c = circ();
    var total = c.length * D.LAPS;

    race.karts.forEach(function (k) {
      if (k.finished) return;
      var top = 46 * k.skill * (k.boostT > 0 ? 1.45 : 1);
      if (k.spinT > 0) { k.spinT -= dt; top = 8; }
      if (k.boostT > 0) k.boostT -= dt;

      if (k.idx === 0) {
        // player: gentle auto-throttle, steer lane, brake
        var target = top;
        if (keys.ArrowDown || keys.KeyS) target = 18;
        if (keys.ArrowUp || keys.KeyW) target = top * 1.08;
        k.speed += (target - k.speed) * Math.min(1, dt * 1.6);
        if (keys.ArrowLeft || keys.KeyA) k.lane = Math.max(-1, k.lane - dt * 1.7);
        if (keys.ArrowRight || keys.KeyD) k.lane = Math.min(1, k.lane + dt * 1.7);
      } else {
        // AI: racing line, commits to shadow arcs, cuts with
        // skill-based timing; Brine is the sharpest cutter.
        k.speed += (top - k.speed) * Math.min(1, dt * 1.2);
        var next = c.cranes.filter(function (cr) {
          return cr.at > lapFrac(k) - 0.02;
        })[0] || c.cranes[0];
        var wantLane = Math.abs(lapFrac(k) - next.at) < 0.09 ? next.lane : Math.sin(k.s * 0.004 + k.idx) * 0.5;
        k.lane += (wantLane - k.lane) * Math.min(1, dt * 1.4);
        if (!k.swinging && Math.random() < dt * 2.2) tryLatch(k);
        if (k.swinging) {
          var cr = c.cranes[k.swingCrane];
          var cutAt = cr.green[0] + (cr.green[1] - cr.green[0]) *
            (k.idx === 1 ? 0.55 : 0.25 + Math.random() * 0.85);
          if (k.swingT >= cutAt) cut(k);
        }
        if (k.item && Math.random() < dt * 0.25) useItem(k);
      }

      if (k.swinging) {
        // pendulum: trolley hauls you across; P1 handicap —
        // the leader's trolley runs visibly slower.
        var sorted = computePlace();
        var isLeader = sorted[0] === k;
        k.swingT += dt / (isLeader ? 2.15 : 1.65);
        k.speed = Math.max(k.speed, 52);
        if (k.swingT >= 1) cut(k); // never cut = red, crates
      }

      k.s += k.speed * dt * 3.1;
      k.lap = Math.min(D.LAPS + 1, Math.floor(k.s / c.length) + 1);

      // grounded line only: coins + item boxes (swinging
      // karts fly over both — speed or items, choose)
      if (!k.swinging) {
        var f = lapFrac(k);
        var coinSlot = Math.floor(f * D.COINS_PER_LAP);
        if (Math.abs(f * D.COINS_PER_LAP - coinSlot - 0.5) < 0.02 &&
            k._coin !== k.lap + ":" + coinSlot) {
          k._coin = k.lap + ":" + coinSlot;
          k.coins++;
          if (k.idx === 0) A.coin();
        }
        var boxSlot = Math.floor(f * D.BOXES_PER_LAP);
        if (!k.item && Math.abs(f * D.BOXES_PER_LAP - boxSlot - 0.5) < 0.02 &&
            k._box !== k.lap + ":" + boxSlot) {
          k._box = k.lap + ":" + boxSlot;
          k.item = I.draw(computePlace().indexOf(k) + 1);
          if (k.idx === 0) A.item();
        }
        // oil slicks stay on the pier all race
        race.slicks.forEach(function (sl) {
          if (Math.abs(k.s - sl.s) < 26 && Math.abs(k.lane - sl.lane) < 0.5 &&
              k.spinT <= 0 && k._slick !== sl) {
            k._slick = sl;
            k.spinT = 1.2;
            if (k.idx === 0) A.spin();
          }
        });
      }

      if (k.s >= total && !k.finished) {
        k.finished = true;
        k.finishTime = race.time;
        if (k.idx === 0) {
          race.state = "finish";
          A.finish();
        }
      }
    });

    // nearest crane to the player for gantry framing
    var pf = lapFrac(race.karts[0]);
    var best = 0, bd = 9;
    c.cranes.forEach(function (cr, i) {
      var d = Math.abs(cr.at - pf);
      if (d < bd) { bd = d; best = i; }
    });
    race.nearestCrane = best;
    computePlace();
  }

  function draw(t) {
    if (shot === 1) return window.MPGP_CHASE.cover(ctx, shotT, race);
    if (shot === 2) return window.MPGP_HUD.cupGrid(ctx, shotT, race);
    if (shot === 3) return window.MPGP_CHASE.contest(ctx, shotT, race);
    if (shot === 4) return window.MPGP_CHASE.finish(ctx, shotT, race);
    if (race.state === "cover") return window.MPGP_CHASE.cover(ctx, t, race);
    if (race.state === "cups") return window.MPGP_HUD.cupGrid(ctx, t, race);
    if (race.state === "finish") return window.MPGP_CHASE.finish(ctx, t, race);
    return window.MPGP_CHASE.raceScene(ctx, t, race);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!shot) step(dt);
    draw(now / 1000);
    requestAnimationFrame(frame);
  }

  function startRace() {
    var keep = race.circuit;
    race = newRace(keep);
    race.state = "race";
    race.karts.forEach(function (k) { k.speed = 30; });
  }

  window.addEventListener("keydown", function (e) {
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(e.code) >= 0) {
      e.preventDefault();
    }
    if (e.repeat) return;
    var p = race.karts[0];
    if (e.code === "Space" || e.code === "KeyE") {
      if (race.state === "cover" || race.state === "cups") startRace();
      else if (race.state === "race") {
        if (p.swinging) cut(p);
        else tryLatch(p);
      }
    }
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
      if (race.state === "race") useItem(p);
    }
    if (e.code === "Enter") {
      if (race.state === "cover") race.state = "cups";
      else if (race.state === "cups" || race.state === "finish") startRace();
    }
    if (e.code === "KeyC" && race.state !== "race") {
      race = newRace((race.circuit + 1) % D.CIRCUITS.length);
    }
    if (/^Digit[1-8]$/.test(e.code) && race.state !== "race") {
      race = newRace((Number(e.code.slice(5)) - 1) * 3);
      race.state = "cups";
    }
    if (e.code === "KeyR") startRace();
  });
  window.addEventListener("keyup", function (e) { keys[e.code] = false; });
  canvas.addEventListener("pointerdown", function () {
    if (race.state === "cover") race.state = "cups";
    else if (race.state === "cups") startRace();
    else if (race.state === "race") {
      var p = race.karts[0];
      if (p.swinging) cut(p); else if (!tryLatch(p)) useItem(p);
    }
  });
  document.querySelectorAll("#touch button").forEach(function (b) {
    var code = b.getAttribute("data-key");
    b.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      window.dispatchEvent(new KeyboardEvent("keydown", { code: code }));
    });
    b.addEventListener("pointerup", function () {
      window.dispatchEvent(new KeyboardEvent("keyup", { code: code }));
    });
  });

  // staged screenshot scenes: ?shot=1 cover swing, 2 cups+grid,
  // 3 magnet contest + crate loss, 4 finish/results/items
  var m = /[?&]shot=([1-4])/.exec(location.search);
  race = newRace(21); // Magnet Pier, Magnet Cup
  if (m) {
    shot = Number(m[1]);
    race.state = "shot" + shot;
    race.karts[0].s = 6400;
    race.karts[1].s = 6520;
  }

  // headless smoke / capture hooks
  window.MPGP = {
    race: function () { return race; },
    data: D,
    counts: function () {
      return {
        circuits: D.CIRCUITS.length,
        cups: D.CUPS.length,
        swings: D.SWING_TOTAL,
        karts: K.ROSTER.length,
        items: I.ITEMS.length,
        captains: D.CAPTAINS.length
      };
    },
    start: startRace,
    step: step
  };
  window.LAGP = window.MPGP;

  requestAnimationFrame(frame);
})();
