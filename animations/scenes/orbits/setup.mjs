// Orbits shared by the clips, all solved with the step shown on the slides. No drawing here.
import { EARTH, SUN, JUPITER, KMS, PLANETS, pull, fly, step, circular, turn, radiusFor, speedAt, ellipse, swept } from '../../engine/physics/orbits.mjs';
export { EARTH, SUN, KMS, PLANETS, circular, turn, speedAt, ellipse, swept, step, pull };
const memo = new Map(), once = (key, f) => { if (!memo.has(key)) memo.set(key, f()); return memo.get(key); };
export const sunPull = x => pull(x, [{ gm: SUN, x: [0, 0] }]), earthPull = x => pull(x, [{ gm: EARTH.gm, x: [0, 0] }]);
// Throws from a mountain 400 km high, speeds in km/s.
export const THROWS = [5, 7, 7.67, 8.5], shot = i => once('s' + i, () => { const v = THROWS[i] === 7.67 ? circular(EARTH.gm, EARTH.r + 4e5) : THROWS[i] * 1000, r = EARTH.r + 4e5, a = 1 / (2 / r - (v * v) / EARTH.gm); return fly({ x: [0, r], v: [v, 0], acc: earthPull, dt: 0.1, every: 100, tEnd: i > 1 ? turn(EARTH.gm, a) : 7000, stop: x => Math.hypot(...x) < EARTH.r }); });
export const SATS = [4e5, 2.02e7, radiusFor(EARTH.gm, EARTH.day) - EARTH.r].map(h => ({ h, r: EARTH.r + h, v: circular(EARTH.gm, EARTH.r + h) / 1000, T: turn(EARTH.gm, EARTH.r + h) / 3600 }));
// A comet with a = 4 AU and e = 0.6: one turn in 8 years.
export const COMET = { a: 4, e: 0.6, near: 1.6, far: 6.4, T: turn(SUN, 4) }, comet = () => once('c', () => fly({ x: [1.6, 0], v: [0, speedAt(SUN, 4, 1.6)], acc: sunPull, dt: 1 / 8000, every: 80, tEnd: 8 }));
export const speed = q => Math.hypot(...q.v) * KMS;
// One year of the Earth in n steps.
export const year = n => once('y' + n, () => fly({ x: [1, 0], v: [0, 2 * Math.PI], acc: sunPull, dt: 1 / n, tEnd: 1 })), miss = n => { const e = year(n).at(1).x; return Math.hypot(e[0] - 1, e[1]); };
// An asteroid (a = 3.6 AU, nearest 2 AU) that meets Jupiter after 9.5 years; twin: the same with 0.1 % more speed.
const PH = (236 * Math.PI) / 180, W = (2 * Math.PI) / turn(SUN, 5.203); export const jupiter = t => [5.203 * Math.cos(W * t + PH), 5.203 * Math.sin(W * t + PH)];
export const rock = kind => once('r' + kind, () => fly({ x: [2, 0], v: [0, speedAt(SUN, 3.6, 2) * (kind === 'twin' ? 1.001 : 1)], dt: 1 / 16000, every: 160, tEnd: 24, acc: kind === 'alone' ? sunPull : (x, t) => pull(x, [{ gm: SUN, x: [0, 0] }, { gm: SUN * JUPITER, x: jupiter(t) }]) }));
