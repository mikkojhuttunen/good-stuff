// The upper atmosphere under auroral electrons: density profile, energy deposition, and the emissions of atomic oxygen and nitrogen.
//   Approximate (US-standard-like) atmosphere, ln-interpolated tables; electron range from Gruen (1957); a Rees-type deposition shape lambda(s) = 12 s (1-s)^2;
//   O(1S) -> O(1D) green 557.7 nm (radiative lifetime 0.7 s), O(1D) -> O(3P) red 630.0 / 636.4 nm (110 s), N2+ B -> X blue-violet 391.4 / 427.8 nm (about 60 ns).
//   Collisional quenching uses effective rate coefficients chosen so the layers appear at the typical heights (not fits to laboratory values).
export const CM1_EV = 1.239842e-4;                                                        // eV per cm^-1
export const O_LEVELS = [{ name: '3P', E: 0 }, { name: '1D', E: 15867.862 * CM1_EV }, { name: '1S', E: 33792.583 * CM1_EV }];   // eV above the ground state
export const N2_LEVELS = [{ name: 'X', E: 0 }, { name: 'A', E: 6.17 }, { name: 'B', E: 7.35 }, { name: 'C', E: 11.03 }];
export const N2P_LEVELS = [{ name: 'X', E: 15.58 }, { name: 'B', E: 18.75 }];            // N2+ (eV above neutral N2 ground state)
export const airNm = (eV) => 1239.842 / eV / 1.000277;                                      // wavelength in air (nm) of a photon of energy eV
export const LINES = { green: airNm(O_LEVELS[2].E - O_LEVELS[1].E), red: airNm(O_LEVELS[1].E), violet: 391.4, blue: 427.8 };
export const LIFETIME = { S: 0.74, D: 110, B: 6.5e-8 };                                   // seconds (radiative)
const Z = [90, 100, 120, 150, 200, 250, 300, 400, 600], RHO = [3.1e-6, 5.6e-7, 2.2e-8, 2.0e-9, 2.5e-10, 7.1e-11, 2.0e-11, 3e-12, 1e-13];   // kg m^-3
const FO = [0.02, 0.06, 0.25, 0.5, 0.7, 0.8, 0.88, 0.93, 0.97], MBAR = [28.9, 28.5, 26.2, 23.2, 21.0, 19.5, 18.0, 16.5, 16.1];
const interp = (tab, z, log) => { const zz = Math.max(Z[0], Math.min(Z[Z.length - 1], z)); let i = 0; while (i < Z.length - 2 && zz > Z[i + 1]) i++; const f = (zz - Z[i]) / (Z[i + 1] - Z[i]); return log ? Math.exp(Math.log(tab[i]) + (Math.log(tab[i + 1]) - Math.log(tab[i])) * f) : tab[i] + (tab[i + 1] - tab[i]) * f; };
export const density = (z) => interp(RHO, z, true);                                       // kg m^-3
export const fracO = (z) => interp(FO, z, false);
export const numberDensity = (z) => density(z) / (interp(MBAR, z, false) * 1.6605e-27);   // m^-3
export const molecularDensity = (z) => numberDensity(z) * (1 - fracO(z));
// column mass above altitude z (km), kg m^-2 (trapezoid in 0.5 km steps up to 600 km)
const COL = (() => { const zs = [], c = [0]; let acc = 0; for (let z = 600; z >= 80; z -= 0.5) { acc += 0.5e3 * (density(z) + density(z - 0.5)) / 2; zs.push(z - 0.5); c.push(acc); } return { zs, c }; })();
export const column = (z) => { const k = (600 - z) / 0.5, i = Math.max(0, Math.min(COL.c.length - 2, Math.floor(k))); return COL.c[i] + (COL.c[i + 1] - COL.c[i]) * (k - i); };
export const range = (E) => 4.57e-5 * E ** 1.75;                                          // Gruen range, kg m^-2, E in keV (= 4.57e-6 g cm^-2 keV^-1.75)
export const lambda = (s) => (s <= 0 || s >= 1 ? 0 : 12 * s * (1 - s) ** 2);
export const deposition = (z, E) => lambda(column(z) / range(E)) * density(z) / range(E);   // fraction of the energy deposited per metre of altitude
export const peakHeight = (E) => { let b = 0, bz = 80; for (let z = 80; z <= 400; z += 0.5) { const d = deposition(z, E); if (d > b) { b = d; bz = z; } } return bz; };
export const K = { D: 2.3e-17, S: 1.6e-19 };                                              // effective quenching, m^3 s^-1 (by N2 + O2)
export const A = { D: 1 / LIFETIME.D, S: 0.9 / LIFETIME.S };
export const effD = (z) => A.D / (A.D + K.D * molecularDensity(z));
export const effS = (z) => A.S / (A.S + K.S * molecularDensity(z));
export const shareO = (z) => (0.6 * fracO(z)) / (0.6 * fracO(z) + (1 - fracO(z)));      // rough share of the energy that goes into atomic oxygen
const Y = { S: 0.0030, D: 0.0040, B: 0.0007 };                                            // photons per eV deposited (calibrated to typical ratios)
// emission rate per metre of altitude at height z (km) for a unit incident energy flux of electrons of energy E (keV)
export function emission(z, E) {
  const q = deposition(z, E), pS = Y.S * shareO(z) * q, pD = Y.D * shareO(z) * q + pS * effS(z), g = pS * effS(z);
  return { green: g, red: pD * effD(z), violet: Y.B * 0.35 * (1 - shareO(z)) * q, blue: Y.B * (1 - shareO(z)) * q };
}
export const EMISSION_NM = { green: LINES.green, red: LINES.red, blue: LINES.blue, violet: LINES.violet };
export function profile(E, zs) { return zs.map((z) => ({ z, ...emission(z, E) })); }
export const integrate = (E, z0 = 80, z1 = 500, dz = 1) => { const s = { green: 0, red: 0, blue: 0, violet: 0 }; for (let z = z0; z < z1; z += dz) { const e = emission(z + dz / 2, E); for (const k of Object.keys(s)) s[k] += e[k] * dz; } return s; };
export const peak = (E, key, z0 = 80, z1 = 500) => { let b = -1, bz = z0; for (let z = z0; z <= z1; z += 0.5) { const e = emission(z, E)[key]; if (e > b) { b = e; bz = z; } } return bz; };
// half-way heights: where the radiative rate equals the collisional rate
export const crossing = (key) => { for (let z = 80; z <= 500; z += 0.5) { const r = key === 'D' ? K.D * molecularDensity(z) / A.D : K.S * molecularDensity(z) / A.S; if (r < 1) return z; } return NaN; };
