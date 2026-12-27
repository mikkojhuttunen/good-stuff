import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './decibels.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  near(at('ladder', 3).ratio, 1000, 1e-6); near(at('ladder', 0).top, 0.01, 1e-12); assert.deepEqual([0, 2, 3, 4].map(i => Math.round(at('sources', i).L)), [70, 73, 76, 80]); assert.equal(at('sources', 4).n, 10); assert.deepEqual([0, 1, 2, 3].map(i => Math.round(at('distance', i).L)), [80, 74, 68, 62]); near(at('distance', 1).f, 0.25, 1e-9);
  const h = at('listening', 3).h; near(h[0], 40, 1e-9); near(h[1], 20, 1e-9); near(h[2], 4, 0.05); assert.ok(h[3] < 0.5); near(at('phase', 1).L, 6, 0.05); near(at('phase', 2).L, 3, 0.05); near(at('phase', 3).deg, 180, 1e-6);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
