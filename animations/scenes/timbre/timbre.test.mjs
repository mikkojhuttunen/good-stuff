import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, SPEC } from './timbre.mjs';
import { harmonicAmps } from '../../engine/physics/music.mjs';
const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, all palettes, many times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const palette of ['nightlab', 'bench', 'slide']) for (const t of [0, 1.2, 4.1, 8.3, duration(c) - 0.01]) {
    const a = frame({ ...base, palette, ...c, t, lang }).svg;
    assert.equal(a, frame({ ...base, palette, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' ' + palette + ' t=' + t);
  }
});
test('loops without a seam, hidden at the seam, kit font, text off, unsafe font option', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name);
    assert.match(frame({ ...base, ...c, t: 0 }).svg, /<g opacity="0">/);
    assert.match(frame({ ...c, t: 3 }).svg, /font-family="Kolumbus_variable, cursive"/);
    assert.doesNotMatch(frame({ ...c, t: 3, text: false }).svg, /<text/);
    assert.doesNotMatch(frame({ ...c, t: 3, font: 'x"><script>' }).svg, /<script/);
  }
});
test('every clip moves over time', () => {
  for (const [name, c] of Object.entries(CLIPS)) assert.notEqual(frame({ ...c, t: SPEC[name].t0 + 0.5 }).svg, frame({ ...c, t: SPEC[name].t0 + 4 }).svg, name);
});
test('every url(#id) in a frame is defined in it', () => {
  for (const c of Object.values(CLIPS)) { const { svg } = frame({ ...c, t: 5 }), ids = new Set([...svg.matchAll(/id="([^"]+)"/g)].map(m => m[1])); for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(m[1]), 'missing ' + m[1]); }
});
test('build adds one harmonic every 1.5 s and says so', () => {
  assert.match(frame({ ...CLIPS.build, t: SPEC.build.t0 + 0.3 }).svg, /1 harmonic</);
  assert.match(frame({ ...CLIPS.build, t: SPEC.build.t0 + 5.0 }).svg, /4 harmonics/);
  assert.match(frame({ ...CLIPS.build, t: SPEC.build.t0 + 5.0, lang: 'fi' }).svg, /4 yläsäveltä/);
  assert.equal(harmonicAmps('sawtooth', 8)[8], 1 / 8);
});
test('shapes labels the three tone colours', () => {
  const s = frame({ ...CLIPS.shapes, t: 3 }).svg; for (const w of ['sawtooth', 'square', 'triangle']) assert.match(s, new RegExp(w));
});
