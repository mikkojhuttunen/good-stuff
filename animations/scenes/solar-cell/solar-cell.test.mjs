import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './solar-cell.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const p = at('photon', 4); near(p.E[0], 0.95, 0.005); near(p.E[1], 1.24, 0.005); near(p.E[2], 2.76, 0.006); assert.ok(p.E[0] < p.G && p.E[1] > p.G); const j = at('junction', 4); near(j.V, 0.63, 0.005); near(j.share, 0.24, 0.005); const q = at('spectrum', 4); near(q.Q.through, 0.23, 0.005); near(q.Q.over, 0.33, 0.005); near(q.Q.used, 0.44, 0.005); near(q.LIM, 0.3, 0.005); near(q.REAL, 0.24, 0.005);
  const w = at('power', 3); near(w.P, 8, 0.1); near(w.at, w.P, 1e-6); near(w.Voc, 0.72, 1e-6); near(w.I0, 13, 0.25); near(at('power', 0).at, 0, 1e-6); near(at('power', 1).at, 0, 1e-6); near(w.panel, 480, 5); const r = at('roof', 4); near(r.YEAR, 5800, 50); near(r.ratio, 13, 0.5); const t = at('tandem', 4); near(t.TOP[0], 1.3, 0.06); near(t.SI, 30, 0.5); near(t.TWO, 40, 0.5); assert.ok(t.RECORD.two < t.TWO && t.RECORD.two > t.TOP[1]);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
