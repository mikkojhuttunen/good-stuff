// physics/eddy: a magnet that falls in a metal pipe. The pipe is a stack of thin rings; each ring has the voltage 2 pi b v B_r, and its current pushes back. SI units.
//   dragK(set)            force for each metre per second: F = k v (valid while the currents' own field is small)
//   ring(set, z, v)       current for each metre of pipe at the height z from the middle of the magnet (positive: counterclockwise from above; north end up, moving down)
//   finalSpeed, tau, speed(t), fallen(t), fallTime(h)      motion from rest with F = k v
//   hump(v, vc)           brake force against speed when the field no longer gets through the metal; critical(sigma, w)
import { magnet } from './magnetics.mjs';
export const G = 9.81, MU0 = 4e-7 * Math.PI, SIGMA = { copper: 5.8e7, aluminium: 3.5e7, brass: 1.6e7, plastic: 0, cold: 4.6e8 };   // S/m at room temperature; cold: copper in liquid nitrogen
export const SET = { a: 0.0075, L: 0.015, Br: 1.3, rho: 7500, inner: 0.01, wall: 0.0015, h: 0.5, sigma: SIGMA.copper };
const cache = {}, key = s => [s.a, s.L, s.Br, s.inner, s.wall].join();
export const radial = (s = SET) => { const k = key(s); if (!cache[k]) { const m = magnet({ Br: s.Br, a: s.a, L: s.L }), b = s.inner + s.wall / 2, n = 400, Z = 0.08, t = Array.from({ length: n + 1 }, (_, i) => m.B(b, -Z + (2 * Z * i) / n)[0]); cache[k] = z => { const u = ((z + Z) / (2 * Z)) * n, i = Math.floor(u); return i < 0 || i >= n ? 0 : t[i] + (u - i) * (t[i + 1] - t[i]); }; } return cache[k]; };
export const massOf = (s = SET) => s.rho * Math.PI * s.a ** 2 * s.L;
export function dragK(s = SET) { const B = radial(s), n = 800, d = 0.16 / n; let q = 0; for (let i = 0; i < n; i++) q += B(-0.08 + (i + 0.5) * d) ** 2 * d; return 2 * Math.PI * (s.inner + s.wall / 2) * s.wall * s.sigma * q; }
export const ring = (s, z, v) => s.sigma * s.wall * v * radial(s)(z);
export const finalSpeed = (s = SET) => (massOf(s) * G) / dragK(s), tau = (s = SET) => finalSpeed(s) / G;
export const speed = (t, s = SET) => { const T = tau(s); return finalSpeed(s) * (1 - Math.exp(-t / T)); }, fallen = (t, s = SET) => { const T = tau(s); return finalSpeed(s) * (t - T * (1 - Math.exp(-t / T))); };
export const freeTime = h => Math.sqrt((2 * h) / G), fallTime = (s = SET) => { if (!s.sigma) return freeTime(s.h); let t = s.h / finalSpeed(s); for (let i = 0; i < 40; i++) t += (s.h - fallen(t, s)) / speed(t, s); return t; };
export const drop = (t, s = SET) => (s.sigma ? fallen(t, s) : (G * t * t) / 2);
export const energy = (s = SET) => massOf(s) * G * s.h, pipeMass = (s = SET, rho = 8960) => 2 * Math.PI * (s.inner + s.wall / 2) * s.wall * s.h * rho, warming = (s = SET) => energy(s) / (pipeMass(s) * 385);
export const critical = (sigma, w) => 2 / (MU0 * sigma * w), hump = (v, vc) => (2 * (v / vc)) / (1 + (v / vc) ** 2);
export const airSpeed = x => Math.tanh(x), pipeSpeed = x => 1 - Math.exp(-x);                                  // share of the final speed; x = t g / v_final
