import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './src/string-modes.mjs';

const base = { ...CLIPS.fundamental, style: 'chalk', palette: 'slide', width: 1920, height: 1080, uid: 't' };

test('deterministic: same options give the same SVG', () => {
  assert.equal(frame({ ...base, t: 1.3 }).svg, frame({ ...base, t: 1.3 }).svg);
});
test('text uses the kit font, never a system font', () => {
  const svg = frame({ ...base, t: 1, text: true }).svg;
  assert.match(svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(svg, /Inter|Helvetica|Arial/);
  assert.match(frame({ ...base, t: 1, text: true, font: 'Doodle Hand R' }).svg, /font-family="Doodle Hand R, cursive"/);
});
test('font option cannot inject markup', () => {
  const svg = frame({ ...base, t: 1, text: true, font: 'x"><script>' }).svg;
  assert.doesNotMatch(svg, /<script/);
});
test('text off: no text elements', () => assert.doesNotMatch(frame({ ...base, t: 1, text: false }).svg, /<text/));
test('every clip has a positive duration and renders', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    const o = { ...c, style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: name.replace(/[^a-z0-9]/gi, '') };
    assert.ok(duration(o) > 0, name);
    assert.match(frame({ ...o, t: 0.5 }).svg, /^<svg/, name);
  }
});
test('mode clips loop without a seam', () => {
  const d = duration(base);
  assert.equal(frame({ ...base, t: 0 }).svg, frame({ ...base, t: d }).svg);
});
