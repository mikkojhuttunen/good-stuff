// Numbers shared by the clips. SI units; no drawing here.
import { coulomb, field, lines, zeroPoint, strips, EPS0 } from '../../engine/physics/electrostatics.mjs';
export const Q = 50e-9, CM = 0.01;
export const F = (r, s = 1) => coulomb(Q, s * Q, r * CM) * 1000;                 // mN at a distance of r cm
// Plates: 1000 V over 5 cm; a small ball of 2 nC and 0.1 g.
export const U = 1000, GAP = 5, q = 2e-9, m = 1e-4, E0 = U / (GAP * CM), FB = q * E0, A = FB / m, volt = x => U * (1 - x / GAP), T1 = Math.sqrt((2 * GAP * CM) / A);
export const ball = t => { const s = Math.min(GAP, (50 * A * t * t)), v = Math.sqrt((2 * A * s) * CM); return { x: s, v, ep: q * volt(s) * 1e6, ek: 0.5 * m * v * v * 1e6 }; };   // cm, m/s, uJ
// Two charges 10 cm apart; the second one is `share` times the first.
export const D = 10, BOX = [-14.5, 14.5, -9.2, 9.2];
export const pairOf = share => [{ q: Q, x: -D / 2 * CM, y: 0 }, { q: share * Q, x: (D / 2) * CM, y: 0 }].filter(c => Math.abs(c.q) > 1e-3 * Q);
const memo = new Map();
export function linesOf(share) { const key = Math.round(share * 200) / 200; if (!memo.has(key)) memo.set(key, lines(pairOf(key), { unit: Q, perUnit: 8, r0: 0.7 * CM, step: 0.2 * CM, rStop: 0.75 * CM, box: BOX.map(v => v * CM), max: 400 }).map(l => l.map(p => p.map(v => v / CM)))); return memo.get(key); }
export const zeroAt = share => zeroPoint(1, share, D);
// Strips of 10 cm with a fixed charge, gap d in cm.
export const WIDE = 10, SIGMA = 1e-6, gapStrips = d => strips({ sigma: SIGMA, w: WIDE * CM, d: d * CM }), evenness = (d, u) => { const s = gapStrips(d); return s.between(u) / s.mean(); };   // field on the middle line against U/d
export { field, EPS0 };
// The landscape: +5 nC and -5 nC, 8 cm apart; inside 2 cm (the balls) the potential is constant. Lengths in cm, V in kV.
import { potential, fieldLine } from '../../engine/physics/electrostatics.mjs';
const LAND = [{ q: 5e-9, x: -0.04, y: 0 }, { q: -5e-9, x: 0.04, y: 0 }];
export const landV = (x, y) => potential(LAND, [x * CM, y * CM], 0.02) / 1000, landE = (x, y) => field(LAND, [x * CM, y * CM]).map(v => v / 1000);   // kV, kV/m
// Field lines of the landscape from the edge of the plus ball to the minus ball, in cm.
export const landLines = [-65, 0, 65].map(a => fieldLine(LAND, [-0.04 + 0.0201 * Math.cos((a * Math.PI) / 180), 0.0201 * Math.sin((a * Math.PI) / 180)], { step: 0.002, rStop: 0.02, max: 300 }).map(p => p.map(v => v / CM)));
