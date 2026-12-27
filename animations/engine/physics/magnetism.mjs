// physics/magnetism: where magnetism comes from. Fields of wires and coils added to the Earth's field, domains, a motor, and the atoms of iron. SI units. Exact fields of loops and magnets are in magnetics.mjs.
import { MU0, loopB, wireB } from './magnetics.mjs';
export const EARTH = 15e-6;                                                                                    // horizontal field in southern Finland (T)
// Long straight wires that run through the page: [{ x, y, I }], I > 0 out of the page. Field [Bx, By] at a point.
export const wiresB = (wires, [x, y]) => wires.reduce(([a, b], w) => { const dx = x - w.x, dy = y - w.y, c = (MU0 * w.I) / (2 * Math.PI * (dx * dx + dy * dy)); return [a - c * dy, b + c * dx]; }, [0, 0]);
export const flux = (wires, [x, y]) => -wires.reduce((s, w) => s + w.I * Math.log(Math.hypot(x - w.x, y - w.y)), 0);   // constant along a field line
export const compassAngle = ([bx, by]) => (Math.atan2(by, bx) * 180) / Math.PI;                                // degrees, counterclockwise from the right
export const distanceOf = (I, B) => (MU0 * I) / (2 * Math.PI * B);
// Coil of n equal loops on a length L: field in the plane of the axis, [along the axis, away from it].
export const coilB = ({ n, a, L, I }) => (z, r) => { let bz = 0, br = 0; for (let i = 0; i < n; i++) { const z0 = n > 1 ? L * (i / (n - 1) - 0.5) : 0, q = loopB(I, a, Math.abs(r), z - z0); br += q[0] * (r < 0 ? -1 : 1); bz += q[1]; } return [bz, br]; };
export const longCoil = (N, I, l) => (MU0 * N * I) / l;
// Closed field lines of a coil that is symmetric about z = 0: started in the middle at the given radii, followed to the other side, mirrored.
export function closedLines(B, radii, { step, zMax, rMax }) {
  return radii.map(r0 => { let p = [0, r0]; const pts = [p], dir = q => { const [a, b] = B(...q), l = Math.hypot(a, b); return [a / l, b / l]; };
    for (let i = 0; i < 6000; i++) { const k1 = dir(p), k2 = dir([p[0] + (step / 2) * k1[0], p[1] + (step / 2) * k1[1]]), n = [p[0] + step * k2[0], p[1] + step * k2[1]]; if (n[0] < 0 && i > 5) { pts.push([0, p[1]]); return { closed: true, pts: [...pts, ...pts.slice(0, -1).reverse().map(([z, r]) => [-z, r])] }; } p = n; pts.push(p); if (Math.abs(p[0]) > zMax || Math.abs(p[1]) > rMax) break; }
    return { closed: false, pts: [...pts.slice(1).reverse().map(([z, r]) => [-z, r]), ...pts] }; });
}
// Iron rod in a coil: a long ellipsoid with the ratio of length to thickness m. The field in the rod grows at most by 1 / N times.
export const demag = m => (Math.log(m + Math.sqrt(m * m - 1)) * (m / Math.sqrt(m * m - 1)) - 1) / (m * m - 1), rodGain = (m, mur = 5000) => mur / (1 + demag(m) * (mur - 1));
// Domains: each has its own direction and turns when the field passes its threshold (0 to 1). keep: share that stays turned when the field is gone.
export function domains(n, g) { const D = Array.from({ length: n }, (_, i) => ({ at: 0.12 + 0.8 * g(), turn: 0, i })), dirs = Array.from({ length: n }, (_, i) => (i % 8) * 45); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [dirs[i], dirs[j]] = [dirs[j], dirs[i]]; } return D.map((d, i) => ({ ...d, turn: dirs[i] > 180 ? dirs[i] - 360 : dirs[i], hold: g() })); }
export const facing = (d, h, soft = 0.16) => { const u = Math.max(0, Math.min(1, (h - d.at) / soft + 0.5)); return d.turn * (1 - u * u * (3 - 2 * u)); };
export const magnetisation = angles => angles.reduce((s, a) => s + Math.cos((a * Math.PI) / 180), 0) / angles.length;
export const CURIE = 770;                                                                                      // iron, degrees Celsius
// Motor: a loop between flat poles. a: turn from the position where the plane of the loop lies along the field. commutator: the current turns round twice in a turn.
export const MOTOR = { N: 100, B: 0.1, I: 2, side: 0.05 }, torqueMax = ({ N, B, I, side } = MOTOR) => N * B * I * side * side, sideForce = ({ N, B, I, side } = MOTOR) => N * B * I * side;
export const torque = (a, commutator = true, m = MOTOR) => torqueMax(m) * (commutator ? Math.abs(Math.cos(a)) : Math.cos(a));
export const threeLoops = a => [0, 1, 2].reduce((s, i) => s + Math.abs(Math.cos(a + (i * Math.PI) / 3)), 0) / 2;   // largest = 1
// Iron: magnetic moment of an atom in Bohr magnetons, density and molar mass. All atoms the same way: magnetisation (A/m) and field (T).
export const IRON = { moment: 2.22, rho: 7874, M: 0.055845 }, MUB = 9.274e-24, atoms = ({ rho, M } = IRON) => (rho / M) * 6.02214e23, saturation = (m = IRON) => m.moment * MUB * atoms(m), saturationB = (m = IRON) => MU0 * saturation(m);
export { wireB };
