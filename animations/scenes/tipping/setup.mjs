// Numbers shared by the clips. No drawing here.
import { absorbed, balanceT, S0, ALBEDO, ZERO } from '../../engine/physics/climate.mjs';
import { VENUS, YOUNG, LIMIT, TIP, equilibria, follow, drift, F0, Q0 } from '../../engine/physics/tipping.mjs';
export { VENUS, YOUNG, LIMIT, TIP, F0, Q0 };
export const C = T => T - ZERO, K = c => c + ZERO;
export const PLANETS = [{ S: VENUS.S, A: VENUS.A, Ts: VENUS.Ts }, { S: S0, A: ALBEDO, Ts: 288.15 }].map(p => ({ ...p, mean: p.S / 4, back: (p.S / 4) * p.A, take: absorbed(p.S, p.A), Te: balanceT(absorbed(p.S, p.A)) }));
export const NOW = equilibria(1), HILL = NOW[1].T;
// Clip push: two pushes, the first too small, the second over the hill. Temperatures in °C.
export const PUSH = [{ from: 1, to: 1.8, down: 4 }, { from: 5, to: 6.2, down: -6 }];
export const pushed = follow({ T0: 288.15, rate: 5, tEnd: 11, push: t => { for (const p of PUSH) if (t >= p.from && t <= p.to) return 288.15 + (K(p.down) - 288.15) * ((t - p.from) / (p.to - p.from)); return null; } });
// Clip loop: the strength of the Sun goes down, back and above today's.
const ramp = pts => t => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, u] = pts[i - 1], [b, v] = pts[i]; return u + (v - u) * Math.max(0, (t - a) / (b - a)); } return pts[pts.length - 1][1]; };
export const sun = ramp([[0, 1], [1, 1], [3, 0.888], [4, 0.888], [5.4, 1], [6.2, 1], [8.2, 1.2], [12, 1.2]]), looped = follow({ T0: 288.15, rate: 500, tEnd: 11, sun });
// Clip ocean: fresh water in the north grows past the tipping point and comes back to today's.
export const fresh = ramp([[0, F0], [2.6, F0], [4.6, 0.25], [5.4, 0.29], [7, 0.29], [8.2, F0], [12, F0]]), current = drift({ F: fresh, rate: 14, tEnd: 12 });
const TURN = (() => { const S = [0]; for (let i = 0; i < 1200; i++) S.push(S[i] + Math.max(0, current(i / 100)) * 0.01); return S; })(); export const turned = t => TURN[Math.max(0, Math.min(1200, Math.round(t * 100)))];   // distance water has gone round
