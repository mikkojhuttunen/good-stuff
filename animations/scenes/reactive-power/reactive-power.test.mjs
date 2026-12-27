import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './reactive-power.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  assert.deepEqual(at('elements', 4).lag, [0, 90, -90]); near(at('swing', 4).cancel, 0, 1e-12); const t = [0, 1, 2, 3, 4].map(i => at('triangle', i)); near(t[1].S, 100, 1e-9); near(t[1].cos, 0.8, 1e-9); near(t[2].I, 1, 1e-9); assert.ok(t[3].q < 0 && t[3].I > 1.1); near(t[4].cos, 0.98, 0.002); assert.ok(t[4].I < 1.025);
  const u = [0, 1, 2, 3, 4].map(i => at('voltage', i).U); near(u[0], 110, 0.5); near(u[1], 97, 0.5); near(u[2], 110, 0.5); near(u[3], 121, 0.5); assert.ok(u[4] < 115); const l = [0, 1].map(i => at('voltage', i)); near(l[0].loss, 3.3, 0.05); near(l[1].loss, 5.8, 0.05); near(l[0].I, 525, 1); near(l[1].I, 694, 1); near(at('phases', 3).zero, 0, 1e-12); near(at('phases', 4).power, 1.5, 1e-12);
  const b = [0, 1, 2, 3, 4].map(i => at('balance', i)); near(b[0].f, 50, 1e-9); assert.equal(b[1].load, 300); assert.ok(b[1].f < 49.98 && b[1].load - b[1].made > 100); near(b[2].f, 50, 0.02); assert.ok(b[3].f > 50.02 && b[3].made - b[3].load > 100); near(b[4].f, 50, 0.01); assert.ok(b[0].low > 49.9 && b[0].high < 50.1); assert.ok(at('limits', 4).f > 49.9); assert.ok(at('limits', 3).f <= 48.8 && at('limits', 1).f < 49.9);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
