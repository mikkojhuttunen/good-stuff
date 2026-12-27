import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, keyCount } from './quantum-dot.mjs';
import { CHARACTERS } from './characters.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const d = at('dots', 4); d.nm.reduce((a, b) => (assert.ok(b > a), b)); assert.ok(d.hair > 20000 && d.hair < 26000); [0.4, 1.5, 3.4].forEach((v, i) => near(at('box', 4).E[i], v, 0.05)); near(at('squeeze', 0).E, 0.09, 0.005); near(at('squeeze', 1).E, 0.38, 0.005); near(at('squeeze', 1).times, 4, 1e-9); near(at('squeeze', 3).E, 1.5, 0.05);
  const c = at('colour', 3); near(c.big, 1.9, 0.05); near(c.small, 2.6, 0.05); near(c.nm[0], 641, 1); near(c.nm[1], 472, 1); near(c.bulk, 1.7, 0.05); assert.deepEqual([1, 2, 3].map(q => at('orbital', q).n), [10, 200, 2000]); near(at('orbital', 4).most, 53, 0.1); const q = at('screen', 3); assert.ok(q.E[0] > q.E[1] && q.E[1] > q.E[2]); const mic = at('microscope', 3); assert.ok(mic.nm.every(v => v > mic.edge + 30) && mic.edge > 470); assert.ok(at('shapes', 3).onRing < 1e-4);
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
