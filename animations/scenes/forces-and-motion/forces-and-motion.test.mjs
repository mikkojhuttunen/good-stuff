import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frame, duration, CLIPS, keyCount, stage } from './forces-and-motion.mjs';
import { TXT } from './text.mjs';
import { CHARACTERS } from './characters.mjs';
import { deck } from './beamer/make-json.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  near(at('push', 1).a, 3, 1e-9); near(at('push', 1).b, 3, 1e-9); assert.ok(at('push', 2).stopped); near(at('push', 3).a, 3, 1e-9); near(at('forces', 3).f, 3.9, 0.05); near(at('forces', 1).w, 19.6, 0.05); assert.deepEqual(at('mass', 2).v, [6, 3, 1.5]);
  near(at('friction', 1).f, 3, 1e-9); near(at('friction', 2).f, 5.9, 0.05); assert.ok(!at('friction', 2).slip && at('friction', 3).slip); near(at('friction', 3).f, 3.9, 0.05); assert.deepEqual(at('pair', 2).v, [1, 2]); at('brake', 3).d.forEach((d, i) => near(d, [14, 56, 98][i], 0.5)); near(at('brake', 1).react[0], 14, 0.5); near(at('brake', 1).react[1], 28, 0.5);
  near(at('fall', 2).t, 4, 1e-9); assert.ok(at('fall', 2).drag > at('fall', 2).w / 3); near(at('fall', 3).v, 56, 0.5); near(at('fall', 3).drag / at('fall', 3).w, 1, 0.01);
});
test('words: both languages, five captions, three answers, every word used exists', () => {
  assert.deepEqual(Object.keys(TXT.en).sort(), Object.keys(TXT.fi).sort()); const src = Object.keys(CLIPS).map(n => readFileSync(new URL('./clips/' + n + '.mjs', import.meta.url), 'utf8')).join('');
  for (const l of ['en', 'fi']) { for (const [, w] of src.matchAll(/\bT\.(\w+)/g)) assert.ok(w in TXT[l], l + ' ' + w); for (const n of Object.keys(CLIPS)) { assert.equal(TXT[l].keys[n].length, keyCount(n)); assert.equal(TXT[l].answers[n].length, 3); TXT[l].keys[n].forEach(s => assert.ok(s.length <= 76, s)); TXT[l].titles[n].forEach(s => assert.ok(s.length <= 55, s)); } }
});
test('character: one cue per key moment, at most two gestures, same list in the deck, can be left out', () => {
  for (const [n, c] of Object.entries(CHARACTERS)) { assert.equal(c.cues.length, keyCount(n)); assert.ok(c.cues.filter(q => q.kind !== 'hold').length <= 2); } assert.deepEqual(JSON.parse(readFileSync(new URL('./beamer/characters.json', import.meta.url), 'utf8')), deck);
  assert.match(frame({ ...base, clip: 'push', t: 3 }).svg, /data-placeholder/); assert.doesNotMatch(frame({ ...base, clip: 'push', t: 3, character: 'none' }).svg, /data-placeholder/);
});
test('the picture leaves the character its column', () => { for (const clip of Object.keys(CLIPS)) for (let key = 0; key < 5; key++) { const { svg } = frame({ ...base, clip, key, character: 'none', bare: 1, lang: 'fi' }); for (const [, x] of svg.matchAll(/<(?:text|circle|rect)[^>]* c?x="([\d.]+)"/g)) assert.ok(+x <= 1440 || +x === 1920, clip + ' ' + x); } });
test('deterministic, loops, no bad numbers, kit font, text off', () => {
  for (const clip of Object.keys(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 1.3, 7.7, 15.2, duration({ clip }) - 0.01]) { const a = frame({ ...base, clip, t, lang }).svg; assert.equal(a, frame({ ...base, clip, t, lang }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/); }
  for (const clip of Object.keys(CLIPS)) assert.equal(frame({ ...base, clip, t: 0 }).svg, frame({ ...base, clip, t: duration({ clip }) }).svg); assert.match(frame({ ...base, clip: 'mass', t: 9 }).svg, /Kolumbus_variable/); assert.doesNotMatch(frame({ ...base, clip: 'mass', t: 9, text: false }).svg, /<text/); assert.equal(stage([2, 5], 0), 0); assert.equal(stage([2, 5], 3.7), 0); assert.equal(stage([2, 5], 4), 1);
});
test('gradients are defined', () => { for (const clip of Object.keys(CLIPS)) { const { svg } = frame({ ...base, clip, key: 2 }), ids = new Set([...svg.matchAll(/id="([^"]+)"/g)].map(m => m[1])); for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(m[1]), m[1]); } });
