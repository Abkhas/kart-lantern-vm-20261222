// render.js — one job: draw the living night market. Cobbles and festival
// plazas, striped stalls, lanterns, a hopping crowd, a road with clear
// red-white edges and chevrons, steam vents, pickups, and big distinct
// karts whose drivers act: arms on the wheel, scarf flying, roof accessory
// bobbing, drift lean and boost flames showing the physics.

import {
  TRACK, ROAD_HALF, STALLS, COINS, ITEM_BOXES, VENTS, CHEVRONS,
  LANTERNS, CROWD, ALLEY, trackPoint,
} from './track.js';
import { drawParticles, driftTier } from './effects.js';

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

function circle(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = fill;
  c.fill();
}

export function drawWorld(c, cam, time, state) {
  const sky = c.createRadialGradient(512, 290, 80, 512, 320, 780);
  sky.addColorStop(0, '#1a4a61');
  sky.addColorStop(1, '#071a29');
  c.fillStyle = sky;
  c.fillRect(0, 0, 1024, 640);

  c.save();
  c.translate(512 - cam.x, 330 - cam.y);
  drawCobbles(c, cam);
  drawPlazas(c, cam, time);
  drawStalls(c, time);
  drawRoad(c, time, state);
  drawVents(c, time);
  drawPickups(c, time);
  drawCrowd(c, time);
  for (const p of state.projectiles) drawProjectile(c, p);
  const sorted = [...state.racers].sort((a, b) => a.y - b.y);
  for (const r of sorted) drawKart(c, r, time, r.id === 0);
  drawParticles(c, state.particles);
  c.restore();

  const vignette = c.createRadialGradient(512, 320, 300, 512, 320, 780);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.42)');
  c.fillStyle = vignette;
  c.fillRect(0, 0, 1024, 640);
}

function drawCobbles(c, cam) {
  c.fillStyle = 'rgba(255,255,255,0.045)';
  const x0 = Math.floor((cam.x - 560) / 64) * 64;
  const y0 = Math.floor((cam.y - 380) / 64) * 64;
  for (let x = x0; x < cam.x + 580; x += 64) {
    for (let y = y0; y < cam.y + 400; y += 64) {
      c.beginPath();
      c.ellipse(x + ((y / 64) % 2) * 22, y, 25, 13, 0, 0, 7);
      c.fill();
    }
  }
}

// Festival plaza tiles fill the infield so no corner of the frame is empty.
function drawPlazas(c, cam, time) {
  const x0 = Math.floor((cam.x - 580) / 190) * 190;
  const y0 = Math.floor((cam.y - 400) / 190) * 190;
  for (let x = x0; x < cam.x + 620; x += 190) {
    for (let y = y0; y < cam.y + 440; y += 190) {
      const h = Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758) % 1;
      if (h < 0.32) continue;
      const hue = [18, 160, 285, 38][Math.floor(h * 10) % 4];
      c.fillStyle = `hsla(${hue} 55% 26% / 0.55)`;
      rr(c, x + 18, y + 22, 150, 118, 14);
      c.fill();
      c.strokeStyle = 'rgba(255,209,102,0.35)';
      c.lineWidth = 2;
      c.stroke();
      for (let i = 0; i < 7; i++) {
        c.fillStyle = i % 2 ? 'rgba(255,243,214,0.9)'
          : `hsl(${(h * 360) % 360} 80% 52%)`;
        c.beginPath();
        c.moveTo(x + 24 + i * 20, y + 30);
        c.lineTo(x + 44 + i * 20, y + 30);
        c.lineTo(x + 40 + i * 20, y + 56);
        c.lineTo(x + 20 + i * 20, y + 56);
        c.closePath();
        c.fill();
      }
      for (let i = 0; i < 10; i++) {
        circle(c, x + 40 + (i % 5) * 28, y + 74 + Math.floor(i / 5) * 22, 7,
          `hsl(${(h * 360 + i * 55) % 360} 88% 60%)`);
      }
      for (let i = 0; i < 4; i++) {
        circle(c, x + 42 + i * 34, y + 48 + Math.sin(time * 2 + x + i) * 2, 6,
          `hsl(${(h * 360 + i * 70) % 360} 90% 70%)`);
      }
      c.fillStyle = 'rgba(255,243,214,0.85)';
      c.font = '900 12px Verdana';
      c.textAlign = 'center';
      c.fillText(['MARKET', 'LANTERNS', 'STREET FOOD', 'FESTIVAL']
        [Math.floor(h * 10) % 4], x + 93, y + 112);
    }
  }
}

function drawStalls(c, time) {
  for (const s of STALLS) {
    c.save();
    c.translate(s.x, s.y);
    c.rotate(s.angle + (s.side > 0 ? 0 : Math.PI));
    c.fillStyle = 'rgba(0,0,0,0.35)';
    rr(c, -60, -22, 128, 64, 10);
    c.fill();
    c.fillStyle = '#5b3a24';
    rr(c, -56, -30, 114, 60, 8);
    c.fill();
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#fff3d6' : `hsl(${s.hue} 82% 52%)`;
      c.beginPath();
      c.moveTo(-60 + i * 20, -36);
      c.lineTo(-40 + i * 20, -36);
      c.lineTo(-46 + i * 20, -8);
      c.lineTo(-66 + i * 20, -8);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#ffe9b8';
    rr(c, -48, 2, 96, 22, 5);
    c.fill();
    for (let i = 0; i < 5; i++) {
      circle(c, -36 + i * 18, 13, 6.5, `hsl(${(s.hue + i * 55) % 360} 85% 58%)`);
    }
    // Stall keeper waving at the race.
    const wave = Math.sin(time * 6 + s.x) * 5;
    circle(c, 34, -2, 7, '#f2c49b');
    c.strokeStyle = '#f2c49b';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(34, 4);
    c.lineTo(44, -8 + wave);
    c.stroke();
    c.fillStyle = '#17324a';
    c.font = '900 11px Verdana';
    c.textAlign = 'center';
    c.fillText(s.name, -8, -42);
    circle(c, -50, -40 + Math.sin(time * 3 + s.x) * 2, 7, '#ffb703');
    circle(c, 50, -40 + Math.cos(time * 3 + s.y) * 2, 7, '#ff5964');
    c.restore();
  }
}

function roadPath(c, width, style, dash = null) {
  c.beginPath();
  TRACK.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.closePath();
  c.lineWidth = width;
  c.strokeStyle = style;
  c.lineJoin = 'round';
  if (dash) c.setLineDash(dash);
  c.stroke();
  c.setLineDash([]);
}

function drawRoad(c, time, state) {
  // Toll alley first, under the main road edges, with its own gold dashes.
  c.beginPath();
  c.moveTo(ALLEY.a.x, ALLEY.a.y);
  c.lineTo(ALLEY.b.x, ALLEY.b.y);
  c.lineCap = 'round';
  c.lineWidth = ALLEY.half * 2 + 20;
  c.strokeStyle = '#7c2d3e';
  c.stroke();
  c.lineWidth = ALLEY.half * 2;
  c.strokeStyle = state.tollPaid ? '#54396b' : '#38263f';
  c.stroke();
  c.setLineDash([18, 16]);
  c.lineWidth = 5;
  c.strokeStyle = '#ffd166';
  c.stroke();
  c.setLineDash([]);

  // Clear edges: red kerb, white line, dark tarmac, lighter racing surface.
  roadPath(c, ROAD_HALF * 2 + 28, '#d64550');
  roadPath(c, ROAD_HALF * 2 + 13, '#f8f3e3');
  roadPath(c, ROAD_HALF * 2, '#263746');
  roadPath(c, ROAD_HALF * 2 - 20, '#2e4256');
  roadPath(c, 6, 'rgba(255,241,190,0.9)', [34, 30]);

  // Chevrons show the direction of travel before every bend.
  for (const ch of CHEVRONS) {
    c.save();
    c.translate(ch.x, ch.y);
    c.rotate(ch.angle);
    c.strokeStyle = 'rgba(255,209,102,0.5)';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-14, -30);
    c.lineTo(12, 0);
    c.lineTo(-14, 30);
    c.stroke();
    c.restore();
  }

  // Start/finish checkers across the full road width.
  const start = trackPoint(0.012, 0);
  c.save();
  c.translate(start.x, start.y);
  c.rotate(start.angle);
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 3; j++) {
      c.fillStyle = (i + j) % 2 ? '#111827' : '#ffffff';
      c.fillRect(-18 + j * 13, -ROAD_HALF + i * (ROAD_HALF * 2 / 10),
        13, ROAD_HALF * 2 / 10);
    }
  }
  c.restore();

  drawTollGate(c, state);

  for (const l of LANTERNS) {
    const bob = Math.sin(time * 2.4 + l.phase) * 3;
    circle(c, l.x, l.y + bob, 16, `hsla(${l.hue} 95% 62% / 0.20)`);
    circle(c, l.x, l.y + bob, 7.5, `hsl(${l.hue} 95% 62%)`);
    c.fillStyle = '#fff7d6';
    c.fillRect(l.x - 2, l.y + bob - 10, 4, 4);
  }
}

// The priced decision, standing in the world: a gate arch at the alley mouth.
function drawTollGate(c, state) {
  const a = ALLEY.a;
  c.save();
  c.translate(a.x, a.y);
  c.rotate(Math.atan2(ALLEY.b.y - a.y, ALLEY.b.x - a.x));
  c.fillStyle = '#ffd166';
  rr(c, -9, -ALLEY.half - 30, 18, 40, 5);
  c.fill();
  rr(c, -9, ALLEY.half - 10, 18, 40, 5);
  c.fill();
  c.fillStyle = state.tollPaid ? '#16a34a' : '#e63946';
  rr(c, -58, -34, 116, 68, 13);
  c.fill();
  c.strokeStyle = '#fff3d6';
  c.lineWidth = 3;
  c.stroke();
  c.fillStyle = '#ffffff';
  c.textAlign = 'center';
  c.font = '900 18px Verdana';
  c.fillText(state.tollPaid ? 'TOLL PAID ✓' : 'TOLL 8 🪙', 0, -3);
  c.font = '900 13px Verdana';
  c.fillText('ALLEY CUT −6s', 0, 18);
  c.restore();
}

function drawVents(c, time) {
  for (const v of VENTS) {
    c.save();
    c.translate(v.x, v.y);
    c.rotate(v.angle);
    const ready = v.cooldown <= 0;
    c.fillStyle = ready ? 'rgba(56,189,248,0.85)' : 'rgba(100,116,139,0.7)';
    rr(c, -30, -20, 60, 40, 10);
    c.fill();
    c.strokeStyle = '#e0f2fe';
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = '#082f49';
    c.font = '900 13px Verdana';
    c.textAlign = 'center';
    c.fillText('STEAM', 0, -2);
    c.font = '900 11px Verdana';
    c.fillText('BOOST »', 0, 13);
    c.restore();
    if (ready) {
      const puff = Math.sin(time * 5 + v.phase) * 4;
      circle(c, v.x, v.y - 26 + puff, 9, 'rgba(224,242,254,0.55)');
      circle(c, v.x + 12, v.y - 38 + puff, 7, 'rgba(224,242,254,0.4)');
    }
  }
}

function drawPickups(c, time) {
  for (const coin of COINS) {
    if (coin.taken) continue;
    const squeeze = Math.abs(Math.cos(time * 4 + coin.spin));
    c.save();
    c.translate(coin.x, coin.y + Math.sin(time * 3 + coin.spin) * 3);
    c.scale(0.35 + 0.65 * squeeze, 1);
    circle(c, 0, 0, 12, '#ffd166');
    circle(c, 0, 0, 8, '#ffb703');
    c.fillStyle = '#7c4a03';
    c.font = '900 10px Verdana';
    c.textAlign = 'center';
    c.fillText('8', 0, 4);
    c.restore();
  }
  for (const b of ITEM_BOXES) {
    if (!b.active) continue;
    const bob = Math.sin(time * 3.4 + b.x) * 5;
    c.save();
    c.translate(b.x, b.y + bob);
    c.rotate(Math.sin(time * 2 + b.y) * 0.14);
    c.fillStyle = 'rgba(255,209,102,0.28)';
    rr(c, -27, -27, 54, 54, 14);
    c.fill();
    const g = c.createLinearGradient(-21, -21, 21, 21);
    g.addColorStop(0, '#fff3b0');
    g.addColorStop(1, '#f59e0b');
    c.fillStyle = g;
    rr(c, -21, -21, 42, 42, 10);
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = '#7c2d12';
    c.font = '900 28px Verdana';
    c.textAlign = 'center';
    c.fillText('?', 0, 10);
    c.restore();
  }
}

function drawCrowd(c, time) {
  for (const p of CROWD) {
    const hop = Math.abs(Math.sin(time * 5 + p.phase)) * 5;
    circle(c, p.x, p.y + 8, 8, 'rgba(0,0,0,0.3)');
    circle(c, p.x, p.y - hop, 7, `hsl(${p.hue} 75% 58%)`);
    circle(c, p.x, p.y - 10 - hop, 5, '#f2c49b');
  }
}

function drawProjectile(c, p) {
  if (p.kind === 'bomb') {
    circle(c, p.x, p.y + 7, 16, 'rgba(0,0,0,0.35)');
    c.fillStyle = '#fff1d6';
    c.beginPath();
    c.ellipse(p.x, p.y, 21, 15, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#d9a05b';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(p.x, p.y, 12, 0.3, 2.8);
    c.stroke();
    c.fillStyle = '#b91c1c';
    c.font = '900 11px Verdana';
    c.textAlign = 'center';
    c.fillText('BOMB', p.x, p.y + 4);
  } else {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.angle);
    c.fillStyle = '#ef476f';
    rr(c, -19, -8, 38, 16, 7);
    c.fill();
    circle(c, 23, 0, 10, '#ffd166');
    circle(c, -26, 0, 8, '#ff8c42');
    c.restore();
  }
}

// One acting driver per kart: the accessory identifies the racer before the
// name plate is even read.
function drawAccessory(c, r, time) {
  const bob = Math.sin(time * 9 + r.phase) * 2;
  c.save();
  c.translate(-2, bob);
  switch (r.accessory) {
    case 'crown':
      c.fillStyle = '#ffd166';
      c.beginPath();
      c.moveTo(-11, -12); c.lineTo(-11, -24); c.lineTo(-4, -16);
      c.lineTo(1, -27); c.lineTo(6, -16); c.lineTo(12, -24); c.lineTo(12, -12);
      c.closePath();
      c.fill();
      break;
    case 'lantern':
      circle(c, -16, -20, 9, 'rgba(255,183,3,0.35)');
      circle(c, -16, -20, 6, '#ffb703');
      break;
    case 'leaf':
      c.fillStyle = '#4ade80';
      c.beginPath();
      c.ellipse(0, -18, 12, 5, -0.5, 0, 7);
      c.fill();
      break;
    case 'bow':
      circle(c, -8, -16, 6, '#ff7ab6');
      circle(c, 8, -16, 6, '#ff7ab6');
      circle(c, 0, -16, 4, '#fff0f6');
      break;
    case 'cap':
      c.fillStyle = '#e0fbff';
      c.beginPath();
      c.ellipse(2, -14, 13, 6, 0, Math.PI, 7);
      c.fill();
      rr(c, 8, -16, 14, 5, 2);
      c.fill();
      break;
    case 'mohawk':
      c.fillStyle = '#f97316';
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(-9 + i * 6, -12);
        c.lineTo(-6 + i * 6, -26);
        c.lineTo(-3 + i * 6, -12);
        c.closePath();
        c.fill();
      }
      break;
    case 'bowl':
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(0, -15, 13, 7, 0, 0, Math.PI);
      c.fill();
      c.strokeStyle = '#f59e0b';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-8, -16);
      c.quadraticCurveTo(0, -24, 9, -17);
      c.stroke();
      break;
    default: // plume
      c.strokeStyle = '#c7d2fe';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-6, -13);
      c.quadraticCurveTo(-18, -26, -30, -20 + bob);
      c.stroke();
  }
  c.restore();
}

export function drawKart(c, r, time, isPlayer) {
  c.save();
  c.translate(r.x, r.y);
  c.fillStyle = 'rgba(0,0,0,0.42)';
  c.beginPath();
  c.ellipse(5, 22, 50, 19, 0, 0, 7);
  c.fill();

  if (r.shield > 0) {
    c.strokeStyle = 'rgba(255,183,3,0.9)';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(0, 0, 58 + Math.sin(time * 6) * 3, 0, 7);
    c.stroke();
  }
  // Slipstream: wind lines behind a kart drafting a rival.
  if (r.slipstream > 0) {
    c.strokeStyle = 'rgba(165,243,252,0.8)';
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (const off of [-24, 0, 24]) {
      const wob = Math.sin(time * 18 + off) * 4;
      c.beginPath();
      c.moveTo(-52, off + wob);
      c.lineTo(-92, off - wob);
      c.stroke();
    }
  }

  const lean = r.drift ? r.drift * 0.16 : 0;
  c.rotate(r.angle + lean + (r.spin > 0 ? Math.sin(time * 22) * 0.9 : 0));

  if (r.boost > 0) {
    for (const s of [-14, 14]) {
      const flame = 36 + Math.sin(time * 34 + s) * 14;
      c.fillStyle = '#ff8c42';
      c.beginPath();
      c.moveTo(-40, s - 8);
      c.lineTo(-40 - flame, s);
      c.lineTo(-40, s + 8);
      c.closePath();
      c.fill();
      c.fillStyle = '#ffd166';
      c.beginPath();
      c.moveTo(-40, s - 4);
      c.lineTo(-62, s);
      c.lineTo(-40, s + 4);
      c.closePath();
      c.fill();
    }
  }
  if (Math.abs(r.drift) > 0.2) {
    c.strokeStyle = driftTier(r.driftCharge).color;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(-32, 28 * Math.sign(r.drift), 26, 0.4, 2.4);
    c.stroke();
  }

  // Wheels with spinning hubs.
  for (const [x, y] of [[28, -29], [28, 29], [-29, -30], [-29, 30]]) {
    c.save();
    c.translate(x, y);
    c.rotate(r.wheel);
    c.fillStyle = '#10151c';
    rr(c, -14, -10, 28, 20, 8);
    c.fill();
    c.fillStyle = '#dbe7f3';
    rr(c, -3, -10, 6, 20, 3);
    c.fill();
    c.restore();
  }

  // Body: pointed nose, tub, rear spoiler, racing stripe.
  c.fillStyle = r.body;
  c.beginPath();
  c.moveTo(52, 0);
  c.quadraticCurveTo(40, -26, 8, -27);
  c.lineTo(-36, -24);
  c.quadraticCurveTo(-50, 0, -36, 24);
  c.lineTo(8, 27);
  c.quadraticCurveTo(40, 26, 52, 0);
  c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = 3;
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.92)';
  rr(c, 18, -6, 28, 12, 6);
  c.fill();
  c.fillStyle = '#17202b';
  rr(c, -26, -18, 32, 36, 10);
  c.fill();
  c.fillStyle = r.body;
  rr(c, -52, -33, 14, 66, 5);
  c.fill();
  c.fillStyle = '#17202b';
  rr(c, -54, -35, 7, 70, 3);
  c.fill();

  // Driver: arms to the wheel, suit, fluttering scarf, helmet and visor.
  c.strokeStyle = r.suit;
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-4, -13);
  c.lineTo(18, -12);
  c.moveTo(-4, 13);
  c.lineTo(18, 12);
  c.stroke();
  c.fillStyle = r.suit;
  c.beginPath();
  c.ellipse(-9, 0, 20, 17, 0, 0, 7);
  c.fill();
  const scarf = Math.sin(time * 11 + r.phase) * 8;
  c.strokeStyle = '#ff5964';
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(-22, 0);
  c.quadraticCurveTo(-40, scarf, -58, scarf * 1.5);
  c.stroke();
  circle(c, 0, 0, 14, r.helmet);
  c.fillStyle = '#13293d';
  rr(c, 6, -9, 11, 18, 7);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  rr(c, 11, -8, 5, 7, 2);
  c.fill();
  drawAccessory(c, r, time);
  c.restore();

  // Name plate stays upright and readable at sheet size.
  c.font = '900 13px Verdana';
  c.textAlign = 'center';
  const label = (isPlayer ? '▼ ' : '') + r.name;
  const w = c.measureText(label).width + 20;
  c.fillStyle = isPlayer ? '#ffd166' : 'rgba(8,24,38,0.85)';
  rr(c, r.x - w / 2, r.y - 78, w, 22, 11);
  c.fill();
  c.fillStyle = isPlayer ? '#422006' : '#ffffff';
  c.fillText(label, r.x, r.y - 62);
}
