import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './optical-table.mjs';
import { michelson, tilt } from './setups.mjs';

const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' };
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b);

test('the beam turns by twice the mirror angle', () => { for (const d of [-8, -3, 0, 1, 5, 8]) near(tilt(d).beam, 2 * d); });
test('the spot moves by L tan(2 a) on the screen', () => { for (const d of [-8, 4, 8]) near(tilt(d).spot[0] - tilt(0).spot[0], -240 * Math.tan(2 * d * Math.PI / 180)); });
test('Michelson: all light is absorbed, half at the detector and half back at the laser', () => {
  const { parts, paths } = michelson(), names = parts.flatMap(p => p.surfaces.map(() => p.kind)), sum = {};
  for (const p of paths) { assert.equal(p.end, 'absorbed'); const n = names[p.hits.at(-1).index]; sum[n] = (sum[n] || 0) + p.I; }
  near(sum.detector, 0.5); near(sum.laser, 0.5);
});
test('Michelson: both arms are equally long', () => {
  const { parts, paths } = michelson(), names = parts.flatMap(p => p.surfaces.map(() => p.kind)), at = paths.filter(p => names[p.hits.at(-1).index] === 'detector').map(p => p.opl.at(-1));
  assert.equal(at.length, 2); near(at[0], at[1]);
});
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) {
    const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, 7.1, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n); }
  }
});
test('kit font only, and text can be turned off', () => {
  const a = frame({ ...base, ...CLIPS.view, t: 6 }).svg; assert.match(a, /Kolumbus_variable/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.view, t: 6, text: false }).svg, /<text/);
});
test('light pulses move slower than 650 px/s on the page', () => {
  const at = t => [...frame({ ...base, ...CLIPS.view, t }).svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  for (const t of [0.7, 1.2, 3, 4, 5.7, 6.2]) { const [a] = at(t), [b] = at(t + 0.04); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.04 < 650, 't = ' + t); }
});
