// physics/shields: how far alpha, beta and gamma radiation gets. Lengths in cm, energies in MeV. The attenuation coefficients are from the NIST tables of X-ray mass attenuation coefficients.
import { rng } from './stochastic.mjs';
export const DENSITY = { lead: 11.35, aluminium: 2.699, bone: 1.92, tissue: 1.06, air: 0.001205 };                                                                  // g/cm^3
const MU = { lead: [[0.05, 8.041], [0.06, 5.021], [0.08, 2.419], [0.5, 0.1614], [0.6, 0.1248], [0.8, 0.0887]], aluminium: [[0.05, 0.3681], [0.06, 0.2778], [0.08, 0.2018], [0.5, 0.08445], [0.6, 0.07802], [0.8, 0.06841]], bone: [[0.04, 0.6655], [0.05, 0.4242], [0.06, 0.3148], [0.08, 0.2229], [0.6, 0.08332]], tissue: [[0.04, 0.2688], [0.05, 0.2264], [0.06, 0.2048], [0.08, 0.1823], [0.5, 0.09598], [0.6, 0.08873], [0.8, 0.07793]] };   // cm^2/g
export const CAESIUM = 0.662, XRAY = 0.06;
export function mu(material, E) { const t = MU[material]; let i = 0; while (i < t.length - 2 && E > t[i + 1][0]) i++; const [a, b] = [t[i], t[i + 1]], u = Math.log(E / a[0]) / Math.log(b[0] / a[0]); return DENSITY[material] * a[1] * (b[1] / a[1]) ** u; }   // 1/cm, straight lines between the table points on logarithmic axes
export const half = (material, E) => Math.LN2 / mu(material, E);
export const through = (list, E) => Math.exp(-list.reduce((s, [m, x]) => s + mu(m, E) * x, 0));                                                                     // list: [material, thickness]; narrow beam
export const alphaRange = E => 0.318 * E ** 1.5;                                                                                                                     // cm of air, Geiger's rule for 4 to 7 MeV
export const alphaLeft = (E, x) => { const R = alphaRange(E); return x >= R ? 0 : ((R - x) / 0.318) ** (2 / 3); };
export const alphaLoss = (E, x, h = 0.05) => (alphaLeft(E, x) - alphaLeft(E, x + h)) / h;                                                                           // MeV for each cm
export function alphaCurve(E, x, w = 0.2) { let a = 0, b = 0; for (let i = -30; i <= 30; i++) { const d = (i * w) / 10, g = Math.exp(-0.5 * (d / w) ** 2); a += g * alphaLoss(E, x + d); b += g; } return a / b; }   // the same smoothed over w cm: Geiger's rule has no top, a measured curve has a round one
export const betaRange = E => 0.412 * E ** (1.265 - 0.0954 * Math.log(E));                                                                                          // g/cm^2, Katz and Penfold, 0.01 to 2.5 MeV
export const stops = (n, material, E, seed) => { const r = rng(seed), m = mu(material, E); return Array.from({ length: n }, () => -Math.log(1 - r()) / m); };         // depth where each photon stops
export const PAIR = 34e-6, DOSE = { radon: 4, nature: 1.1, medical: 0.76, all: 5.9 };                                                                               // MeV for one ion pair in air; mean yearly dose of a Finn, mSv (STUK-A263, year 2018)
