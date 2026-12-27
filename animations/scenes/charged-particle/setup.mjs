// Numbers shared by the clips: a proton at 1000 km/s in 0.1 T. SI units; no drawing.
import { Q, MP, gyro, fly, cyclotron, gamma, magneticForce, norm, slip } from '../../engine/physics/lorentz.mjs';
export const V = 1e6, B = 0.1, G = gyro({ m: MP, q: Q, B, v: V }), F0 = norm(magneticForce({ q: Q, v: [V, 0, 0], B: [0, B, 0] }));   // m, s, N
export const turn = (v, b) => gyro({ m: MP, q: Q, B: b, v }), PITCH = [90, 60, 30].map(a => ({ a, ...gyro({ m: MP, q: Q, B, v: V, pitch: (a * Math.PI) / 180 }) }));
// Selector: 100 kV/m downwards, 0.1 T into the page; plates 20 cm long, 8 cm apart.
export const E0 = 1e5, LONG = 0.2, HALF = 0.04, SPEEDS = [0.8e6, 1e6, 1.2e6], DT = 5e-10, WALL = 0.23;
// Between the plates step by step, then straight on to the wall (or through the hole).
export const PATHS = SPEEDS.map(v => { const p = fly({ m: MP, q: Q, E: [0, -E0, 0], B: [0, 0, -B], v: [v, 0, 0], dt: DT, n: 700 }), i = p.findIndex(q => q.r[0] >= LONG), out = p.slice(0, i + 1).map(q => q.r), u = p[i].v; for (const end = Math.abs(p[i].r[1]) < 0.004 ? 0.245 : WALL; out.at(-1)[0] < end;) out.push(out.at(-1).map((x, j) => x + u[j] * DT)); return out; });
// Cyclotron: 1 T, 125 kV at every crossing, eight crossings to 1 MeV.
export const RUN = cyclotron({ m: MP, q: Q, B: 1, U: 125e3, n: 8 }), late = (MeV, turns = 10) => 360 * turns * (1 - 1 / gamma(MP, MeV * 1e6 * Q)), slower = MeV => gamma(MP, MeV * 1e6 * Q);
// The spiral: x along the field (to the right), y up, z towards the viewer; a: angle turned. A proton at the top moves away from the viewer.
export const spiral = (g, a) => [(g.step * a) / (2 * Math.PI), g.r * Math.cos(a), -g.r * Math.sin(a)], SLIP = slip({ m: MP, q: Q, U: 125e3 });
export { Q, MP, fly };
