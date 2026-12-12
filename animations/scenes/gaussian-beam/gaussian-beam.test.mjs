import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './gaussian-beam.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic and free of bad numbers at several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    assert.ok(duration(c) > 0, name);
    for (const t of [0, 1.3, 4, duration(c) - 0.01]) {
      const a = frame({ ...base, ...c, t }).svg, b = frame({ ...base, ...c, t }).svg;
      assert.equal(a, b, name); assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' t=' + t);
    }
  }
});
test('propagation loops without a seam and its wavefronts move', () => {
  const d = duration(CLIPS.propagation), at = (t) => frame({ ...base, ...CLIPS.propagation, t, text: false });
  assert.equal(at(0).svg, at(d).svg); assert.notEqual(at(0).svg, at(0.05).svg); assert.ok(at(0).counts.wavefronts > 10);
});
test('kit font, text off, font option safe, Finnish text, bench palette', () => {
  assert.match(frame({ ...base, ...CLIPS.focus, t: 3 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.focus, t: 3, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.cavity, t: 3, font: 'x"><script>' }).svg, /<script/);
  assert.match(frame({ ...base, ...CLIPS.focus, t: 3, lang: 'fi' }).svg, /Linssi/);
  assert.match(frame({ ...base, ...CLIPS.focus, t: 3, palette: 'bench', style: 'plain' }).svg, /#BFE1F6/);
});
test('cavity: stable at the start, unstable at the end, and the label says so', () => {
  assert.equal(frame({ ...base, ...CLIPS.cavity, t: 1 }).counts.beams, 1);
  const end = frame({ ...base, ...CLIPS.cavity, t: 8.9 });
  assert.equal(end.counts.beams, 0); assert.match(end.svg, /unstable/);
});
