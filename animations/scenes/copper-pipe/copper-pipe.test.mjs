import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './copper-pipe.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const r = at('race', 3); near(r.A, 0.32, 0.002); near(r.B, 6.8, 0.05); near(r.ratio, 21, 0.5); const g = at('rings', 2); assert.equal(g.below, -1); assert.equal(g.above, 1); const b = at('balance', 2); near(b.v, 7.4, 0.05); near(b.F, b.MG, 0.5); near(b.MG, 195, 0.5); assert.ok(at('balance', 1).F < b.MG && at('balance', 3).F > b.MG);
  const h = at('heat', 4); near(h.E0, 100, 3); near(h.mW, 14, 0.5); near(h.warm, 0.0006, 0.00005); assert.ok(h.share < 0.001); const m = at('metals', 3); near(m.TIMES[0], 0.3, 0.03); near(m.COLD, 54, 0.5); assert.ok(m.TIMES.every((t, i) => !i || t > m.TIMES[i - 1])); const s = at('sky', 3); near(s.tauMs, 7.5, 0.1); near(s.TP, 0.5, 0.02); const k = at('brake', 2); near(k.v, 9, 0.2); near(k.F, 1, 1e-6); assert.ok(at('brake', 3).F < 0.6); near(at('brake', 4).F, 0, 1e-9);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
