// calculus: slopes, sums and areas for the mathematics pictures. Pure numbers, no drawing.
export const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
export const secant = (f, x, h) => (f(x + h) - f(x)) / h;
// Riemann sum with n strips. rule: 'left', 'right' or 'mid'. Returns the strips as well, so the picture shows what is summed.
export function riemann(f, a, b, n, rule = 'left') {
  const w = (b - a) / n, at = { left: 0, mid: 0.5, right: 1 }[rule], strips = Array.from({ length: n }, (_, i) => ({ x: a + i * w, w, y: f(a + (i + at) * w) }));
  return { sum: strips.reduce((s, r) => s + r.y * w, 0), strips };
}
// Simpson's rule.
export function integral(f, a, b, n = 200) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; }
// Partial derivatives of f(x, y).
export const partials = (f, x, y, h = 1e-5) => [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)];
// Effective value (root mean square) of f from a to b.
export const rms = (f, a, b, n = 400) => Math.sqrt(integral(x => f(x) ** 2, a, b, n) / (b - a));
