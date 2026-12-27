import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './hot-light.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const b = [1, 2, 3, 4].map(i => at('bar', i)); near(b[0].W, 418, 1); near(b[1].T, 773.15, 1e-6); near(b[2].T, 1073.15, 1e-6); near(b[3].T, 1473.15, 1e-6); assert.ok(b[1].red < 0.01 && b[2].red > 10); assert.ok(b[3].visible < 0.001); const p = at('peak', 4); [0.97, 0.72, 0.58, 0.5].forEach((v, i) => near(p.top[i], v, 0.006)); near(p.product, 2898, 1);
  const w = at('power', 4); near(w.W[0], 460, 1.5); near(w.W[1] / w.W[0], 16, 1e-9); near(w.W[2] / w.W[0], 256, 1e-9); near(w.sun / 1e6, 63, 0.3); const l = at('lamp', 2); near(l.share, 0.05, 0.002); assert.ok(l.sun > 1 / 3); assert.ok(l.top > 1); const c = at('camera', 3); assert.ok(c.out > 800 && c.out < 900); near(c.net, 130, 6); near(c.dressed, 70, 1); near(c.top, 9.5, 0.1); assert.ok(c.black > 85 && c.shiny < 27);
  const s = at('stars', 4); assert.ok(s.top[0] > 0.7 && s.top[1] > 0.49 && s.top[1] < 0.55 && s.top[2] < 0.4); const q = at('quanta', 4); near(q.kT, 0.5, 0.01); near(q.E[2], 6.2, 0.01); assert.ok(q.ratio[0] < 2 && q.ratio[2] > 1000); near(q.cmb, 1.06, 0.01);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
