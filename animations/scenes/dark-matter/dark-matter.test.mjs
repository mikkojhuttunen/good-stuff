import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './dark-matter.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const v = at('solar', 4).v; near(v[0], 47.9, 0.2); near(v[2], 29.8, 0.1); near(v[7], 5.4, 0.1); const a = at('inner', 1), b = at('inner', 2), c = at('inner', 4); near(a.r, 0.5, 1e-9); near(b.r, 1, 1e-9); assert.ok(a.v < b.v && c.v < b.v); near(c.mass, 1, 1e-12);
  near(at('visible', 4).edge, 66, 0.6); const m = at('measured', 4); near(m.shift, 0.107, 0.001); assert.equal(m.n, 15); assert.ok(m.v / m.expected > 2.2 && m.v / m.expected < 2.4); const h = at('halo', 4); near(h.ratio, 5.8, 0.1); near(h.all / 1e9, 259, 1); near(h.seen / 1e9, 44, 1);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
