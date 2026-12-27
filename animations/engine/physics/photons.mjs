// photons: photon energy and wavelength, and the levels of an atom with one electron. Energies in eV, wavelengths in nm (vacuum). Pure; no drawing.
//   photonEnergy(nm), wavelength(eV)      E = hc / lambda
//   level(n, Z)                           E = -Ry Z^2 / n^2, zero for a free electron; reduced mass of hydrogen (Z = 1) and helium-4 (Z = 2) included
//   jump(a, b, Z) -> { E, nm }            photon of a jump between levels a and b (E > 0 for either order)
//   take(E) -> { kind, n, rest }          what a hydrogen atom in its ground state does with a photon: 'taken' | 'passes' | 'freed'
//   HELIUM                                measured strong lines of neutral helium (nm, air; NIST Handbook of Basic Atomic Spectroscopic Data)
export const HC = 1239.84198, NUCLEUS = { 1: 1836.15267, 2: 7294.3 }, ry = Z => 13.605693 / (1 + 1 / (NUCLEUS[Z] || 1e9)), RY = ry(1), HELIUM = [447.15, 471.31, 492.19, 501.57, 587.56, 667.82];
export const photonEnergy = nm => HC / nm, wavelength = eV => HC / eV, level = (n, Z = 1) => (-ry(Z) * Z * Z) / (n * n);
export const jump = (a, b, Z = 1) => { const E = Math.abs(level(a, Z) - level(b, Z)); return { E, nm: wavelength(E) }; };
export function take(E, tol = 0.02) { if (E >= RY) return { kind: 'freed', rest: E - RY }; for (let n = 2; n < 12; n++) if (Math.abs(jump(1, n).E - E) < tol) return { kind: 'taken', n, rest: 0 }; return { kind: 'passes', rest: E }; }
