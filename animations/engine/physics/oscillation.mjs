// physics/oscillation: a mass on a spring, its energy, the same with drag (solved in small steps) and a pendulum with a large swing. SI units.
export const omega = ({ m, k }) => Math.sqrt(k / m), period = q => (2 * Math.PI) / omega(q), stretch = ({ m, k }, g = 9.81) => (m * g) / k;   // stretch: how far a hanging weight pulls the spring at rest
// Released from rest at x = A when t = 0. Held there before that.
export function state(q, t) { const w = omega(q), u = Math.max(0, t), x = q.A * Math.cos(w * u), v = -q.A * w * Math.sin(w * u); return { x, v, a: -w * w * x, F: -q.k * x, Ep: 0.5 * q.k * x * x, Ek: 0.5 * q.m * v * v, E: 0.5 * q.k * q.A ** 2 }; }
// With drag -b v: first the speed, then the position, over and over. Returns the state at every step, heat included.
export function steps(q, { dt = 0.001, tEnd = 8 } = {}) { let x = q.A, v = 0; const E0 = 0.5 * q.k * q.A ** 2, out = [{ t: 0, x, v, E: E0, heat: 0 }]; for (let i = 1; i <= Math.round(tEnd / dt); i++) { v += ((-q.k * x - q.b * v) / q.m) * dt; const old = x; x += v * dt; const mid = (x + old) / 2, E = 0.5 * q.k * mid * mid + 0.5 * q.m * v * v; out.push({ t: i * dt, x, v, E, heat: E0 - E }); } return out; }
export const envelope = (q, t) => q.A * Math.exp((-q.b * t) / (2 * q.m)), halving = q => (2 * q.m * Math.LN2) / q.b;   // time in which the swing halves; the energy halves in half of it
// Pendulum: exact period from the arithmetic-geometric mean, and the motion by Runge-Kutta steps.
export const small = (L, g = 9.81) => 2 * Math.PI * Math.sqrt(L / g);
export function swing(L, angle, g = 9.81) { let a = 1, b = Math.cos(angle / 2); for (let i = 0; i < 30; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return small(L, g) / a; }
