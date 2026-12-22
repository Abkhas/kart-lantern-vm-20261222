// effects.js — one job: particles. Coin sparkles, drift sparks, steam,
// boost flame and finish confetti all live in one small pool.

export function makeParticles() {
  return [];
}

export function burst(pool, x, y, color, n = 14, power = 260) {
  for (let i = 0; i < n; i++) {
    pool.push({
      x, y,
      vx: (Math.random() - 0.5) * power,
      vy: (Math.random() - 0.5) * power - 30,
      life: 0.6 + Math.random() * 0.6,
      size: 3 + Math.random() * 5,
      color,
    });
  }
}

// Drift sparks change colour with charge tier: white, then lantern-blue,
// then gold — the same colours the HUD drift meter shows.
export const DRIFT_TIERS = [
  { at: 0.0, color: '#e0f2fe', label: 'SPARK' },
  { at: 0.45, color: '#38bdf8', label: 'LANTERN BLUE' },
  { at: 1.05, color: '#ffd166', label: 'GOLD LANTERN' },
];

export function driftTier(charge) {
  let tier = DRIFT_TIERS[0];
  for (const t of DRIFT_TIERS) if (charge >= t.at) tier = t;
  return tier;
}

export function driftSparks(pool, r) {
  const tier = driftTier(r.driftCharge);
  pool.push({
    x: r.x - Math.cos(r.angle) * 34 + (Math.random() - 0.5) * 26,
    y: r.y - Math.sin(r.angle) * 34 + (Math.random() - 0.5) * 26,
    vx: -Math.cos(r.angle) * 90 + (Math.random() - 0.5) * 120,
    vy: -Math.sin(r.angle) * 90 + (Math.random() - 0.5) * 120,
    life: 0.45,
    size: 3 + Math.random() * 4,
    color: tier.color,
  });
}

export function steamPuff(pool, x, y) {
  pool.push({
    x: x + (Math.random() - 0.5) * 30,
    y: y + (Math.random() - 0.5) * 18,
    vx: (Math.random() - 0.5) * 40,
    vy: -60 - Math.random() * 60,
    life: 0.9,
    size: 7 + Math.random() * 8,
    color: 'rgba(224,242,254,0.75)',
  });
}

export function updateParticles(pool, dt) {
  for (const p of pool) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.max(0, 1 - 1.6 * dt);
    p.vy *= Math.max(0, 1 - 1.6 * dt);
    p.life -= dt;
  }
  return pool.filter((p) => p.life > 0);
}

export function drawParticles(c, pool) {
  for (const p of pool) {
    c.globalAlpha = Math.max(0, Math.min(1, p.life));
    c.beginPath();
    c.arc(p.x, p.y, p.size, 0, 7);
    c.fillStyle = p.color;
    c.fill();
  }
  c.globalAlpha = 1;
}
