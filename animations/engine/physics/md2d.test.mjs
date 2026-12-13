import test from 'node:test';
import assert from 'node:assert/strict';
import { createCrystal, step, run, coordination, coreX, G_MODEL } from './md2d.mjs';

const shear = (s, d, v = 0.04) => { const n = Math.round(d / v / 0.008); let a = 0, c = 0; for (let i = 0; i < n; i++) { step(s, { gamma: 0.3, v }); if (i > n * 0.8) { a += s.tau; c++; } } return a / Math.max(1, c); };

test('perfect crystal relaxes to a lattice with six neighbours everywhere and no stress', () => {
  const s = createCrystal({ cols: 12, rows: 8 }), c = coordination(s);
  for (let i = 0; i < s.n; i++) if (s.type[i] === 0) assert.equal(c[i], 6);
  assert.ok(Math.abs(s.tau) < 1e-3);
});
test('elastic shear: stress is G times the strain, with G close to G_MODEL', () => {
  const s = createCrystal({ cols: 12, rows: 12 }), d = 0.15, tau = shear(s, d, 0.02), gamma = s.disp / s.H;
  assert.ok(Math.abs(tau / gamma / G_MODEL - 1) < 0.2, 'G = ' + tau / gamma);
});
test('edge dislocation: one pair of five- and seven-coordinated core atoms and a localised core', () => {
  const s = createCrystal({ cols: 16, rows: 10, kind: 'dislocation' }), c = coordination(s);
  const five = [...c].filter((v, i) => v === 5 && s.type[i] === 0).length, bad = [...c].filter((v, i) => v !== 6 && s.type[i] === 0).length;
  assert.ok(five >= 1 && bad <= 4, 'five ' + five + ' bad ' + bad);
  assert.ok(coreX(s) !== null);
});
test('the dislocation glides one lattice constant per Burgers vector of slip', () => {
  const s = createCrystal({ cols: 16, rows: 10, kind: 'dislocation' }), x0 = coreX(s); shear(s, 0.5);
  const dx = (((coreX(s) - x0) % s.L) + s.L) % s.L;
  assert.ok(Math.abs(dx - 0.5 * s.L) < 0.12 * s.L, 'moved ' + dx + ' of ' + s.L);
});
test('slip needs far less stress with a dislocation than in a perfect crystal', () => {
  const peak = (o) => { const s = createCrystal({ cols: 14, rows: 10, ...o }); let m = 0; for (let i = 0; i < 1.6 / 0.04 / 0.008; i++) { step(s, { gamma: 0.3, v: 0.04 }); if (i % 20 === 0 && s.tau > m) m = s.tau; } return m; };
  assert.ok(peak({ kind: 'dislocation' }) < peak({ kind: 'perfect' }) / 8);
});
test('a vacancy removes one atom; an impurity is larger; an interstitial adds one', () => {
  const v = createCrystal({ cols: 12, rows: 8, vacancy: true, obstacleX: 0.5 }), p = createCrystal({ cols: 12, rows: 8 });
  assert.equal([...v.alive].filter(Boolean).length, p.n - 1);
  const m = createCrystal({ cols: 12, rows: 8, impurity: true, impuritySize: 1.3, obstacleX: 0.5 }); assert.equal(Math.max(...m.sz), 1.3);
  const t = createCrystal({ cols: 12, rows: 8, interstitial: 0.6, obstacleX: 0.5 }); assert.equal(t.n, p.n + 1);
});
test('deterministic: same seed and options give the same positions', () => {
  const a = createCrystal({ cols: 12, rows: 8, kind: 'dislocation', seed: 4 }), b = createCrystal({ cols: 12, rows: 8, kind: 'dislocation', seed: 4 });
  run(a, 200, { T: 0.004 }); run(b, 200, { T: 0.004 });
  assert.deepEqual(Array.from(a.x), Array.from(b.x));
});
