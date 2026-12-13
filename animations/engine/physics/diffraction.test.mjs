import test from 'node:test';
import assert from 'node:assert/strict';
import { sinc, singleSlit, doubleSlit, grating, slitMinima, fringeSpacing, fraunhoferNumeric } from './diffraction.mjs';

const lambda = 1;
test('single slit formula equals the numeric Fraunhofer integral', () => {
  const a = 5;
  for (const s of [0, 0.05, 0.13, 0.2, 0.31, 0.6]) assert.ok(Math.abs(singleSlit(s, { a, lambda }) - fraunhoferNumeric([[-a / 2, a / 2]], s, lambda)) < 1e-6, 's=' + s);
});
test('double slit formula equals the numeric integral over two apertures', () => {
  const a = 2.5, d = 8;
  for (const s of [0, 0.02, 0.0625, 0.1, 0.17, 0.3, 0.45]) assert.ok(Math.abs(doubleSlit(s, { a, d, lambda }) - fraunhoferNumeric([[-d / 2 - a / 2, -d / 2 + a / 2], [d / 2 - a / 2, d / 2 + a / 2]], s, lambda)) < 1e-6, 's=' + s);
});
test('grating with N = 2 is the double slit; N = 1 is the single slit', () => {
  const a = 2.5, d = 8; for (const s of [0.03, 0.11, 0.27]) { assert.ok(Math.abs(grating(s, { a, d, lambda, N: 2 }) - doubleSlit(s, { a, d, lambda })) < 1e-12); assert.ok(Math.abs(grating(s, { a, d, lambda, N: 1 }) - singleSlit(s, { a, lambda })) < 1e-12); }
});
test('minima, fringe spacing, central maximum and the envelope', () => {
  assert.ok(singleSlit(0, { a: 5, lambda }) === 1);
  for (const s of slitMinima({ a: 5, lambda }, 4)) assert.ok(singleSlit(s, { a: 5, lambda }) < 1e-20);
  assert.equal(fringeSpacing({ d: 8, lambda }), 0.125);
  assert.ok(Math.abs(doubleSlit(0.125, { a: 2.5, d: 8, lambda }) - singleSlit(0.125, { a: 2.5, lambda })) < 1e-12);   // next bright fringe sits on the envelope
  assert.ok(doubleSlit(0.0625, { a: 2.5, d: 8, lambda }) < 1e-12);   // dark fringe between them
  assert.equal(sinc(0), 1);
});
test('narrower slit gives a wider central lobe (first zero at lambda / a)', () => {
  assert.ok(slitMinima({ a: 3, lambda })[0] > slitMinima({ a: 10, lambda })[0]);
});
