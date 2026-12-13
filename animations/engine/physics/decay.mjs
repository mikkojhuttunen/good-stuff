// physics/decay: radioactive decay and linear rate equations. Pure functions plus seeded decay times.

import { exponential } from './stochastic.mjs';

export const survivors = (N0, lambda, t) => N0 * Math.exp(-lambda * t);
export const halfLife = (lambda) => Math.LN2 / lambda;
export const decayConstant = (halfLifeTime) => Math.LN2 / halfLifeTime;

// Random decay times of n nuclei (exponential law), in the order of the nuclei.
export const decayTimes = (n, lambda, r) => Array.from({ length: n }, () => exponential(r, lambda));
// Number of nuclei still undecayed at time t.
export const countAlive = (times, t) => times.reduce((s, x) => s + (x > t ? 1 : 0), 0);

// Bateman solution for a chain 1 -> 2 -> ... -> m (distinct decay constants lambdas[0..m-2], the last one stable or
// not listed): returns the populations of members 1..lambdas.length+1 at time t, starting with N0 nuclei of member 1.
export function bateman(N0, lambdas, t) {
  const m = lambdas.length + 1, out = [];
  for (let n = 0; n < m; n++) {
    if (n === m - 1) { out.push(null); continue; }                          // stable end member: filled in below
    let prod = 1; for (let i = 0; i < n; i++) prod *= lambdas[i];
    let sum = 0;
    for (let i = 0; i <= n; i++) { let den = 1; for (let j = 0; j <= n; j++) if (j !== i) den *= lambdas[j] - lambdas[i]; sum += Math.exp(-lambdas[i] * t) / den; }
    out.push(N0 * prod * sum);
  }
  out[m - 1] = N0 - out.slice(0, m - 1).reduce((a, b) => a + b, 0);       // the final member collects what is left
  return out;
}

// Rate matrix right-hand side dN/dt = A N for ode.integrate: chain of decays with constants lambdas.
export function chainRates(lambdas) {
  const m = lambdas.length + 1;
  return (t, N) => N.map((_, i) => (i < m - 1 ? -lambdas[i] * N[i] : 0) + (i > 0 ? lambdas[i - 1] * N[i - 1] : 0));
}

// ---- Radon-222 chain (rounded half-lives, SI seconds; check against a nuclear data table before quoting more digits) ----
// Rn-222 (alpha) -> Po-218 (alpha) -> Pb-214 (beta) -> Bi-214 (beta, then Po-214 alpha within 164 microseconds, folded in)
// -> Pb-210 (22 years, treated as the end of the chain on a time scale of days).
const MIN = 60, DAY = 86400, YEAR = 365.25 * DAY;
export const RADON_CHAIN = {
  names: ['Rn-222', 'Po-218', 'Pb-214', 'Bi-214', 'Pb-210'],
  modes: ['alpha', 'alpha', 'beta', 'beta'],                       // how member i decays into member i + 1 (Bi-214 -> Pb-210 includes Po-214)
  halfLives: [3.8235 * DAY, 3.098 * MIN, 26.8 * MIN, 19.9 * MIN, 22.2 * YEAR],
};
// Decay constants (1/s) of the members that decay on this time scale (the first four).
export const radonLambdas = () => RADON_CHAIN.halfLives.slice(0, 4).map(decayConstant);

// Activities lambda_i N_i (decays per second) of the decaying members at time t, for N0 nuclei of member 1 at t = 0.
export const activities = (N0, lambdas, t) => bateman(N0, lambdas, t).slice(0, lambdas.length).map((n, i) => lambdas[i] * n);

// One nucleus: the times (from the start) at which it makes each successive decay of the chain; the partial sums of
// exponential waiting times. jumps[i] is the time member i turns into member i + 1.
export function jumpTimes(lambdas, r) {
  let t = 0; return lambdas.map((l) => (t += exponential(r, l)));
}
// Which member (0 = first) a nucleus with these jump times is at time t.
export const stageAt = (jumps, t) => jumps.reduce((s, x) => s + (x <= t ? 1 : 0), 0);
