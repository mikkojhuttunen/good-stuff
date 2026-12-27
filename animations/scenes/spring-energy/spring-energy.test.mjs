import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './spring-energy.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const g = [0, 1, 2, 3].map(i => at('graph', i)); near(g[0].x, 0.1, 1e-9); near(g[1].x, 0, 1e-9); near(g[1].v, -0.632, 1e-3); near(g[2].x, -0.1, 1e-9); near(g[3].x, 0.1, 1e-9); near(g[3].T, 0.99, 5e-3); near(at('force', 0).F, -2, 1e-9); near(at('force', 2).F, 0, 1e-9); near(at('force', 3).F, 2, 1e-9);
  const h = at('energy', 1); near(h.x, 0.05, 1e-9); near(h.Ep / h.E, 0.25, 1e-9); near(at('energy', 2).Ek, 0.1, 1e-9); near(at('energy', 4).Ek, 0.1, 1e-9); const a = at('amplitude', 1); near(a.a, 0, 1e-9); near(a.b, 0, 1e-9); near(a.ratio, 4, 1e-9);
  assert.deepEqual(at('mass', 1).rounds, [1, 0, 2]); assert.deepEqual(at('mass', 2).rounds, [2, 1, 4]); near(at('mass', 0).T[1], 1.99, 5e-3); const d = at('damped', 2); near(d.h, 3.5, 0.05); near(d.env, 0.05, 1e-4); const z = at('damped', 4); near(z.E + z.heat, 0.1, 1e-9); assert.ok(z.heat > 0.095); const p = at('general', 1); near(p.TS, 2.01, 5e-3); near(p.TL, 2.37, 5e-3); near(p.a, 10, 0.01); near(at('general', 2).b, 90, 0.01);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
test('a clip at real speed is not called slow motion', () => { for (const lang of ['en', 'fi']) { assert.doesNotMatch(frame({ ...base, clip: 'damped', t: 5, lang }).svg, /Slow motion|Hidastettu/); assert.match(frame({ ...base, clip: 'force', t: 5, lang }).svg, /Slow motion|Hidastettu/); } });
