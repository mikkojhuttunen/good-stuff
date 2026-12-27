import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from './cosmos.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('age of the universe and times of early light', () => { near(p.AGE, 13.8, 0.03); near(p.age(1 / (1 + p.FAR.z)) * 1000, 280, 15); near(p.age(1 / (1 + p.FOG.z)) * 1e6, 375, 12); near(p.scale(p.AGE), 1, 1e-4); near(p.HUBBLE, 14.5, 0.02); near(p.PER_MLY, 20.7, 0.05); });
test('without radiation the age has a closed form', () => { const t = (2 / (3 * Math.sqrt(p.OL))) * Math.asinh(Math.sqrt(p.OL / p.OM)) * p.HUBBLE; near(p.AGE, t, 0.02); });
test('distances: the farthest galaxy, and near ones by Hubble', () => { near(p.comoving(p.FAR.z), 33.8, 0.5); near(p.comoving(0.01) * 1000, (p.C * 0.01) / p.PER_MLY, 1); near(p.lightDistance(p.AGE), 0, 1e-3); let top = 0; for (let t = 0.1; t < 13.7; t += 0.05) top = Math.max(top, p.lightDistance(t)); near(top, 5.9, 0.2); });
test('fog and turning point', () => { near(p.hot(1090), 2973, 3); near(p.AGE - p.age(p.turn()), 6.1, 0.2); });
