// grid: a generator tied to a strong grid, the frequency of a whole power system after a loss, and power with a phase shift. Pure; no drawing.
//   swing({ pm, d0, w0, pmax, H, D, tEnd })   angle of the rotor against the grid: d'' = (pi f0 / H)(pm(t) - pmax sin d) - D d'. pm, pmax in shares of the rating. at(t) -> { d, w } (rad, rad/s)
//   trip({ E, dP, fast })                     frequency after losing dP megawatts: 2 E / f0 f' = -dP + reserve + load relief + fast support. E in GWs. at(t) -> { f, reserve }, low: lowest frequency, slope: Hz/s at the start
//   ac(phi)                                   u, i and p = ui of one period with the current behind by phi: mean power cos(phi) of the largest
//   FINLAND                                   public figures of the Finnish system with their sources in the README of the scene `power-grid`
import { integrate, at } from './ode.mjs';
export const F0 = 50, TAU = 2 * Math.PI;
export function swing({ pm, d0 = 0, w0 = 0, pmax = 1.8, H = 6, D = 1.4, tEnd = 12 }) { const sol = integrate((t, [d, w]) => [w, ((Math.PI * F0) / H) * (pm(t) - pmax * Math.sin(d)) - D * w], [d0, w0], { tEnd, dt: 0.002 }); return { at: t => { const [d, w] = at(sol, t); return { d, w }; } }; }
// Reserve: 1450 MW fully on at 49.5 Hz, starting below 49.9 Hz, following with a delay of tau seconds. Load relief 300 MW per Hz. fast: megawatts switched on fully within 0.7 s once the frequency is below 49.7 Hz.
export function trip({ E, dP = 1300, fast = 0, tau = 4, tEnd = 30 }) {
  let on = null; const want = f => 1450 * Math.max(0, Math.min(1, (49.9 - f) / 0.4)), dt = 0.005, ys = [[F0, 0]]; let f = F0, r = 0;
  for (let i = 0; i < tEnd / dt; i++) { const t = i * dt; if (on === null && f < 49.7) on = t; const q = fast && on !== null ? fast * Math.min(1, (t - on) / 0.7) : 0, df = (F0 / (2 * E * 1000)) * (-dP + r + q + 300 * (F0 - f)); r += (dt * (want(f) - r)) / tau; f += df * dt; ys.push([f, r]); }
  const sol = { dt, t0: 0, ys }; return { at: t => { const [a, b] = at(sol, t); return { f: a, reserve: b }; }, low: Math.min(...ys.map(y => y[0])), slope: (dP * F0) / (2 * E * 1000) };
}
export const ac = phi => ({ u: a => Math.sin(a), i: a => Math.sin(a - phi), p: a => Math.sin(a) * Math.sin(a - phi) * 2, mean: Math.cos(phi) });
export const FINLAND = { peak: 15553, wind: 9433, turbines: 2002, new2025: { mw: 1023, turbines: 158 }, piiparinmaki: [[13, 4.2], [28, 5.6]], windYear: 0.279 * 79, ol3: 1600, ol3Loss: 1300, energy: [120, 280], normal: [49.9, 50.1], floor: 49.0, fast: 300 };
