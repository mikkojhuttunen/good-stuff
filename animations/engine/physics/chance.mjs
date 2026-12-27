// physics/chance: coin tosses in all their forms. Ball board, binomial and Poisson distributions, polls, counting pulses, dating with carbon. Seeded; no drawing.
import { rng, poisson, gaussianPdf } from './stochastic.mjs';
export { rng, gaussianPdf };
export const ways = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };                 // number of paths (exact up to 2^53)
const logFact = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
export const binomial = (n, k, p = 0.5) => Math.exp(logFact(n) - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
export const deviation = (n, p = 0.5) => Math.sqrt(n * p * (1 - p));
export const poissonP = (mean, k) => Math.exp(k * Math.log(mean) - mean - logFact(k));
export const fall = (n, r) => Array.from({ length: n }, () => (r() < 0.5 ? 0 : 1));                                                          // one ball: 0 left, 1 right at each row
export const fallen = (n, balls, seed) => { const r = rng(seed), out = []; for (let b = 0; b < balls; b++) { let k = 0; for (let i = 0; i < n; i++) k += r() < 0.5 ? 0 : 1; out.push(k); } return out; };   // the bin of each ball
export const count = (list, bins) => { const c = new Array(bins).fill(0); for (const v of list) c[v]++; return c; };
export const poll = (people, share, r) => { let yes = 0; for (let i = 0; i < people; i++) yes += r() < share ? 1 : 0; return yes / people; };
export const margin = (n, p = 0.5) => 2 * Math.sqrt((p * (1 - p)) / n);                                                                      // about 95 of 100 polls fall inside +- this
export const pulses = (mean, times, seed) => { const r = rng(seed); return Array.from({ length: times }, () => poisson(r, mean)); };
export const HALF14 = 5730, age = (share, half = HALF14) => (half / Math.LN2) * Math.log(1 / share);                                          // carbon-14
export const ageError = (counts, half = HALF14) => half / Math.LN2 / Math.sqrt(counts), dirty = (share, modern) => share * (1 - modern) + modern;
