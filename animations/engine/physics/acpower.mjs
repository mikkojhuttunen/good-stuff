// acpower: active and reactive power, the voltage at the end of a line, three phases, and the balance that keeps 50 Hz. Pure; no drawing.
//   LAG                            how far the current is behind the voltage: resistor 0, coil a quarter turn, capacitor minus a quarter turn
//   wave(phi)                      u, i, p = u i of one element with peaks 1; p swings around cos(phi) / 2
//   triangle(P, Q)                 { S, cos, phi, I }: apparent power, cos phi and the current compared with Q = 0
//   lineEnd({ U1, R, X, P, Q })    voltage at the far end of a line that feeds P + jQ (exact, phase values from line voltages): SI units
//   lineLoss(same)                 { I, loss }: current in one wire (A) and the heat in all three wires of the line (W)
//   three(a, i)                    phase i (0, 1, 2) of a three-phase system at the angle a;  threePower(a): the sum of the three powers of a resistive load
//   balance({ E, steps, ... })     frequency of a system with kinetic energy E (GWs) when consumption changes: reserve of 6000 MW per Hz with a delay, then a slow return to 50 Hz
//   LIMITS                         frequencies of the Nordic system, sources in the README of the scene `reactive-power`
import { at } from './ode.mjs';
export const LAG = { resistor: 0, coil: Math.PI / 2, capacitor: -Math.PI / 2 };
export const wave = phi => ({ u: a => Math.sin(a), i: a => Math.sin(a - phi), p: a => Math.sin(a) * Math.sin(a - phi), mean: Math.cos(phi) / 2 });
export const triangle = (P, Q) => { const S = Math.hypot(P, Q); return { S, cos: P / S, phi: Math.atan2(Q, P), I: S / P }; };
export function lineEnd({ U1, R = 0, X, P, Q }) { const b = 2 * (R * P + X * Q) - U1 * U1, c = (R * R + X * X) * (P * P + Q * Q), d = b * b - 4 * c; return d < 0 ? NaN : Math.sqrt((-b + Math.sqrt(d)) / 2); }
export function lineLoss(o) { const I = Math.hypot(o.P, o.Q) / (Math.sqrt(3) * lineEnd(o)); return { I, loss: 3 * I * I * o.R }; }
export const three = (a, i) => Math.sin(a - (i * 2 * Math.PI) / 3), threePower = a => [0, 1, 2].reduce((s, i) => s + three(a, i) ** 2, 0);
export function balance({ E = 200, steps = [], gain = 6000, tau = 1.5, slow = 0.014, tEnd = 420 }) {
  const dt = 0.01, ys = [[50, 0, 0]], load = t => steps.reduce((s, [t0, dP]) => s + (t >= t0 ? dP : 0), 0); let f = 50, r = 0, q = 0;
  for (let i = 0; i < tEnd / dt; i++) { const t = i * dt; const df = (50 / (2 * E * 1000)) * (r + q - load(t) - 300 * (f - 50)); r += (dt * (gain * (50 - f) - r)) / tau; q += dt * slow * r; f += df * dt; ys.push([f, r, q]); }
  const sol = { dt, t0: 0, ys }; return { load, at: t => { const [a, b, c] = at(sol, t); return { f: a, fast: b, slow: c }; }, low: Math.min(...ys.map(y => y[0])), high: Math.max(...ys.map(y => y[0])) };
}
export const LIMITS = { normal: [49.9, 50.1], full: 49.5, floor: 49.0, shed: 48.8 };
