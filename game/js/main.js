// main.js — one job: the race itself. Player drift physics with lantern
// tiers, steam-vent boosts, slipstream drafting, soft kart contact, the
// toll gate, pickups, projectiles, laps with best-lap timing, and the
// finish. Rendering, HUD, items, AI and sound live in their own files.

import {
  TRACK, ROAD_HALF, COINS, ITEM_BOXES, VENTS, ALLEY,
  nearestIndex, alleyDistance, trackPoint,
} from './track.js';
import { makeRacers, aiSteer } from './karts.js';
import { rollItem, fireCracker, dropBomb, hitRacer, ITEMS } from './items.js';
import { drawWorld } from './render.js';
import { drawHud } from './hud.js';
import {
  makeParticles, burst, driftSparks, steamPuff, updateParticles, driftTier,
} from './effects.js';
import { startAudio, engine, beep, coinChime, fanfare, toggleMute }
  from './audio.js';

const cv = document.getElementById('game');
const c = cv.getContext('2d');
const keys = {};
let state;

function freshState() {
  for (const coin of COINS) coin.taken = false;
  for (const b of ITEM_BOXES) { b.active = true; b.timer = 0; }
  for (const v of VENTS) v.cooldown = 0;
  return {
    mode: 'menu', paused: false, time: 0, count: 3.2,
    racers: makeRacers(), projectiles: [], particles: makeParticles(),
    standings: [], place: 8, tollPaid: false,
    banner: 0, bannerText: '', cam: { x: 430, y: 1250 },
    lapStart: 0, bestLap: 0, aiItemTimer: 4,
  };
}

state = freshState();
rank();

function rank() {
  state.standings = [...state.racers].sort((a, b) =>
    (b.finished - a.finished) ||
    (a.finishTime && b.finishTime
      ? a.finishTime - b.finishTime
      : b.total - a.total));
  state.place = state.standings.findIndex((r) => r.id === 0) + 1;
}

function banner(message) {
  state.banner = 2.6;
  state.bannerText = message;
}

function startRace() {
  state = freshState();
  state.mode = 'count';
  rank();
  startAudio();
  beep(440, 0.15, 'triangle', 0.07);
}

addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
    e.preventDefault();
  }
  if (e.key === 'Enter' && (state.mode === 'menu' || state.mode === 'finish')) {
    startRace();
  }
  if (key === 'p' && state.mode === 'race') state.paused = !state.paused;
  if (key === 'm') banner(toggleMute() ? 'MUTED' : 'SOUND ON');
  if (key === 'r' && state.mode === 'race') resetPlayer();
  if (e.key === ' ' && state.mode === 'race') useItem(state.racers[0]);
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
cv.addEventListener('pointerdown', () => {
  if (state.mode === 'menu' || state.mode === 'finish') startRace();
});
for (const btn of document.querySelectorAll('#touch button')) {
  const map = { left: 'arrowleft', right: 'arrowright', up: 'arrowup',
    down: 'arrowdown', drift: 'shift', item: ' ' };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    keys[map[btn.dataset.k]] = true;
    if (btn.dataset.k === 'item') useItem(state.racers[0]);
    if (state.mode === 'menu') startRace();
  });
  btn.addEventListener('pointerup', () => { keys[map[btn.dataset.k]] = false; });
}

function resetPlayer() {
  const p = state.racers[0];
  const t = trackPoint(p.progress, 0);
  p.x = t.x;
  p.y = t.y;
  p.angle = t.angle;
  p.speed = 0;
  banner('BACK ON TRACK');
}

function useItem(r) {
  if (!r.item || r.spin > 0) return;
  const item = r.item;
  r.item = null;
  if (item === 'chili') {
    r.boost = Math.max(r.boost, 3);
    burst(state.particles, r.x, r.y, '#ff8c42', 18);
    if (r.id === 0) { banner('🌶 CHILI BOOST!'); beep(880, 0.2, 'sawtooth', 0.05); }
  }
  if (item === 'shield') {
    r.shield = 12;
    if (r.id === 0) banner('🏮 LANTERN SHIELD UP — blocks one hit');
  }
  if (item === 'bomb') {
    dropBomb(state.projectiles, r);
    if (r.id === 0) banner('🥟 DUMPLING BOMB DROPPED');
  }
  if (item === 'cracker') {
    fireCracker(state.projectiles, r);
    if (r.id === 0) banner('🧨 FIRECRACKER AWAY!');
  }
}

// Progress along the spline, with the alley chord mapped onto the progress
// span it cuts, so the shortcut genuinely gains places and time.
function updateProgress(r) {
  const near = nearestIndex(r.x, r.y, r.idx, 110);
  const prev = r.idx;
  r.idx = near.index;
  let d = (near.index - prev) / TRACK.length;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;

  const al = alleyDistance(r.x, r.y);
  const inAlley = al.dist < ALLEY.half && (state.tollPaid || r.id !== 0);
  if (inAlley) {
    const alleyProg = ALLEY.from + al.t * (ALLEY.to - ALLEY.from);
    let ad = alleyProg - r.progress;
    if (ad > 0.5) ad -= 1;
    if (ad < -0.5) ad += 1;
    if (Math.abs(ad) < 0.08 && ad > d) d = ad;
  }

  r.total += d;
  r.progress = ((r.progress + d) % 1 + 1) % 1;
  r.offroad = near.dist > ROAD_HALF && al.dist >= ALLEY.half;

  const newLap = Math.floor(Math.max(0, r.total)) + 1;
  if (newLap > r.lap && r.lap <= 3) {
    r.lap = newLap;
    if (r.id === 0 && state.mode === 'race') {
      const lapTime = state.time - state.lapStart;
      if (state.lapStart > 0 && (!state.bestLap || lapTime < state.bestLap)) {
        state.bestLap = lapTime;
      }
      state.lapStart = state.time;
      state.tollPaid = false; // the toll is per lap: fund it again
      banner(r.lap > 3 ? 'FINISH!'
        : `LAP ${r.lap}/3 — toll resets, collect 8 again!`);
      beep(1046, 0.25, 'triangle', 0.08);
    }
  }
  if (r.total >= 3 && !r.finished) {
    r.finished = true;
    r.finishTime = state.time;
    if (r.id === 0) {
      state.mode = 'finish';
      rank();
      fanfare();
      burst(state.particles, r.x, r.y, '#ffd166', 50, 380);
    }
  }
}

// Player physics: drift with intent — hold SHIFT through a bend, sparks
// climb white → lantern blue → gold, release for a boost sized by the tier.
function playerDrive(dt) {
  const p = state.racers[0];
  const up = keys['arrowup'] || keys['w'];
  const down = keys['arrowdown'] || keys['s'];
  const left = keys['arrowleft'] || keys['a'];
  const right = keys['arrowright'] || keys['d'];
  const drifting = keys['shift'] && Math.abs(p.speed) > 150 && (left || right);
  p.drift = drifting ? (left ? -1 : 1) : 0;

  if (drifting) {
    const before = driftTier(p.driftCharge).label;
    p.driftCharge = Math.min(1.6, p.driftCharge + dt);
    driftSparks(state.particles, p);
    const after = driftTier(p.driftCharge).label;
    if (after !== before && p.driftCharge > 0.1) {
      beep(after === 'GOLD LANTERN' ? 1320 : 990, 0.12, 'triangle', 0.05);
    }
  } else if (p.driftCharge >= 0.45) {
    const tier = driftTier(p.driftCharge);
    p.boost = Math.max(p.boost, p.driftCharge * 1.15);
    banner(`${tier.label} DRIFT BOOST!`);
    beep(1180, 0.18, 'sawtooth', 0.05);
    p.driftCharge = 0;
  } else {
    p.driftCharge = 0;
  }

  const steer = (left ? -1 : 0) + (right ? 1 : 0);
  const grip = drifting ? 3.15 : 2.25;
  if (p.spin > 0) {
    p.angle += dt * 9;
    p.speed *= Math.max(0, 1 - 2.6 * dt);
  } else {
    p.angle += steer * grip * dt *
      Math.min(1, Math.abs(p.speed) / 170) * (p.speed < 0 ? -1 : 1);
  }

  const slipTop = p.slipstream > 0 ? 1.14 : 1;
  const top = (p.offroad ? 185 : 374) * slipTop * (p.boost > 0 ? 1.45 : 1);
  if (up) p.speed += 305 * dt;
  else if (down) p.speed -= 265 * dt;
  else p.speed *= Math.max(0, 1 - 0.55 * dt);
  p.speed = Math.max(-130, Math.min(top, p.speed));
  if (p.offroad && p.speed > 185) p.speed = Math.max(185, p.speed - 420 * dt);

  p.x += Math.cos(p.angle) * p.speed * dt;
  p.y += Math.sin(p.angle) * p.speed * dt;
  p.wheel += p.speed * dt * 0.06;
  p.x = Math.max(40, Math.min(2560, p.x));
  p.y = Math.max(40, Math.min(1710, p.y));
}

// Drafting: sit in a rival's wake at speed and the slipstream pulls you up.
function updateSlipstream(dt) {
  for (const r of state.racers) {
    let drafting = false;
    for (const other of state.racers) {
      if (other === r || other.finished) continue;
      const dx = other.x - r.x;
      const dy = other.y - r.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 55 || dist > 165) continue;
      const facing = Math.cos(r.angle) * (dx / dist) +
                     Math.sin(r.angle) * (dy / dist);
      if (facing > 0.86 && r.speed > 200) drafting = true;
    }
    r.slipstream = drafting
      ? Math.min(1, r.slipstream + dt * 1.6)
      : Math.max(0, r.slipstream - dt * 2.2);
    if (r.id === 0 && drafting && r.slipstream > 0.55 && r.boost <= 0) {
      r.speed = Math.min(430, r.speed + 130 * dt);
    }
  }
}

// Soft contact: karts nudge apart instead of passing through each other.
function kartContact() {
  const racers = state.racers;
  for (let i = 0; i < racers.length; i++) {
    for (let j = i + 1; j < racers.length; j++) {
      const a = racers[i], b = racers[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < 58) {
        const push = ((58 - dist) / 58) * 3.2;
        const nx = dx / dist, ny = dy / dist;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
        const slower = a.speed < b.speed ? a : b;
        slower.speed *= 0.985;
      }
    }
  }
}

function tollCheck() {
  const p = state.racers[0];
  const al = alleyDistance(p.x, p.y);
  if (al.dist < ALLEY.half + 16 && al.t < 0.16 && !state.tollPaid) {
    if (p.coins >= ALLEY.toll) {
      p.coins -= ALLEY.toll;
      state.tollPaid = true;
      banner('TOLL PAID 8 🪙 — ALLEY CUT OPEN, −6s!');
      beep(1318, 0.3, 'triangle', 0.09);
      burst(state.particles, p.x, p.y, '#ffd166', 26);
    } else {
      p.speed *= 0.35;
      banner(`TOLL GATE: need 8 🪙, you have ${p.coins} — hairpin or collect!`);
      beep(196, 0.25, 'square', 0.06);
    }
  }
}

function pickups(dt) {
  const p = state.racers[0];
  for (const coin of COINS) {
    if (!coin.taken && Math.hypot(coin.x - p.x, coin.y - p.y) < 44) {
      coin.taken = true;
      p.coins++;
      coinChime(p.coins);
      burst(state.particles, coin.x, coin.y, '#ffd166', 6, 160);
      if (p.coins === ALLEY.toll) {
        banner('8 COINS! Toll alley is affordable — take the cut!');
      }
    }
  }
  for (const box of ITEM_BOXES) {
    if (!box.active) {
      box.timer -= dt;
      if (box.timer <= 0) box.active = true;
      continue;
    }
    for (const r of state.racers) {
      if (!r.item && Math.hypot(box.x - r.x, box.y - r.y) < 46) {
        box.active = false;
        box.timer = 6;
        const place = state.standings.findIndex((s) => s.id === r.id) + 1;
        r.item = rollItem(place);
        burst(state.particles, box.x, box.y, '#ffd166', 12, 200);
        if (r.id === 0) {
          banner(`ITEM: ${ITEMS[r.item].label} — SPACE to use`);
          beep(1175, 0.15, 'triangle', 0.07);
        }
        break;
      }
    }
  }
  // Steam vents: a short boost for whoever lines one up.
  for (const vent of VENTS) {
    vent.cooldown = Math.max(0, vent.cooldown - dt);
    if (vent.cooldown > 0) continue;
    for (const r of state.racers) {
      if (Math.hypot(vent.x - r.x, vent.y - r.y) < 46) {
        vent.cooldown = 4;
        r.boost = Math.max(r.boost, 1.1);
        steamPuff(state.particles, vent.x, vent.y);
        burst(state.particles, vent.x, vent.y, '#bae6fd', 12, 200);
        if (r.id === 0) {
          banner('STEAM VENT BOOST!');
          beep(760, 0.16, 'sine', 0.06);
        }
        break;
      }
    }
  }
}

function projectiles(dt) {
  for (const pr of state.projectiles) {
    pr.life -= dt;
    if (pr.kind === 'cracker') {
      pr.x += Math.cos(pr.angle) * pr.speed * dt;
      pr.y += Math.sin(pr.angle) * pr.speed * dt;
      burst(state.particles, pr.x, pr.y, '#ffd166', 1, 60);
    }
    for (const r of state.racers) {
      if (r.id === pr.owner || r.finished) continue;
      const radius = pr.kind === 'bomb' ? 42 : 40;
      if (Math.hypot(r.x - pr.x, r.y - pr.y) < radius) {
        const line = hitRacer(r, pr.kind === 'bomb' ? 'a dumpling bomb'
                                                     : 'a firecracker');
        if (line) banner(line);
        burst(state.particles, r.x, r.y, '#ef476f', 22);
        pr.life = 0;
        beep(220, 0.3, 'square', 0.07);
        break;
      }
    }
  }
  state.projectiles = state.projectiles.filter((p) => p.life > 0);
}

function update(dt, time) {
  state.banner = Math.max(0, state.banner - dt);
  state.particles = updateParticles(state.particles, dt);

  if (state.mode === 'count') {
    state.count -= dt;
    if (Math.ceil(state.count) !== Math.ceil(state.count + dt)) {
      beep(state.count > 0 ? 440 : 880, 0.18, 'triangle', 0.08);
    }
    if (state.count <= -0.6) {
      state.mode = 'race';
      state.lapStart = 0;
    }
  }
  if (state.mode !== 'race' || state.paused) return;

  state.time += dt;
  const leader = Math.max(...state.racers.map((r) => r.total));
  playerDrive(dt);
  tollCheck();
  for (const r of state.racers.slice(1)) {
    if (!r.finished) aiSteer(r, dt, time, leader);
  }
  updateSlipstream(dt);
  kartContact();

  state.aiItemTimer -= dt;
  if (state.aiItemTimer <= 0) {
    state.aiItemTimer = 3 + Math.random() * 3;
    const armed = state.racers.slice(1).filter((r) => r.item);
    if (armed.length) useItem(armed[Math.floor(Math.random() * armed.length)]);
  }

  for (const r of state.racers) {
    r.boost = Math.max(0, r.boost - dt);
    r.spin = Math.max(0, r.spin - dt);
    r.immune = Math.max(0, r.immune - dt);
    r.shield = Math.max(0, r.shield - dt);
    updateProgress(r);
  }
  pickups(dt);
  projectiles(dt);
  rank();
  engine(state.racers[0].speed, true, state.racers[0].boost > 0);
}

// Staged screenshot scenes: real race state mid-race (?shot=1..4), each one
// proving a system — toll decision, alley cut, item + drift, final lap.
function stage(n) {
  state = freshState();
  state.mode = 'race';
  state.time = 26 + n * 8;
  state.bestLap = 19.8;
  const setups = [
    { prog: 0.432, coins: 9, place: 3, item: 'chili', lap: 2, toll: false,
      boost: 1.6, drift: 1.2, slip: 0,
      banner: '8 COINS! Pay the toll — cut 6s off MADAME VEX!' },
    { prog: 0.52, coins: 1, place: 2, item: 'cracker', lap: 2, toll: true,
      boost: 0.8, drift: 0, slip: 0.8,
      banner: 'TOLL PAID 8 🪙 — ALLEY CUT OPEN, −6s!' },
    { prog: 0.16, coins: 6, place: 4, item: 'shield', lap: 1, toll: false,
      boost: 0, drift: 0.8, slip: 0,
      banner: 'GOLD LANTERN DRIFT — release for boost!' },
    { prog: 0.985, coins: 3, place: 1, item: 'chili', lap: 3, toll: false,
      boost: 2, drift: 0, slip: 0,
      banner: 'FINAL LAP — finish line ahead, VEX on your tail!' },
  ];
  const s = setups[n - 1];
  const order = [...Array(8).keys()].sort((a, b) =>
    (a === 0 ? s.place : a < s.place ? a : a + 1) -
    (b === 0 ? s.place : b < s.place ? b : b + 1));
  state.racers.forEach((r, i) => {
    const rankPos = order.indexOf(i) + 1;
    const prog = s.prog + (s.place - rankPos) * 0.023;
    const lat = [0, -48, 46, -32, 54, -56, 32, -20][i];
    const p = trackPoint(prog, lat);
    r.x = p.x;
    r.y = p.y;
    r.angle = p.angle;
    r.progress = ((prog % 1) + 1) % 1;
    r.total = (s.lap - 1) + r.progress;
    r.lap = s.lap;
    r.idx = p.index;
    r.speed = 335;
    r.coins = i === 0 ? s.coins : 4;
    r.item = i === 0 ? s.item : (i === 1 ? 'bomb' : null);
    r.boost = i === 0 ? s.boost : 0;
    r.drift = i === 0 && s.drift ? 1 : 0;
    r.driftCharge = i === 0 ? s.drift : 0;
    r.slipstream = i === 0 ? s.slip : 0;
    if (i === 2) r.shield = 6;
  });
  // A dropped dumpling bomb and a flying firecracker, readable mid-scene.
  const player = state.racers[0];
  state.projectiles.push({
    kind: 'bomb', owner: 1, life: 9, speed: 0, angle: 0,
    x: player.x - Math.cos(player.angle) * 150 + 60,
    y: player.y - Math.sin(player.angle) * 150 + 40,
  });
  state.tollPaid = s.toll;
  state.banner = 9;
  state.bannerText = s.banner;
  rank();
  state.cam.x = player.x + Math.cos(player.angle) * 90;
  state.cam.y = player.y + Math.sin(player.angle) * 60;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stage(Math.max(1, Math.min(4, +shot || 1)));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  if (!shot) {
    update(dt, time);
    const p = state.racers[0];
    state.cam.x += (p.x + Math.cos(p.angle) * 80 - state.cam.x) *
      Math.min(1, dt * 4);
    state.cam.y += (p.y + Math.sin(p.angle) * 50 - state.cam.y) *
      Math.min(1, dt * 4);
  } else {
    state.banner = 9;
    for (const r of state.racers) r.wheel += dt * 8;
  }
  drawWorld(c, state.cam, time, state);
  drawHud(c, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__kart = { get state() { return state; }, startRace, stage };
