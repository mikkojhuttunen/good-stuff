import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './ewald.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, 6, 12.5, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => { for (const c of Object.values(CLIPS)) assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg); });
test('rotation: a lit point is on the Ewald circle; the scattering angle satisfies |G| = 2 k sin(theta)', () => {
  let seen = 0;
  for (let a = 0; a < 360; a += 3) { const r = frame({ ...base, ...CLIPS.rotation, alpha: a }).counts; if (r.g != null) { seen++; assert.ok(Math.abs(Math.sin((r.two * Math.PI) / 360) - r.g / (2 * 2.2)) < 0.05, 'alpha ' + a); } }
  assert.ok(seen > 40);
});
test('centred cell: points with h + k odd never light up, and 40 of the 80 points are absent', () => {
  for (let a = 0; a < 360; a += 3) { const r = frame({ ...base, ...CLIPS['rotation-centred'], alpha: a }).counts; if (r.h != null) assert.equal(Math.abs(r.h + r.k) % 2, 0); }
  assert.equal(frame({ ...base, ...CLIPS['rotation-centred'], alpha: 10 }).counts.absent, 40);
  assert.equal(frame({ ...base, ...CLIPS.rotation, alpha: 10 }).counts.absent, 0);
});
test('powder: first lines are the cubic selection rules', () => {
  const l = (type) => frame({ ...base, ...CLIPS.powder, type }).counts.lines.slice(0, 5);
  assert.deepEqual(l('sc'), [1, 2, 3, 4, 5]); assert.deepEqual(l('bcc'), [2, 4, 6, 8, 10]); assert.deepEqual(l('fcc'), [3, 4, 8, 11, 12]); assert.deepEqual(l('nacl'), [3, 4, 8, 11, 12]);
  assert.equal(frame({ ...base, ...CLIPS.powder, t: 7 }).counts.type, 'bcc');
});
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.rotation, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.rotation, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.rotation, t: 1, font: 'x"><script>' }).svg, /<script/);
});
