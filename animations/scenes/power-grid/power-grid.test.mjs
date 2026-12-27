import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './power-grid.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const z = at('sizes', 4); near(z.farm, 211, 0.5); near(z.farms, 7.6, 0.05); near(z.mean, 2500, 50); near(z.fresh, 6.5, 0.05); near(at('sync', 1).diff, 2, 0.001); near(at('sync', 3).diff, 0, 0.02); assert.ok(at('sync', 4).on && !at('sync', 3).on); near(at('angle', 1).d, 17.5, 1.6); near(at('angle', 2).d, 36.9, 3); near(at('limit', 2).d, 90, 1); near(at('limit', 3).d, 130, 1); assert.ok(at('limit', 4).gone);
  const f = at('inertia', 4); near(f.slopes[0], 0.116, 0.001); near(f.slopes[1], 0.271, 0.001); const low = at('inertia', 3).now; near(low[1], f.b, 0.002); assert.ok(low[1] < low[0] - 0.2); assert.ok(f.b < f.a - 0.2 && f.b > 49); const h = at('support', 4); assert.ok(h.better > h.low + 0.15); near(at('reactive', 2).I, 2, 0.001); near(at('reactive', 2).mean, 1, 1e-9); near(at('reactive', 4).I, 1, 1e-9);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
