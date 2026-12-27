// battery: a lithium-ion cell as a voltage source E(s) with an inner resistance r. SI units inside; s is the charge level 0..1. Pure; no drawing.
//   emf(s)                              rounded values typical of a graphite / nickel-rich oxide cell; a straight line above 80 %
//   terminal(E, r, I)                   voltage at the terminals, I > 0 when the cell feeds a load
//   chargingCurrent(U, E, r)            current a charger with the voltage U pushes in (negative: the cell feeds the charger)
//   charge({ capacity, r, I, Umax, Iend, s0 })   constant current until Umax, then constant voltage until Iend; { at(t), tCV, tEnd, timeTo(s) }
//   pack({ cell, series, parallel })    voltage, capacity, energy and number of cells
const NODES = [[0, 3.0], [0.05, 3.32], [0.12, 3.45], [0.25, 3.56], [0.4, 3.65], [0.5, 3.7], [0.65, 3.84], [0.8, 4.0], [1, 4.2]];
const H = NODES.slice(1).map((q, i) => q[0] - NODES[i][0]), SL = NODES.slice(1).map((q, i) => (q[1] - NODES[i][1]) / H[i]);
const M = NODES.map((_, i) => (i === 0 ? SL[0] : i >= NODES.length - 2 ? SL.at(-1) : (2 * SL[i - 1] * SL[i]) / (SL[i - 1] + SL[i])));   // monotone cubic
export function emf(s) {
  const x = Math.max(0, Math.min(1, s)); let i = 0; while (i < H.length - 1 && x > NODES[i + 1][0]) i++;
  const h = H[i], t = (x - NODES[i][0]) / h, a = NODES[i][1], b = NODES[i + 1][1];
  return a * (1 + 2 * t) * (1 - t) ** 2 + h * M[i] * t * (1 - t) ** 2 + b * t * t * (3 - 2 * t) + h * M[i + 1] * t * t * (t - 1);
}
export const terminal = (E, r, I) => E - r * I, chargingCurrent = (U, E, r) => (U - E) / r;
export function charge({ capacity, r, I, Umax = 4.2, Iend, s0 = 0, dt = 2 }) {
  const Q = capacity * 3600, cur = s => Math.min(I, chargingCurrent(Umax, emf(s), r)), S = [s0]; let tCV = null, s = s0, n = 0;
  while (n < 50000) { const i = cur(s); if (tCV === null && i < I - 1e-9) tCV = n * dt; if (i <= Iend) break; const mid = cur(s + (i * dt) / (2 * Q)); s += (mid * dt) / Q; S.push(s); n++; }
  const tEnd = n * dt, at = t => { const u = Math.max(0, Math.min(tEnd, t)) / dt, j = Math.min(n - 1, Math.floor(u)), v = S[j] + (S[j + 1] - S[j]) * (u - j), i = cur(v); return { s: v, I: i, E: emf(v), U: terminal(emf(v), r, -i) }; };
  return { at, tCV, tEnd, timeTo: v => { const j = S.findIndex(q => q >= v); return j < 1 ? (j === 0 ? 0 : null) : (j - 1 + (v - S[j - 1]) / (S[j] - S[j - 1])) * dt; } };
}
export const pack = ({ cell, series, parallel }) => ({ U: cell.U * series, capacity: cell.capacity * parallel, energy: cell.U * series * cell.capacity * parallel, cells: series * parallel });
