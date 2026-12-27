import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './nuclear-plant.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const f = at('fission', 4); near(f.lost, 0.186, 5e-4); near(f.Q, 173, 0.5); assert.equal(f.protons, 92); near(at('binding', 3).gain, f.Q, 1e-6); assert.equal(at('chain', 1).last, 16);
  const m = [0, 1, 2, 3, 4].map(i => at('moderator', i)); near(m[0].v, 20000, 500); assert.ok(m[1].n > 5 && m[1].n < 17); assert.equal(m[2].n, 18); near(m[2].v, 2.2, 0.05); assert.ok(m[3].done && m[4].held);
  const p = at('plant', 4); near(p.sea / 1e6, 2700, 1e-6); near(p.kg, 4.5, 0.05); near(p.coal / 1e6, 15, 0.2); near(p.grams, 4, 0.2); assert.ok(m[4].E < 0.5); const h = [0, 1, 2, 3].map(i => at('afterheat', i)); near(h[0].MW, 4300, 1e-6); near(h[1].t, 3600, 1); near(100 * h[1].share, 1, 0.05); near(h[2].t, 86400, 20); near(100 * h[2].share, 0.44, 0.02); near(h[3].water, 7, 0.5);
  const d = at('delayed', 4); near(d.two, 0.07, 0.002); near(d.twice, 20, 0.5); near(d.settled, 1.9, 0.15); near(d.late, 6.5, 0.6);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
