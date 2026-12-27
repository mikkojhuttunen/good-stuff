// tipping: feedback, tipping points and the runaway greenhouse in the simplest energy balance. Kelvin and W/m^2; pure, no drawing.
//   total(f, n)                       sum of the first n rounds of a feedback: 1 + f + f^2 + ... ; limit 1 / (1 - f) for f < 1
//   iceAlbedo(T)                      0.6 for a frozen planet, 0.3 for a warm one, a straight line between
//   net(T, sun)                       absorbed minus sent out, sun = 1 today;  equilibria(sun) -> [{ T, stable }]
//   potential(T, sun)                 the landscape the state rolls in: slope = -net
//   follow({ T0, sun(t), rate, tEnd, push }) -> at(t)   the state in time; rate: years per second, push(t): held temperature or null
//   overturning(F), currents(F), currentPotential(q, F), drift({ F(t), rate, tEnd })   two-box ocean current of Stommel (1961) in scaled units:
//                                     q = 1 - y (heat drives, fresh water in the north brakes), dy/dt = F - |q| y; F: fresh water, tips at FTIP = 0.25
//   moistOut(T)                       infrared sent out through moist air: it cannot exceed LIMIT (Goldblatt et al. 2013)
import { SIGMA, S0, absorbed, radiated } from './climate.mjs';
export const total = (f, n) => (Math.abs(f - 1) < 1e-9 ? n : (1 - f ** n) / (1 - f)), OUT = absorbed() / radiated(288.15), COLD = 262, WARM = 280, LIMIT = 282, HEAT = 4.19e8, YEAR = 3.156e7;
export const iceAlbedo = T => 0.6 - 0.3 * Math.max(0, Math.min(1, (T - COLD) / (WARM - COLD))), sent = T => OUT * SIGMA * T ** 4, taken = (T, sun = 1) => (sun * S0 * (1 - iceAlbedo(T))) / 4, net = (T, sun = 1) => taken(T, sun) - sent(T);
export function equilibria(sun = 1, a = 200, b = 340) { const out = [], h = 0.05; for (let T = a; T < b; T += h) { let p = T, q = T + h; const u = net(p, sun), v = net(q, sun); if (u === 0 || u * v < 0) { for (let i = 0; i < 50; i++) { const m = (p + q) / 2; if (net(m, sun) * u > 0) p = m; else q = m; } out.push({ T: (p + q) / 2, stable: u > 0 }); } } return out; }
export const TIP = { down: sent(WARM) / absorbed(), up: sent(COLD) / ((S0 * 0.4) / 4) };   // sun strengths where the warm and the frozen state end
export function potential(T, sun = 1, T0 = 288.15) { const n = 600, h = (T - T0) / n; let s = 0; for (let i = 0; i < n; i++) s -= net(T0 + h * (i + 0.5), sun) * h; return s; }
export function follow({ T0, sun = () => 1, rate = 4, tEnd, push = () => null, dt = 0.01 }) { const S = [T0]; let T = T0; for (let i = 0; i * dt < tEnd; i++) { const t = i * dt, p = push(t, T); if (p !== null) T = p; else { const m = 10; for (let j = 0; j < m; j++) T += (net(T, sun(t)) * (dt / m) * rate * YEAR) / HEAT; } S.push(T); } return t => S[Math.max(0, Math.min(S.length - 1, Math.round(t / dt)))]; }
const soft = B => B / (1 + (B / LIMIT) ** 8) ** 0.125, BASE = (() => { let a = 0.4, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (soft(m * radiated(288.15)) < absorbed()) a = m; else b = m; } return a; })();
export const moistOut = T => soft(BASE * radiated(T));
export const VENUS = { S: 2601.3, A: 0.77, Ts: 737 }, YOUNG = (0.7 * VENUS.S * 0.7) / 4;   // NASA fact sheet; young Venus: Sun 30 % fainter, reflection as on the Earth today
export const FTIP = 0.25, F0 = 0.15, currents = F => [...(F <= FTIP ? [0.5 + Math.sqrt(FTIP - F), 0.5 - Math.sqrt(FTIP - F)].map((q, i) => ({ q, stable: !i })) : []), { q: 0.5 - Math.sqrt(FTIP + F), stable: true }], Q0 = currents(F0)[0].q;
export function currentPotential(q, F) { const n = 200, h = (q - Q0) / n; let s = 0; for (let i = 0; i < n; i++) { const p = Q0 + h * (i + 0.5); s += (F - Math.abs(p) * (1 - p)) * h; } return s; }   // slope = -dq/dt
export function drift({ F, rate, tEnd, dt = 0.005 }) { const S = [Q0]; let q = Q0; for (let i = 0; i * dt < tEnd; i++) { q -= (F(i * dt) - Math.abs(q) * (1 - q)) * dt * rate; S.push(q); } return t => S[Math.max(0, Math.min(S.length - 1, Math.round(t / dt)))]; }
