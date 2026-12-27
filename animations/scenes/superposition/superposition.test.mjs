import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './superposition.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  near(at('cross', 1).mid, 20, 1e-6); near(at('cross', 3).mid, 0, 1e-9); assert.ok(at('cross', 2).q < 0 && at('cross', 4).q < 0); near(at('end', 3).end, 2, 1e-9); for (const i of [0, 1, 2]) near(at('end', i).end, 0, 1e-9); assert.ok(at('end', 1).back && at('end', 4).back && at('end', 1).sign < 0 && at('end', 4).sign > 0);
  const w = at('water', 3); near(w.gapA, 1, 1e-6); near(w.gapB, 0.5, 1e-6); near(w.sumA, 2, 1e-6); near(w.sumB, 0, 1e-5); near(at('walk', 1).loud, 1, 1e-9); const q = at('walk', 2); near(q.y, 0.5, 0.05); near(q.gap, 0.25, 1e-6); assert.ok(q.loud < 0.1); const l = at('walk', 3); near(l.y, 1.1, 0.05); near(l.gap, 0.5, 1e-6); assert.ok(l.loud > 0.9);
  near(at('headphones', 2).rest, 0.13, 0.005); near(at('headphones', 3).rest, 0.62, 0.005); near(at('headphones', 4).even, 1700, 50); const c = at('coating', 4); near(c.bare, 4, 0.3); near(c.best, 1.3, 0.05); near(c.d, 100, 1); near(c.ratio, 0.302, 1e-3); assert.ok(c.blue > c.best && c.red > c.best); for (const i of [1, 2, 3, 4]) near(at('energy', i).mean, 2, 1e-3); assert.ok(at('energy', 4).even);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
