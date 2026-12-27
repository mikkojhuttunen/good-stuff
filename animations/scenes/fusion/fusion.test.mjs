import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, keyCount } from './fusion.mjs';
import { CHARACTERS } from './characters.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const s = at('sun', 4); assert.ok(s.coalOwn > 1000 && s.coal < 9000); near(s.shrink / 1e6, 30, 3); near(s.fusion / 1e9, 10, 1.5); const h = at('helium', 4); near(h.share, 0.007, 2e-4); near(h.MeV, 26.7, 0.05); near(h.gone, 4, 0.4); near(h.hydrogen, 600, 5);
  const c = at('curve', 3); near(c.fusion, 3.5, 0.05); near(c.fission, 0.9, 0.06); near(c.ratio, 4, 0.2); const b = at('barrier', 3); near(b.Eh, 720, 1); near(b.Et, 2, 0.1); near(b.ratio, 350, 10); const p = at('power', 3); near(p.sun, 276, 1); near(p.people, 14, 0.5); near(p.person, 1400, 50); near(p.iter / 1e6, 0.6, 0.01); assert.ok(p.iter / p.sun > 1000); near(at('plant', 1).MeV, 17.6, 0.05); near(at('plant', 4).tonnes, 12, 0.6); near(at('tunnel', 3).E0, 6, 0.3);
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
