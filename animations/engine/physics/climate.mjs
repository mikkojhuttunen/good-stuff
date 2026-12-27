// climate: the simplest energy balance of a planet. Fluxes in W/m^2 averaged over the whole surface, temperatures in kelvin. Pure; no drawing.
//   absorbed(), radiated(T), balanceT(flux)      S (1 - albedo) / 4 = sigma T^4
//   oneLayer(eps) -> { Ts, Ta, up, through, layer }   one layer of air that takes the share eps of the infrared and lets sunlight through
//   planck(lambda, T)                            spectral radiance (relative units), lambda in micrometres;  wien(T) peak in micrometres
//   share(T, a, b)                               share of black-body radiation between two wavelengths (micrometres)
//   forcing(C, C0)                               5.35 ln(C / C0), carbon dioxide (Myhre et al. 1998)
//   respond({ F, feedback, water, years })       warming of a layer of water (m) after a sudden forcing: F / feedback (1 - e^(-t/tau))
export const SIGMA = 5.670374e-8, S0 = 1361, ALBEDO = 0.3, LAPSE = 6.5, ZERO = 273.15;
export const absorbed = (S = S0, A = ALBEDO) => (S * (1 - A)) / 4, radiated = T => SIGMA * T ** 4, balanceT = q => (q / SIGMA) ** 0.25;
export function oneLayer(eps, q = absorbed()) { const Ts = balanceT(q / (1 - eps / 2)), Ta = Ts / 2 ** 0.25, up = radiated(Ts); return { Ts, Ta, up, through: (1 - eps) * up, layer: eps * radiated(Ta) }; }
export const epsFor = (Ts, q = absorbed()) => 2 * (1 - q / radiated(Ts));
export const planck = (l, T) => 1 / (l ** 5 * Math.expm1(14387.77 / (l * T))), wien = T => 2897.77 / T;
export function share(T, a, b, n = 2000) { const F = (u, v) => { const p = Math.log(u), h = (Math.log(v) - p) / n; let s = 0; for (let i = 0; i < n; i++) { const l = Math.exp(p + h * (i + 0.5)); s += planck(l, T) * l * h; } return s; }; return F(a, b) / F(0.05 * wien(T), 200 * wien(T)); }
export const forcing = (C, C0 = 280) => 5.35 * Math.log(C / C0), YEAR = 3.156e7;
export const planckFeedback = (T = balanceT(absorbed())) => 4 * SIGMA * T ** 3;
export const respond = ({ F, feedback = planckFeedback(), water = 100, years }) => (years <= 0 ? 0 : (F / feedback) * (1 - Math.exp((-years * YEAR * feedback) / (4.19e6 * water))));
