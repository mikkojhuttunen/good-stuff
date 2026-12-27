// physics/engines: how much of heat can become work, heat pumps, a plant that makes electricity and district heat, and stores of hot water. Temperatures in degrees Celsius outside, kelvin inside.
import { rng } from './stochastic.mjs';
export const K = c => c + 273.15, carnot = (hot, cold) => 1 - K(cold) / K(hot);                                  // largest share of heat that can become work
export const bestPower = (hot, cold) => 1 - Math.sqrt(K(cold) / K(hot));                                       // share at the largest power (Novikov, Curzon and Ahlborn)
export function hurried(eta, hot, cold) { const T1 = K(hot), T2 = K(cold), Th = (T1 + T2 / (1 - eta)) / 2; return { Th, Tc: (1 - eta) * Th, heat: T1 - Th, power: eta * (T1 - Th) }; }   // an ideal engine between two walls that conduct equally well; power in units of the conductance
export const GAP = 5, realPump = (cold, hot) => PUMP * pumpLimit(cold - GAP, hot + GAP);                      // heat exchangers need a difference of about 5 degrees on both sides
export const pumpLimit = (cold, hot) => K(hot) / (K(hot) - K(cold));                                           // heat for one unit of work
export const PUMP = 0.6, PLANT = { steam: 540, sea: 30, homes: 90, boiler: 0.9, share: 0.72 };                // share of the ideal that is reached: rounded, typical values
export function plant(cold, p = PLANT) { const power = p.boiler * p.share * carnot(p.steam, cold); return { power, chimney: 1 - p.boiler, rest: p.boiler - power, ofSteam: power / p.boiler }; }   // of one unit of fuel; ofSteam: share of the heat that the steam takes
export const STORE = { volume: 1.1e6, top: 140, E: 90e9 * 3600, boilers: 120e6, rho: 955, c: 4220 }, drop = S => S.E / (S.volume * S.rho * S.c), filling = S => S.E / S.boilers / 86400;   // the rock store Varanto; density and heat capacity of water at about 105 degrees
export const coolingDays = (side, U = 0.4) => (1000 * 4186 * side) / (6 * U) / 86400;                          // time in which the difference of temperature of a cube of water falls to 1/e; U: W/(m^2 K), about 10 cm of insulation
export const DISTRICT = { year: 34.5, electric: 2.58 };                                                        // TWh, Finland 2025, advance figures of Energiateollisuus
export function scatter({ side = 6, r = 0.32, gap = 0.9, w = 12, h = 7.5, v = 3, tEnd = 14, dt = 0.004, every = 5, seed = 24, jitter = 0.24 } = {}) {   // discs that move together until they meet the wall
  const g = rng(seed), n = side * side, X = [], V = []; for (let i = 0; i < n; i++) { X.push([1 + gap * (i % side) + jitter * (g() - 0.5), 1.4 + gap * Math.floor(i / side) + jitter * (g() - 0.5)]); V.push([v, 0]); }
  const frames = [], common = [], total = 0.5 * n * v * v; for (let s = 0; s * dt <= tEnd; s++) {
    if (s % every === 0) { frames.push(X.map(p => [...p])); const a = [0, 1].map(j => V.reduce((q, u) => q + u[j], 0) / n); common.push((0.5 * n * (a[0] ** 2 + a[1] ** 2)) / total); }
    for (let i = 0; i < n; i++) for (const j of [0, 1]) { X[i][j] += V[i][j] * dt; const L = j ? h : w; if (X[i][j] < r && V[i][j] < 0) V[i][j] *= -1; if (X[i][j] > L - r && V[i][j] > 0) V[i][j] *= -1; }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const dx = X[j][0] - X[i][0], dy = X[j][1] - X[i][1], d2 = dx * dx + dy * dy; if (d2 > 4 * r * r) continue; const q = ((V[j][0] - V[i][0]) * dx + (V[j][1] - V[i][1]) * dy) / d2; if (q < 0) { V[i][0] += q * dx; V[i][1] += q * dy; V[j][0] -= q * dx; V[j][1] -= q * dy; } }
  }
  return { frames, common, step: dt * every, energy: (0.5 * V.reduce((q, u) => q + u[0] ** 2 + u[1] ** 2, 0)) / total, n, r, w, h };
}
