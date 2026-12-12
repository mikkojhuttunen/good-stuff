import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from './fourier.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);
const T = 2;

test('numerical coefficients match the closed forms (square, triangle, sawtooth)', () => {
  const sq = (t) => Math.sign(Math.sin((2 * Math.PI * t) / T) || 1e-300);
  const tri = (t) => (2 / Math.PI) * Math.asin(Math.sin((2 * Math.PI * t) / T));
  const saw = (t) => { const u = ((t / T + 0.5) % 1 + 1) % 1 - 0.5; return 2 * u; };
  for (const [f, w] of [[sq, F.waves.square(1, 9)], [tri, F.waves.triangle(1, 9)], [saw, F.waves.sawtooth(1, 9)]]) {
    const c = F.seriesCoefficients(f, T, 9, 8192);
    for (let n = 1; n <= 9; n++) { close(c.a[n], w.a[n], 2e-3, 'a' + n); close(c.b[n], w.b[n], 2e-3, 'b' + n); }
  }
});
test('partial sums converge; Gibbs overshoot of a square wave is about 9 % of the jump', () => {
  const w = F.waves.square(1, 199);
  close(F.synthesize(w, T, 0.5 * T / 2), 1, 5e-3);
  let m = 0; for (let t = 0.0005; t < 0.1; t += 0.0005) m = Math.max(m, F.synthesize(w, T, t));
  close(m, 1.179, 0.01);
  const few = F.waves.triangle(1, 3);
  close(F.synthesize(few, T, 0.25 * T), (8 / Math.PI ** 2) * (1 + 1 / 9), 1e-12);
});
test('terms add up to the partial sum', () => {
  const w = F.waves.sawtooth(1, 8), t = 0.37;
  close(F.terms(w, T, t).reduce((s, x) => s + x.value, 0) + w.a0 / 2, F.synthesize(w, T, t), 1e-12);
});
test('fft equals dft; inverse round-trips; Parseval holds', () => {
  const x = Array.from({ length: 16 }, (_, k) => Math.sin(k) + 0.3 * k % 1);
  const A = F.fft(x), B = F.dft(x);
  for (let k = 0; k < 16; k++) { close(A.re[k], B.re[k], 1e-9); close(A.im[k], B.im[k], 1e-9); }
  const back = F.fft(A.re, A.im, true);
  for (let k = 0; k < 16; k++) close(back.re[k], x[k], 1e-12);
  close(x.reduce((s, v) => s + v * v, 0), A.re.reduce((s, v, k) => s + v * v + A.im[k] ** 2, 0) / 16, 1e-9);
  assert.throws(() => F.fft([1, 2, 3]));
});
test('spectrum: a sine on a bin gives its amplitude and frequency', () => {
  const N = 256, fs = 1000, f0 = (10 * fs) / N, s = Array.from({ length: N }, (_, k) => 0.7 * Math.sin((2 * Math.PI * f0 * k) / fs) + 0.2);
  for (const w of ['rect', 'hann']) {
    const sp = F.spectrum(s, fs, w); let kmax = 1; sp.amp.forEach((v, k) => { if (k > 0 && v > sp.amp[kmax]) kmax = k; });
    assert.equal(kmax, 10); close(sp.freq[kmax], f0, 1e-9); close(sp.amp[kmax], 0.7, 0.02, w);
  }
  close(F.spectrum(s, fs).amp[0], 0.2, 1e-9);
});
test('epicycles redraw a closed curve (power of two and other lengths)', () => {
  for (const N of [16, 12]) {
    const pts = Array.from({ length: N }, (_, k) => { const a = (2 * Math.PI * k) / N; return [Math.cos(a) + 0.3 * Math.cos(3 * a), Math.sin(a) - 0.3 * Math.sin(3 * a)]; });
    const c = F.epicycles(pts);
    for (let k = 0; k < N; k += 3) { const p = F.epicycleChain(c, k / N).at(-1); close(p[0], pts[k][0], 1e-9); close(p[1], pts[k][1], 1e-9); }
    assert.ok(c[0].radius >= c[1].radius);
  }
});
