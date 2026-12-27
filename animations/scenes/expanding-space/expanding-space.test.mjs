import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './expanding-space.mjs';
import { SUPERNOVAE } from '../../engine/physics/cosmos.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const s = at('stretch', 4); near(s.a, 2, 1e-9); near(s.nm, 960, 1e-6); near(s.front, 0.32, 1e-9); const l = at('lines', 4); near(l.v, 18000, 50); near(l.d, 870, 5); near((l.d * 0.02) / 0.06, 290, 2); assert.ok(l.last < 700); const h = at('hubble', 4); near(h.v300, 6700, 50); near(h.H, 22, 0.5); for (const [n, v, d] of SUPERNOVAE) assert.ok(v / d > 64 && v / d < 84, n); const a = at('age', 4); near(a.AGE, 13.8, 0.05); near(a.HUBBLE, 14.5, 0.05); near(a.TURN, 6, 0.2);
  const g = at('glow', 4); near(g.WHEN, 370, 5); near(g.T0, 2973, 3); near(g.now, 2.7255, 1e-3); near(g.peakNow, 1.06, 0.01); const f = at('far', 4); near(f.START * 1000, 280, 5); near(f.travel, 13.5, 0.05); near(f.D, 34, 0.5); near(f.nm, 1877, 1); assert.ok(f.TOP[1] > 2 * f.NEAR); const b = at('bound', 4); near(b.WOULD, 52, 0.5); near(b.gap, 5.6 / 3.26156, 1e-9);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
