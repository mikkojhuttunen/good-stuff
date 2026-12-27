// The machine and the ways it turns. SI units; no drawing here. The loop: 100 turns, 0.02 m^2, in a field of 0.25 T, so N B S = 0.5 Wb.
import { uniformPoles, curvedPoles, loopState } from '../../engine/physics/magnetics.mjs';
export const TAU = 2 * Math.PI, G = { N: 100, B: 0.25, S: 0.02 }, NBS = G.N * G.B * G.S, W = TAU / 4, CURVED = curvedPoles();
export const steady = (t, w = W, poles = uniformPoles) => ({ t, ...loopState(G, poles, w * t, w) });
// Coasting: steady at 2 W for two seconds, then the drive is gone and the speed falls with the time constant TC.
export const OFF = 2, TC = 4;
export function coast(t) { const x = Math.max(0, t - OFF), w = 2 * W * Math.exp(-x / TC), a = 2 * W * (Math.min(t, OFF) + TC * (1 - Math.exp(-x / TC))); return { t, ...loopState(G, uniformPoles, a, w) }; }
// Mains: 230 V effective, 50 Hz, a load of 1000 W.
export const MAINS = { U: 230, f: 50, P: 1000 }, PEAK = MAINS.U * Math.SQRT2, LOAD = MAINS.U ** 2 / MAINS.P;
export const mains = t => { const u = PEAK * Math.sin(TAU * MAINS.f * t); return { t, u, p: (u * u) / LOAD }; };
