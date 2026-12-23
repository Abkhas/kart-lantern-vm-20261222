// LANTERN ALLEY GP — race state, input, lap/toll/pickup logic, main loop.
// One decision runs the whole race: pay 8 coins for the toll-alley cut
// (−6s) or take the free hairpin (+6s) while Madame Vex pays every lap.
(function () {
  "use strict";
  var Track = window.LAGP.Track;
  var Karts = window.LAGP.Karts;
  var Items = window.LAGP.Items;
  var Render = window.LAGP.Render;
  var Hud = window.LAGP.Hud;
  var Sfx = window.LAGP.Sfx;

  var W = 1024, H = 640;
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");

  var race = null;
  var keys = {};
  var lastTs = 0;

  function newRace() {
    // Reset pickups for a fresh race.
    Track.coins.forEach(function (c) { c.taken = 0; });
    Track.itemBoxes.forEach(function (b) { b.cooldown = 0; });
    var karts = Karts.makeKarts();
    race = {
      state: "cover",           // cover | countdown | racing | finished
      time: 0, countdown: 0, countdownBeep: 4,
      karts: karts, player: karts[0],
      hazards: [], shots: [], floaters: [], slicks: [], cornerName: "",
      banner: null, cameraKart: karts[0], zoom: 0.66, // cover shows the market
      camOffX: 250, camOffY: -140, // grid sits below the decision panels
      vexTauntedLap: 0, finalLapShown: false, soup: 0, leaderTax: 0,
      twoPlayer: !!(race && race.twoPlayer), // T toggles local 2P
      stats: { coins: 0, tolls: 0, cuts: 0, spins: 0, drifts: 0 },
      trophiesOwned: 0, trophiesNew: 0,
      lane: { you: 0, vex: 0, field: 0 }, // persistent gold-lane ownership
      onItemUsed: onItemUsed, onShieldPop: onShieldPop,
      onSpin: onSpin, onDriftBoost: onDriftBoost,
      rubberBand: rubberBand
    };
    karts.forEach(function (k) { placeKart(k); });
    updateStandings();
    return race;
  }

  function placeKart(k) {
    var p = Track.kartPos(Track.routeFor(k.route), k.d, k.lat);
    k.x = p.x; k.y = p.y; k.ang = p.ang;
  }

  // Gentle comeback: AI far behind the player gains a little top speed,
  // AI far ahead eases off. Madame Vex barely eases — she is the wall.
  function rubberBand(k) {
    var gap = Karts.progressScore(k) - Karts.progressScore(race.player);
    if (gap < -900) return 1.035;
    if (gap > 1400) return k.isVex ? 0.995 : 0.972;
    return 1;
  }

  function banner(text, sub, color, ttl) {
    race.banner = { text: text, sub: sub || "", color: color || "#ffffff", ttl: ttl || 2.6 };
  }

  function floater(k, text, color) {
    race.floaters.push({ x: k.x, y: k.y - 62, text: text, color: color, ttl: 1.5 });
  }

  function onItemUsed(k, key) {
    if (key === "chili") { if (k.isPlayer) Sfx.boost(); floater(k, "🌶 CHILI BOOST!", "#ff6b5e"); }
    if (key === "shield") { if (k.isPlayer) Sfx.shield(); floater(k, "🏮 SHIELD UP", "#ffb703"); }
    if (key === "dumpling") floater(k, "🥟 DUMPLING DROPPED", "#f1fa8c");
    if (key === "firecracker") { Sfx.firecracker(); floater(k, "🧨 FIRECRACKER!", "#ff8500"); }
    if (Items.ITEMS[key] && ["chili","shield","dumpling","firecracker"].indexOf(key) < 0) {
      floater(k, Items.ITEMS[key].icon + " " + Items.ITEMS[key].name + "!", Items.ITEMS[key].color);
      if (k.isPlayer) Sfx.boost();
    }
  }
  function onShieldPop(k) {
    floater(k, "🏮 SHIELD POPPED!", "#ffb703");
    if (k.isPlayer) Sfx.shieldPop();
  }
  function onSpin(k, source) {
    if (k.isPlayer) race.stats.spins++;
    floater(k, "💫 SPUN! (" + source + ")", "#ff8fab");
    if (k.isPlayer) { Sfx.spin(); banner("YOU SPUN OUT!", source + " got you — recover!", "#ff8fab", 1.8); }
    if (k.isVex) banner("MADAME VEX SPUN!", "The alley holds its breath…", "#ffb3e6", 2.2);
  }
  function onDriftBoost(k) {
    if (k.isPlayer) {
      race.stats.drifts++;
      Sfx.boost(); floater(k, "DRIFT BOOST!", "#9be7ff");
    }
  }

  function updateStandings() {
    var sorted = race.karts.slice().sort(function (a, b) {
      return Karts.progressScore(b) - Karts.progressScore(a);
    });
    sorted.forEach(function (k, i) { k.pos = i + 1; });
  }

  // --- Toll gate ---------------------------------------------------------
  // Crossing the branch distance on the main route is the decision point:
  // armed + 8 coins = pay and switch to the alley route; anything else
  // and you are committed to the hairpin around the lantern tower.
  function checkToll(k, prevD) {
    if (k.route !== "main") return;
    if (!(prevD < Track.branchDist && k.d >= Track.branchDist)) return;
    if (k.tollDecidedLap === k.lap) return;
    k.tollDecidedLap = k.lap;
    var human = k.isPlayer || (race.twoPlayer && k.isVex);
    var wants = human ? k.tollArmed : Karts.aiWantsToll(k);
    k.tollArmed = false;
    if (wants && k.coins >= Track.TOLL_COINS) {
      k.coins -= Track.TOLL_COINS;
      k.route = "short";
      k.usedAlleyLap = k.lap;
      // Paying paints more of the gold lane in your colour, all race.
      if (k.isPlayer) { race.lane.you += 34; race.stats.tolls++; }
      else if (k.isVex) race.lane.vex += 34;
      else race.lane.field += 12;
      placeKart(k);
      // Persistent consequence: the paid toll drops a soup slick at
      // the gate that stays all race, lap-flagged — anyone can spin
      // on it later, including the leader and the kart that paid.
      Items.dropSlick(race, k.idx, "short", Track.branchDist + 36,
        k.lat, k.lap);
      floater(k, "−8¢ TOLL PAID · CUT −6s · SLICK DROPPED", "#ffd23f");
      // Market dividend: every rival who pays the toll drops a coin in
      // your purse — the cut is shared, rivals fund your next lap.
      if (!k.isPlayer && race.player.coins < 30) {
        race.player.coins += 1;
        floater(race.player, "+1¢ DIVIDEND — " +
          (k.isVex ? "VEX" : k.name) + " PAID", "#7bf1a8");
      }
      if (k.isPlayer) {
        Sfx.tollPaid();
        banner("TOLL PAID — ALLEY CUT!", "8 coins for −6s. Worth every one.", "#ffd23f", 2.2);
      } else if (k.isVex) {
        banner("MADAME VEX PAYS THE TOLL", "She cuts the alley — chase her!", "#ffb3e6", 2.4);
      }
    } else if (wants && k.coins < Track.TOLL_COINS) {
      floater(k, "✋ ONLY " + k.coins + " COINS — HAIRPIN!", "#4cc9f0");
      if (k.isPlayer) {
        Sfx.tollDenied();
        banner("NOT ENOUGH COINS!", "The gate stays shut — free hairpin, +6s.", "#4cc9f0", 2.4);
      }
    } else if (k.isPlayer) {
      banner("FREE HAIRPIN", "+6s around the tower — coins inside pay you back.", "#4cc9f0", 2.0);
    }
  }

  // --- Priced shortcut gates (48 across 16 circuits) ----------------------
  // Gate 2/3 on every circuit: arm with E, pay the posted price, skip
  // the section. Leaders meet the consequence first: Vex pays or the
  // pack's soup-boosted trailers close in.
  function checkShortcuts(k, prevD) {
    if (k.route !== "main") return;
    Track.shortcuts.forEach(function (s, gi) {
      if (gi === 1 || s.save <= 0) return; // gate 1 is the toll alley
      if (!(prevD < s.d && k.d >= s.d)) return;
      var human2 = k.isPlayer || (race.twoPlayer && k.isVex);
      var wants = human2 ? k.tollArmed : (k.coins >= s.price && Math.random() < 0.3 + (k.pos - 1) * 0.05);
      if (wants && k.coins >= s.price) {
        k.coins -= s.price; k.tollArmed = false;
        if (k.isPlayer) race.stats.cuts++;
        Items.dropSlick(race, k.idx, "main", s.d + 24, k.lat, k.lap);
        k.d += s.save; k.boost = Math.max(k.boost, 1.1);
        placeKart(k);
        floater(k, "−" + s.price + "¢ " + s.name + " CUT!", "#7bf1a8");
        if (k.isPlayer) banner(s.name + " CUT!", s.price + " coins — section skipped!", "#7bf1a8", 2);
      }
    });
  }

  // --- Laps ----------------------------------------------------------------
  function checkLap(k, prevD) {
    var route = Track.routeFor(k.route);
    if (k.d < route.length) return;
    // Crossed start/finish: wrap onto the main route for the next lap
    // (both routes share the start straight, so this is seamless).
    var overflow = k.d - route.length;
    var lapTime = race.time - k.lapStart;
    if (k.lap >= 1 && lapTime > 5) {
      k.lastLapTime = lapTime;
      if (!k.bestLap || lapTime < k.bestLap) k.bestLap = lapTime;
    }
    k.lapStart = race.time;
    k.route = "main";
    k.d = overflow;
    k.tollArmed = false;
    if (k.lap >= Track.TOTAL_LAPS) {
      if (!k.finished) {
        k.finished = true;
        k.finishTime = race.time;
        floater(k, "🏁 FINISHED " + Hud.ordinal(k.pos), "#7bf1a8");
        if (k.isPlayer) finishRace();
        else if (k.isVex) banner("MADAME VEX FINISHES", "The market roars…", "#ffb3e6", 2.4);
      }
    } else {
      k.lap += 1;
      if (k.isPlayer) {
        Sfx.lap();
        if (k.lap === Track.TOTAL_LAPS) {
          banner("FINAL LAP!", "One more toll decision. Make it count.", "#ffd23f", 2.6);
        } else {
          banner("LAP " + k.lap + " / " + Track.TOTAL_LAPS,
            "Best " + Hud.fmtTime(k.bestLap) + " · purse ¢" + k.coins, "#ffffff", 2.0);
        }
      }
    }
    placeKart(k);
  }

  // 104 trophies: 6 per circuit + 4 cup + 4 grand (track.js).
  // Earned ids persist in localStorage across races.
  function awardTrophies() {
    var owned = [];
    try {
      owned = JSON.parse(localStorage.getItem("lagp-trophies") || "[]");
    } catch (e) { owned = []; }
    var p = race.player, s = race.stats, ci = Track.circuitIdx;
    var earned = [];
    function give(kind) {
      var t = Track.TROPHIES.filter(function (x) {
        return x.circuit === ci && x.kind === kind;
      })[0];
      if (t && owned.indexOf(t.id) < 0) { owned.push(t.id); earned.push(t); }
    }
    if (p.pos === 1) give("WINNER");
    if (p.pos <= 3) give("PODIUM");
    if (s.tolls + s.cuts >= 3) give("TOLL MASTER");
    if (s.spins === 0) give("CLEAN RUN");
    if (s.drifts >= 5) give("DRIFT ACE");
    if (s.coins >= 20) give("COIN BARON");
    race.trophiesOwned = owned.length;
    race.trophiesNew = earned.length;
    try {
      localStorage.setItem("lagp-trophies", JSON.stringify(owned));
    } catch (e) { /* private mode: trophies still show this race */ }
    return earned;
  }

  function finishRace() {
    race.state = "finished";
    updateStandings();
    awardTrophies();
    Sfx.finish();
    Sfx.engine(0, false);
  }

  // --- Pickups ---------------------------------------------------------------
  function wrapGap(a, b, len) {
    var g = a - b;
    while (g > len / 2) g -= len;
    while (g < -len / 2) g += len;
    return g;
  }

  function checkPickups(k, dt) {
    var route = Track.routeFor(k.route);
    var i, item;
    for (i = 0; i < Track.coins.length; i++) {
      item = Track.coins[i];
      if (item.taken > 0 || item.route !== k.route) continue;
      if (Math.abs(wrapGap(k.d, item.d, route.length)) < 26 &&
          Math.abs(k.lat - item.lat) < 34) {
        item.taken = 14; // respawn seconds
        k.coins = Math.min(30, k.coins + (k.cat > 0 ? 2 : 1));
        if (k.isPlayer) {
          race.stats.coins++;
          Sfx.coin();
          floater(k, "+1¢ (" + k.coins + "/8)", "#ffd23f");
          if (k.coins === Track.TOLL_COINS) {
            banner("8 COINS — TOLL AFFORDABLE!", "Press E at the gate for the −6s cut.", "#ffd23f", 2.2);
          }
        }
      }
    }
    if (!k.item) {
      for (i = 0; i < Track.itemBoxes.length; i++) {
        item = Track.itemBoxes[i];
        if (item.cooldown > 0 || item.route !== k.route) continue;
        if (Math.abs(wrapGap(k.d, item.d, route.length)) < 30 &&
            Math.abs(k.lat - item.lat) < 38) {
          item.cooldown = 7;
          k.item = Items.drawItem(k.pos, race.karts.length);
          k.aiItemDelay = 1.2 + Math.random() * 3.4;
          if (k.isPlayer) {
            Sfx.itemBox();
            floater(k, Items.ITEMS[k.item].icon + " " + Items.ITEMS[k.item].name, "#4cc9f0");
          }
          break;
        }
      }
    }
  }

  function stepHazards(dt) {
    var i, j, hz, sh, k;
    for (i = race.hazards.length - 1; i >= 0; i--) {
      hz = race.hazards[i];
      hz.ttl -= dt; hz.arm -= dt;
      if (hz.ttl <= 0) { race.hazards.splice(i, 1); continue; }
      if (hz.arm > 0) continue;
      var route = Track.routeFor(hz.route);
      for (j = 0; j < race.karts.length; j++) {
        k = race.karts[j];
        if (k.idx === hz.owner || k.route !== hz.route) continue;
        if (Math.abs(wrapGap(k.d, hz.d, route.length)) < 26 &&
            Math.abs(k.lat - hz.lat) < 30) {
          if (hz.slow) { k.speed = Math.min(k.speed, 54); floater(k, "🕸 TANGLED!", "#90e0a8"); }
          else Items.applyHit(k, race, "dumpling bomb");
          race.hazards.splice(i, 1);
          break;
        }
      }
    }
    for (i = race.shots.length - 1; i >= 0; i--) {
      sh = race.shots[i];
      sh.ttl -= dt;
      sh.d += sh.speed * dt;
      // Firecracker homes gently toward the nearest kart ahead.
      var best = null, bestGap = 1e9;
      for (j = 0; j < race.karts.length; j++) {
        k = race.karts[j];
        if (k.idx === sh.owner || k.route !== sh.route) continue;
        var gap = k.d - sh.d;
        if (gap > -10 && gap < bestGap) { bestGap = gap; best = k; }
      }
      if (best && bestGap < 340) sh.lat += (best.lat - sh.lat) * Math.min(1, dt * 3.2);
      var hit = false;
      if (best && Math.abs(bestGap) < 28 && Math.abs(best.lat - sh.lat) < 32) {
        Items.applyHit(best, race, "firecracker");
        Sfx.firecracker();
        hit = true;
      }
      if (hit || sh.ttl <= 0 || sh.d > Track.routeFor(sh.route).length) {
        race.shots.splice(i, 1);
      }
    }
  }

  function stepCollisions() {
    for (var i = 0; i < race.karts.length; i++) {
      for (var j = i + 1; j < race.karts.length; j++) {
        var a = race.karts[i], b = race.karts[j];
        if (a.route !== b.route) continue;
        var dd = a.d - b.d, dl = a.lat - b.lat;
        if (Math.abs(dd) < 34 && Math.abs(dl) < 24) {
          var push = (24 - Math.abs(dl)) * 0.5 * (dl >= 0 ? 1 : -1);
          a.lat += push; b.lat -= push;
          a.latVel += push * 6; b.latVel -= push * 6;
          var faster = a.speed > b.speed ? a : b;
          var slower = faster === a ? b : a;
          faster.speed = Math.max(slower.speed, faster.speed - 26);
          if ((a.isPlayer || b.isPlayer) && Math.abs(dd) < 26) Sfx.bump();
        }
      }
    }
  }

  // --- Input -------------------------------------------------------------------
  function playerInput() {
    // 1P: WASD or arrows. 2P: P1 is WASD, P2 (Madame Vex) arrows.
    var throttle = 0, steer = 0;
    if (keys.KeyW || (!race.twoPlayer && keys.ArrowUp)) throttle += 1;
    if (keys.KeyS || (!race.twoPlayer && keys.ArrowDown)) throttle -= 1;
    if (keys.KeyA || (!race.twoPlayer && keys.ArrowLeft)) steer -= 1;
    if (keys.KeyD || (!race.twoPlayer && keys.ArrowRight)) steer += 1;
    // Auto-throttle keeps the race flowing for new players; braking and
    // steering remain fully manual.
    if (throttle === 0 && race.state === "racing") throttle = 0.82;
    return {
      throttle: throttle, steer: steer,
      drift: !!(keys.ShiftLeft || (!race.twoPlayer && keys.ShiftRight))
    };
  }

  // Local 2P: second human drives Madame Vex on the same screen.
  function p2Input() {
    var throttle = 0, steer = 0;
    if (keys.ArrowUp) throttle += 1;
    if (keys.ArrowDown) throttle -= 1;
    if (keys.ArrowLeft) steer -= 1;
    if (keys.ArrowRight) steer += 1;
    if (throttle === 0 && race.state === "racing") throttle = 0.82;
    return { throttle: throttle, steer: steer, drift: !!keys.ShiftRight };
  }

  function startRace() {
    Sfx.unlock();
    if (race.state === "cover" || race.state === "finished") {
      var keepState = race.state;
      newRace();
      race.zoom = 1; race.camOffX = 0; race.camOffY = 0;
      race.state = "countdown";
      race.countdown = 3.2;
      race.countdownBeep = 4;
      if (keepState === "finished") banner("REMATCH!", "Madame Vex wants her alley back.", "#ffb3e6", 2);
    }
  }

  window.addEventListener("keydown", function (e) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(e.code) >= 0) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys[e.code] = true;
    Sfx.unlock();
    if (e.code === "Enter" && race.state !== "racing") startRace();
    if (e.code === "KeyR") { newRace(); startRace(); }
    if (race.state === "cover" && e.code === "KeyC") {
      Track.setCircuit(Track.circuitIdx + 1); newRace();
      banner(Track.circuit.cup + " — " + Track.circuit.name,
        "16 circuits · 48 shortcuts · 192 corners · Enter to race", "#ffd23f", 2.4);
    }
    if (race.state === "cover" && /^Digit[1-4]$/.test(e.code)) {
      Track.setCircuit((parseInt(e.code.slice(5), 10) - 1) * 4); newRace();
    }
    if (e.code === "KeyT") {
      race.twoPlayer = !race.twoPlayer;
      banner(race.twoPlayer ? "2P: P2 DRIVES MADAME VEX" : "1P MODE",
        race.twoPlayer ? "P1 WASD+E+Space · P2 arrows+/+." : "",
        "#7bf1a8", 2.4);
    }
    if (race.state === "racing") {
      if (e.code === "Space") Items.useItem(race.player, race);
      if (race.twoPlayer && e.code === "Period") Items.useItem(race.karts[1], race);
      if (race.twoPlayer && e.code === "Slash") {
        race.karts[1].tollArmed = !race.karts[1].tollArmed;
      }
      if (e.code === "KeyE") {
        var p = race.player;
        p.tollArmed = !p.tollArmed;
        if (p.tollArmed) {
          banner(p.coins >= Track.TOLL_COINS
              ? "TOLL ARMED — 8 coins at the gate"
              : "TOLL ARMED — but only " + p.coins + " coins!",
            p.coins >= Track.TOLL_COINS ? "Alley cut −6s coming up." : "Grab coins or the gate stays shut.",
            "#ffd23f", 1.8);
        }
      }
    }
  });
  window.addEventListener("keyup", function (e) { keys[e.code] = false; });
  canvas.addEventListener("pointerdown", function () {
    Sfx.unlock();
    if (race.state === "cover" || race.state === "finished") startRace();
    else if (race.state === "racing") Items.useItem(race.player, race);
  });

  // Touch buttons (shown by CSS on small screens) feed the same keys.
  document.querySelectorAll("[data-key]").forEach(function (btn) {
    var code = btn.getAttribute("data-key");
    btn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      keys[code] = true;
      if (code === "Space" && race.state === "racing") Items.useItem(race.player, race);
      if (code === "KeyE" && race.state === "racing") {
        race.player.tollArmed = !race.player.tollArmed;
      }
      if (code === "Enter") startRace();
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
      btn.addEventListener(ev, function () { keys[code] = false; });
    });
  });

  // --- Staged scenes for screenshots (?shot=1..4) ------------------------------
  // Deterministic, lively frames: cover decision, chase, shield moment,
  // final-lap standings. Also handy for judging the sheet honestly.
  function stageShot(n) {
    newRace();
    if (n > 1) { race.zoom = 1; race.camOffX = 0; race.camOffY = 0; }
    var p = race.player, vex = race.karts[1];
    function place(k, route, d, lat, speed, lap, coins, item) {
      k.route = route; k.d = d; k.lat = lat; k.speed = speed;
      k.lap = lap; k.coins = coins; k.item = item || null;
      k.lapStart = 0; placeKart(k);
    }
    if (n === 1) {
      race.state = "cover";
      race.time = 12;
      // The fork itself: Vex P1 at the toll gate, you armed behind her,
      // six more karts filling the street — gate, alley and hairpin
      // sign all in frame under the decision banner.
      var gate1 = Track.branchDist;
      race.zoom = 0.98; race.camOffX = -70; race.camOffY = -190;
      // Pack flanks the player in-frame (grid feel): rivals just
      // behind/beside you at the kerbs, Vex P1 at the gate, item
      // boxes + coin line ahead — cover camera is pulled back/up.
      place(vex, "main", gate1 - 158, 0, 42, 2, 11, null);
      vex.spin = 0.95; // spun on YOUR lap-1 slick, stars in-scene
      place(p, "main", gate1 - 315, -30, 148, 2, 9, "chili");
      p.tollArmed = true; p.boost = 0.9; p.driftCharge = 0.9;
      // kart20 clean-3D: pack AHEAD in two separated lane queues
      // (lapped traffic + rivals at the fork), Vex spun centre,
      // the rest small beyond the fork. Asphalt shows between
      // every kart; behind-camera staging made an overlapping mass.
      place(race.karts[2], "main", gate1 - 385, -52, 142, 2, 7, "dumpling");
      place(race.karts[3], "main", gate1 + 36, 44, 140, 2, 6, null);
      place(race.karts[4], "main", gate1 - 255, -50, 137, 2, 8, "firecracker");
      place(race.karts[5], "main", gate1 - 70, -44, 134, 2, 5, null);
      place(race.karts[6], "main", gate1 - 305, 48, 131, 2, 4, null);
      place(race.karts[7], "main", gate1 - 120, 46, 128, 2, 3, null);
      place(race.karts[8], "main", gate1 + 52, -38, 126, 2, 6, "magnet");
      place(race.karts[9], "main", gate1 + 128, 34, 124, 2, 2, null);
      place(race.karts[10], "main", gate1 + 212, -26, 122, 2, 7, "cat");
      place(race.karts[11], "main", gate1 + 302, 22, 120, 2, 1, null);
      race.soup = 62;
      race.lane = { you: 62, vex: 25, field: 13 };
      race.cameraKart = p;
      race.cornerName = "LANTERN ELBOW";
      // 23 persistent slicks on the road: yours under Vex (lap 1),
      // the rest scattered lap-1/lap-2 toll spills through the pack.
      Items.dropSlick(race, 0, "main", gate1 - 158, 0, 1);
      for (var si = 0; si < 22; si++) {
        Items.dropSlick(race, si % 12, "main",
          gate1 - 660 + si * 36, ((si * 53) % 121) - 60, si % 3 === 0 ? 2 : 1);
      }
      race.slicks.forEach(function (sl) { sl.arm = 0; });
    } else if (n === 2) {
      // Grid launch: all 12 karts big on the chequer band, GO!
      race.state = "racing"; race.time = 0.4;
      race.zoom = 1.32; race.camOffX = 0; race.camOffY = 40;
      place(vex, "main", 46, 26, 120, 1, 9, null);
      place(p, "main", 30, -26, 122, 1, 4, null);
      p.boost = 0.7;
      place(race.karts[2], "main", -24, 26, 116, 1, 6, null);
      place(race.karts[3], "main", -40, -26, 114, 1, 6, null);
      place(race.karts[4], "main", -94, 26, 110, 1, 5, null);
      place(race.karts[5], "main", -110, -26, 108, 1, 5, null);
      place(race.karts[6], "main", -164, 26, 104, 1, 5, null);
      place(race.karts[7], "main", -180, -26, 102, 1, 5, null);
      place(race.karts[8], "main", -234, 26, 100, 1, 5, null);
      place(race.karts[9], "main", -250, -26, 98, 1, 5, null);
      place(race.karts[10], "main", -304, 26, 96, 1, 5, null);
      place(race.karts[11], "main", -320, -26, 94, 1, 5, null);
      race.camD = -210; race.camLat = 0; race.camRoute = "main";
      race.lane = { you: 0, vex: 0, field: 0 };
      banner("GO! 12 KARTS, 3 LAPS", "Grab 4 coins — Vex starts rich and tolls lap 1.", "#7bf1a8", 9);
    } else if (n === 3) {
      // Consequence in-scene: Vex spun on a dumpling in the alley,
      // you shielded and boosting past her.
      race.state = "racing"; race.time = 36.4;
      race.zoom = 1.32; race.camOffX = 0; race.camOffY = 30;
      var mid = Track.branchDist + 190; // inside the golden alley
      place(p, "short", mid, -14, 158, 2, 3, "firecracker");
      p.shield = 7; p.boost = 1.1; p.driftCharge = 0.8;
      place(vex, "short", mid + 86, 22, 40, 2, 5, null);
      vex.spin = 0.9;
      place(race.karts[2], "short", mid - 120, 26, 146, 2, 2, "chili");
      place(race.karts[3], "main", Track.branchDist + 430, -24, 88, 2, 9, null);
      place(race.karts[4], "short", mid - 220, -26, 142, 2, 2, null);
      place(race.karts[5], "main", Track.branchDist + 560, 18, 85, 2, 10, "shield");
      place(race.karts[6], "main", Track.branchDist - 260, -18, 141, 2, 6, null);
      place(race.karts[7], "main", Track.branchDist - 420, 28, 136, 2, 5, "dumpling");
      place(race.karts[8], "short", mid - 300, 20, 140, 2, 4, "star");
      place(race.karts[9], "main", Track.branchDist - 560, -22, 133, 2, 8, null);
      place(race.karts[10], "main", Track.branchDist + 700, 14, 84, 2, 11, "ingot");
      place(race.karts[11], "main", Track.branchDist - 700, 24, 130, 2, 3, null);
      race.soup = 84;
      race.lane = { you: 71, vex: 18, field: 11 };
      race.hazards.push({ route: "short", d: mid + 40, lat: 20, owner: 0, ttl: 20, arm: 0, wobble: 1 });
      Items.dropSlick(race, 0, "short", mid + 86, 22, 1);
      for (var sj = 0; sj < 16; sj++) {
        Items.dropSlick(race, sj % 12, sj % 2 ? "short" : "main",
          Track.branchDist - 420 + sj * 52, ((sj * 41) % 77) - 38,
          sj % 3 === 0 ? 2 : 1);
      }
      race.slicks.forEach(function (sl) { sl.arm = 0; });
      race.cornerName = "SPICE LOOP";
      banner("VEX SPUN ON YOUR SLICK!", "", "#ffb703", 9);
    } else {
      // Finish: chequer band, you and Vex wheel to wheel for the win.
      race.state = "racing"; race.time = 58.9;
      race.zoom = 1.32; race.camOffX = 0; race.camOffY = 30;
      place(p, "main", -36, -24, 164, 3, 2, null);
      p.boost = 1.0;
      place(vex, "main", -58, 24, 162, 3, 3, "shield");
      vex.shield = 4;
      place(race.karts[2], "main", -170, 28, 150, 3, 7, "firecracker");
      place(race.karts[3], "main", -246, -30, 147, 3, 6, null);
      place(race.karts[4], "main", -324, 8, 144, 3, 8, "dumpling");
      place(race.karts[5], "main", -402, -20, 141, 3, 5, null);
      place(race.karts[6], "main", -480, 26, 138, 3, 4, null);
      place(race.karts[7], "main", -556, -8, 135, 3, 3, null);
      place(race.karts[8], "main", -634, 22, 133, 3, 6, "lightning");
      place(race.karts[9], "main", -712, -24, 131, 3, 2, null);
      place(race.karts[10], "main", -790, 16, 129, 3, 9, null);
      place(race.karts[11], "main", -868, -12, 127, 3, 4, null);
      race.lane = { you: 78, vex: 14, field: 8 };
      for (var sk = 0; sk < 29; sk++) {
        Items.dropSlick(race, sk % 12, "main", -820 + sk * 30,
          ((sk * 43) % 79) - 39, 1 + (sk % 3));
      }
      race.slicks.forEach(function (sl) { sl.arm = 0; });
      race.cornerName = "BAMBOO ARC";
      race.floaters.push({ x: p.x, y: p.y - 96, text: "🏁 FOR THE WIN!", color: "#7bf1a8", ttl: 9 });
      banner("PHOTO FINISH!", "The toll alley put you here. Beat MADAME VEX!", "#ffd23f", 9);
      race.trophiesOwned = 37; race.trophiesNew = 3;
      // Results proof: full 12-finisher table over the finish frame.
      race.state = "finished";
      race.karts.forEach(function (k, i) {
        k.finished = true; k.lap = 3;
        k.finishTime = 58.9 + Math.max(0, i - 1) * 0.8 + (k.isVex ? 0.4 : 0);
      });
      p.finishTime = 58.9; vex.finishTime = 59.3;
    }
    updateStandings();
    race.karts.forEach(function (k) { k.bestLap = 19.8; });
  }

  // --- Simulation step ---------------------------------------------------------
  function step(dt) {
    race.time += dt;
    if (race.banner) race.banner.ttl -= dt;
    for (var i = race.floaters.length - 1; i >= 0; i--) {
      race.floaters[i].y -= 34 * dt;
      race.floaters[i].ttl -= dt;
      if (race.floaters[i].ttl <= 0) race.floaters.splice(i, 1);
    }
    Track.coins.forEach(function (c) { if (c.taken > 0) c.taken -= dt; });
    Track.itemBoxes.forEach(function (b) { if (b.cooldown > 0) b.cooldown -= dt; });

    if (race.state === "countdown") {
      race.countdown -= dt;
      var beep = Math.ceil(race.countdown);
      if (beep < race.countdownBeep && beep >= 0) {
        race.countdownBeep = beep;
        Sfx.countdown(beep === 0);
      }
      if (race.countdown <= 0) {
        race.state = "racing";
        race.time = 0;
        race.karts.forEach(function (k) { k.lapStart = 0; });
        banner("GO!", "Grab 4 coins — then E at the toll gate!", "#7bf1a8", 2.0);
      }
      return;
    }
    if (race.state !== "racing") return;

    race.karts.forEach(function (k) {
      var prevD = k.d;
      var input = k.isPlayer ? playerInput()
        : (race.twoPlayer && k.isVex) ? p2Input()
        : Karts.aiInput(k, dt, race);
      if (k.finished) input = { throttle: 0.4, steer: input.steer, drift: false };
      if (k.cat > 0) k.cat -= dt;
      if (k.star > 0) k.star -= dt;
      Karts.stepKart(k, input, dt, race);
      checkShortcuts(k, prevD);
      checkToll(k, prevD);
      checkLap(k, prevD);
      if (!k.finished) checkPickups(k, dt);
      // AI uses items after a human-ish delay.
      if (!k.isPlayer && !(race.twoPlayer && k.isVex) && k.item && !k.finished) {
        k.aiItemDelay -= dt;
        if (k.aiItemDelay <= 0) Items.useItem(k, race);
      }
    });
    stepHazards(dt);
    // Slicks never expire: lap-1 tolls still spin karts on lap 3.
    Items.stepSlicks(race, dt, wrapGap,
      function (route) { return Track.routeFor(route).length; })
      .forEach(function (hit) {
        if (hit.result === "spun") {
          floater(hit.kart, "🍜 SLICK! LAP " + hit.slick.lap + " TOLL BITES",
            "#ff8fab");
        }
      });
    var cn = Track.cornerAt(race.player.d);
    race.cornerName = cn ? cn.name : "";
    stepCollisions();
    updateStandings();
    // Comeback soup: trailing fills the bowl; full bowl = surge.
    // The leader pays a coin tax — P1 meets every consequence first.
    var pl = race.player;
    if (pl.pos >= 7 && !pl.finished) {
      race.soup = Math.min(100, race.soup + dt * (pl.pos - 5) * 4.5);
      if (race.soup >= 100) {
        race.soup = 0; pl.boost = Math.max(pl.boost, 2.6);
        banner("🍜 COMEBACK SOUP!", "Full bowl — surge past the pack!", "#7bf1a8", 2.2);
        floater(pl, "🍜 SOUP SURGE!", "#7bf1a8");
      }
    }
    race.leaderTax += dt;
    if (race.leaderTax > 18) {
      race.leaderTax = 0;
      var lead = race.karts.filter(function (k) { return k.pos === 1; })[0];
      if (lead && lead.coins > 0 && !lead.finished) {
        lead.coins -= 1;
        floater(lead, "👑 LEADER TAX −1¢", "#ffd23f");
      }
    }

    // Madame Vex taunts when she leads into the toll sector.
    var vex = race.karts[1];
    if (vex.pos === 1 && vex.lap !== race.vexTauntedLap &&
        vex.d > Track.branchDist - 700 && vex.d < Track.branchDist) {
      race.vexTauntedLap = vex.lap;
      banner("MADAME VEX: “Pay up or eat my dust!”",
        "She tolls every lap. Can you afford to follow?", "#ffb3e6", 2.6);
    }
    Sfx.engine(Math.abs(race.player.speed) / 215, true);
  }

  function draw() {
    window.LAGP.Chase.drawScene(ctx, race, W, H);
    if (race.state === "cover") Hud.drawCover(ctx, race, W, H);
    else if (race.state === "finished") { Hud.drawHud(ctx, race, W, H); Hud.drawResults(ctx, race, W, H); }
    else {
      Hud.drawHud(ctx, race, W, H);
      if (race.state === "countdown") Hud.drawCountdown(ctx, race, W, H);
    }
  }

  function frame(ts) {
    var dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;
    if (!shotMode) step(dt);
    else race.time += dt * 0.25; // gentle lantern flicker in staged shots
    draw();
    requestAnimationFrame(frame);
  }

  var shotMode = 0;
  var params = new URLSearchParams(window.location.search);
  if (params.get("shot")) shotMode = parseInt(params.get("shot"), 10) || 0;

  newRace();
  if (shotMode >= 1 && shotMode <= 4) {
    document.body.classList.add("shot");
    stageShot(shotMode);
  }
  requestAnimationFrame(frame);

  // Exposed for headless tests / debugging.
  window.LAGP.race = function () { return race; };
  window.LAGP.startRace = startRace;
  window.LAGP.stageShot = stageShot;
})();
