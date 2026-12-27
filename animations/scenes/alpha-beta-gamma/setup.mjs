// Americium-241 (alpha, 5.49 MeV), a beta of 1 MeV and the gamma rays of caesium-137 (0.662 MeV); X-rays of 60 keV.
export const ALPHA = 5.49, BETA = 1, LEAD = [1, 5], AL = 0.5, HAND = 2, BONE = 1, MA = 3727.38, ME = 0.511, C = 299792;
export const speed = (E, m) => C * Math.sqrt(1 - 1 / (1 + E / m) ** 2), round = v => { const d = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / d) * d; }, sep = v => String(Math.round(v)).replace(/(\d)(?=(\d{3})+$)/g, '$1 ');
