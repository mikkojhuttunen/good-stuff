// Numbers shared by the clips. An invented round cell of 5 Ah; no drawing here.
import { circuit } from '../../engine/circuit.mjs';
import { charge, chargingCurrent, pack } from '../../engine/physics/battery.mjs';
import { eio, seg } from '../../engine/core.mjs';
export const E = 3.7, r = 0.04, CAP = 5, IC = 5;
// Twelve ions: each leaves at its own time and needs FLIGHT seconds.
export const FLIGHT = 3, STEP = 0.62;
export const leave = (s, n, t0) => Array.from({ length: 12 }, (_, i) => (i < n ? seg(s, t0 + i * STEP, t0 + i * STEP + FLIGHT) : 0));
export const back = (s, first, n, t0, step = STEP) => Array.from({ length: 12 }, (_, i) => (i > first ? 0 : i > first - n ? 1 - seg(s, t0 + (first - i) * step, t0 + (first - i) * step + FLIGHT) : 1));
// A cell with one to three lamps of 1 ohm.
export const lamps = n => circuit({
  parts: [{ id: 'B', type: 'battery', from: [0, 4], to: [0, 2], emf: E }, { id: 'r', type: 'resistor', from: [0, 2], to: [0, 0], R: r }, ...[0, 1, 2].flatMap(i => [{ id: 'S' + i, type: 'switch', from: [2 + 1.7 * i, 0], to: [2 + 1.7 * i, 2], closed: i < n }, { id: 'L' + i, type: 'lamp', from: [2 + 1.7 * i, 2], to: [2 + 1.7 * i, 4], R: 1, full: 14 }])],
  wires: [[[0, 0], [5.4, 0]], [[0, 4], [5.4, 4]]],
});
export const load = [0, 1, 2, 3].map(n => { const c = lamps(n), sol = c.solve(), I = n ? E / (r + 1 / n) : 0; return { c, sol, I, U: E - r * I }; });
export const intoCell = U => chargingCurrent(U, E, r);
export const NEW = charge({ capacity: CAP, r, I: IC, Iend: 0.25 }), OLD = charge({ capacity: CAP, r: 3 * r, I: IC, Iend: 0.25 });
export const packOf = (series, parallel) => pack({ cell: { U: E, capacity: CAP }, series, parallel });
export { eio, seg };
