// physics/particles: quarks, charge, mass and beta decay of a free neutron. Charges in thirds of the unit charge, masses and energies in MeV.
//   THIRDS, charge(list)      charge of a list of particles in unit charges;  PROTON, NEUTRON: their quarks;  parts(Z, N): quarks and electrons of an atom
//   MASS, share(list, m)      share of the mass m that the masses of the quarks make up
//   Q, spectrum(T), decays(n, seed)   energy set free by a free neutron, how often the electron gets the energy T (largest value 1), n random electron energies
//   PULL, force()             energy of the string between two quarks for one femtometre (GeV), the same as a force in newtons
//   ANNIHILATION, F18, remains(t)       energy of each photon when a positron meets an electron (keV); half-life of fluorine-18 (min) and the share left after t minutes
import { rng } from './stochastic.mjs';
export const THIRDS = { u: 2, d: -1, e: -3, nu: 0, anti_u: -2, anti_d: 1, anti_e: 3 }, charge = list => list.reduce((s, q) => s + THIRDS[q], 0) / 3;
export const PROTON = ['u', 'u', 'd'], NEUTRON = ['u', 'd', 'd'], parts = (Z, N) => ({ u: 2 * Z + N, d: Z + 2 * N, e: Z });
export const MASS = { u: 2.16, d: 4.7, e: 0.51099895, p: 938.272088, n: 939.565421 }, share = (list, m) => list.reduce((s, q) => s + MASS[q], 0) / m, LIFE = 878;   // LIFE: mean life of a free neutron in seconds
export const Q = MASS.n - MASS.p - MASS.e; const raw = T => (T <= 0 || T >= Q ? 0 : Math.sqrt(T * T + 2 * T * MASS.e) * (T + MASS.e) * (Q - T) ** 2), TOP = Math.max(...Array.from({ length: 2000 }, (_, i) => raw((Q * i) / 2000)));
export const spectrum = T => raw(T) / TOP;
export function decays(n, seed = 4) { const g = rng(seed), out = []; while (out.length < n) { const T = Q * g(); if (g() < spectrum(T)) out.push(T); } return out; }
export const PULL = 0.18 / 0.1973270, force = () => (PULL * 1e9 * 1.602176634e-19) / 1e-15;   // 0.18 GeV^2, a usual value from the masses of mesons
export const ANNIHILATION = MASS.e * 1000, F18 = 110, remains = t => 0.5 ** (t / F18);
