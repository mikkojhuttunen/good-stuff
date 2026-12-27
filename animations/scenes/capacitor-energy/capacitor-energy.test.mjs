import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './capacitor-energy.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  const c = [0, 1, 2, 3].map(i => at('carry', i)); assert.equal(c[0].n, 0); assert.equal(c[1].n, 1); near(c[1].W, 0, 1e-9); assert.ok(c[2].n === 4 && c[2].W > 0); assert.equal(c[3].n, 6); near(c[3].U, 9, 1e-9); near(c[3].W, 50.625, 1e-6);
  const a = [0, 1, 2, 3].map(i => at('area', i)); assert.deepEqual(a.map(v => v.n), [6, 12, 48, Infinity]); near(a[3].sum, 0.06075, 1e-9); const d = at('double', 0); near(d.E * 1e3, 15.2, 0.05); assert.equal(d.ratio, 4); const h = at('half', 1); near(h.battery, 121.5, 1e-9); near(h.kept, 60.75, 1e-9);
  const f = at('flash', 4); near(f.E, 5.4, 0.05); near(f.in, 1.09, 0.01); near(f.out, 5445, 1); const g = at('general', 3); assert.ok(g.W < 0.95 * g.tri); const p = at('field', 2); near(p.U, 200, 1e-6); near(p.E / p.E0, 2, 1e-9); near(p.work, p.E - p.E0, 1e-15); near(p.field, 1e5, 1e-3);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
