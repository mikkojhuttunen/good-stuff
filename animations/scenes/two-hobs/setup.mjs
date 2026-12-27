// Numbers shared by the clips: 1.5 litres of water from 20 °C. No drawing here.
import { hob, skinDepth, surfaceResistance } from '../../engine/physics/heat.mjs';
const memo = new Map(), run = (key, f) => { if (!memo.has(key)) memo.set(key, f()); return memo.get(key); };
export const PAIR = P => run('p' + P, () => ({ plate: hob({ kind: 'plate', P: P[0] }), induction: hob({ kind: 'induction', P: P[1] }) })), SAME = PAIR([2000, 2000]), FULL = PAIR([1800, 3500]);
// Switched off when the water has reached 80 °C; time from that moment, in minutes.
const upTo = kind => { const w = hob({ kind, P: 2000 }); let t = 0; while (w.at(t).T[2] < 80) t += 0.5; return t; };
export const OFF = { plate: upTo('plate'), induction: upTo('induction') }, COOL = { plate: hob({ kind: 'plate', P: 2000, off: OFF.plate, tEnd: 900, boil: false }), induction: hob({ kind: 'induction', P: 2000, off: OFF.induction, tEnd: 900, boil: false }) };
// The same race with twice the water, and switching the plate off later (at 91 °C).
export const MORE = { plate: hob({ kind: 'plate', P: 2000, litres: 3 }), induction: hob({ kind: 'induction', P: 2000, litres: 3 }) };
export const LATE = (() => { const w = SAME.plate; let t = 0; while (w.at(t).T[2] < 91) t += 0.5; const h = hob({ kind: 'plate', P: 2000, off: t, tEnd: 900, boil: false }); return Math.max(...Array.from({ length: 180 }, (_, i) => h.at(5 * i).T[2])); })();
export const after = (kind, min) => COOL[kind].at(OFF[kind] + 60 * min).T, PRICE = 0.15, kWh = r => r.at(r.tEnd).given / 3.6e6;   // euros per kWh
export const STEEL = { rho: 6e-7, mu: 200 }, ALU = { rho: 2.8e-8, mu: 1 }, F = 25000, depth = (m, f) => 1000 * skinDepth({ ...m, f }), sheet = m => 1000 * surfaceResistance({ ...m, f: F });   // mm, milliohm
export const clock = (s, o = {}) => { const v = Math.floor(s + 1e-6); return Math.floor(v / 60) + ' min' + (v % 60 || o.full ? ' ' + (v % 60) + ' s' : ''); };
