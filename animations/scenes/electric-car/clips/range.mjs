// Three cars start with a full battery. Range = energy / consumption.
import { lanes } from '../draw.mjs';
import { CARS, range } from '../setup.mjs';

export const spec = { dur: 9.5, t0: 0.5, slow: 1 }; const END = [0, 1, 2].map(i => range(i)), V = 70;   // km shown in a second
export const keys = [0, 0.8 + END[0] / V, 0.8 + END[1] / V, 0.8 + END[2] / V, 8];

export function draw(e) { const { s } = e, km = END.map(r => Math.min(r, Math.max(0, s - 0.8) * V)); lanes(e, { km, end: END, sums: true }); return { km, cars: CARS.length }; }
