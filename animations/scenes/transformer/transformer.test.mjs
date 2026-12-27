import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './transformer.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const h = [1, 2, 3, 4].map(i => at('how', i)); near(h[0].u2 / h[0].u1, 0.5, 1e-9); near(h[1].u2 / h[1].u1, 0.5, 1e-9); assert.ok(h[2].dc && h[2].u2 > 1 && h[2].u2 < 2.9); assert.ok(h[3].u2 < 0.01 && h[3].u1 === 6); assert.deepEqual([1, 2, 3].map(i => at('turns', i).U), [3, 6, 12]); for (const i of [2, 3]) near(at('power', i).P, 12, 1e-9); assert.equal(at('power', 3).I, 4);
  const l = [1, 2, 3].map(i => at('loss', i)); near(l[0].I, 43, 0.5); near(l[0].share, 0.19, 0.002); near(l[0].loss / l[1].loss, 100, 1e-6); near(l[2].loss, 0.19, 0.002); const c = at('chain', 0); near(c.I[0], 144, 0.5); near(c.share[2], 50, 1e-6); assert.ok(c.share[0] < 0.2 && c.share[1] < 2); assert.deepEqual([0, 1, 2, 3].map(i => at('sheets', i).loss), [100, 25, 6.25, 1.5625]); near(at('optimum', 0).best[1], 440, 1e-9); near(at('optimum', 0).range[0], 400, 5); near(at('optimum', 0).range[1], 480, 8); near(h[1].flux * 1e6, 0, 0.01); near(Math.abs(h[1].u1), 8.5, 0.02);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
