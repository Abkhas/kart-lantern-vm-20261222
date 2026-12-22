// hud.js — one job: everything the driver reads at speed. The priced toll
// decision up top, place/lap/time, coins and item, a drift-lantern meter,
// the live gap to MADAME VEX, minimap with the alley drawn in, standings,
// and a footer carrying the true scale of the race.

import { TRACK, ALLEY } from './track.js';
import { ITEMS } from './items.js';
import { rr } from './render.js';
import { driftTier } from './effects.js';

function panel(c, x, y, w, h, fill = 'rgba(7,24,38,0.88)') {
  c.fillStyle = fill;
  rr(c, x, y, w, h, 14);
  c.fill();
  c.strokeStyle = 'rgba(255,209,102,0.75)';
  c.lineWidth = 2;
  c.stroke();
}

function text(c, s, x, y, size = 16, color = '#fff', align = 'left') {
  c.fillStyle = color;
  c.font = `900 ${size}px Verdana`;
  c.textAlign = align;
  c.fillText(s, x, y);
}

export function fmt(t) {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

function ordinal(n) {
  return n + (['', 'st', 'nd', 'rd'][n] || 'th');
}

// Gap in seconds, estimated from lap-fraction difference at race pace.
export function gapSeconds(a, b) {
  return (a.total - b.total) * 20; // a lap runs about twenty seconds
}

export function drawHud(c, s) {
  const p = s.racers[0];
  const vex = s.racers[1];

  // Decision banner: the toll choice, priced, with the loss named.
  panel(c, 196, 10, 632, 62, 'rgba(62,16,42,0.94)');
  text(c, 'PAY 8 COINS FOR THE ALLEY CUT — OR LOSE 6s', 512, 37, 21,
    '#ffd166', 'center');
  text(c, 'TO MADAME VEX ON THE LONG HAIRPIN', 512, 60, 16, '#fff', 'center');

  // Priced option chips: A is the shortcut, B is the free long way.
  panel(c, 196, 78, 300, 34,
    s.tollPaid ? 'rgba(18,92,58,0.94)' : 'rgba(7,24,38,0.88)');
  text(c, s.tollPaid ? '✓ ALLEY OPEN · −6s' : 'A  TOLL ALLEY · 8 🪙 · −6s',
    346, 101, 15, '#a7f3d0', 'center');
  panel(c, 528, 78, 300, 34);
  text(c, 'B  HAIRPIN · FREE · +6s', 678, 101, 15, '#fecdd3', 'center');

  // Place, lap, clock, best lap.
  panel(c, 14, 10, 168, 118);
  text(c, ordinal(s.place), 28, 56, 42, '#ffd166');
  text(c, 'of 8', 106, 56, 16, '#cbd5e1');
  text(c, `LAP ${Math.min(3, p.lap)}/3`, 28, 84, 19);
  text(c, fmt(s.time), 28, 106, 15, '#a5f3fc');
  text(c, s.bestLap ? `BEST ${fmt(s.bestLap)}` : 'BEST —', 28, 124, 11,
    '#94a3b8');

  // Toll fund, held item, speed.
  panel(c, 842, 10, 168, 118);
  text(c, `🪙 ${p.coins} / 8 TOLL`, 926, 38, 17,
    p.coins >= 8 ? '#a7f3d0' : '#ffd166', 'center');
  if (p.item) {
    const it = ITEMS[p.item];
    text(c, `${it.icon} ${it.label}`, 926, 64, 13, it.color, 'center');
    text(c, `SPACE: ${it.desc}`, 926, 83, 10, '#e2e8f0', 'center');
  } else {
    text(c, 'ITEM: drive thru ?', 926, 68, 14, '#cbd5e1', 'center');
  }
  text(c, `${Math.round(Math.abs(p.speed) * 0.36)} km/h`, 926, 106, 15,
    '#a5f3fc', 'center');
  const gap = gapSeconds(p, vex);
  text(c, gap >= 0 ? `VEX +${gap.toFixed(1)}s behind`
                   : `VEX ${Math.abs(gap).toFixed(1)}s ahead`,
    926, 124, 11, gap >= 0 ? '#a7f3d0' : '#fecdd3', 'center');

  drawDriftMeter(c, p);
  drawMinimap(c, s);
  drawStandings(c, s);

  // Footer: true scale plus controls, on every frame.
  panel(c, 14, 592, 996, 38, 'rgba(7,24,38,0.92)');
  text(c, 'LANTERN ALLEY GP · 8 karts · 3 laps · 24 item boxes · 72 coins · ' +
          '36 stalls · 12 steam vents · 1 toll shortcut',
    512, 610, 13, '#ffd166', 'center');
  text(c, 'Drive WASD/←↑↓→ · SHIFT drift (blue→gold lantern boost) · ' +
          'SPACE item · draft a rival for slipstream',
    512, 626, 12, '#e2e8f0', 'center');

  if (s.banner > 0) {
    panel(c, 242, 466, 540, 46, 'rgba(124,45,18,0.95)');
    text(c, s.bannerText, 512, 496, 17, '#fff7ed', 'center');
  }
  if (s.mode === 'count') {
    text(c, 'LANTERN ALLEY GP', 512, 196, 44, '#fff', 'center');
    text(c, '8 karts on the grid · beat MADAME VEX over 3 laps', 512, 228, 19,
      '#ffe9b8', 'center');
    text(c, s.count > 0 ? String(Math.ceil(s.count)) : 'GO!', 512, 340, 96,
      '#ffd166', 'center');
  }
  if (s.mode === 'menu') drawMenu(c);
  if (s.mode === 'finish') drawFinish(c, s);
  if (s.paused) text(c, 'PAUSED — P to resume', 512, 330, 34, '#fff', 'center');
}

// Drift charge as three lanterns lighting white, blue, then gold.
function drawDriftMeter(c, p) {
  panel(c, 14, 136, 168, 52);
  text(c, 'DRIFT', 28, 158, 12, '#cbd5e1');
  const tier = driftTier(p.driftCharge);
  text(c, p.driftCharge > 0.05 ? tier.label : 'SHIFT + steer', 168, 158, 11,
    tier.color, 'right');
  c.fillStyle = 'rgba(255,255,255,0.14)';
  rr(c, 28, 166, 140, 12, 6);
  c.fill();
  c.fillStyle = tier.color;
  rr(c, 28, 166, Math.min(140, (p.driftCharge / 1.6) * 140), 12, 6);
  c.fill();
  if (p.slipstream > 0) {
    text(c, 'SLIPSTREAM!', 98, 204, 13, '#a5f3fc', 'center');
  }
}

function drawMenu(c) {
  panel(c, 202, 142, 620, 316, 'rgba(7,24,38,0.95)');
  text(c, '🏮 LANTERN ALLEY GP 🏮', 512, 208, 40, '#ffd166', 'center');
  text(c, 'Night-market kart racing: drift past 36 stalls,', 512, 252, 19,
    '#fff', 'center');
  text(c, 'grab items, ride steam vents, collect 8 coins', 512, 280, 19,
    '#fff', 'center');
  text(c, 'and pay the toll — or lose 6s to MADAME VEX.', 512, 308, 19,
    '#fff', 'center');
  text(c, 'CLICK OR PRESS ENTER TO RACE', 512, 368, 23, '#a7f3d0', 'center');
  text(c, 'WASD drive · SHIFT drift · SPACE item · P pause · M mute',
    512, 404, 14, '#cbd5e1', 'center');
}

function drawFinish(c, s) {
  const p = s.racers[0];
  panel(c, 222, 132, 580, 346, 'rgba(7,24,38,0.96)');
  text(c, s.place === 1 ? '🏆 YOU CROSS FIRST!' : `FINISH — ${ordinal(s.place)}`,
    512, 202, 38, '#ffd166', 'center');
  text(c, `Time ${fmt(s.time)} · best lap ${s.bestLap ? fmt(s.bestLap) : '—'}` +
          ` · coins left ${p.coins}`, 512, 240, 17, '#fff', 'center');
  s.standings.slice(0, 5).forEach((r, i) => {
    text(c, `${i + 1}. ${r.name}`, 512, 288 + i * 30, 18,
      r.id === 0 ? '#ffd166' : '#e2e8f0', 'center');
  });
  text(c, 'ENTER: race again', 512, 456, 17, '#a7f3d0', 'center');
}

function drawMinimap(c, s) {
  panel(c, 14, 452, 168, 128, 'rgba(7,24,38,0.84)');
  const mx = (x) => 28 + (x / 2600) * 140;
  const my = (y) => 464 + (y / 1750) * 102;
  c.beginPath();
  TRACK.forEach((p, i) => (i ? c.lineTo(mx(p.x), my(p.y))
                             : c.moveTo(mx(p.x), my(p.y))));
  c.closePath();
  c.lineWidth = 7;
  c.strokeStyle = '#475569';
  c.stroke();
  c.lineWidth = 3;
  c.strokeStyle = '#e2e8f0';
  c.stroke();
  // The toll alley, gold on the map so the shortcut is findable by trying.
  c.beginPath();
  c.moveTo(mx(ALLEY.a.x), my(ALLEY.a.y));
  c.lineTo(mx(ALLEY.b.x), my(ALLEY.b.y));
  c.lineWidth = 3;
  c.strokeStyle = s.tollPaid ? '#4ade80' : '#ffd166';
  c.stroke();
  for (const r of s.racers) {
    c.beginPath();
    c.arc(mx(r.x), my(r.y), r.id ? 4 : 6, 0, 7);
    c.fillStyle = r.body;
    c.fill();
    c.strokeStyle = '#fff';
    c.lineWidth = 1.5;
    c.stroke();
  }
  text(c, 'TRACK · gold = toll alley', 98, 474, 10, '#ffd166', 'center');
}

function drawStandings(c, s) {
  panel(c, 842, 452, 168, 128, 'rgba(7,24,38,0.84)');
  text(c, 'STANDINGS', 926, 474, 12, '#ffd166', 'center');
  const leader = s.standings[0];
  s.standings.forEach((r, i) => {
    const color = r.id === 0 ? '#ffd166' : r.id === 1 ? '#d8b4fe' : '#e2e8f0';
    text(c, `${i + 1} ${r.short}`, 856, 496 + i * 11, 11, color);
    const behind = i === 0 ? 'LEAD'
      : `+${Math.abs(gapSeconds(leader, r)).toFixed(1)}s`;
    text(c, behind, 996, 496 + i * 11, 11, '#94a3b8', 'right');
  });
}
