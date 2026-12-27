import test from 'node:test';
import assert from 'node:assert/strict';
import * as a from './capenergy.mjs';
import { integral } from './calculus.mjs';
const near = (x, y, e) => assert.ok(Math.abs(x - y) <= e, x + ' vs ' + y), { E, C, R } = a.CAP;
test('portions: the sum grows towards C U^2 / 2, short by 1/n', () => { near(a.energy(C, E), 0.06075, 1e-12); for (const n of [6, 48, 1000]) near(a.portions(C, E, n).sum, a.energy(C, E) * (1 - 1 / n), 1e-12); });
test('heat: half of what the battery gives, whatever the resistance', () => { for (const r of [100, 1000, 5000]) { const o = { E, C, R: r }; near(integral(t => a.heatPower(t, o), 0, 20 * r * C, 4000), a.energy(C, E), 1e-7); near(a.heat(1e9, o), C * E * E - a.energy(C, E), 1e-12); } });
test('bent curve: the area is the integral, and less than half of Q U', () => { const q = 0.0135, w = a.bentWork(q, a.BENT); near(w, integral(x => a.bent(x, a.BENT), 0, q, 400), 1e-9); near(a.bent(q, a.BENT), 9, 0.02); assert.ok(w < 0.95 * 0.5 * q * a.bent(q, a.BENT)); });
test('plates: twice the gap, twice the voltage and energy; the field stays and the work is force times distance', () => { const Q = a.plates({ ...a.PAIR, Q: 1 }).C * 100, p = a.plates({ ...a.PAIR, Q }), q = a.plates({ ...a.PAIR, d: 2e-3, Q }); near(p.U, 100, 1e-9); near(q.U, 200, 1e-9); near(q.field, p.field, 1e-6); near(q.energy / p.energy, 2, 1e-12); near(p.force * 1e-3, q.energy - p.energy, 1e-15); near(p.density * a.PAIR.A * a.PAIR.d, p.energy, 1e-15); });
