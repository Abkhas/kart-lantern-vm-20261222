// MAGNET PIER GP — in-world race scenes. The cover is the
// mechanic, not a banner about it: cable diagonal spine,
// player hanging two-wheels-up over the water inside the
// corner, Captain Brine grounded on the long pier road,
// tension gauge on the crane leg, crate stack at the exit.
// Centre of frame carries NO text (Kart22 failure, fixed).
(function () {
  "use strict";
  var R = window.MPGP_RENDER;
  var K = window.MPGP_KARTS;
  var I = window.MPGP_ITEMS;
  var D = window.MPGP_DATA;

  function kart(ctx, idx, x, y, w, opts) {
    K.drawKart(ctx, K.ROSTER[idx], x, y, w, opts);
  }

  // ---- COVER: latch, swing, cut green ----
  function cover(ctx, t, race) {
    R.sky(ctx, t);
    R.water(ctx, t);
    R.pierRoad(ctx);

    // magnet shadow arc painted on the road behind the player:
    // where the latch happened, cause visible
    R.magnetShadow(ctx, 368, 582, 152, 34, t);
    // coins + item boxes on the grounded line only (right)
    I.drawCoin(ctx, 668, 540, 15, t);
    I.drawCoin(ctx, 706, 552, 15, t);
    I.drawBox(ctx, 878, 486, 40, t);
    I.drawBox(ctx, 930, 500, 36, t);

    // pack: four distinct grounded karts, separated, none
    // occluding cable, player, or gauge
    kart(ctx, 2, 196, 578, 142, {});            // Barrel Bex
    kart(ctx, 3, 292, 516, 108, {});            // Lantern Lou
    kart(ctx, 5, 686, 494, 102, {});            // Sailor Sue
    kart(ctx, 7, 850, 460, 96, {});             // Gull Gia

    // crate stack at the swing exit = the loss, visible early
    R.crateStack(ctx, 916, 552, 62);

    // Captain Brine grounded on the long pier curve, looking
    // up at the swinger who is taking her place by geometry
    kart(ctx, 1, 792, 558, 196, { lookUp: true });

    // gantry crane framing the top of shot
    var anchor = R.crane(ctx, 108, 952, 118, 648, D.CAPTAINS[0]);

    // player hanging from the cable over the water, two
    // wheels up, leaning into the swing, spray below
    R.spray(ctx, 500, 452, 300, t);
    kart(ctx, 0, 500, 420, 306, { lift: true, lean: -0.05, boost: true, shadow: false });
    R.cable(ctx, anchor, { x: 430, y: 290 }, t);

    // tension gauge on the left crane leg, needle in green
    R.gauge(ctx, 108, 302, 122, 158, 0.66, [0.52, 0.8]);
    R.sign(ctx, 14, 398, 196, 54,
      [{ text: "CUT GREEN", size: 27, color: "#7bf1a8" },
       { text: "→ BOOST", size: 24 }],
      { bg: "#123a5e" });

    // title harbour sign, top-left (text block 1)
    R.sign(ctx, 20, 14, 338, 82,
      [{ text: "MAGNET PIER GP", size: 40 },
       { text: "LATCH. SWING. CUT GREEN.", size: 21, color: "#ffd166" }],
      { bg: "#0e2c47" });
    // diegetic scale signboard, top-right (text block 2)
    R.sign(ctx, 676, 14, 328, 68,
      [{ text: "24 CIRCUITS · 72 CRANE SWINGS", size: 23 },
       { text: "8 CUPS · 16 KARTS · 16 ITEMS", size: 20, color: "#ffd166" }],
      { bg: "#0e2c47" });

    window.MPGP_HUD.strip(ctx, race,
      "LAP 2/3", "P2 → P1  SWINGING", "¢ 9   OIL CAN   118 KM/H");
  }

  // ---- PROOF: one magnet, contested; late cut = crates ----
  function contest(ctx, t, race) {
    R.sky(ctx, t);
    R.water(ctx, t);
    R.pierRoad(ctx);

    // magnet shadow two karts race for; Brine took it
    R.magnetShadow(ctx, 300, 578, 138, 32, t);
    kart(ctx, 0, 272, 562, 186, {});            // you, grounded: too late
    kart(ctx, 4, 128, 604, 116, {});            // Anchor Ash behind

    // grounded item line + oil slick acting, secondary, low
    I.drawBox(ctx, 500, 548, 38, t);
    I.drawBox(ctx, 552, 560, 34, t);
    I.drawCoin(ctx, 452, 576, 14, t);
    I.drawCoin(ctx, 606, 584, 14, t);
    R.slick(ctx, 668, 578, 92, 24);
    kart(ctx, 10, 668, 556, 132, { spin: 0.42 }); // Light Lena sliding

    // late-cut kart in the crate stack, right
    R.crateStack(ctx, 872, 562, 72);
    kart(ctx, 8, 862, 516, 164, { spin: 0.26, lift: true }); // Crate Kai

    var anchor = R.crane(ctx, 92, 946, 106, 442, D.CAPTAINS[1]);
    // Captain Brine swinging and winning this time
    R.spray(ctx, 428, 446, 250, t);
    kart(ctx, 1, 428, 420, 258, { lift: true, lean: -0.06, boost: true, shadow: false });
    R.cable(ctx, anchor, { x: 368, y: 312 }, t);

    // gauge in the red for the late cutter
    R.gauge(ctx, 92, 286, 112, 146, 0.94, [0.52, 0.8]);
    R.sign(ctx, 10, 378, 182, 54,
      [{ text: "CUT RED", size: 27, color: "#ff8fa3" },
       { text: "→ CRATES", size: 24 }],
      { bg: "#4a1020", border: "#ff8fa3" });

    R.sign(ctx, 20, 14, 430, 62,
      [{ text: "ONE MAGNET — FIRST KART TAKES IT", size: 26 }],
      { bg: "#0e2c47" });
    R.sign(ctx, 700, 14, 304, 62,
      [{ text: "6 CRANE CAPTAINS", size: 26 },
       { text: "P1 TROLLEY RUNS SLOWER", size: 18, color: "#ffd166" }],
      { bg: "#0e2c47" });

    window.MPGP_HUD.strip(ctx, race,
      "LAP 2/3", "BRINE TOOK THE MAGNET", "¢ 7 · GROUND = ITEMS");
  }

  // ---- PROOF: finish + results + 16-item strip ----
  function finish(ctx, t, race) {
    R.sky(ctx, t);
    R.water(ctx, t);
    R.pierRoad(ctx);

    // finish gantry, left scene
    ctx.save();
    ctx.fillStyle = "#263238";
    ctx.fillRect(96, 210, 18, 360);
    ctx.fillRect(520, 210, 18, 360);
    for (var i = 0; i < 14; i++) {
      for (var j = 0; j < 2; j++) {
        ctx.fillStyle = (i + j) % 2 ? "#17202a" : "#ffffff";
        ctx.fillRect(96 + i * 32, 196 + j * 24, 32, 24);
      }
    }
    ctx.restore();
    R.sign(ctx, 150, 128, 340, 56,
      [{ text: "🏁 FINISH — LAP 3/3", size: 30 }],
      { bg: "#0e2c47" });

    // confetti
    var cols = ["#e63946", "#ffd166", "#2a9d8f", "#4361ee", "#fb8500"];
    for (var c = 0; c < 60; c++) {
      ctx.fillStyle = cols[c % cols.length];
      var cx = 80 + (c * 89) % 500;
      var cy = 260 + ((c * 61 + Math.floor(t * 40)) % 220);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(c + t);
      ctx.fillRect(-5, -2.5, 10, 5); ctx.restore();
    }

    kart(ctx, 1, 158, 564, 168, { lookUp: true });   // Brine beaten
    kart(ctx, 6, 512, 548, 122, {});                 // Buoy Bo
    // player slingshot landing across the line, boost lit
    R.spray(ctx, 330, 492, 240, t);
    kart(ctx, 0, 330, 468, 262, { lift: true, lean: -0.04, boost: true, shadow: false });
    var anchor = R.crane(ctx, 60, 596, 92, 432, D.CAPTAINS[0]);
    R.cable(ctx, anchor, { x: 272, y: 360 }, t);

    window.MPGP_HUD.results(ctx, 646, 84, 356, 428);
    window.MPGP_HUD.itemStrip(ctx, 18, 540, 988, 56);

    window.MPGP_HUD.strip(ctx, race,
      "FINISH", "P1 — CUT GREEN, TOOK THE WIN", "¢ 12   16 ITEMS ABOVE");
  }

  // ---- LIVE RACE: same harbour, state-driven ----
  function raceScene(ctx, t, race) {
    R.sky(ctx, t);
    R.water(ctx, t);
    R.pierRoad(ctx);
    var p = race.karts[0];
    // nearest crane ahead/behind for the gantry framing
    var circ = D.CIRCUITS[race.circuit];
    var lapFrac = (p.s % circ.length) / circ.length;
    var crane = circ.cranes[race.nearestCrane];
    var inShadow = Math.abs(lapFrac - crane.at) < 0.035;

    R.magnetShadow(ctx, 330, 578, 150, 34, t);
    I.drawBox(ctx, 700, 540, 38, t);
    I.drawBox(ctx, 756, 552, 34, t);
    I.drawCoin(ctx, 620, 562, 14, t);
    I.drawCoin(ctx, 660, 574, 14, t);
    R.crateStack(ctx, 916, 552, 62);

    // rivals placed by progress gap to the player
    race.karts.slice(1, 7).forEach(function (k, i) {
      var gap = k.s - p.s;
      var x = 520 + gap * 0.55;
      if (x < 60 || x > 980) return;
      var y = 520 + (i % 3) * 34;
      var w = 118 + (i % 3) * 22;
      if (k.swinging) {
        kart(ctx, k.idx, x, y - 96, w + 30, { lift: true, lean: -0.05, shadow: false });
      } else {
        kart(ctx, k.idx, x, y, w, { lookUp: p.swinging && gap < 0, spin: k.spinT > 0 ? Math.sin(t * 14) * 0.5 : 0 });
      }
    });

    var trolleyX = p.swinging ? 500 + p.swingT * 190 : 648;
    var anchor = R.crane(ctx, 108, 952, 118, trolleyX,
      D.CAPTAINS[crane.captain]);

    if (p.swinging) {
      var px = 400 + p.swingT * 220;
      var py = 452 - Math.sin(p.swingT * Math.PI) * 46;
      R.spray(ctx, px, py + 34, 280, t);
      kart(ctx, 0, px, py, 300, { lift: true, lean: -0.05, boost: p.boostT > 0, shadow: false });
      R.cable(ctx, anchor, { x: px + 21, y: py - 100 }, t);
      R.gauge(ctx, 108, 302, 122, 158, p.swingT, crane.green);
      R.sign(ctx, 14, 398, 196, 54,
        [{ text: "CUT GREEN", size: 27, color: "#7bf1a8" },
         { text: "SPACE = CUT", size: 22 }],
        { bg: "#123a5e" });
    } else {
      kart(ctx, 0, 500, 540 + p.lane * 26, 280,
        { boost: p.boostT > 0, spin: p.spinT > 0 ? Math.sin(t * 14) * 0.5 : 0 });
      if (inShadow && !race.magnetTaken) {
        R.sign(ctx, 14, 398, 220, 54,
          [{ text: "MAGNET SHADOW!", size: 25, color: "#ffd166" },
           { text: "SPACE = LATCH", size: 22 }],
          { bg: "#123a5e" });
      }
    }

    R.sign(ctx, 20, 14, 338, 82,
      [{ text: "MAGNET PIER GP", size: 40 },
       { text: circ.name.toUpperCase() + " · " + D.CUPS[circ.cup].name, size: 20, color: "#ffd166" }],
      { bg: "#0e2c47" });
    R.sign(ctx, 676, 14, 328, 68,
      [{ text: "24 CIRCUITS · 72 CRANE SWINGS", size: 23 },
       { text: "8 CUPS · 16 KARTS · 16 ITEMS", size: 20, color: "#ffd166" }],
      { bg: "#0e2c47" });

    var place = race.place;
    window.MPGP_HUD.strip(ctx, race,
      "LAP " + Math.min(3, p.lap) + "/3",
      "P" + place + " OF 16" + (p.swinging ? "  SWINGING" : ""),
      "¢ " + p.coins + "   " + (p.item ? p.item.icon + " " + p.item.name : "NO ITEM") +
      "   " + Math.round(p.speed * 2.4) + " KM/H");
  }

  window.MPGP_CHASE = {
    cover: cover, contest: contest, finish: finish, raceScene: raceScene
  };
})();
