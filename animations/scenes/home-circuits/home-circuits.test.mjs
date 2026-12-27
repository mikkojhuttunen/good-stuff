import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, keyCount, stage } from './home-circuits.mjs';
import { CHARACTERS } from './characters.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  [8.7, 13, 19.6].forEach((I, i) => near(at('overload', i + 1).I, I, 0.05)); assert.ok(at('overload', 4).over > 1.13 && at('overload', 4).over < 1.45); [37, 149, 224].forEach((W, i) => near(at('heat', i + 1).W, W, 0.6)); const c = at('short', 2); near(c.I, 460, 1e-9); near(c.hit, 0.234, 0.002); near(c.t, c.hit, 1e-9); assert.ok(at('short', 4).saved < 26);
  const b = at('body', 2); near(b.dry, 115, 1e-9); near(b.wet, 230, 1e-9); near(b.times, 70, 1); near(at('rcd', 1).back, 8.7, 1e-9); near(at('rcd', 2).leak, 0.03, 1e-9); assert.ok(at('rcd', 4).cut && !at('rcd', 3).cut); near(at('led', 2).R, 350, 1e-9); near(at('led', 2).I, 0.02, 1e-6); near(at('led', 4).I, 0, 1e-6); const q = at('charger', 4); near(q.hi, 8.6, 1e-9); assert.ok(q.lo > 6.5 && q.lo < 7.6);
});
test('character: one cue per key moment, at most two gestures; the picture leaves its column free', () => {
  for (const [n, c] of Object.entries(CHARACTERS)) { assert.equal(c.cues.length, keyCount(n)); assert.ok(c.cues.filter(q => q.kind !== 'hold').length <= 2); } assert.equal(stage([2, 5], 3.7), 0); assert.equal(stage([2, 5], 4), 1);
  for (const clip of Object.keys(CLIPS)) for (let key = 0; key < 5; key++) for (const lang of ['en', 'fi']) for (const [, x] of frame({ ...base, clip, key, lang, character: 'none' }).svg.matchAll(/<(?:text|circle|rect)[^>]* c?x="([\d.]+)"/g)) assert.ok(+x <= 1440 || +x === 1920, clip + ' ' + x);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
