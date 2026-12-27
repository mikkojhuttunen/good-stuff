import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './fusion.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('energies from the masses: known values', () => { near(m.HELIUM.MeV, 26.73, 0.01); near(m.HELIUM.share, 0.0071, 5e-5); near(m.DT, 17.59, 0.01); near(m.per('He-4'), 7.07, 0.01); near(m.per('Fe-56'), 8.79, 0.01); near(m.gain(['H-2', 'H-3'], ['He-4', 'n']), 4 * m.per('He-4') - 2 * m.per('H-2') - 3 * m.per('H-3'), 1e-6); });
test('the Sun: mass lost, hydrogen used, lifetimes in the right order', () => { const r = m.sunRates(), l = m.lifetimes(); near(r.lost / 1e9, 4.26, 0.01); near(r.hydrogen / 1e9, 600, 5); assert.ok(l.coal < 1e4 && l.shrink > 1e7 && l.shrink < 1e8 && l.fusion > 2 * m.SUN.age); });
test('tunnelling: the product of the two curves peaks where the formula says', () => { let best = 0, top = 0; for (let E = 0.5; E < 30; E += 0.001) { const v = m.pairs(E) * m.passes(E); if (v > top) { top = v; best = E; } } near(best, m.window(), 0.01); near(best, 6, 0.3); near(m.hill(m.turning(3)), 0.003, 1e-12); });
test('heat is far too small to climb the hill; fuel holds much energy', () => { assert.ok((m.hill(m.TOUCH) * 1000) / m.thermal(m.SUN.T) > 300); near(m.perKg() / 1e14, 3.37, 0.02); });
