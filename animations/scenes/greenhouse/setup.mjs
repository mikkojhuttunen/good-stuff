// Numbers shared by the clips. No drawing here.
import { absorbed, radiated, balanceT, oneLayer, epsFor, forcing, respond, planckFeedback, LAPSE, ZERO, S0, ALBEDO } from '../../engine/physics/climate.mjs';
export const Q = absorbed(), MEAN = S0 / 4, BACK = MEAN * ALBEDO, TE = balanceT(Q), TS = 288.15, EPS = epsFor(TS), C = T => T - ZERO;
// The bare Earth warming from a cold start: the layer of water that warms is 100 m deep. T in kelvin after so many years.
const PATH = (() => { const out = [215], dt = 0.02; for (let i = 0; i < 1500; i++) { const T = out[i]; out.push(T + ((Q - radiated(T)) * dt * 3.156e7) / 4.19e8); } return out; })();
export const coldStart = years => PATH[Math.max(0, Math.min(1500, Math.round(years / 0.02)))];
export const F2 = forcing(560), layerAt = eps => oneLayer(eps);
// Doubled carbon dioxide: the level the radiation leaves from rises by `up` km, where the air is colder; then the whole air warms by `warm`.
export const H0 = (TS - TE) / LAPSE, DT = F2 / planckFeedback(), UP = DT / LAPSE, warm = years => respond({ F: F2, years }), leaving = years => Q - (years < 0 ? 0 : F2 - planckFeedback() * warm(years));
export { forcing, radiated };
