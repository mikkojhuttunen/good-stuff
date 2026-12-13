import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from './stochastic.mjs';
import { integrate, at } from './ode.mjs';
import * as D from './decay.mjs';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);

test('Bateman solution for the radon chain agrees with a direct Runge-Kutta integration of the rate equations', () => {
  const lam = D.radonLambdas(), y0 = [1, 0, 0, 0, 0], f = D.chainRates(lam), tEnd = 3e5;
  const sol = integrate(f, y0, { tEnd, dt: 1 });
  for (const t of [30, 600, 3600, 4e4, 1e5, tEnd]) {
    const b = D.bateman(1, lam, t), n = at(sol, t);
    b.forEach((v, i) => close(v, n[i], 1e-7, 'member ' + i + ' t=' + t));
    close(b.reduce((s, v) => s + v, 0), 1, 1e-12, 'nuclei are conserved');
  }
});
test('secular equilibrium: after a few hours every daughter has the activity of the radon', () => {
  const lam = D.radonLambdas();
  const early = D.activities(1, lam, 3600).map((a) => a / D.activities(1, lam, 3600)[0]);
  assert.ok(early[1] > 0.99, 'Po-218 (3 min) is in equilibrium after an hour: ' + early[1]);
  assert.ok(early[3] < 0.7, 'Bi-214 (two slow steps behind) is still catching up: ' + early[3]);
  for (const t of [1.5e5, 3e5]) { const a = D.activities(1, lam, t); a.forEach((v) => close(v / a[0], 1, 0.015, 'ratio at t=' + t)); }
  close(D.activities(1, lam, 0)[0], lam[0], 1e-15);
  close(D.activities(1, lam, 0)[1], 0, 1e-15);
});
test('the half-lives in the chain table give the quoted decay constants', () => {
  close(D.halfLife(D.radonLambdas()[0]) / 86400, 3.8235, 1e-9);
  assert.equal(D.RADON_CHAIN.names.length, 5); assert.equal(D.RADON_CHAIN.halfLives.length, 5); assert.equal(D.RADON_CHAIN.modes.length, 4);
});
test('single-atom jump times: stages follow the Bateman populations, mean total time is the sum of the mean lifetimes', () => {
  const lam = D.radonLambdas().slice(1), r = rng(21), n = 20000, J = Array.from({ length: n }, () => D.jumpTimes(lam, r));
  for (const t of [600, 3000, 8000]) {
    const pop = D.bateman(1, lam, t); for (let m = 0; m < pop.length; m++) close(J.filter((j) => D.stageAt(j, t) === m).length / n, pop[m], 0.012, 'stage ' + m + ' t=' + t);
  }
  const mean = J.reduce((s, j) => s + j[2], 0) / n; close(mean / lam.reduce((s, l) => s + 1 / l, 0), 1, 0.02);
  assert.deepEqual(D.jumpTimes(lam, rng(3)), D.jumpTimes(lam, rng(3)));
  assert.ok(D.jumpTimes(lam, rng(3)).every((v, i, a) => i === 0 || v > a[i - 1]), 'jump times increase');
});
