import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './battery.mjs';
import { ionAt, electronAt } from '../../engine/cells.mjs';
import { leave, load } from './setup.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers in the picture', () => {
  assert.equal(at('discharge', 0).done, 0); assert.equal(at('discharge', 4).done, 12); assert.equal(at('discharge', 4).way, 0); assert.ok(at('discharge', 1).on > 0.5);
  near(at('voltage', 1).I, 0, 1e-9); near(at('voltage', 2).I, 2.5); near(at('voltage', 3).I, 5); assert.equal(at('voltage', 4).home, 10);
  near(at('load', 1).I, 3.56, 0.005); near(at('load', 3).U, 3.3, 0.01); near(at('charging', 1).s, 0.4, 1e-3); near(at('charging', 2).s, 0.8, 1e-3); near(at('charging', 2).U, 4.2, 1e-3); near(at('charging', 4).t, 84, 0.1); near(at('charging', 1).U - at('charging', 1).E, 0.2); assert.ok(at('charging', 4).U - at('charging', 4).E < 0.011);
  near(at('pack', 1).U, 14.8); near(at('pack', 2).capacity, 20); for (const i of [1, 2, 3]) near(at('pack', i).energy, 74); near(at('pack', 4).energy, 64750); near(at('old', 1).aged, 0.31, 0.005); near(at('old', 2).fresh, 0.8, 1e-3); near(at('old', 2).aged, 0.69, 0.005); near(at('old', 3).aged, 0.8, 1e-3); near(at('old', 3).t, 63.5, 0.1);
});
test('the drawn circuit gives the same current as E / (r + R)', () => { for (const l of load.slice(1)) near(l.sol.I.B, l.I, 1e-6); });
test('nothing moves faster than 650 px/s', () => { for (let t = 0; t < 11; t += 0.05) { const a = leave(t, 12, 0.6), b = leave(t + 0.02, 12, 0.6); a.forEach((m, i) => { for (const f of [ionAt, electronAt]) { const p = f(i, m), q = f(i, b[i]); assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.02 < 650, f.name); } }); } });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
