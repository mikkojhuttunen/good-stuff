import test from 'node:test';
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import { frame, duration, CLIPS } from './rect-aperture.mjs';
import { pngBuffer } from '../../engine/png.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, duration() - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a.replace(/href="data:[^"]*"/, ''), /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration() }).svg); });
test('a and b ranges per clip', () => {
  const w0 = frame({ ...base, ...CLIPS.width, t: 0 }).counts, w6 = frame({ ...base, ...CLIPS.width, t: 6 }).counts;
  assert.ok(Math.abs(w0.a - 2) < 1e-9 && Math.abs(w6.a - 8) < 1e-9 && w0.b === 4 && w6.b === 4);
  assert.ok(w6.zerosX > w0.zerosX && w0.zerosY === w6.zerosY);   // wider opening, more zero lines in x only
  const sq = frame({ ...base, ...CLIPS.square, t: 2.5 }).counts; assert.equal(sq.a, sq.b);
});
test('the pattern image is a valid PNG of the right size', () => {
  const m = /href="data:image\/png;base64,([^"]+)"/.exec(frame({ ...base, ...CLIPS.both, t: 1 }).svg); assert.ok(m);
  const buf = Buffer.from(m[1], 'base64'); assert.equal(buf.subarray(1, 4).toString(), 'PNG'); assert.equal(buf.readUInt32BE(16), 224); assert.equal(buf.readUInt32BE(20), 224);
  const idat = buf.indexOf('IDAT'), len = buf.readUInt32BE(idat - 4); assert.equal(inflateSync(buf.subarray(idat + 4, idat + 4 + len)).length, (224 * 4 + 1) * 224);
});
test('png encoder: crc and size of a tiny image', () => { const b = pngBuffer(2, 2, new Uint8Array(16).fill(255)); assert.equal(b.readUInt32BE(16), 2); assert.equal(b.subarray(b.length - 8, b.length - 4).toString('latin1').length, 4); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.width, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.width, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.width, t: 1, font: 'x"><script>' }).svg, /<script/);
});
