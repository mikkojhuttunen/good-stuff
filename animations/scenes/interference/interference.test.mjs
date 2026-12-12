import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, michelsonIntensity, crossingBeams, fringeLine, fringeSpacing } from './interference.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);

test('Michelson intensity follows cos^2 of the mirror shift: 1 at equal arms, 0 at a quarter wave, 1 at half', () => {
  const wl = 0.5;
  close(michelsonIntensity(0, wl), 1, 1e-9); close(michelsonIntensity(wl / 4, wl), 0, 1e-9); close(michelsonIntensity(wl / 2, wl), 1, 1e-9);
  close(michelsonIntensity(wl / 8, wl), 0.5, 1e-9); close(michelsonIntensity(0.3 * wl, wl), (1 + Math.cos(4 * Math.PI * 0.3)) / 2, 1e-9);
});
test('fringe spacing on the screen is wl / (2 sin alpha)', () => {
  for (const a of [0.05, 0.09]) close(fringeSpacing(fringeLine(crossingBeams(a), 0.05, 6.2, -0.7, 0.7, 700), 1.4), 0.05 / (2 * Math.sin(a)), 0.01);
});
test('deterministic, no bad numbers, kit font, text off, Finnish', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    assert.ok(duration(c) > 0, name);
    for (const t of [0, 2, 5, duration(c) - 0.01]) {
      const a = frame({ ...base, ...c, t }).svg; assert.equal(a, frame({ ...base, ...c, t }).svg);
      assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' t=' + t);
    }
  }
  assert.match(frame({ ...base, ...CLIPS.michelson, t: 3 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.michelson, t: 3, text: false }).svg, /<text/);
  assert.match(frame({ ...base, ...CLIPS.fringes, t: 7, lang: 'fi' }).svg, /Kaksi/);
});
test('Michelson clip changes while the mirror moves', () => {
  assert.notEqual(frame({ ...base, ...CLIPS.michelson, t: 3.5 }).svg, frame({ ...base, ...CLIPS.michelson, t: 6 }).svg);
});
