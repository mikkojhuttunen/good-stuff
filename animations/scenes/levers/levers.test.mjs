import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './levers.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const s = at('seesaw', 2); near(s.d, 0.8, 1e-9); near(s.left, s.right, 1e-9); assert.ok(at('seesaw', 1).left > at('seesaw', 1).right && at('seesaw', 1).tilt > 0); const w = at('seesaw', 3); near(w.d, 0.7, 1e-9); assert.ok(w.right > w.left && w.tilt < 0); const t = at('seesaw', 4); near(t.left, t.right, 1e-9); const c = at('car', 4); near(c.F, 350, 1e-9); near(c.both, 3850, 1e-9); near(c.LIFT, 0.05, 1e-9); near(c.W, 175, 1e-9); near(c.W2, c.W, 1e-9); [0, 1, 2, 3].forEach((i, j) => near(at('wrench', i).M, [60, 60, 120, 60][j], 1e-6));
  const p = at('plank', 2); near(p.x, 2, 1e-9); near(p.sum, 883, 0.5); assert.ok(Math.abs(p.A - p.B) < 0.1 * p.sum); near(at('plank', 3).x, 4, 1e-9); near(at('plank', 4).x, 4.43, 0.005); near(at('plank', 4).A, 0, 1e-6); const q = at('tip', 2); near(q.LIM[1], 24, 0.5); near(q.LIM[0], 45, 1e-9); near(q.deg, q.LIM[1], 1e-9); const a = at('arm', 2); near(a.F, 484, 0.6); near(a.J, 421, 0.6); near(a.way, 8.75, 1e-9);
  near(at('books', 1).reach, 0.5, 1e-9); near(at('books', 2).reach, 0.75, 1e-9); const b = at('books', 3); assert.equal(b.n, 4); assert.ok(b.reach > 1); near(b.cm, 0, 1e-6); assert.equal(b.need, 31);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
