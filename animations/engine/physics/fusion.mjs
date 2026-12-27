// physics/fusion: energy of light nuclei, the Sun, and why fusion needs heat. Energies in MeV or keV as named, the rest SI.
//   M, per(name), gain(before, after)     atomic masses (u); binding energy for one nucleon; energy set free (MeV)
//   HELIUM                                 four hydrogen atoms into one of helium: missing mass, its share, MeV
//   lifetimes()                            how many years the Sun could shine by burning coal (oxygen from outside; coalOwn: oxygen from the Sun itself), by shrinking and by fusion
//   sunRates()                             hydrogen used and mass lost in a second (kg)
//   hill(r), thermal(T), turning(E)        electric energy of two protons (MeV, r in fm); mean energy 3/2 kT (keV); closest distance (fm) for an energy in keV
//   passes(E), pairs(E, T), window(T)      chance to tunnel through the hill (Gamow), share of pairs with this energy, and the most useful energy (keV)
//   perKg()                                energy of one kilogram of deuterium and tritium
const U = 931.49410, H = 1.00782503, N = 1.00866492;
export const M = { 'H-1': [1, 1, H], 'H-2': [1, 2, 2.01410178], 'H-3': [1, 3, 3.01604928], 'He-3': [2, 3, 3.01602932], 'He-4': [2, 4, 4.00260325], 'Li-7': [3, 7, 7.01600344], 'C-12': [6, 12, 12], 'O-16': [8, 16, 15.99491462], 'Fe-56': [26, 56, 55.93493633], 'Kr-92': [36, 92, 91.926156], 'Sn-120': [50, 120, 119.902202], 'Ba-141': [56, 141, 140.914411], 'U-235': [92, 235, 235.0439282], n: [0, 1, N] };
export const per = q => { const [Z, A, m] = M[q]; return ((Z * H + (A - Z) * N - m) * U) / A; };
export const gain = (a, b) => (a.reduce((s, q) => s + M[q][2], 0) - b.reduce((s, q) => s + M[q][2], 0)) * U;
export const HELIUM = { before: 4 * H, after: M['He-4'][2], lost: 4 * H - M['He-4'][2], share: 1 - M['He-4'][2] / (4 * H), MeV: gain(['H-1', 'H-1', 'H-1', 'H-1'], ['He-4']) }, DT = gain(['H-2', 'H-3'], ['He-4', 'n']);
export const SUN = { L: 3.828e26, M: 1.9885e30, R: 6.957e8, T: 1.57e7, density: 276.5, age: 4.6e9 }, YEAR = 3.156e7, C = 299792458, GRAV = 6.6743e-11, COAL = 3e7;
export const lifetimes = (s = SUN) => ({ coal: (s.M * COAL) / s.L / YEAR, coalOwn: (s.M * COAL) / (1 + 32 / 12) / s.L / YEAR, shrink: (GRAV * s.M ** 2) / s.R / s.L / YEAR, fusion: (0.1 * s.M * HELIUM.share * C * C) / s.L / YEAR });
export const sunRates = (s = SUN) => ({ lost: s.L / C ** 2, hydrogen: s.L / C ** 2 / HELIUM.share });
export const hill = r => 1.44 / r, KB = 8.617333e-8, thermal = T => 1.5 * KB * T, turning = E => 1440 / E, TOUCH = 2;   // KB: keV/K
export const GAMOW = 493, passes = E => Math.exp(-Math.sqrt(GAMOW / E)), pairs = (E, T = SUN.T) => Math.exp(-E / (KB * T)), window = (T = SUN.T) => ((Math.sqrt(GAMOW) * KB * T) / 2) ** (2 / 3);
export const perKg = () => (DT * 1e6 * 1.602177e-19) / ((M['H-2'][2] + M['H-3'][2]) * 1.660539e-27);
export const POWER = [['sun', SUN.density], ['person', 100 / 0.07], ['iter', 500e6 / 840]];   // W in a cubic metre
