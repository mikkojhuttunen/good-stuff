// The N2 first positive system (B 3Pi_g -> A 3Sigma_u+): the red-pink bands of the lower border of the aurora, and the survival of the radiating states against collisions.
//   Band positions from the vibrational constants (cm^-1): G(v) = we (v + 1/2) - wexe (v + 1/2)^2, band origin = Te(B) - Te(A) + G'(v') - G''(v'').
//   Band strengths from displaced harmonic oscillators: the Franck-Condon factors between the vibrational levels of B and A (Huang-Rhys factor S from the bond-length change),
//   and the vibrational population of B after electron impact on N2 X(v = 0) (Poisson, the same model with the larger shift). Photon rates go as nu^3 q. Approximate.
import { airNm, LINES } from './aurora.mjs';
import { cmf } from './optics/skycolour.mjs';
export const B_STATE = { Te: 59619.1, we: 1733.39, wexe: 14.122 }, A_STATE = { Te: 50203.6, we: 1460.64, wexe: 13.775 };
export const G = (s, v) => s.we * (v + 0.5) - s.wexe * (v + 0.5) ** 2;
export const bandOrigin = (v1, v2) => B_STATE.Te - A_STATE.Te + G(B_STATE, v1) - G(A_STATE, v2);       // cm^-1
export const bandNm = (v1, v2) => airNm(bandOrigin(v1, v2) * 1.239842e-4);                           // wavelength in air (nm)
const fact = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
const laguerre = (n, a, x) => { let s = 0; for (let i = 0; i <= n; i++) s += (((-1) ** i) * fact(n + a)) / (fact(n - i) * fact(a + i) * fact(i)) * x ** i; return s; };
// Franck-Condon factor between level n of one oscillator and level m of another displaced by Huang-Rhys factor S (equal frequencies)
export const franckCondon = (n, m, S) => { const hi = Math.max(n, m), lo = Math.min(n, m), d = hi - lo; return (fact(lo) / fact(hi)) * S ** d * Math.exp(-S) * laguerre(lo, d, S) ** 2; };
export const S_BA = 0.91, S_XB = 3.25;
export const populationB = (v) => Math.exp(-S_XB) * S_XB ** v / fact(v);                              // after electron impact on N2 X(v = 0)
export const VMAX = 14;
// the bands with relative photon rates: [{ v1, v2, nm, rate }], Delta v = v1 - v2 from 1 to 5, normalised to the strongest band
export function bands(minNm = 500, maxNm = 1100) {
  const out = []; for (let v1 = 0; v1 <= VMAX; v1++) for (let v2 = 0; v2 <= VMAX; v2++) { const dv = v1 - v2; if (dv < 1 || dv > 6) continue; const nm = bandNm(v1, v2); if (nm < minNm || nm > maxNm) continue; out.push({ v1, v2, dv, nm, rate: populationB(v1) * franckCondon(v1, v2, S_BA) * (1e7 / nm) ** 3 }); }
  const m = Math.max(...out.map((b) => b.rate)); out.forEach((b) => { b.rate /= m; }); return out.sort((a, b) => a.nm - b.nm);
}
const toLin = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.2040 * Y + 1.0570 * Z];
// colour (linear sRGB, normalised to a maximum of 1) of a set of lines [{ nm, w }]
export function mixColour(lines) { let X = 0, Y = 0, Z = 0; for (const { nm, w } of lines) { const c = cmf(nm); X += w * c[0]; Y += w * c[1]; Z += w * c[2]; } const l = toLin([X, Y, Z]).map((v) => Math.max(0, v)), m = Math.max(...l, 1e-12); return l.map((v) => v / m); }
export const hex = (rgb) => '#' + rgb.map((v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('');
export const pinkColour = () => mixColour(bands(540, 900).map((b) => ({ nm: b.nm, w: b.rate })));
// survival of the radiating state against collisions with N2 (effective rate coefficients, m^3 s^-1; B 3Pi_g lifetime 8 microseconds)
export const TAU_B = 8e-6, K_B = 1e-17;
import { molecularDensity, effS, effD } from './aurora.mjs';
export const effB = (z) => 1 / (1 + K_B * molecularDensity(z) * TAU_B);
export { effS, effD };
// where the survival crosses one half: the quenching height of each state
export const half = (f) => { for (let z = 40; z <= 400; z += 0.25) if (f(z) > 0.5) return z; return NaN; };
export { LINES };
import { deposition, shareO, peakHeight, density } from './aurora.mjs';
import { emission as emission4 } from './aurora.mjs';
export const Y_P = 0.0004;                  // photons of the whole first positive system per eV deposited into N2: calibrated so that the green line dominates the arc and the pink shows only on its lower fringe (not a measured yield)
export const visibleFraction = (() => { const b = bands(540, 1100), tot = b.reduce((s, x) => s + x.rate, 0), vis = b.filter((x) => x.nm <= 700).reduce((s, x) => s + x.rate, 0); return vis / tot; })();
// emission rates (photons per metre of altitude, for a unit incident energy flux) of the four lines of `aurora.mjs` and of the first positive system, which is not quenched at auroral heights
export function emission(z, E) { const q = deposition(z, E); return { ...emission4(z, E), pink: Y_P * (1 - shareO(z)) * q * effB(z) }; }
// height (km) of the lower edge of a profile: going down from the peak, where it falls below `frac` of the peak
export function lowerEdge(key, E, frac = 0.1, z0 = 70, z1 = 400) { let pk = 0, pz = z0; for (let z = z0; z <= z1; z += 0.5) { const v = emission(z, E)[key]; if (v > pk) { pk = v; pz = z; } } for (let z = pz; z >= z0; z -= 0.5) if (emission(z, E)[key] < frac * pk) return z; return z0; }
export function peakOf(key, E, z0 = 70, z1 = 400) { let pk = 0, pz = z0; for (let z = z0; z <= z1; z += 0.5) { const v = emission(z, E)[key]; if (v > pk) { pk = v; pz = z; } } return pz; }
// the highest height (below the green peak) where the first positive system is at least as bright as the green line: the pink fringe lies below it; NaN if it never is
export function crossover(E, z0 = 70, z1 = 400) { const pz = peakOf('green', E, z0, z1); for (let z = pz; z >= z0; z -= 0.5) { const e = emission(z, E); if (e.pink * visibleFraction >= e.green) return z; } return NaN; }
