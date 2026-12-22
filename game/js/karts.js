// karts.js — one job: the eight racers, their identities and AI driving.
// Each racer has a distinct body colour, suit, helmet and roof accessory so
// the field reads at a glance; MADAME VEX is the named rival to beat.

import { trackPoint } from './track.js';

export const RACER_DEFS = [
  { name: 'YOU · PIP', short: 'PIP', body: '#ffcf3f', suit: '#1464d2',
    helmet: '#ff5964', accessory: 'lantern', skill: 1.0 },
  { name: 'MADAME VEX', short: 'VEX', body: '#9333ea', suit: '#2b1055',
    helmet: '#ffd166', accessory: 'crown', skill: 1.035 },
  { name: 'BASIL', short: 'BAS', body: '#22b573', suit: '#075e3a',
    helmet: '#eaffea', accessory: 'leaf', skill: 0.995 },
  { name: 'MOMO', short: 'MOM', body: '#ff7ab6', suit: '#8e245d',
    helmet: '#fff0f6', accessory: 'bow', skill: 0.985 },
  { name: 'CAPTAIN SODA', short: 'SOD', body: '#19b5d6', suit: '#075985',
    helmet: '#e0fbff', accessory: 'cap', skill: 0.975 },
  { name: 'JUNIPER', short: 'JUN', body: '#f97316', suit: '#7c2d12',
    helmet: '#ffedd5', accessory: 'mohawk', skill: 0.965 },
  { name: 'NOODLE NED', short: 'NED', body: '#e8e3d5', suit: '#b91c1c',
    helmet: '#fef3c7', accessory: 'bowl', skill: 0.955 },
  { name: 'PRINCE PLUM', short: 'PLU', body: '#4f46e5', suit: '#312e81',
    helmet: '#c7d2fe', accessory: 'plume', skill: 0.945 },
];

// Two-by-four starting grid just behind the finish line.
export function makeRacers() {
  return RACER_DEFS.map((def, i) => {
    const row = Math.floor(i / 2);
    const lane = i % 2 ? 44 : -44;
    const prog = 0.012 - row * 0.016;
    const p = trackPoint(prog, lane);
    return {
      ...def, id: i,
      x: p.x, y: p.y, angle: p.angle, idx: p.index,
      speed: 0, progress: prog, total: prog - 0.012,
      lap: 1, finished: false, finishTime: 0,
      item: null, boost: 0, spin: 0, immune: 0, shield: 0,
      drift: 0, driftCharge: 0, slipstream: 0,
      coins: i === 0 ? 5 : 0,
      lane, phase: i * 1.37, offroad: false, wheel: 0,
    };
  });
}

const wrapAngle = (a) => ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

// AI: follow a weaving racing line, slow for curvature, mild rubber-banding
// so the pack stays a race, and show drift lean through fast bends. VEX
// holds the cleanest line; the tail weaves widest and finds items instead.
export function aiSteer(r, dt, time, leaderTotal) {
  const weave = 30 + (7 - r.id) * 4;
  const targetLane = Math.sin(time * 0.45 + r.phase) * weave;
  r.lane += (targetLane - r.lane) * Math.min(1, dt * 0.7);

  const ahead = trackPoint(r.progress + 0.018, r.lane);
  const want = Math.atan2(ahead.y - r.y, ahead.x - r.x);
  const diff = wrapAngle(want - r.angle);
  r.angle += Math.max(-2.6 * dt, Math.min(2.6 * dt, diff * 4 * dt));
  r.drift = Math.abs(diff) > 0.55 && r.speed > 240 ? Math.sign(diff) : 0;

  const rubber = 1 + Math.max(-0.04, Math.min(0.07, (leaderTotal - r.total) * 0.1));
  const curveSlow = 1 - Math.min(0.28, Math.abs(diff) * 0.34);
  const slip = r.slipstream > 0 ? 1.12 : 1;
  const top = 344 * r.skill * rubber * curveSlow * slip * (r.boost > 0 ? 1.42 : 1);
  r.speed += (top - r.speed) * Math.min(1, dt * (r.speed < top ? 0.75 : 2.2));
  if (r.spin > 0) r.speed *= Math.max(0, 1 - 3 * dt);

  r.x += Math.cos(r.angle) * r.speed * dt;
  r.y += Math.sin(r.angle) * r.speed * dt;
  r.wheel += r.speed * dt * 0.06;
}
