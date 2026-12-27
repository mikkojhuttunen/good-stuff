import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, keyCount } from './quarks.mjs';
import { CHARACTERS } from './characters.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const c = at('charge', 4); assert.deepEqual([c.p, c.n, c.u, c.d, c.e], [1, 0, 6, 6, 2]); const b = at('beta', 4); near(b.before, b.after, 1e-12); near(b.minutes, 15, 0.5); const n = at('neutrino', 2); near(n.free, 0.78, 0.005); assert.equal(n.n, 3000); assert.equal(at('neutrino', 1).n, 8);
  const m = at('mass', 4); near(m.sum, 9, 0.05); near(m.share, 0.01, 0.001); assert.ok(m.you < 1 && m.you > 0.5); const x = at('pet', 4); near(x.keV, 511, 0.1); assert.equal(x.half, 110); near(x.before, x.after, 1e-12); const p = at('pull', 4); near(p.force / 9.81 / 1000, 15, 0.5); assert.ok(p.energy > 0.938);
});
test('character: one cue per key moment, at most two gestures; the picture leaves its column free', () => {
  for (const [n, c] of Object.entries(CHARACTERS)) { assert.equal(c.cues.length, keyCount(n)); assert.ok(c.cues.filter(q => q.kind !== 'hold').length <= 2); }
  for (const clip of Object.keys(CLIPS)) for (let key = 0; key < 5; key++) for (const lang of ['en', 'fi']) for (const [, x] of frame({ ...base, clip, key, lang, character: 'none' }).svg.matchAll(/<(?:text|circle|rect)[^>]* c?x="([\d.]+)"/g)) assert.ok(+x <= 1440 || +x === 1920, clip + ' ' + x);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
