// photoelectric: light frees electrons from a metal. Energies in eV, wavelengths in nm, frequencies in THz. Pure; no drawing.
//   METALS                        work functions (eV); sources in the README of the scene `photoelectric`
//   freq(nm), energy(THz)         c / lambda; h f
//   kinetic(nm, W, n)             largest kinetic energy: n h f - W (n photons at once); negative: no electrons
//   edge(W)                       { THz, nm } of light that just frees an electron
//   speed(E)                      speed of an electron, m/s
//   share(U, U0)                  share of the electrons that reach the other plate at the voltage U; stops at -U0 (the shape between is an example)
//   HG, measured(W)               lines of a mercury lamp; invented measurements of the stopping voltage [{ f, U }], the same each time
//   fit(points)                   least-squares line { slope, cut, sum };  sum(points, slope, cut): sum of the squared misses;  slopeError(points, noise): error of the slope that follows from the error of one measurement
import { HC } from './photons.mjs';
import { rng, normal } from './stochastic.mjs';
export const METALS = { cesium: 2.1, potassium: 2.29, sodium: 2.36, zinc: 4.3 }, H = 4.135667696e-3;   // H: eV per THz
export const freq = nm => 299792.458 / nm, energy = THz => H * THz, kinetic = (nm, W, n = 1) => (n * HC) / nm - W, edge = W => ({ THz: W / H, nm: HC / W });
export const speed = E => Math.sqrt((2 * E * 1.602176634e-19) / 9.1093837e-31);
export const share = (U, U0) => (U0 <= 0 || U <= -U0 ? 0 : U < 0 ? 0.6 * (1 + U / U0) ** 2 : 1 - 0.4 * Math.exp((-3 * U) / U0));
export const NOISE = 0.035;   // volts
export const HG = [577, 546, 436, 405, 365];
export const measured = (W = METALS.cesium, noise = NOISE, seed = 'hg') => { const r = rng(seed); return HG.map(nm => ({ nm, f: freq(nm), U: Math.max(0.01, kinetic(nm, W) + noise * normal(r)) })); };
export const sum = (p, m, b) => p.reduce((s, q) => s + (q.U - m * q.f - b) ** 2, 0);
export const slopeError = (p, noise = NOISE) => { const x = p.reduce((s, q) => s + q.f, 0) / p.length; return noise / Math.sqrt(p.reduce((s, q) => s + (q.f - x) ** 2, 0)); };
export function fit(p) { const n = p.length, x = p.reduce((s, q) => s + q.f, 0) / n, y = p.reduce((s, q) => s + q.U, 0) / n, slope = p.reduce((s, q) => s + (q.f - x) * (q.U - y), 0) / p.reduce((s, q) => s + (q.f - x) ** 2, 0), cut = y - slope * x; return { slope, cut, sum: sum(p, slope, cut) }; }
