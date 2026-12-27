import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from './climate.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('Earth without an atmosphere: 238 W/m2 and -18 degrees', () => { near(c.absorbed(), 238.2, 0.1); near(c.balanceT(c.absorbed()) - c.ZERO, -18.6, 0.1); });
test('one layer: both the ground and the top are in balance', () => { for (const e of [0, 0.4, 0.78, 1]) { const q = c.oneLayer(e); near(q.through + q.layer, c.absorbed(), 1e-9); near(q.up, c.absorbed() + q.layer, 1e-9); } near(c.oneLayer(1).Ts - c.ZERO, 29.5, 0.6); near(c.oneLayer(c.epsFor(288.15)).Ts, 288.15, 1e-9); near(c.epsFor(288.15), 0.78, 0.005); });
test('spectra: peaks, and hardly any overlap at 4 micrometres', () => { near(c.wien(5772), 0.502, 0.001); near(c.wien(288.15), 10.06, 0.01); const w = c.wien(300); assert.ok(c.planck(w, 300) > c.planck(w * 1.02, 300) && c.planck(w, 300) > c.planck(w * 0.98, 300)); near(c.share(5772, 0.01, 4), 0.99, 0.005); assert.ok(c.share(288.15, 0.5, 4) < 0.005); near(c.share(5772, 0.38, 0.75), 0.44, 0.02); });
test('every doubling of carbon dioxide adds the same', () => { near(c.forcing(560), 3.71, 0.01); near(c.forcing(1120) - c.forcing(560), c.forcing(560), 1e-9); near(c.forcing(426.8), 2.26, 0.01); near(c.respond({ F: 3.71, years: 200 }), 1, 0.02); });
