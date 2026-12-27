import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './fibre-optics.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  near(at('bend', 0).B, 28, 0.2); [[20, 13.2], [40, 25.4], [60, 35.3], [80, 41]].forEach(([a, b], i) => { const q = at('law', i); near(q.a, a, 1e-9); near(q.b, b, 0.06); }); const c = [1, 2, 3, 4].map(i => at('critical', i)); near(c[0].out, 31, 0.2); near(c[1].out, 59, 0.5); assert.ok(c[1].R < 0.1); near(c[2].a, 41.8, 0.02); assert.ok(c[2].out > 89.5); assert.equal(c[3].out, null); assert.equal(c[3].R, 1);
  const f = [1, 2].map(i => at('fibre', i)); assert.ok(!f[0].stays && f[1].stays); near(f[1].million, 2.4, 0.05); near(f[1].cone, 14, 0.1); near(f[1].mirror, 0.37, 0.005); const q = at('cable', 1); assert.ok(q.ms < 6 && q.ms > 5.6); near(q.at50, 0.1, 1e-9); near(q.at100, 0.01, 1e-9); near(q.at300, 1e-6, 1e-12); near(at('thin', 0).ns1, 68, 0.5); assert.ok(at('thin', 0).ns3 > 200); const t = at('fastest', 0).times; near(t[0], 283, 0.5); near(t[1], 272, 0.5); near(t[2], 260, 0.5);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
