// lorentz: vectors in space and a charged particle in electric and magnetic fields. SI units. Pure; no drawing.
//   cross, dot3, norm, triple(a, b, c)           products of vectors [x, y, z]; triple = (a x b) . c
//   magneticForce({ q, v, B })                   q v x B (v and B are vectors)
//   gyro({ m, q, B, v, pitch })                  { r, T, step }: radius, period and advance along the field in one turn; pitch: angle between v and B
//   fly({ m, q, E, B, r, v, dt, n })             positions and velocities (Boris method, keeps the speed in a pure magnetic field)
//   cyclotron({ m, q, B, U, n })                 after each crossing of the gap: { energy, v, r }, without relativity; half: time of a half turn
//   slip({ m, q, U })                            a cyclotron with a fixed frequency: { pushes, energy } when the particle has fallen a quarter period behind
//   gamma(m, energy)                             relativistic factor from the kinetic energy (J)
export const Q = 1.602176634e-19, MP = 1.67262192e-27, ME = 9.1093837e-31, C = 299792458;
export const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => Math.hypot(...a), triple = (a, b, c) => dot3(cross(a, b), c);
export const magneticForce = ({ q, v, B }) => cross(v, B).map(x => q * x);
export const gyro = ({ m, q, B, v, pitch = Math.PI / 2 }) => { const T = (2 * Math.PI * m) / (Math.abs(q) * B); return { r: (m * v * Math.sin(pitch)) / (Math.abs(q) * B), T, step: v * Math.cos(pitch) * T }; };
export function fly({ m, q, E = [0, 0, 0], B = [0, 0, 0], r = [0, 0, 0], v, dt, n }) {
  const h = (q * dt) / (2 * m), t = B.map(x => x * h), s = t.map(x => (2 * x) / (1 + dot3(t, t))), out = [{ r, v }]; let p = r, u = v; const add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
  for (let i = 0; i < n; i++) { const half = add(p, u, dt / 2), a = add(u, E, h), b = add(a, cross(a, t)); u = add(add(a, cross(b, s)), E, h); p = add(half, u, dt / 2); out.push({ r: p, v: u }); } return out;
}
export const cyclotron = ({ m, q, B, U, n }) => ({ half: (Math.PI * m) / (q * B), steps: Array.from({ length: n + 1 }, (_, i) => { const energy = i * q * U, v = Math.sqrt((2 * energy) / m); return { energy, v, r: (m * v) / (q * B) }; }) });
export const gamma = (m, energy) => 1 + energy / (m * C * C);
export function slip({ m, q, U }) { let energy = 0, lag = 0, pushes = 0; while (lag < Math.PI / 2 && pushes < 1e6) { energy += q * U * Math.cos(lag); pushes++; lag += Math.PI * (gamma(m, energy) - 1); } return { pushes, energy }; }
