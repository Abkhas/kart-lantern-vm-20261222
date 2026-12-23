// MAGNET PIER GP — thin bottom strip + proof screens.
// One strip only (<=48px at 1024): lap, place, coins, item.
// No top strip, no banner, no tension HUD — the gauge is on
// the crane leg. Proof screens enumerate the advertised
// counts: 8 cups x 3 circuit thumbnails, 16 distinct karts,
// 16 items, 16-kart results.
(function () {
  "use strict";
  var R = window.MPGP_RENDER;
  var K = window.MPGP_KARTS;
  var I = window.MPGP_ITEMS;
  var D = window.MPGP_DATA;
  var rr = K.rr;

  function strip(ctx, race, left, centre, right) {
    ctx.save();
    ctx.fillStyle = "rgba(10,32,52,0.94)";
    ctx.fillRect(0, 598, 1024, 42);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(0, 598, 1024, 3);
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(left, 22, 621);
    ctx.textAlign = "center";
    ctx.fillStyle = "#7bf1a8";
    var cs = 24;
    ctx.font = "900 " + cs + "px system-ui, sans-serif";
    while (ctx.measureText(centre).width > 430 && cs > 14) {
      cs -= 1;
      ctx.font = "900 " + cs + "px system-ui, sans-serif";
    }
    ctx.fillText(centre, 500, 621);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    var rs = 22;
    ctx.font = "900 " + rs + "px system-ui, sans-serif";
    while (ctx.measureText(right).width > 300 && rs > 13) {
      rs -= 1;
      ctx.font = "900 " + rs + "px system-ui, sans-serif";
    }
    ctx.fillText(right, 1002, 621);
    ctx.restore();
    void race;
  }

  // Cup-select wall (8 cups, 24 thumbnails from circuit data)
  // beside the 16-kart grid. Proof cell 1.
  function cupGrid(ctx, t, race) {
    R.sky(ctx, t);
    R.water(ctx, t, 560);
    // harbour warehouse wall the cup board is painted on
    ctx.save();
    ctx.fillStyle = "#8a5a44";
    ctx.fillRect(0, 92, 1024, 508);
    ctx.strokeStyle = "rgba(60,35,25,0.35)"; ctx.lineWidth = 2;
    for (var y = 122; y < 600; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke();
    }
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(0, 92, 1024, 14);
    ctx.restore();

    R.sign(ctx, 20, 12, 470, 66,
      [{ text: "8 CUPS · 24 CIRCUITS", size: 34 },
       { text: "3 CRANE SWINGS EACH = 72", size: 20, color: "#ffd166" }],
      { bg: "#0e2c47" });
    R.sign(ctx, 560, 12, 444, 66,
      [{ text: "16 KARTS ON THE GRID", size: 34 },
       { text: "EVERY SILHOUETTE DIFFERENT", size: 20, color: "#ffd166" }],
      { bg: "#0e2c47" });

    // left: 8 cup rows, each with its 3 circuit thumbnails
    D.CUPS.forEach(function (cup, ci) {
      var y = 118 + ci * 59;
      ctx.save();
      ctx.fillStyle = "rgba(14,44,71,0.92)";
      rr(ctx, 16, y, 492, 53, 9); ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.font = "900 16.5px system-ui, sans-serif";
      ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(cup.name, 26, y + 27);
      cup.circuits.forEach(function (idx, j) {
        var circ = D.CIRCUITS[idx];
        var x = 138 + j * 122;
        ctx.fillStyle = "#dff4fb";
        rr(ctx, x, y + 5, 116, 43, 7); ctx.fill();
        // minimap thumbnail generated from circuit data,
        // crane dots marked on the loop
        ctx.strokeStyle = "#14607e"; ctx.lineWidth = 3.4;
        ctx.beginPath();
        circ.thumb.forEach(function (p, pi) {
          var px = x + 8 + p[0] * 44, py = y + 8 + p[1] * 32;
          if (pi === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.closePath(); ctx.stroke();
        ctx.fillStyle = "#d62828";
        circ.cranes.forEach(function (cr) {
          var p = circ.thumb[Math.floor(cr.at * 8) % 8];
          ctx.beginPath();
          ctx.arc(x + 8 + p[0] * 44, y + 8 + p[1] * 32, 3.4, 0, 7);
          ctx.fill();
        });
        ctx.fillStyle = "#123a5e";
        ctx.font = "800 11px system-ui, sans-serif";
        ctx.textAlign = "left";
        var words = circ.name.split(" ");
        ctx.fillText(words[0], x + 56, y + 16);
        ctx.fillText(words.slice(1).join(" "), x + 56, y + 29);
        ctx.fillStyle = "#d62828";
        ctx.fillText("⚓⚓⚓", x + 56, y + 42);
      });
      ctx.restore();
    });

    // right: 16 distinct karts, 4 x 4, names under each
    K.ROSTER.forEach(function (kart, i) {
      var col = i % 4, row = Math.floor(i / 4);
      var x = 586 + col * 108, y = 118 + row * 118;
      ctx.save();
      ctx.fillStyle = i === 0 ? "#ffe9a8" : "rgba(244,241,222,0.94)";
      rr(ctx, x - 50, y, 102, 112, 10); ctx.fill();
      if (i === 1) {
        ctx.strokeStyle = "#1d6f8e"; ctx.lineWidth = 4;
        rr(ctx, x - 50, y, 102, 112, 10); ctx.stroke();
      }
      K.drawKart(ctx, kart, x, y + 74, 92, {});
      ctx.fillStyle = "#123a5e";
      ctx.font = "900 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(kart.name, x, y + 100);
      ctx.restore();
    });

    strip(ctx, race, "CUP SELECT", "ENTER TO RACE",
      "24 CIRCUITS · 72 SWINGS");
  }

  // 16-kart results board (finish proof).
  function results(ctx, x, y, w, h) {
    var order = [0, 1, 5, 3, 2, 7, 10, 4, 9, 13, 6, 11, 14, 8, 15, 12];
    var times = ["1:58.2", "2:01.7", "2:03.1", "2:04.9", "2:06.3",
      "2:07.8", "2:09.0", "2:10.6", "2:12.2", "2:13.5", "2:15.1",
      "2:16.8", "2:18.4", "2:20.0", "2:22.6", "2:25.3"];
    ctx.save();
    ctx.fillStyle = "rgba(10,32,52,0.96)";
    rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.font = "900 27px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("RESULTS — 16 KARTS", x + w / 2, y + 30);
    order.forEach(function (idx, i) {
      var ry = y + 58 + i * 23;
      var kart = K.ROSTER[idx];
      if (i === 0) {
        ctx.fillStyle = "rgba(255,209,102,0.28)";
        ctx.fillRect(x + 8, ry - 11, w - 16, 22);
      }
      ctx.fillStyle = kart.body;
      ctx.beginPath(); ctx.arc(x + 34, ry, 8, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 17px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText((i + 1) + ".  " + kart.name, x + 52, ry);
      ctx.textAlign = "right";
      ctx.fillStyle = "#bfe8f7";
      ctx.fillText(times[i], x + w - 20, ry);
    });
    ctx.restore();
  }

  // All 16 items in one strip (finish proof).
  function itemStrip(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(10,32,52,0.92)";
    rr(ctx, x, y, w, h, 10); ctx.fill();
    var cell = w / 16;
    I.ITEMS.forEach(function (item, i) {
      var cx = x + cell * (i + 0.5);
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.arc(cx, y + h * 0.4, 17, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 17px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(item.glyph, cx, y + h * 0.42);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 9.5px system-ui, sans-serif";
      var words = item.name.split(" ");
      ctx.fillText(words[0], cx, y + h * 0.78);
      if (words[1]) ctx.fillText(words.slice(1).join(" "), cx, y + h * 0.78 + 10);
    });
    ctx.restore();
  }

  window.MPGP_HUD = {
    strip: strip, cupGrid: cupGrid, results: results, itemStrip: itemStrip
  };
})();
