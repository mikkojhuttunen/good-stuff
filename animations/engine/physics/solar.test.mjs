import test from 'node:test';
import assert from 'node:assert/strict';
import * as p from './solar.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('sunlight on silicon: the three shares make a whole', () => { const s = p.split(); near(s.through + s.over + s.used, 1, 1e-9); near(s.used, 0.44, 0.005); near(s.through, 0.23, 0.005); near(p.edge(1.12), 1.107, 0.001); near(p.above(0.01) / p.FULL, 1, 0.01); });
test('limit of one layer and of two', () => { let top = [0, 0]; for (let E = 0.7; E < 2.2; E += 0.02) { const l = p.limit(E); if (l > top[1]) top = [E, l]; } near(top[0], 1.3, 0.06); near(top[1], 0.31, 0.01); near(p.limit(1.12), 0.30, 0.005); near(p.tandem(1.68, 1.12), 0.40, 0.01); });
test('the best point of a cell beats its neighbours', () => { const c = p.CELL; for (const d of [-0.02, 0.02]) assert.ok((c.V + d) * c.at(c.V + d) < c.P); near(c.at(c.Voc), 0, 1e-6); near(c.P, 8, 0.1); });
test('pulses of the inverter have the sine as their mean', () => { for (const t of [0.00225, 0.00525, 0.01275]) { let s = 0; const T = 0.001, a = Math.floor(t / T) * T; for (let i = 0; i < 2000; i++) s += p.pwm(a + ((i + 0.5) / 2000) * T) / 2000; near(s, 0.9 * Math.sin(2 * Math.PI * 50 * (a + T / 2)), 0.002); } near(p.ROOF.year, 974, 0); });
