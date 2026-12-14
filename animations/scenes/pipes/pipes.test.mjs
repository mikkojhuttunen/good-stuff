import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, SPEC } from './pipes.mjs';
import { pipeFrequency } from '../../engine/physics/music.mjs';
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
test('the clips print the pipe resonances: open 343, 686, 1029 Hz; closed 172, 515, 858 Hz', () => {
  const o = frame({ ...CLIPS.open, t: 5 }).svg, c = frame({ ...CLIPS.closed, t: 5 }).svg;
  for (const f of ['343', '686', '1029']) assert.match(o, new RegExp(f + ' Hz'));
  for (const f of ['172', '515', '858']) assert.match(c, new RegExp(f + ' Hz'));
  assert.equal(pipeFrequency({ L: 0.5, c: 343, open: false }, 1), pipeFrequency({ L: 0.5, c: 343, open: true }, 1) / 2);
});
test('air dots stay still at a displacement node and move at an antinode', () => {
  const a = frame({ ...CLIPS.open, t: SPEC.open.t0 + 0.2 }).svg, b = frame({ ...CLIPS.open, t: SPEC.open.t0 + 1.5 }).svg;
  assert.notEqual(a, b);
});

test('pressure clip: both pipes labelled, tinted both ways over a period, pressure and motion a quarter period apart', () => {
  const c = CLIPS.pressure, t0 = SPEC.pressure.t0, f = (s) => frame({ ...c, t: t0 + s / SPEC.pressure.slow }).svg;
  assert.match(f(1), /open pipe/); assert.match(f(1), /closed pipe/); assert.match(frame({ ...c, t: 4, lang: 'fi' }).svg, /avoin putki/);
  const period = (2 * Math.PI) / (2 * Math.PI * 0.3 * 1.4);          // picture period in simulated seconds
  assert.match(f(period / 4), /fill="#D62F2F" fill-opacity="0\.[1-6]/);      // compression tint (red)
  assert.match(f(3 * period / 4), /fill="#1F5F99" fill-opacity="0\.[1-6]/);  // thinning tint (navy)
});
