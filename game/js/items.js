// items.js — one job: comeback items that read before they hit.
// Chili boost, lantern shield, dumpling bomb (dropped), firecracker (fired
// ahead). A hit spins a kart exactly once, then immunity keeps it rolling.

export const ITEMS = {
  chili:   { label: 'CHILI BOOST',    icon: '🌶', color: '#ff6b4a',
             desc: '3s flame boost' },
  shield:  { label: 'LANTERN SHIELD', icon: '🏮', color: '#ffb703',
             desc: 'blocks one hit' },
  bomb:    { label: 'DUMPLING BOMB',  icon: '🥟', color: '#f5e6c8',
             desc: 'drop: spins a rival once' },
  cracker: { label: 'FIRECRACKER',    icon: '🧨', color: '#ff7aa8',
             desc: 'fires ahead, spins once' },
};

// Comeback weighting: leaders mostly draw defence, the tail draws speed and
// the forward shot, so a bad lap is recoverable but first place is earned.
export function rollItem(place) {
  const pool =
    place <= 2 ? ['shield', 'bomb', 'shield', 'chili'] :
    place <= 5 ? ['chili', 'cracker', 'shield', 'bomb'] :
                 ['chili', 'chili', 'cracker', 'cracker'];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function fireCracker(list, r) {
  list.push({
    kind: 'cracker', owner: r.id, life: 2.4, speed: 580,
    x: r.x + Math.cos(r.angle) * 48,
    y: r.y + Math.sin(r.angle) * 48,
    angle: r.angle,
  });
}

export function dropBomb(list, r) {
  list.push({
    kind: 'bomb', owner: r.id, life: 14, speed: 0, angle: 0,
    x: r.x - Math.cos(r.angle) * 50,
    y: r.y - Math.sin(r.angle) * 50,
  });
}

// Resolve one hit. Returns a banner line, or null if nothing happened.
// Shield pops instead of spinning; a spinning or immune kart cannot be
// re-spun, so every hit costs exactly one spin.
export function hitRacer(r, source) {
  if (r.shield > 0) {
    r.shield = 0;
    r.immune = 1.2;
    return `${r.short} shield popped — no spin!`;
  }
  if (r.spin > 0 || r.immune > 0) return null;
  r.spin = 1.15;
  r.immune = 2.6;
  r.speed *= 0.22;
  r.driftCharge = 0;
  return `${r.short} spun by ${source} — once, then rolling!`;
}
