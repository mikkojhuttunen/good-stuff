// physics/stochastic: seeded random numbers and random walks. Deterministic: the same seed gives the same numbers on
// every machine, so renders repeat. Never use Math.random in a scene.

// Seeded PRNG (mulberry32): returns a function giving numbers in [0, 1).
export function rng(seed = 1) {
  let a = typeof seed === 'number' ? seed >>> 0 : [...String(seed)].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0), 1);
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());          // mean 0, variance 1
export const exponential = (r, rate = 1) => -Math.log(1 - r()) / rate;                                    // mean 1 / rate
export function poisson(r, mean) {                                                                        // Knuth for small means, normal approximation for large
  if (mean > 30) return Math.max(0, Math.round(mean + Math.sqrt(mean) * normal(r)));
  const L = Math.exp(-mean); let k = 0, p = 1;
  do { k++; p *= r(); } while (p > L);
  return k - 1;
}

// n walkers taking `steps` unit steps on a line: returns pos[step][walker], step 0 at the origin.
export function walkers1d(n, steps, seed) {
  const r = rng(seed), pos = [new Array(n).fill(0)];
  for (let s = 0; s < steps; s++) pos.push(pos[s].map((x) => x + (r() < 0.5 ? -1 : 1)));
  return pos;
}
// Same on a square lattice (four directions): returns { x, y } with x[step][walker], y[step][walker].
export function walkers2d(n, steps, seed) {
  const r = rng(seed), x = [new Array(n).fill(0)], y = [new Array(n).fill(0)];
  for (let s = 0; s < steps; s++) {
    const nx = x[s].slice(), ny = y[s].slice();
    for (let i = 0; i < n; i++) { const d = Math.floor(r() * 4); if (d === 0) nx[i]++; else if (d === 1) nx[i]--; else if (d === 2) ny[i]++; else ny[i]--; }
    x.push(nx); y.push(ny);
  }
  return { x, y };
}

// Counts of values in `bins` equal bins between lo and hi.
export function histogram(values, lo, hi, bins) {
  const c = new Array(bins).fill(0);
  for (const v of values) { const i = Math.floor(((v - lo) / (hi - lo)) * bins); if (i >= 0 && i < bins) c[i]++; }
  return c;
}
export const gaussianPdf = (x, mean, variance) => Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);
