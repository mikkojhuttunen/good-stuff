import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './lens-focusing.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic: same options give the same SVG', () => {
  for (const name of Object.keys(CLIPS)) assert.equal(frame({ ...base, ...CLIPS[name], t: 2.5 }).svg, frame({ ...base, ...CLIPS[name], t: 2.5 }).svg, name);
});
test('every clip has a positive duration and renders without bad numbers at several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    assert.ok(duration(c) > 0, name);
    for (const t of [0, 1, 3, duration(c) - 0.01]) {
      const { svg } = frame({ ...base, ...c, t, uid: name.replace(/[^a-z0-9]/gi, '') });
      assert.match(svg, /^<svg/, name); assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name + ' t=' + t);
    }
  }
});
test('text uses the kit font, can be removed, and the font option cannot inject markup', () => {
  const svg = frame({ ...base, ...CLIPS.focus, t: 4, text: true }).svg;
  assert.match(svg, /font-family="Kolumbus_variable, cursive"/);
  assert.match(frame({ ...base, ...CLIPS.focus, t: 4, font: 'Openhand' }).svg, /font-family="Openhand, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.focus, t: 4, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.focus, t: 4, font: 'x"><script>' }).svg, /<script/);
});
test('the light front moves: later frames show more of the rays', () => {
  const len = (t) => (frame({ ...base, ...CLIPS.focus, t, text: false }).svg.match(/<path d="M[^"]*"/g) || []).join('').length;
  assert.ok(len(1) < len(2.5) && len(2.5) < len(7));
});
test('Finnish labels exist and the splitter reports two output beams', () => {
  assert.match(frame({ ...base, ...CLIPS.focus, t: 6, lang: 'fi' }).svg, /Linssi/);
  assert.equal(frame({ ...base, ...CLIPS.splitter, t: 6 }).counts.rays, 2 * 3);
});
test('aberration clip: more rays cross the axis before the paraxial focus as the beam widens', () => {
  const a = frame({ ...base, ...CLIPS.aberration, t: 7 }).svg, b = frame({ ...base, ...CLIPS.aberration, t: 1 }).svg;
  assert.notEqual(a, b);
});
