import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './phonon-2d.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, all three directions', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 6.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('longitudinal first, then transverse; frequencies differ and the longitudinal one is higher', () => {
  const l = frame({ ...base, ...CLIPS.horizontal, t: 1 }).counts, tr = frame({ ...base, ...CLIPS.horizontal, t: 7 }).counts;
  assert.equal(l.pol, 'L'); assert.equal(tr.pol, 'T'); assert.ok(l.omega > tr.omega);
});
test('three directions differ, vertical equals horizontal in frequency (square symmetry)', () => {
  const h = frame({ ...base, ...CLIPS.horizontal, t: 1 }), v = frame({ ...base, ...CLIPS.vertical, t: 1 }), ob = frame({ ...base, ...CLIPS.oblique, t: 1 });
  assert.notEqual(h.svg, v.svg); assert.notEqual(h.svg, ob.svg);
  assert.ok(Math.abs(h.counts.omega - v.counts.omega) < 1e-9);
});
test('moves over time', () => { assert.notEqual(frame({ ...base, ...CLIPS.oblique, t: 0.1 }).svg, frame({ ...base, ...CLIPS.oblique, t: 0.5 }).svg); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.oblique, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.oblique, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.oblique, t: 1, font: 'x"><script>' }).svg, /<script/);
});

test('simultaneous branches are purely L and T on symmetry axes but mix at oblique k', () => {
  for (const angle of [0, 45, 90, 180, 270, 360]) {
    const { counts } = frame({ ...CLIPS.compare, angle });
    assert.ok(counts.L.angleToK < 1e-8);
    assert.ok(Math.abs(counts.T.angleToK - 90) < 1e-8);
  }
  const { counts, svg } = frame({ ...CLIPS.compare, angle: 30 });
  assert.ok(counts.L.angleToK > 1 && counts.L.angleToK < 45);
  assert.ok(Math.abs(counts.L.angleToK + counts.T.angleToK - 90) < 1e-8);
  assert.ok(counts.L.omega > counts.T.omega);
  assert.match(svg, /data-branch="L".*data-branch="T"/s);
  assert.doesNotMatch(frame({ ...CLIPS.compare, text: false }).svg, /<text/);
});
