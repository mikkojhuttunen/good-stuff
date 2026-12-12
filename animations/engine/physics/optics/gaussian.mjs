// optics/gaussian: Gaussian beam propagation. Pure functions. Lengths in any consistent unit; wl is the vacuum wavelength.
// Complex q parameter  q = z + i zR  (z measured from the waist). Matrices come from rays1d.mjs and must start and
// end in the same refractive index (air to air through lenses, mirrors, free space).

const TAU_PI = Math.PI;

export const rayleighRange = (w0, wl, n = 1, M2 = 1) => (TAU_PI * w0 * w0 * n) / (M2 * wl);

// A beam: waist radius w0 (1/e^2 intensity radius) at z = z0, vacuum wavelength wl, index n, beam quality M2.
export function beam({ w0, wl, n = 1, M2 = 1, z0 = 0 }) {
  const zR = rayleighRange(w0, wl, n, M2);
  const b = {
    w0, wl, n, M2, z0, zR,
    divergence: (M2 * wl) / (TAU_PI * n * w0),              // far-field half-angle (radians)
    w: (z) => w0 * Math.sqrt(1 + ((z - z0) / zR) ** 2),
    R: (z) => { const u = z - z0; return u === 0 ? Infinity : u * (1 + (zR / u) ** 2); },
    gouy: (z) => Math.atan((z - z0) / zR),
    q: (z) => ({ re: z - z0, im: zR }),
    // intensity relative to the peak on the axis at the waist: (w0 / w)^2 exp(-2 r^2 / w^2)
    intensity: (r, z) => { const w = b.w(z); return (w0 / w) ** 2 * Math.exp((-2 * r * r) / (w * w)); },
  };
  return b;
}

// Complex helpers.
const cmul = (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const cdiv = (a, b) => { const d = b.re * b.re + b.im * b.im; return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; };
const cadd = (a, b) => ({ re: a.re + b.re, im: a.im + b.im });
const cs = (s) => ({ re: s, im: 0 });

// q' = (A q + B) / (C q + D).
export function transformQ(q, [A, B, C, D]) {
  return cdiv(cadd(cmul(cs(A), q), cs(B)), cadd(cmul(cs(C), q), cs(D)));
}

// Read a q parameter back as a beam description at the current plane:
// { w (radius here), R (wavefront radius), zToWaist (waist lies this far ahead, negative = behind), w0, zR }.
export function fromQ(q, wl, n = 1, M2 = 1) {
  const zR = q.im, w0 = Math.sqrt((zR * M2 * wl) / (TAU_PI * n)), u = q.re;
  return { w: w0 * Math.sqrt(1 + (u / zR) ** 2), R: u === 0 ? Infinity : u * (1 + (zR / u) ** 2), zToWaist: -u, w0, zR };
}

// Beam after an ABCD system, starting from beam b at plane z (default its waist). Returns fromQ() at the exit plane.
export function through(b, M, z = b.z0) { return fromQ(transformQ(b.q(z), M), b.wl, b.n, b.M2); }

// Closed form for a waist w0 a distance s in front of a thin lens f (Self's formulas):
// new waist radius, and its distance s' behind the lens.
export function focusWithLens({ w0, wl, s, f, M2 = 1 }) {
  const zR = rayleighRange(w0, wl, 1, M2), den = (s - f) ** 2 + zR * zR;
  return { w0: w0 * Math.abs(f) / Math.sqrt(den), s: f + ((s - f) * f * f) / den };
}

// Radius of the beam along z for drawing: arrays of [z, +w] and [z, -w] points from za to zb (k + 1 samples).
export function outline(b, za, zb, k = 100) {
  const up = [], down = [];
  for (let i = 0; i <= k; i++) { const z = za + ((zb - za) * i) / k, w = b.w(z); up.push([z, w]); down.push([z, -w]); }
  return { up, down };
}

// Eigenmode of a resonator from its round-trip matrix M (starting at the reference plane). Returns null if unstable.
// { stable, w, R, q } at the reference plane; for a symmetric cavity start at the centre.
export function resonatorMode(M, wl, n = 1) {
  const [A, B, C, D] = M, half = (A + D) / 2;
  if (Math.abs(half) >= 1 || C === 0) return null;
  const q = { re: (A - D) / (2 * C), im: Math.sqrt(1 - half * half) / Math.abs(C) };
  const inv = cdiv(cs(1), q);
  return { stable: true, q, w: Math.sqrt(-wl / (TAU_PI * n * inv.im)), R: inv.re === 0 ? Infinity : 1 / inv.re };
}

// g parameters and the stability condition 0 <= g1 g2 <= 1 for two mirrors R1, R2 (concave > 0) at distance L.
export function stability(R1, R2, L) {
  const g1 = 1 - L / R1, g2 = 1 - L / R2;
  return { g1, g2, stable: g1 * g2 >= 0 && g1 * g2 <= 1 };
}
