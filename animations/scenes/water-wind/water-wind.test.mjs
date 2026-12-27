import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './water-wind.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const f = at('fall', 4); near(f.E, 235440, 1); assert.equal(f.Q, 900); near(f.P, 192, 2); const r = [0, 1, 2, 3, 4].map(i => at('river', i)); near(r[1].Q, 600, 1); near(r[2].Q, 300, 1); near(r[2].now / r[0].now, 1 / 3, 0.01); near(r[4].now, 62, 1); near(r[4].both, 250, 5);
  near(at('air', 1).tonnes, 108, 1); near(at('air', 3).ratio, 8, 1e-9); const c = [0, 1, 2, 3, 4].map(i => at('curve', i)); assert.equal(c[0].now, 0); near(c[1].v, 7, 0.01); near(c[1].now / 5.6, 0.28, 0.02); assert.equal(c[2].now, 5.6); assert.equal(c[3].now, 5.6); assert.equal(c[4].now, 0);
  near(at('betz', 3).share, 0.593, 0.001); assert.ok(at('betz', 2).share < at('betz', 1).share - 0.01); const s = at('heat', 5); near(s.surplus, 530, 5); near(s.tonne, 50, 1e-9); near(s.warm, 180, 5); near(s.days, 4.2, 0.05); const t = [0, 1, 2, 3, 4].map(i => at('together', i)); t.forEach(q => near(q.w + q.q, q.w > 190 ? q.w : 190, 1e-9)); assert.ok(t[0].short <= 0); assert.ok(t[1].w > 100 && t[2].w < 20);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
