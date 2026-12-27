// One bar magnet and one coil for all clips, with the ways the magnet moves. SI units; no drawing here.
import { magnet, induced, brakingForce, coilFlux, evenCoilVoltage, endFluxes } from '../../engine/physics/magnetics.mjs';

export const MAG = magnet({ Br: 1.2, a: 0.0111, L: 0.0889 }), COIL = { N: 300, r: 0.0333, l: 0.0722 }, R = 100, V = 0.05, FAR = 0.13, START = 0.15, RAMP = 0.5;
export const ONE = { N: 1, r: COIL.r, l: 0 }, FLAT = { N: 300, r: COIL.r, l: 0 };   // one turn, and 300 turns in one place
// Distance after the time t: the speed grows smoothly to v in RAMP seconds, stays, and falls smoothly to zero.
const soft = x => (x <= 0 ? 0 : x >= 1 ? x - 0.5 : x ** 3 - x ** 4 / 2);   // integral of the smoothstep 3x^2 - 2x^3
const go = (v, dist, t) => v * RAMP * (soft(t / RAMP) - soft((t - dist / v) / RAMP));
export const middle = v => START + ((2 * FAR) / v + RAMP) / 2;   // time when the magnet is in the middle of the coil
const pass = v => t => -FAR + go(v, 2 * FAR, t - START);
export const MOVES = {
  inout: t => -FAR + go(V, FAR, t - 0.3) - go(V, FAR, t - 5.2),
  slow: pass(V), fast: pass(2 * V),
};
export const T_END = { inout: 9, slow: 6, fast: 6 };
const cache = {};
export function run(name, coil = COIL) {
  const id = name + coil.N + ':' + coil.l; if (cache[id]) return cache[id];
  const r = induced(MAG, coil, MOVES[name], { tEnd: T_END[name], dt: 0.02, R }), best = f => r.rows.reduce((a, b) => (f(b) > f(a) ? b : a)), at = t => { const t1 = Math.max(0, Math.min(T_END[name], t)), h = 1e-4, v = (MOVES[name](t1 + h) - MOVES[name](t1 - h)) / (2 * h), s = r.at(t1); return { ...s, v, F: brakingForce(s.u, R, v), slope: -s.u }; };
  return (cache[id] = { rows: r.rows, at, rise: best(x => -x.u), fall: best(x => x.u), top: best(x => x.flux) });
}
// Field lines of the magnet, for drawing: [z, r] in metres, both sides of the axis.
export const LINES = [1, -1].flatMap(s => MAG.lines({ n: 5, zMax: 0.2, rhoMax: 0.075 }).flatMap(l => (l.closed ? [l.pts] : [l.pts, l.pts.slice().reverse().map(([z, r]) => [-z, r])])).map(l => l.filter((_, i) => i % 3 === 0 || i === l.length - 1).map(([z, r]) => [z, s * r])));


// ---- the general case: turns in different places --------------------------------------------------
// Voltage of one turn at the place zt while the magnet moves along z(t).
const oneFlux = z => coilFlux(MAG, ONE, z, 1);
export const turnVoltage = (zt, t, z = MOVES.slow, h = 1e-3) => -(oneFlux(z(t + h) - zt) - oneFlux(z(t - h) - zt)) / (2 * h);
export const LONG = { N: 300, r: COIL.r, l: 0.2 }, FAR_LONG = 0.22, END_LONG = 10;
const zLong = t => -FAR_LONG + go(V, 2 * FAR_LONG, t - START);
let longRun = null;
export function runLong() {
  if (longRun) return longRun;
  const dt = 0.04, at0 = t => { const z = zLong(t), h = 1e-4, v = (zLong(t + h) - zLong(t - h)) / (2 * h), [a, b] = endFluxes(MAG, LONG, z), u = evenCoilVoltage(MAG, LONG, z, v); return { t, z, v, a, b, u, i: u / R }; };
  const rows = Array.from({ length: Math.round(END_LONG / dt) + 1 }, (_, i) => at0(i * dt)); let q = 0; rows.forEach((r, i) => { if (i) q += (dt * (r.i + rows[i - 1].i)) / 2; r.q = q; });
  return (longRun = { rows, rise: rows.reduce((a, b) => (b.u < a.u ? b : a)), at: t => { const c = Math.max(0, Math.min(END_LONG, t)); return { ...at0(c), q: rows[Math.round(c / dt)].q }; } });
}
// Largest voltage (V) against the length of the coil, with the number of turns and the speed kept.
let lengths = null;
export const peakAt = l => { let m = 0; for (let z = -0.07 - l / 2; z <= -0.03; z += 0.001) m = Math.max(m, -evenCoilVoltage(MAG, { ...LONG, l: Math.max(l, 1e-3) }, z, V)); return m; };
export const peakByLength = () => (lengths ||= Array.from({ length: 31 }, (_, i) => [i, peakAt(i / 100) * 1000]));
