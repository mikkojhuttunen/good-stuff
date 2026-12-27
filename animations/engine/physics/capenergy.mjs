// capenergy: energy of a capacitor as an area. Pure; no drawing. SI units.
//   energy(C, U)                    C U^2 / 2;  portions(C, U, n): the charge brought in n equal portions { list: [{ x, w, y }], sum } (x, w in C; y = voltage before the portion)
//   heatPower(t, { E, R, C })       power that turns into heat in the resistor while the capacitor charges;  heat(t, ...): the energy so far
//   bent(q, { C, b })               voltage of a capacitor whose capacitance falls as the voltage grows: q / C + b q^3;  bentWork(q, ...): area under it
//   plates({ A, d, Q })             { C, U, field, energy, density, force } of two plates with a charge that stays
//   CAP, FLASH, PAIR                the examples of the scene `capacitor-energy`
import { EPS0 } from './electrostatics.mjs';
export const energy = (C, U) => (C * U * U) / 2;
export function portions(C, U, n) { const w = (C * U) / n, list = Array.from({ length: n }, (_, i) => ({ x: i * w, w, y: (i * w) / C })); return { list, sum: list.reduce((s, r) => s + r.w * r.y, 0) }; }
export const heatPower = (t, { E, R, C }) => ((E * E) / R) * Math.exp((-2 * t) / (R * C)), heat = (t, { E, R, C }) => ((C * E * E) / 2) * (1 - Math.exp((-2 * t) / (R * C)));
export const bent = (q, { C, b }) => q / C + b * q ** 3, bentWork = (q, { C, b }) => (q * q) / (2 * C) + (b * q ** 4) / 4;
export function plates({ A, d, Q }) { const C = (EPS0 * A) / d, U = Q / C, field = U / d, energy = (Q * U) / 2; return { C, U, field, energy, density: (EPS0 * field * field) / 2, force: (Q * field) / 2 }; }
export const CAP = { E: 9, C: 0.0015, R: 1000 }, FLASH = { C: 100e-6, U: 330, charge: 5, flash: 1e-3 }, BENT = { C: 0.0025, b: 1.463e6 }, PAIR = { A: 0.02, d: 1e-3, U: 100 };
