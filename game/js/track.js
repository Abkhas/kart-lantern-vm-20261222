// track.js — one job: Lantern Alley circuit geometry and everything placed on it.
// A closed spline through the night market, a toll-alley chord cutting the
// eastern hairpin, and fixed furniture: stalls, coins, item boxes, steam
// vents, chevrons, lanterns, crowd. No racer or race state lives here.

export const WORLD = { w: 2600, h: 1750 };
export const ROAD_HALF = 106;
export const SAMPLES = 560;

// Fast northern sweep, tight eastern hairpin (what the toll alley skips),
// then a weaving southern return past the food stalls.
const CONTROL = [
  [420, 1320], [410, 780], [640, 440], [1070, 300], [1520, 335],
  [1890, 205], [2230, 420], [2270, 810], [1970, 1050], [2060, 1410],
  [1610, 1545], [1120, 1385], [765, 1515],
];

function splinePoint(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  const axis = (a, b, c, d) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 +
           (-a + 3 * b - 3 * c + d) * t3);
  return [axis(p0[0], p1[0], p2[0], p3[0]), axis(p0[1], p1[1], p2[1], p3[1])];
}

export const TRACK = [];
for (let i = 0; i < SAMPLES; i++) {
  const u = (i / SAMPLES) * CONTROL.length;
  const seg = Math.floor(u) % CONTROL.length;
  const at = (k) => CONTROL[(seg + k + CONTROL.length) % CONTROL.length];
  const [x, y] = splinePoint(at(-1), at(0), at(1), at(2), u - Math.floor(u));
  TRACK.push({ x, y, angle: 0, nx: 0, ny: 0 });
}
for (let i = 0; i < SAMPLES; i++) {
  const here = TRACK[i];
  const next = TRACK[(i + 1) % SAMPLES];
  const prev = TRACK[(i + SAMPLES - 1) % SAMPLES];
  here.angle = Math.atan2(next.y - prev.y, next.x - prev.x);
  here.nx = -Math.sin(here.angle);
  here.ny = Math.cos(here.angle);
}

// Point at a lap fraction (0..1), offset sideways by `lateral` pixels.
export function trackPoint(progress, lateral = 0) {
  const f = (((progress % 1) + 1) % 1) * SAMPLES;
  const i = Math.floor(f) % SAMPLES;
  const j = (i + 1) % SAMPLES;
  const t = f - Math.floor(f);
  const a = TRACK[i], b = TRACK[j];
  const nx = a.nx + (b.nx - a.nx) * t;
  const ny = a.ny + (b.ny - a.ny) * t;
  return {
    x: a.x + (b.x - a.x) * t + nx * lateral,
    y: a.y + (b.y - a.y) * t + ny * lateral,
    angle: a.angle,
    index: i,
  };
}

// Nearest spline sample, searching a window around a hint so a kart beside a
// parallel straight never snaps onto the wrong leg of the circuit.
export function nearestIndex(x, y, hint = 0, window = 100) {
  let best = hint, bestDist = Infinity;
  for (let d = -window; d <= window; d++) {
    const i = (hint + d + SAMPLES * 2) % SAMPLES;
    const p = TRACK[i];
    const dd = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (dd < bestDist) { bestDist = dd; best = i; }
  }
  return { index: best, dist: Math.sqrt(bestDist) };
}

// The toll alley: a real drivable chord from progress .455 to .605. Paying
// 8 coins opens it for that lap; the free hairpin costs about six seconds.
export const ALLEY = {
  from: 0.455,
  to: 0.605,
  a: trackPoint(0.455, 0),
  b: trackPoint(0.605, 0),
  half: 60,
  toll: 8,
  saveSeconds: 6,
};

export function alleyDistance(x, y) {
  const { a, b } = ALLEY;
  const vx = b.x - a.x, vy = b.y - a.y;
  const t = Math.max(0, Math.min(1,
    ((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy)));
  return { dist: Math.hypot(x - (a.x + vx * t), y - (a.y + vy * t)), t };
}

// 36 named market stalls lining both edges, alternating sides.
const STALL_NAMES = ['NOODLE', 'TEA', 'DUMPLING', 'LANTERN', 'SPICE', 'CAKE',
  'FRUIT', 'TOY', 'SILK', 'SOUP', 'MELON', 'BUN'];
export const STALLS = [];
for (let i = 0; i < 36; i++) {
  const side = i % 2 ? 1 : -1;
  const p = trackPoint(i / 36, side * (ROAD_HALF + 74 + (i % 3) * 26));
  STALLS.push({
    x: p.x, y: p.y, angle: p.angle, side,
    name: STALL_NAMES[i % STALL_NAMES.length],
    hue: [8, 38, 160, 285, 200, 330][i % 6],
  });
}

// 72 coins on a weaving line: holding the racing line funds the toll.
export const COINS = [];
for (let i = 0; i < 72; i++) {
  const p = trackPoint(i / 72, Math.sin(i * 1.7) * 54);
  COINS.push({ x: p.x, y: p.y, taken: false, spin: i * 0.9 });
}

// 24 item boxes in three lanes, respawning a few seconds after pickup.
export const ITEM_BOXES = [];
for (let i = 0; i < 24; i++) {
  const p = trackPoint((i + 0.5) / 24, [-50, 0, 50][i % 3]);
  ITEM_BOXES.push({ x: p.x, y: p.y, active: true, timer: 0 });
}

// 12 steam vents just off the ideal line: a short boost for a small detour,
// a decision the driver re-makes every lap.
export const VENTS = [];
for (let i = 0; i < 12; i++) {
  const p = trackPoint((i + 0.25) / 12, (i % 2 ? 1 : -1) * 58);
  VENTS.push({ x: p.x, y: p.y, angle: p.angle, phase: i * 1.31, cooldown: 0 });
}

// Direction chevrons painted on the tarmac so the racing line reads ahead.
export const CHEVRONS = [];
for (let i = 0; i < 40; i++) {
  const p = trackPoint(i / 40, 0);
  CHEVRONS.push({ x: p.x, y: p.y, angle: p.angle });
}

export const LANTERNS = [];
for (let i = 0; i < 96; i++) {
  const p = trackPoint(i / 96, (i % 2 ? 1 : -1) * (ROAD_HALF + 20));
  LANTERNS.push({ x: p.x, y: p.y, hue: [0, 35, 160, 285][i % 4], phase: i * 1.3 });
}

export const CROWD = [];
for (let i = 0; i < 150; i++) {
  const p = trackPoint(((i * 37) % 150) / 150,
    (i % 2 ? 1 : -1) * (ROAD_HALF + 36 + (i % 5) * 13));
  CROWD.push({ x: p.x, y: p.y, hue: (i * 47) % 360, phase: i * 0.71 });
}
