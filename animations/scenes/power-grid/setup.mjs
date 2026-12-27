// Runs shared by the clips. The equations are in physics/grid.mjs.
import { swing, trip, FINLAND, F0 } from '../../engine/physics/grid.mjs';
export { FINLAND, F0 }; const memo = new Map(), once = (key, f) => { if (!memo.has(key)) memo.set(key, f()); return memo.get(key); };
export const PMAX = 1.8, SLIP = 0.1;   // the line can carry 1.8 times the rating; before the switch closes the machine runs 0.1 Hz too fast
export const sync = () => once('sync', () => swing({ pm: () => 0, w0: 2 * Math.PI * SLIP, pmax: PMAX, D: 1.8, tEnd: 8 }));
// Turbine power in shares of the largest power of the line.
export const push = t => (t < 0.6 ? 0.15 : t < 2.6 ? 0.3 : t < 5.2 ? 0.6 : 0.85), angle = () => once('angle', () => swing({ pm: t => PMAX * push(t), d0: Math.asin(0.15), pmax: PMAX, D: 2.6, tEnd: 14 }));
export const over = t => (t < 2 ? 0.85 : Math.min(1.04, 0.85 + 0.075 * (t - 2))), limit = () => once('limit', () => swing({ pm: t => PMAX * over(t), d0: Math.asin(0.85), pmax: PMAX, D: 2.6, tEnd: 14 }));
export const lost = () => once('lost', () => { let t = 0; while (limit().at(t).d < Math.PI) t += 0.005; return t; });
export const run = (E, fast = 0) => once('run' + E + ':' + fast, () => trip({ E, fast, dP: FINLAND.ol3Loss }));
export const space = v => String(Math.round(v)).replace(/(\d)(\d{3})$/, '$1 $2');
