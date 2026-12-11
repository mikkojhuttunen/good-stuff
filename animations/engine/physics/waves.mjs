// physics/waves: pure wave formulas for animations. No clock, no randomness, no DOM.
// All functions take plain numbers and return numbers or point arrays; units are the caller's.
// Positions on a string use u in [0, 1] (fraction of the length L).

const TAU = 2 * Math.PI;

// Shape of harmonic n on a string fixed at both ends.
export const standingShape = (n, u) => Math.sin(n * Math.PI * u);

// y(u,t) = A sin(n pi u) cos(2 pi n f1 t + phase): one standing mode.
export const standing = ({ n = 1, f1 = 1, A = 1, phase = 0 }, u, t) =>
  A * standingShape(n, u) * Math.cos(TAU * n * f1 * t + phase);

// Sum of modes [{n, amp, phase}] at fundamental f1; the shape of a plucked or struck string.
export function modeSum(modes, f1, u, t) {
  let y = 0;
  for (const m of modes) y += standing({ n: m.n, f1, A: m.amp, phase: m.phase || 0 }, u, t);
  return y;
}

// Mode amplitudes of a string plucked at fraction p (0 < p < 1) to height h, released at rest:
// a_n = 2h / (n^2 pi^2 p (1 - p)) * sin(n pi p).  Returns [{n, amp, phase: 0}].
export function pluckedModes(h, p, nMax = 20) {
  const out = [];
  for (let n = 1; n <= nMax; n++) out.push({ n, amp: (2 * h * Math.sin(n * Math.PI * p)) / (n * n * Math.PI * Math.PI * p * (1 - p)), phase: 0 });
  return out;
}

// Travelling wave A cos(k x - w t + phase); k and w in rad per unit length / rad per second.
export const travelling = ({ k = 1, w = 1, A = 1, phase = 0 }, x, t) => A * Math.cos(k * x - w * t + phase);

// Dispersion relations w(k).
export const dispersion = {
  linear: (c) => (k) => c * k,                                   // string, light in vacuum
  deepWater: (g = 9.81) => (k) => Math.sqrt(g * Math.abs(k)),    // gravity waves, deep water
  stiffString: (c, B) => (k) => c * k * Math.sqrt(1 + B * k * k), // slightly stiff string
};

// Phase and group velocity (numerical derivative) for a relation w(k).
export const phaseVelocity = (w, k) => w(k) / k;
export const groupVelocity = (w, k, dk = 1e-6) => (w(k + dk) - w(k - dk)) / (2 * dk);

// Gaussian wave packet at time t: a sum of nComp travelling waves with Gaussian weights around k0.
// Exact for any dispersion w(k) (no spreading approximation). Deterministic: fixed component grid.
export function packet({ k0 = 10, sigmaK = 1, w, x0 = 0, nComp = 81 }, x, t) {
  const span = 4 * sigmaK, dk = (2 * span) / (nComp - 1);
  let y = 0, norm = 0;
  for (let i = 0; i < nComp; i++) {
    const k = k0 - span + i * dk, a = Math.exp(-((k - k0) ** 2) / (2 * sigmaK * sigmaK));
    y += a * Math.cos(k * (x - x0) - w(k) * t); norm += a;
  }
  return y / norm;
}

// Beats: two equal tones f1, f2. Returns { y, envelope } at time t.
export function beats(f1, f2, t) {
  const y = Math.cos(TAU * f1 * t) + Math.cos(TAU * f2 * t);
  return { y, envelope: 2 * Math.abs(Math.cos(Math.PI * (f1 - f2) * t)) };
}

// Sample f(x) at k+1 evenly spaced points: [[x, f(x)], ...] from x0 to x0 + len.
export function sample(f, x0, len, k = 160) {
  const pts = [];
  for (let i = 0; i <= k; i++) { const x = x0 + (len * i) / k; pts.push([x, f(x)]); }
  return pts;
}

// Time after which a whole number of cycles has passed for every listed mode (loop length).
export const loopTime = (ns, f1) => Math.max(...ns.map((n) => 1)) / (f1 * ns.reduce((a, n) => gcd(a, n)));
function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
