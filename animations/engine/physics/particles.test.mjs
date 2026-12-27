import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './particles.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('charge: proton, neutron, atoms, and beta decay keeps it', () => { assert.equal(m.charge(m.PROTON), 1); assert.equal(m.charge(m.NEUTRON), 0); near(m.charge(['d']), m.charge(['u', 'e', 'nu']), 1e-12); assert.deepEqual(m.parts(2, 2), { u: 6, d: 6, e: 2 }); for (const [Z, N] of [[1, 0], [6, 6], [92, 143]]) { const q = m.parts(Z, N); assert.equal(q.u * 2 - q.d - q.e * 3, 0); assert.equal(q.u + q.d, 3 * (Z + N)); } });
test('mass: the quarks make up one percent', () => { near(m.share(m.PROTON, m.MASS.p), 0.0096, 1e-4); near(m.share(m.NEUTRON, m.MASS.n), 0.0123, 1e-4); });
test('beta decay: 0.782 MeV, mean about 0.3 MeV, sampling follows the curve', () => { near(m.Q, 0.7823, 1e-4); let a = 0, b = 0; for (let T = 0; T < m.Q; T += 0.0005) { a += m.spectrum(T); b += T * m.spectrum(T); } const d = m.decays(20000); near(d.reduce((s, v) => s + v, 0) / d.length, b / a, 0.004); near(b / a, 0.3, 0.02); assert.ok(Math.max(...d) < m.Q); });
test('string: nearly one GeV for a femtometre, about 146 000 N', () => { near(m.PULL, 0.91, 0.01); near(m.force(), 1.46e5, 1e3); });
test('PET: 511 keV for each photon, charge kept, about one part in ten thousand left after a day', () => { near(m.ANNIHILATION, 511, 0.01); near(m.charge(['u']), m.charge(['d', 'anti_e', 'nu']), 1e-12); near(m.remains(110), 0.5, 1e-12); near(m.remains(1440) * 1e4, 1.1, 0.1); });
