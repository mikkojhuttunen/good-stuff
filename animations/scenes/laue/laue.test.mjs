import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './laue.mjs';
import { laueK, laueSpots, CUBIC } from '../../engine/physics/xray.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, 12.5, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('laueK: the reflected wave lies on its own Ewald sphere, and G.beam >= 0 never reflects', () => {
  for (const G of [[-1, 2, 0], [-3, 1, 2], [-0.5, -4, 0]]) { const kk = laueK(G, [1, 0, 0]); assert.ok(Math.abs(Math.hypot(G[0] + kk, G[1], G[2]) - kk) < 1e-12); }
  assert.equal(laueK([1, 2, 0], [1, 0, 0]), null); assert.equal(laueK([0, 3, 0], [1, 0, 0]), null);
});
test('laueSpots: elastic scattering |k\'| = k, k in the band, and the fcc rule', () => {
  const sp = laueSpots(CUBIC.fcc, { kmin: 3, kmax: 9, hmax: 12 });
  assert.ok(sp.length > 100);
  for (const s of sp) { assert.ok(Math.abs(Math.hypot(...s.kp) - s.k) < 1e-9); assert.ok(s.k >= 3 && s.k <= 9); const [h, k, l] = s.hkl.map((v) => ((v % 2) + 2) % 2); assert.ok(h === k && k === l); assert.ok(s.G[2] < 0); }
});
test('film: aligned along a 4-fold axis the pattern is symmetric under a quarter turn; tilting breaks it', () => {
  const key = (s) => [Math.round(s.kp[0] * 1e4), Math.round(s.kp[1] * 1e4)];
  const aligned = laueSpots(CUBIC.fcc, { kmin: 3, kmax: 9 }), set = new Set(aligned.map((s) => key(s).join()));
  const near = (p) => [...set].some((q) => { const [a, b] = q.split(',').map(Number); return Math.abs(a - p[0]) <= 1 && Math.abs(b - p[1]) <= 1; });
  for (const s of aligned) assert.ok(near([-Math.round(s.kp[1] * 1e4), Math.round(s.kp[0] * 1e4)]), 'rotated spot ' + s.hkl);
  const tilted = laueSpots(CUBIC.fcc, { kmin: 3, kmax: 9, ay: 0.15, ax: 0.08 }), ts = new Set(tilted.map((s) => key(s).join()));
  assert.ok(tilted.some((s) => !ts.has([-Math.round(s.kp[1] * 1e4), Math.round(s.kp[0] * 1e4)].join())));
});
test('construction: the number of lit points grows with the bandwidth; all lit points satisfy the condition', () => {
  const at = (t) => frame({ ...base, ...CLIPS.construction, t }).counts;
  assert.ok(at(7).lit > at(0).lit + 10); assert.ok(at(7).kmax > at(0).kmax);
  for (const [, , kw] of at(7).all) assert.ok(kw >= at(7).kmin && kw <= at(7).kmax);
});
test('film counts: fcc pattern is 4-fold symmetric when aligned; sc has more spots than fcc (no selection rule)', () => {
  const n = (type, tilt) => frame({ ...base, ...CLIPS.film, type, tilt }).counts.unique;
  assert.equal(n('fcc', 0) % 4, 0); assert.ok(n('sc', 0) > n('fcc', 0));
});
test('kit font and text off', () => {
  assert.match(frame({ ...base, ...CLIPS.film, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.film, t: 1, text: false, labels: [] }).svg, /<text[^>]*>(crystal|wavelengths)/);
});
