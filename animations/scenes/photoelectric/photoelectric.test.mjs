import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './photoelectric.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const t = at('test', 4); assert.deepEqual(t.freed.slice(0, 2), [0, 0]); assert.ok(t.freed[2] > 0 && t.freed[3] > 3 * t.freed[2]); assert.ok(at('test', 2).freed[2] > 0); assert.ok(at('stopping', 0).U > 0.99); near(t.v / 1e3, 350, 5); const p = at('photon', 4).E; assert.ok(p[0] < 0); assert.ok(p[1] > 0 && p[1] < 0.1); near(p[2], 0.81, 0.005);
  const l = at('line', 1); near(l.f0, 554, 0.5); const s = [0, 1, 2, 3, 4].map(i => at('stopping', i)); assert.ok(s[0].U > 0.9 && s[1].U < 0 && s[1].I > 0); near(s[2].U, -0.35, 0.005); near(s[2].I, 0, 1e-9); near(s[3].I, 0, 1e-9); near(s[4].U, -0.81, 0.005); near(s[4].I, 0, 1e-9);
  const h = [1, 2, 3].map(i => at('planck', i)); assert.ok(h[1].miss < h[0].miss / 3); near(h[2].h, 6.63, 2 * h[2].err); near(h[2].err, 0.22, 0.01); const w = at('twophoton', 1); assert.ok(w.one < 0); near(w.E2, 1.52, 0.01);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
