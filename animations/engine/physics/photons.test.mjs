import test from 'node:test';
import assert from 'node:assert/strict';
import { jump, level, take, photonEnergy, wavelength, RY } from './photons.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('the visible lines of hydrogen: measured vacuum wavelengths', () => [[3, 656.47], [4, 486.27], [5, 434.17], [6, 410.29]].forEach(([n, nm]) => near(jump(n, 2).nm, nm, 0.03)));
test('Lyman alpha, Paschen alpha and the ionisation energy', () => { near(jump(2, 1).nm, 121.57, 0.01); near(jump(4, 3).nm, 1875.6, 0.2); near(-level(1), 13.598, 0.001); near(wavelength(photonEnergy(500)), 500, 1e-9); });
test('Z squared: every second line of ionised helium falls on a hydrogen line', () => { for (const n of [3, 4, 5, 6]) near(jump(2 * n, 4, 2).nm, jump(n, 2).nm, 0.3); near(jump(4, 3, 2).nm, 468.7, 0.05); });
test('the ground state takes only fitting photons', () => { assert.equal(take(10.2).n, 2); assert.equal(take(12.09).n, 3); assert.equal(take(11).kind, 'passes'); near(take(15).rest, 15 - RY, 1e-12); });
