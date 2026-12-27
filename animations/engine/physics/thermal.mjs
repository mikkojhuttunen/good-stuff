// physics/thermal: light of a hot black body. Wavelengths in micrometres, temperatures in kelvin, power in W/m^2. The balance of a planet is in climate.mjs.
import { SIGMA, share, wien } from './climate.mjs';
import { LAMBDAS, SUN0, chroma } from './optics/skycolour.mjs';
export { share, wien };
export const C1 = 3.741772e8, C2 = 14387.77, ZERO = 273.15, KB = 8.617333e-5;
export const spectral = (l, T) => C1 / (l ** 5 * Math.expm1(C2 / (l * T)));                      // W/m^2 for each micrometre
export const classical = (l, T) => (C1 * T) / (C2 * l ** 4);                                     // the same without quanta (Rayleigh and Jeans)
export const total = T => SIGMA * T ** 4;
export const visible = T => share(T, 0.4, 0.7);
export const photon = l => 1.239842 / l;                                                         // energy of one photon, eV
export const colour = T => { const v = LAMBDAS.map(nm => spectral(nm / 1000, T)), m = Math.max(...SUN0) / Math.max(...v); return chroma(v.map(q => q * m)); };                     // colour of the light, scaled to full brightness; light of 5778 K is white
export const exchange = ({ T, Tw, A, e = 1 }) => ({ out: e * A * total(T), in: e * A * total(Tw), net: e * A * (total(T) - total(Tw)) });
// What a thermal camera shows for a surface of emissivity e at T that mirrors surroundings of Tw.
export const seen = ({ T, Tw, e }) => ((e * total(T) + (1 - e) * total(Tw)) / SIGMA) ** 0.25;
