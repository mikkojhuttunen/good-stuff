// physics/ode: fixed-step integrators and ready-made oscillator systems. Pure and deterministic.
// State is a plain array of numbers; f(t, y) returns dy/dt as an array of the same length.

// One classical Runge-Kutta 4 step.
export function rk4Step(f, t, y, dt) {
  const add = (a, b, s) => a.map((v, i) => v + s * b[i]);
  const k1 = f(t, y), k2 = f(t + dt / 2, add(y, k1, dt / 2)), k3 = f(t + dt / 2, add(y, k2, dt / 2)), k4 = f(t + dt, add(y, k3, dt));
  return y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

// Integrate from t0 with a fixed dt; returns { dt, t0, ys } where ys[i] is the state at t0 + i dt.
// Precompute once, then read any time with at(): scenes stay pure functions of t.
export function integrate(f, y0, { t0 = 0, tEnd = 10, dt = 0.001, step = rk4Step } = {}) {
  const n = Math.ceil((tEnd - t0) / dt), ys = [y0.slice()];
  let y = y0.slice();
  for (let i = 0; i < n; i++) { y = step(f, t0 + i * dt, y, dt); ys.push(y); }
  return { dt, t0, ys };
}

// State at time t from an integrate() result, linear interpolation between steps (clamped to the range).
export function at(sol, t) {
  const x = Math.max(0, Math.min(sol.ys.length - 1, (t - sol.t0) / sol.dt)), i = Math.min(sol.ys.length - 2, Math.floor(x)), u = x - i;
  if (sol.ys.length === 1) return sol.ys[0].slice();
  return sol.ys[i].map((v, j) => v + u * (sol.ys[i + 1][j] - v));
}

// Velocity Verlet for x'' = a(x, v, t) with state [x, v] (scalars or vectors via arrays in x and v).
// Good energy behaviour for conservative forces. Returns the new [x, v].
export function verletStep(a, t, [x, v], dt) {
  const vec = Array.isArray(x), A = (xx, vv, tt) => (vec ? a(xx, vv, tt) : [a(xx, vv, tt)]);
  const X = vec ? x : [x], V = vec ? v : [v];
  const a0 = A(X, V, t);
  const X1 = X.map((xi, i) => xi + V[i] * dt + 0.5 * a0[i] * dt * dt);
  const a1 = A(X1, V.map((vi, i) => vi + a0[i] * dt), t + dt);
  const V1 = V.map((vi, i) => vi + 0.5 * (a0[i] + a1[i]) * dt);
  return vec ? [X1, V1] : [X1[0], V1[0]];
}

// Driven damped oscillator x'' + 2 gamma x' + w0^2 x = F cos(wd t). State [x, v].
export const oscillator = ({ w0 = 1, gamma = 0, F = 0, wd = 0 }) => (t, [x, v]) => [v, -2 * gamma * v - w0 * w0 * x + F * Math.cos(wd * t)];

// Closed form for the free underdamped case (gamma < w0) from x(0) = x0, v(0) = v0.
export function underdamped({ w0, gamma, x0 = 1, v0 = 0 }, t) {
  const w = Math.sqrt(w0 * w0 - gamma * gamma);
  return Math.exp(-gamma * t) * (x0 * Math.cos(w * t) + ((v0 + gamma * x0) / w) * Math.sin(w * t));
}

// Steady-state amplitude of the driven oscillator (resonance curve).
export const resonanceAmplitude = ({ w0, gamma, F }, wd) => F / Math.sqrt((w0 * w0 - wd * wd) ** 2 + (2 * gamma * wd) ** 2);

// Pendulum theta'' = -(g/L) sin(theta) - 2 gamma theta'. State [theta, omega].
export const pendulum = ({ g = 9.81, L = 1, gamma = 0 }) => (t, [th, om]) => [om, -(g / L) * Math.sin(th) - 2 * gamma * om];

// Chain of N equal masses between fixed walls, spring constant k, mass m, state [x1..xN, v1..vN].
// Normal mode n has w_n = 2 sqrt(k/m) sin(n pi / (2 (N + 1))); starting in its shape keeps it.
export function chain({ N, k = 1, m = 1, gamma = 0 }) {
  return (t, y) => {
    const out = new Array(2 * N);
    for (let i = 0; i < N; i++) {
      const l = i > 0 ? y[i - 1] : 0, r = i < N - 1 ? y[i + 1] : 0;
      out[i] = y[N + i];
      out[N + i] = (k / m) * (l - 2 * y[i] + r) - 2 * gamma * y[N + i];
    }
    return out;
  };
}
export const chainModeShape = (N, n) => Array.from({ length: N }, (_, i) => Math.sin((n * Math.PI * (i + 1)) / (N + 1)));
export const chainModeOmega = (N, n, k = 1, m = 1) => 2 * Math.sqrt(k / m) * Math.sin((n * Math.PI) / (2 * (N + 1)));
