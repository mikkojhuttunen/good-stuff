// Airglow: the faint light of the night sky from chemistry in the upper atmosphere, and how it looks from the ground.
//   Emission layers (Chapman-like, Gaussian in height): OH Meinel bands (H + O3 -> OH* + O2, about 87 km), the sodium D lines (Na + O3 -> NaO + O, NaO + O -> Na* + O2, about 90 km),
//   the O2 atmospheric band at 762 nm (about 94 km), the green oxygen line 557.7 nm (Barth: O + O + O, about 97 km) and the red oxygen line 630.0 nm (O2+ + e -> O(1D) + O, about 250 km).
//   The sky seen from the ground: the Van Rhijn effect (a thin shell seen at a low elevation has a longer path: 1 / sqrt(1 - (R cos e / (R + h))^2)) against the extinction of the lower air (Kasten-Young air mass,
//   Rayleigh and aerosol optical depth); the layer is brightest at 5 to 15 degrees up. OH band origins from the vibrational constants of the OH ground state. Zenith intensities are typical orders of magnitude (Rayleigh), not a model.
import { rayleighTau, aerosolTau } from './optics/skycolour.mjs';
export const RE = 6371, D = Math.PI / 180;
export const LAYERS = [
  { key: 'oh', name: 'OH', h: 87, fwhm: 8, colour: '#8B1A1A' }, { key: 'na', name: 'Na', h: 90, fwhm: 10, colour: '#E58A00' }, { key: 'o2', name: 'O₂', h: 94, fwhm: 9, colour: '#A0522D' },
  { key: 'o1s', name: 'O(¹S)', h: 97, fwhm: 9, colour: '#1FA64A' }, { key: 'o1d', name: 'O(¹D)', h: 250, fwhm: 70, colour: '#D62F2F' },
];
export const profile = (key, z) => { const L = LAYERS.find((l) => l.key === key); return Math.exp(-4 * Math.LN2 * ((z - L.h) / L.fwhm) ** 2); };
export const vanRhijn = (el, h = 90) => { const c = (RE * Math.cos(el * D)) / (RE + h); return 1 / Math.sqrt(1 - c * c); };
export const airMass = (el) => 1 / (Math.sin(el * D) + 0.50572 * (el + 6.07995) ** -1.6364);
export const tauZenith = (nm) => rayleighTau(nm) + aerosolTau(nm, 0.06);
export const transmission = (el, nm) => Math.exp(-tauZenith(nm) * airMass(el));
// the brightness at elevation el relative to the zenith, for a layer at height h and wavelength nm
export const observed = (el, h = 90, nm = 557.7) => (vanRhijn(el, h) * transmission(el, nm)) / (vanRhijn(90, h) * transmission(90, nm));
export function peakElevation(h = 90, nm = 557.7) { let b = -1, be = 90; for (let e = 1; e <= 90; e += 0.25) { const v = observed(e, h, nm); if (v > b) { b = v; be = e; } } return be; }
// OH ground-state vibrational constants (cm^-1): the Meinel bands are the vibration-rotation transitions v' -> v''
export const OH = { we: 3737.76, wexe: 84.881 };
export const Gv = (v) => OH.we * (v + 0.5) - OH.wexe * (v + 0.5) ** 2;
export const ohBandNm = (v1, v2) => 1e7 / (Gv(v1) - Gv(v2)) / 1.000277;
// typical zenith intensities (Rayleigh, order of magnitude)
export const LINES = [
  { nm: 557.7, R: 250, key: 'o1s', label: 'O 557.7' }, { nm: 589.3, R: 30, key: 'na', label: 'Na 589' }, { nm: 630.0, R: 100, key: 'o1d', label: 'O 630.0' }, { nm: 636.4, R: 33, key: 'o1d', label: 'O 636.4' },
  { nm: 762, R: 6000, key: 'o2', label: 'O₂ 762' }, { nm: ohBandNm(8, 3), R: 12000, key: 'oh', label: 'OH (8-3)' }, { nm: ohBandNm(9, 4), R: 15000, key: 'oh', label: 'OH (9-4)' }, { nm: ohBandNm(6, 2), R: 30000, key: 'oh', label: 'OH (6-2)' },
];
// CIE scotopic luminous efficiency V'(lambda) (tabulated every 10 nm from 380 to 680)
const VS = [0.000589, 0.002209, 0.00929, 0.03484, 0.0966, 0.1998, 0.328, 0.455, 0.567, 0.676, 0.793, 0.904, 0.982, 0.997, 0.935, 0.811, 0.65, 0.481, 0.328, 0.207, 0.121, 0.0655, 0.0332, 0.0159, 0.00737, 0.00334, 0.00148, 0.00066, 0.00031, 0.00015, 0.00007];
export const scotopic = (nm) => { if (nm < 380 || nm >= 680) return nm >= 680 ? 0.00007 * Math.exp(-(nm - 680) / 15) : 0; const x = (nm - 380) / 10, i = Math.min(VS.length - 2, Math.floor(x)); const a = VS[i], b = VS[i + 1]; return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * (x - i)); };
