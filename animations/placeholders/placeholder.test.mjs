import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { figure, placeholderSvg, cueAt, POSES } from './placeholder.mjs';
import { NAMES, svgFile } from './figures.mjs';
import { slots } from './make-slots.mjs';

const spec = JSON.parse(readFileSync(new URL('characters.json', import.meta.url)));

test('every pose draws finite geometry inside a 300 px square', () => {
  for (const character of ['stickman', 'miniman']) for (const pose of Object.keys(POSES)) for (const side of ['l', 'r']) {
    const [x0, y0, x1, y1] = figure(pose, { character, side }).box;
    assert.ok([x0, y0, x1, y1].every(Number.isFinite), pose);
    assert.ok(x0 > -1.5 && x1 < 1.5 && y0 > -0.2 && y1 < 3, pose + ' ' + [x0, y0, x1, y1]);
  }
  assert.throws(() => figure('dance'), RangeError);
});
test('committed SVG figures match the generator', () => {
  assert.equal(readdirSync(new URL('figures/', import.meta.url)).length, 2 * NAMES.length);
  for (const c of ['stickman', 'miniman']) for (const p of NAMES) assert.equal(readFileSync(new URL('figures/' + c + '-' + p + '.svg', import.meta.url), 'utf8'), svgFile(c, p));
});
test('pointing arm lies on the ray to the target', () => {
  const target = [-3, 2.4], f = figure('point', { side: 'l', target });
  const arm = f.lines.find((l) => l.length === 3 && l[0][0] === -0.21);
  const [s, , h] = arm;
  assert.ok(Math.abs((h[0] - s[0]) * (target[1] - s[1]) - (h[1] - s[1]) * (target[0] - s[0])) < 1e-9);
  assert.match(placeholderSvg({ pose: 'point', x: 100, y: 500, height: 250, target: [400, 100] }), /data-placeholder="point"/);
});
test('slots.tex: one overlay per cue, a handout still, no extra overlay', () => {
  const tex = slots(spec);
  assert.match(tex, /smscene@intro/);
  assert.match(tex, /\\only<1\|handout:0>/);
  assert.match(tex, /\\only<2-\|handout:0>/);
  assert.match(tex, /\\only<beamer:0\|handout:1>/);
  assert.doesNotMatch(tex, /\\only<3|NaN|undefined/);
});
test('cueAt follows durations', () => {
  const cues = spec.scenes.intro.cues;
  assert.equal(cueAt(cues, 0).kind, 'walk_on');
  assert.equal(cueAt(cues, 3.3).kind, 'introduce');
  assert.equal(cueAt(cues, 99).index, 1);
});
