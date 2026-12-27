import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './generator.mjs';
import { steady, coast, mains, CURVED, W, MAINS, PEAK } from './setup.mjs';
import { rms, integral } from '../../engine/physics/calculus.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts, slope = (f, t, h = 1e-5) => (f(t + h).flux - f(t - h).flux) / (2 * h);

test('the numbers in the captions are the numbers in the picture', () => {
  near(at('flux', 1).cos, 0.5); assert.equal(at('flux', 0).through, 12); assert.equal(at('flux', 1).through, 6); assert.equal(at('flux', 2).through, 0); near(at('flux', 3).cos, -1); near(at('loop', 0).u, 0); near(at('loop', 2).flux, 0); near(at('loop', 2).u, 0.785, 0.001); near(at('loop', 3).u, 0); near(at('loop', 4).u, -0.785, 0.001); near(at('rms', 0).bridge, 157, 0.1);
  near(at('speed', 1).fast, 1.571, 0.001); near(at('speed', 2).slow, 0.785, 0.001); near(at('rms', 1).u, 325.3, 0.1); near(at('rms', 1).p, 2000, 1e-6); near(at('rms', 2).p, 0, 1e-6); near(at('poles', 1).curved, at('poles', 2).curved, 1e-9); assert.ok(at('poles', 1).flat < 0.72 * at('poles', 1).curved);
});
test('the voltage is minus the slope of the flux: steady, coasting, curved poles', () => { for (const f of [t => steady(t), t => steady(t, 2 * W), t => steady(t, W, CURVED), coast]) for (const t of [0.3, 1.4, 3.1, 6.7]) near(f(t).u, -slope(f, t), 1e-4); });
test('coasting: flux as high as before, voltage peaks in step with the speed', () => { near(at('coast', 3).height, 0.5 * coast(10).w); assert.ok(coast(10).w < 0.15 * coast(0).w); assert.ok(Math.max(...Array.from({ length: 400 }, (_, i) => coast(2 + i / 50).flux)) > 0.499); });
test('mains: effective value 230 V, mean power 1000 W', () => { near(rms(t => mains(t).u, 0, 1 / MAINS.f), 230, 1e-6); near(integral(t => mains(t).p, 0, 0.02) / 0.02, 1000, 1e-6); near(PEAK, 325.27, 0.01); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.3, 5.1, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
