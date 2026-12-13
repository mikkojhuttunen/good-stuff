import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './airy.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };
const noData = (s) => s.replace(/href="data:[^"]*"/, '');

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, duration() - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(noData(a), /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration() }).svg); });
test('aperture clip: D between 2 and 10; wider opening, more rings in view', () => {
  const a = frame({ ...base, ...CLIPS.aperture, t: 0 }).counts, b = frame({ ...base, ...CLIPS.aperture, t: 6 }).counts;
  assert.ok(Math.abs(a.D - 2) < 1e-9 && Math.abs(b.D - 10) < 1e-9); assert.ok(b.rings > a.rings);
});
test('resolution clip: separation 2.0 to 0.5; the dip at the Rayleigh separation is 26 %', () => {
  assert.ok(Math.abs(frame({ ...base, ...CLIPS.resolution, t: 0 }).counts.sep - 2) < 1e-9);
  assert.ok(Math.abs(frame({ ...base, ...CLIPS.resolution, t: 6 }).counts.sep - 0.5) < 1e-9);
  const r = frame({ ...base, ...CLIPS.resolution, sep: 1 }).counts; assert.ok(Math.abs(r.dip - 0.265) < 0.01, 'dip ' + r.dip);
  assert.ok(frame({ ...base, ...CLIPS.resolution, sep: 0.6 }).counts.dip < 0.005);
});
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.aperture, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.aperture, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.aperture, t: 1, font: 'x"><script>' }).svg, /<script/);
});
