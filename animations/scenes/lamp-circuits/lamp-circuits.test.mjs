import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './lamp-circuits.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the solved circuits', () => {
  near(at('used', 0).before, 0, 1e-9); const u = at('used', 2); near(u.before, 0.5, 1e-6); near(u.after, 0.5, 1e-6); near(u.P, 3, 1e-6); const s = at('series', 4); near(at('series', 0).I, 0.5, 1e-6); near(s.I, 0.25, 1e-6); near(s.U, 3, 1e-6); near(s.P / s.one, 0.25, 1e-6);
  const p = at('parallel', 3); near(p.each, 0.5, 1e-6); near(p.total, 1, 1e-6); near(at('parallel', 0).total, 0.5, 1e-6); const r = at('remove', 2); near(r.series, 0, 1e-6); near(r.parallel, 0.5, 1e-6); near(r.left, 3, 1e-6); near(at('remove', 0).series, 0.25, 1e-6);
  const h = [0, 1, 2, 3].map(i => at('height', i)); assert.deepEqual(h.map(v => Math.round(v.V * 1e6) / 1e6), [0, 6, 4, 0]); near(h[0].U1, 2, 1e-6); near(h[0].U2, 4, 1e-6); const t = at('together', 3); assert.equal(t.Rs, 36); near(t.Rp, 8, 1e-12); near(t.I, 0.75, 1e-12);
  const q = [0, 1, 2].map(i => at('real', i)); assert.deepEqual(q.map(v => v.n), [1, 2, 4]); near(q[2].U, 4.5, 1e-6); for (const v of q) near(v.U, v.line, 1e-6); near(q[2].loss, 2.25, 1e-6);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
