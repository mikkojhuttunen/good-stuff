// physics/fourier: Fourier analysis and synthesis for animations. Pure and deterministic.
// Series use the real form  f(t) = a0/2 + sum_n [ a_n cos(2 pi n t / T) + b_n sin(2 pi n t / T) ].
// Transforms use arrays of numbers; the FFT needs a power-of-two length.

const TAU = 2 * Math.PI;

// ---- series --------------------------------------------------------------------------------------

// Coefficients { a0, a[1..nMax], b[1..nMax] } of a T-periodic f by N equally spaced samples
// (exact for trigonometric polynomials below N/2). a[0] is unused (kept 0) so a[n] is a_n.
export function seriesCoefficients(f, T, nMax, N = 4096) {
  const a = new Array(nMax + 1).fill(0), b = new Array(nMax + 1).fill(0);
  let s0 = 0; const fs = new Array(N);
  for (let k = 0; k < N; k++) { fs[k] = f((T * k) / N); s0 += fs[k]; }
  for (let n = 1; n <= nMax; n++) {
    let ca = 0, cb = 0;
    for (let k = 0; k < N; k++) { const ph = (TAU * n * k) / N; ca += fs[k] * Math.cos(ph); cb += fs[k] * Math.sin(ph); }
    a[n] = (2 * ca) / N; b[n] = (2 * cb) / N;
  }
  return { a0: (2 * s0) / N, a, b };
}

// Partial sum with the first nTerms harmonics (default all).
export function synthesize({ a0, a, b }, T, t, nTerms = a.length - 1) {
  let y = a0 / 2;
  for (let n = 1; n <= nTerms; n++) y += a[n] * Math.cos((TAU * n * t) / T) + b[n] * Math.sin((TAU * n * t) / T);
  return y;
}

// The terms of the sum one by one at time t (for drawing the building blocks): [{ n, value }].
export function terms({ a, b }, T, t, nTerms = a.length - 1) {
  const out = [];
  for (let n = 1; n <= nTerms; n++) out.push({ n, value: a[n] * Math.cos((TAU * n * t) / T) + b[n] * Math.sin((TAU * n * t) / T) });
  return out;
}

// Closed-form series of common waves, amplitude A, period T, as coefficient objects up to nMax.
export const waves = {
  // f = A sign(sin(2 pi t / T)):  b_n = 4A / (n pi), n odd
  square: (A, nMax) => build(nMax, (n) => 0, (n) => (n % 2 ? (4 * A) / (n * Math.PI) : 0)),
  // f = (2A / pi) asin(sin(2 pi t / T)):  b_n = 8A (-1)^((n-1)/2) / (pi^2 n^2), n odd
  triangle: (A, nMax) => build(nMax, () => 0, (n) => (n % 2 ? (8 * A * (n % 4 === 1 ? 1 : -1)) / (Math.PI * Math.PI * n * n) : 0)),
  // f = 2A t / T on (-T/2, T/2):  b_n = 2A (-1)^(n+1) / (n pi)
  sawtooth: (A, nMax) => build(nMax, () => 0, (n) => ((2 * A) / (n * Math.PI)) * (n % 2 ? 1 : -1)),
};
function build(nMax, fa, fb) {
  const a = [0], b = [0];
  for (let n = 1; n <= nMax; n++) { a.push(fa(n)); b.push(fb(n)); }
  return { a0: 0, a, b };
}

// ---- transforms ----------------------------------------------------------------------------------

// Naive DFT of complex input (re, im arrays): X_k = sum_j x_j exp(-2 pi i j k / N). Any length.
export function dft(re, im = new Array(re.length).fill(0), inverse = false) {
  const N = re.length, sgn = inverse ? 1 : -1, outR = new Array(N), outI = new Array(N);
  for (let k = 0; k < N; k++) {
    let sr = 0, si = 0;
    for (let j = 0; j < N; j++) { const ph = (sgn * TAU * j * k) / N, c = Math.cos(ph), s = Math.sin(ph); sr += re[j] * c - im[j] * s; si += re[j] * s + im[j] * c; }
    outR[k] = inverse ? sr / N : sr; outI[k] = inverse ? si / N : si;
  }
  return { re: outR, im: outI };
}

// Radix-2 FFT (length a power of two); same result as dft. inverse = true divides by N.
export function fft(re, im = new Array(re.length).fill(0), inverse = false) {
  const N = re.length;
  if (N & (N - 1)) throw new Error('fft: length must be a power of two');
  const R = re.slice(), I = im.slice();
  for (let i = 1, j = 0; i < N; i++) {          // bit reversal
    let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { [R[i], R[j]] = [R[j], R[i]]; [I[i], I[j]] = [I[j], I[i]]; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const ang = ((inverse ? 1 : -1) * TAU) / len;
    for (let i = 0; i < N; i += len) {
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(ang * k), wi = Math.sin(ang * k), u = i + k, v = i + k + len / 2;
        const xr = R[v] * wr - I[v] * wi, xi = R[v] * wi + I[v] * wr;
        R[v] = R[u] - xr; I[v] = I[u] - xi; R[u] += xr; I[u] += xi;
      }
    }
  }
  if (inverse) for (let i = 0; i < N; i++) { R[i] /= N; I[i] /= N; }
  return { re: R, im: I };
}

export const windows = {
  rect: () => 1,
  hann: (k, N) => 0.5 - 0.5 * Math.cos((TAU * k) / N),
  hamming: (k, N) => 0.54 - 0.46 * Math.cos((TAU * k) / N),
  blackman: (k, N) => 0.42 - 0.5 * Math.cos((TAU * k) / N) + 0.08 * Math.cos((2 * TAU * k) / N),
};

// One-sided amplitude spectrum of real samples taken at rate fs: { freq[k], amp[k] } for k = 0..N/2.
// A sine of amplitude A exactly on a bin shows amp = A (rect window; other windows are rescaled to keep this).
export function spectrum(samples, fs = 1, window = 'rect') {
  const N = samples.length, w = windows[window], g = samples.reduce((s, _, k) => s + w(k, N), 0) / N;
  const { re, im } = fft(samples.map((x, k) => x * w(k, N)));
  const freq = [], amp = [];
  for (let k = 0; k <= N / 2; k++) { freq.push((k * fs) / N); amp.push(((k === 0 || k === N / 2 ? 1 : 2) * Math.hypot(re[k], im[k])) / (N * g)); }
  return { freq, amp };
}

// ---- epicycles: a closed curve drawn by rotating circles -----------------------------------------

// Coefficients of a closed curve given by points [[x, y], ...] (a power of two points use the FFT).
// Returns circles sorted by radius: [{ freq, radius, phase }]; the curve is sum radius * exp(i (2 pi freq t + phase)), t in [0, 1).
export function epicycles(points) {
  const N = points.length, re = points.map((p) => p[0]), im = points.map((p) => p[1]);
  const X = N & (N - 1) ? dft(re, im) : fft(re, im);
  const out = [];
  for (let k = 0; k < N; k++) out.push({ freq: k <= N / 2 ? k : k - N, radius: Math.hypot(X.re[k], X.im[k]) / N, phase: Math.atan2(X.im[k], X.re[k]) });
  return out.sort((p, q) => q.radius - p.radius || p.freq - q.freq);
}

// Point of the curve at t using the first nCircles circles; chain() gives the successive centres for drawing.
export function epicycleChain(circles, t, nCircles = circles.length) {
  const pts = [[0, 0]]; let x = 0, y = 0;
  for (let i = 0; i < nCircles; i++) { const c = circles[i], a = TAU * c.freq * t + c.phase; x += c.radius * Math.cos(a); y += c.radius * Math.sin(a); pts.push([x, y]); }
  return pts;
}
