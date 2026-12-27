import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './magnetism.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const c = at('compass', 3); assert.ok(c.inGap > 0 && c.side < 0); const w = at('wire', 1); near(w.now, 20, 1e-9); near(w.near, 200, 0.01); near(w.far, 100, 0.01); assert.ok(w.up[0] < 0); near(at('wire', 2).now, -20, 1e-9); const q = at('coil', 4); near(q.mT, 5, 0.05); near(q.gain, 50, 2); const d = at('domains', 0); near(d.start, 0, 1e-9); near(at('domains', 2).M, 1, 0.005); assert.ok(at('domains', 3).M > 0.6 && at('domains', 3).M < 0.98); near(at('domains', 4).M, 0, 1e-9);
  const f = at('wires', 4); near(f.cord, 4, 1e-6); near(f.fault, 200, 1e-6); const m = at('motor', 2); near(m.a, 90, 1e-6); near(m.M, 0, 1e-6); near(m.top, 50, 1e-9); near(m.F, 1, 1e-9); assert.equal(at('motor', 3).dir, -1); const a = at('atoms', 3); near(a.J, 1750, 25); near(a.B, 2.2, 0.03);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
