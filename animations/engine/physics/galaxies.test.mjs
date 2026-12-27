import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './galaxies.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), n = g.NGC3198;
test('the Earth weighs the Sun, and so does Jupiter', () => { const AU = 1.495979e11, G = 6.6743e-11; near(g.inside(29785, AU, G) / 1.9885e30, 1, 0.002); near(g.inside(13060, 5.203 * AU, G) / 1.9885e30, 1, 0.005); });
test('a uniform ball: speed grows in proportion inside and falls as one over root r outside', () => { const b = g.ball(1, 1, 1); near(b.speed(0.5) / b.speed(1), 0.5, 1e-12); near(b.speed(4) / b.speed(1), 0.5, 1e-12); near(g.inside(b.speed(0.3), 0.3, 1), b.mass(0.3), 1e-12); });
test('a thin disc: peak at 2.15 scale lengths, 0.62 of the root of GM/a, far away like a point', () => { const v = g.disc(1e10, 3), s = Math.sqrt((g.G * 1e10) / 3); let best = 0; for (let r = 0.1; r < 20; r += 0.01) if (v(r) > v(best || 0.1)) best = r; near(best / 3, 2.15, 0.02); near(v(best) / s, 0.62, 0.003); near(v(200) / Math.sqrt((g.G * 1e10) / 200), 1, 0.001); });
test('NGC 3198: the model goes through the measured points; what is visible does not', () => { let chi = 0; for (const [r, v, e] of n.data) chi += ((n.total(r) - v) / e) ** 2; assert.ok(chi < 12, 'chi ' + chi); assert.ok(n.visible(48.2) < 70); near(g.inside(151.9, 48.2) / 1e9, 259, 1); near(n.visibleMass(48.2) / 1e9, 44, 1); near(g.inside(151.9, 48.2) / n.visibleMass(48.2), 5.8, 0.1); });
test('the halo: mass keeps growing outwards and the speed becomes level', () => { near(n.dark.mass(48) / n.dark.mass(24), 2.41, 0.01); near(n.dark.speed(48) / n.dark.speed(30), 1, 0.06); });
