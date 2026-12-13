// diffraction: Fraunhofer (far-field) diffraction by slits, pure functions. Lengths in any unit (use the same for a, d and lambda).
//   sinc(x) = sin(x)/x.   theta is the angle from the optical axis; s = sin(theta).
//   Single slit of width a:        I(theta) / I(0) = sinc^2(beta),                beta  = pi a s / lambda
//   Two slits of width a, centres d apart: I / I(0) = sinc^2(beta) cos^2(delta),   delta = pi d s / lambda
//   N slits (grating): I / I(0) = sinc^2(beta) [sin(N delta) / (N sin delta)]^2
// fraunhoferNumeric integrates an aperture function directly (used by the tests to check the formulas).
export const sinc = (x) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(x) / x);

export const singleSlit = (s, { a, lambda }) => sinc((Math.PI * a * s) / lambda) ** 2;
export function doubleSlit(s, { a, d, lambda }) {
  return sinc((Math.PI * a * s) / lambda) ** 2 * Math.cos((Math.PI * d * s) / lambda) ** 2;
}
export function grating(s, { a, d, lambda, N }) {
  const delta = (Math.PI * d * s) / lambda, den = N * Math.sin(delta), r = Math.abs(den) < 1e-9 ? 1 : Math.sin(N * delta) / den;
  return sinc((Math.PI * a * s) / lambda) ** 2 * r * r;
}
// Positions of the minima of the single-slit envelope: sin(theta_m) = m lambda / a, m = 1, 2, ... (only those with |s| <= 1).
export const slitMinima = ({ a, lambda }, maxOrder = 20) => Array.from({ length: maxOrder }, (_, i) => ((i + 1) * lambda) / a).filter((s) => s <= 1);
// Fringe spacing of the double slit in s: lambda / d.
export const fringeSpacing = ({ d, lambda }) => lambda / d;

// Numeric far field of an aperture given as a list of open intervals [[x0, x1], ...]: |integral exp(i 2 pi s x / lambda) dx|^2 / |same at s = 0|^2.
export function fraunhoferNumeric(intervals, s, lambda, steps = 4000) {
  let re = 0, im = 0, re0 = 0;
  for (const [x0, x1] of intervals) { const h = (x1 - x0) / steps; for (let i = 0; i < steps; i++) { const x = x0 + (i + 0.5) * h, ph = (2 * Math.PI * s * x) / lambda; re += Math.cos(ph) * h; im += Math.sin(ph) * h; re0 += h; } }
  return (re * re + im * im) / (re0 * re0);
}
