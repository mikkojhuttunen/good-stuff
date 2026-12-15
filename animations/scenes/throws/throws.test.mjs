import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, SPEC, G, V_UP, V_ANGLE } from './throws.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };
const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, a + ' vs ' + b);
const at = (clip, t, extra = {}) => frame({ ...CLIPS[clip], t, ...extra });

test('deterministic, no bad numbers, en and fi, several times, all palettes', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const palette of ['nightlab', 'bench', 'slide']) for (const t of [0, 0.7, 2, 3.5, 5, duration(c) - 0.01]) {
    const a = frame({ ...base, palette, ...c, t, lang }).svg;
    assert.equal(a, frame({ ...base, palette, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam and the picture is hidden at the seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name);
    assert.match(frame({ ...base, ...c, t: 0 }).svg, /<g opacity="0">/);
  }
});
test('kit font, text off, unsafe font option', () => {
  assert.match(at('up', 2).svg, /font-family="Kolumbus_variable, cursive"/);
  for (const clip of Object.keys(CLIPS)) assert.doesNotMatch(at(clip, 5, { text: false }).svg, /<text/, clip);
  assert.doesNotMatch(at('up', 2, { font: 'x"><script>' }).svg, /<script/);
  assert.match(at('up', 0).svg, /Throw straight up/); assert.match(at('up', 0, { lang: 'fi' }).svg, /Heitto suoraan ylös/);
});

test('up: constant acceleration g, speed zero at the top, symmetric return', () => {
  const S = SPEC.up, tv = s => S.t0 + s / S.slow;                // video time of simulated time s
  const apex = at('up', tv(V_UP / G)).counts;
  close(apex.v, 0, 1e-9); close(apex.a, -G); close(apex.h, (V_UP * V_UP) / (2 * G));
  close(apex.apex, apex.h);
  const [a, b] = [0.5, 2 * V_UP / G - 0.5].map(s => at('up', tv(s)).counts);
  close(a.h, b.h); close(a.v, -b.v);
  assert.equal(at('up', S.t0 - 0.2).counts.flying, false);
  assert.equal(at('up', tv(1)).counts.flying, true);
  assert.equal(at('up', tv(2 * V_UP / G) + 0.2).counts.flying, false);
  // the velocity arrow vanishes at the top, the gravity arrow does not
  const top = at('up', tv(V_UP / G), { palette: 'bench', style: 'plain' }).svg;
  assert.match(top, /Velocity: 0\.0 m\/s/); assert.match(top, /Acceleration: 9\.81 m\/s² down/);
  assert.match(at('up', tv(1), { lang: 'fi' }).svg, /Nopeus: 4,2 m\/s ylös/);
});

test('sideways: same height and same landing time, constant sideways speed', () => {
  const S = SPEC.sideways;
  for (const s of [0.2, 0.5, 0.8, 1.0]) {
    const c = at('sideways', S.t0 + s / S.slow).counts;
    close(c.drop[1], c.thrown[1]); close(c.vDrop[1], c.vThrown[1]); close(c.vThrown[0], 10);
    close(c.thrown[0], 10 * s);
  }
  const end = at('sideways', S.t0 + 1.2 / S.slow).counts;
  close(end.Tf, Math.sqrt(2 * 5 / G)); close(end.landDrop, end.Tf); close(end.drop[1], 0); close(end.thrown[0], end.range);
  assert.match(at('sideways', S.t0 + 1.2 / S.slow).svg, /Both land after 1\.01 s/);
  assert.match(at('sideways', S.t0 + 1.2 / S.slow, { lang: 'fi' }).svg, /ajassa 1,01 s/);
});

test('angle: 30 and 60 degrees land together at v^2 sin(2a)/g, 45 degrees goes farthest', () => {
  const r = at('angle', 0.8).counts.ranges;
  close(r[0], r[1], 1e-9); close(r[0], (V_ANGLE ** 2 * Math.sin(Math.PI / 3)) / G);
  const f = at('angle', 0.8).counts.flights;
  assert.ok(f[0] < f[1], 'the flatter throw lands first');
  const m = at('maxrange', 0.8).counts.ranges;
  close(m[1], V_ANGLE ** 2 / G); assert.ok(m[1] > m[0] && m[1] > m[2]);
  close(m[0], m[2]);
});
test('angle: results appear only after landing', () => {
  const S = SPEC.angle, f = at('angle', 0).counts.flights;
  const before = at('angle', S.t0 + (f[0] - 0.3) / S.slow).svg, between = at('angle', S.t0 + (f[0] + 0.3) / S.slow).svg, after = at('angle', S.t0 + (f[1] + 0.3) / S.slow).svg;
  assert.doesNotMatch(before, /range 35\.3/);
  assert.equal((between.match(/range 35\.3 m/g) || []).length, 1);
  assert.equal((after.match(/range 35\.3 m/g) || []).length, 2);
  assert.match(frame({ ...CLIPS.angle, t: S.t0 + (f[1] + 0.3) / S.slow, lang: 'fi' }).svg, /kantama 35,3 m/);
});
test('speeds stay under the 650 px/s rule on screen', () => {
  // fastest on-screen speeds: up 14 m/s at 56 px/m; sideways about 14 m/s at 90 px/m; angle 20 m/s at 36 px/m
  const px = (v, sc, slow) => v * sc * slow;
  assert.ok(px(V_UP, 56, SPEC.up.slow) < 650);
  assert.ok(px(Math.hypot(10, 9.9), 90, SPEC.sideways.slow) < 650);
  assert.ok(px(V_ANGLE, 36, SPEC.angle.slow) < 650);
});

test('key frames: every clip has five key moments with captions in both languages, and a key frame is a pure function of the key', async () => {
  const { keyCount } = await import('./throws.mjs');
  for (const [name, c] of Object.entries(CLIPS)) {
    assert.equal(keyCount(name), 5, name);
    for (const lang of ['en', 'fi']) for (let i = 0; i < 5; i++) {
      const a = frame({ ...c, key: i, lang }).svg; assert.equal(a, frame({ ...c, key: i, lang }).svg);
      assert.doesNotMatch(a, /NaN|undefined|Infinity/); assert.doesNotMatch(a, /Slow motion|Hidastettu/);   // no slow-motion note on slides
      assert.match(a, /opacity="1"/);
    }
    assert.notEqual(frame({ ...c, key: 0 }).svg, frame({ ...c, key: 4 }).svg);
  }
  assert.match(frame({ ...CLIPS.up, key: 2 }).svg, /At the very top the speed is zero/);
});
