import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './decay-chance.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const c = at('coins', 4); near(c.after[0], 50, 8); near(c.after[1], 25, 7); assert.ok(c.after[2] > 2 && c.after[2] < 10); assert.ok(new Set(c.others).size > 5); const p = at('pulses', 4); assert.equal(new Set(p.show).size, 5, String(p.show)); near(p.mean, 25, 0.4); near(p.inside, 0.72, 0.03); const l = at('longer', 4); assert.deepEqual(l.percent, [20, 10, 1]); assert.deepEqual(l.counts, [25, 100, 10000]); near(l.last, 2.5, 0.06); const b = at('bone', 4); near(b.A, 11460, 1e-6); near(b.E[0], 413, 1); near(b.E[1], 83, 1); near(b.off, 244, 1);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
