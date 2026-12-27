// The circuits: a 9 V battery, 1 kilo-ohm and 1500 microfarads, so the time constant is 1.5 s. No drawing here.
import { circuit } from '../../engine/circuit.mjs';
import { at } from '../../engine/physics/circuits.mjs';
export const E0 = 9, R0 = 1000, C0 = 0.0015, TAU = R0 * C0, END = 7.5;
const loop = ({ R = R0, C = C0, emf = E0, names = {}, more = [], wires = [], closed = true } = {}) => circuit({
  parts: [{ id: 'B', type: 'battery', from: [0, 4], to: [0, 0], emf, label: '9 V', side: -1 }, { id: 'S', type: 'switch', from: [0, 0], to: [2, 0], closed }, { id: 'R', type: 'resistor', from: [2, 0], to: [4, 0], R, label: names.R || '1 kΩ' }, { id: 'C', type: 'capacitor', from: [4, 0], to: [4, 4], C, full: 9, label: names.C || '1500 µF' }, ...more],
  wires: [[[4, 4], [0, 4]], ...wires],
});
export const OPEN = loop({ closed: false }), BASE = loop(), SLOWER = loop({ R: 2000, names: { R: '2 kΩ' } });
// Discharge: the charged capacitor and the resistor alone. The capacitor stands on the left, plus plate up.
export const EMPTY = circuit({ parts: [{ id: 'C', type: 'capacitor', from: [0, 0], to: [0, 4], C: C0, u0: E0, full: 9, label: '1500 µF', side: 1 }, { id: 'R', type: 'resistor', from: [4, 0], to: [4, 4], R: R0, label: '1 kΩ' }], wires: [[[0, 0], [4, 0]], [[4, 4], [0, 4]]] });
// Leak: a second resistor beside the capacitor.
export const RLEAK = 2000, LEAK = circuit({ parts: [{ id: 'B', type: 'battery', from: [0, 4], to: [0, 0], emf: E0, label: '9 V', side: -1 }, { id: 'R', type: 'resistor', from: [0, 0], to: [2.6, 0], R: R0, label: '1 kΩ' }, { id: 'C', type: 'capacitor', from: [2.6, 0], to: [2.6, 4], C: C0, full: 9 }, { id: 'V', type: 'resistor', from: [4.4, 0], to: [4.4, 4], R: RLEAK, label: '2 kΩ' }], wires: [[[2.6, 0], [4.4, 0]], [[0, 4], [4.4, 4]]] });
// A source that is switched on and off.
export const square = T => t => (((t % T) + T) % T < T / 2 ? E0 : 0);
const runs = new Map(), run = (key, make) => { if (!runs.has(key)) runs.set(key, make()); return runs.get(key); };
const see = sol => t => { const s = at(sol, Math.max(0, Math.min(sol.tEnd, t))); return { ...s, u: Math.abs(s.uc.C), i: s.I.R }; };
export const base = t => see(run('base', () => BASE.transient({ tEnd: END, dt: 0.02 })))(t), slower = t => see(run('slower', () => SLOWER.transient({ tEnd: END, dt: 0.02 })))(t), empty = t => see(run('empty', () => EMPTY.transient({ tEnd: END, dt: 0.02 })))(t), leak = t => see(run('leak', () => LEAK.transient({ tEnd: END, dt: 0.02 })))(t);
export const END_SW = 12, SLOW_T = 6, FAST_T = 0.6;
// Exact between the switchings, so the step size does not matter: u' = (e - u) / tau.
export function switched(T) { const h = T / 2; return t => { let u = 0, q = 0; const n = Math.floor(t / h + 1e-9); for (let i = 0; i < n; i++) u = (i % 2 ? 0 : E0) + (u - (i % 2 ? 0 : E0)) * Math.exp(-h / TAU); const e = n % 2 ? 0 : E0, x = t - n * h; u = e + (u - e) * Math.exp(-x / TAU); q = C0 * u; return { u, e, i: (e - u) / R0, q }; }; }
