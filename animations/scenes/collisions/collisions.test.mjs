import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './collisions.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => {
  const c = CLIPS.compare, d = duration(c);
  assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: d }).svg);
});
test('moves over time', () => { assert.notEqual(frame({ ...base, ...CLIPS.compare, t: 0 }).svg, frame({ ...base, ...CLIPS.compare, t: 1 }).svg); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.compare, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.compare, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.compare, t: 1, font: 'x"><script>' }).svg, /<script/);
});
test('same approach, different outcomes at contact in both languages', () => {
  assert.match(frame().svg, /Elastic and inelastic/);
  assert.match(frame({ lang: 'fi' }).svg, /Kimmoisa ja kimmoton/);
  const rows = t => frame({ t }).counts.rows;
  assert.deepEqual(rows(3)[0], rows(3)[1]);
  for (const t of [3.6, 5, 7]) {
    assert.deepEqual(rows(t).map(r => r.v), [[0, 2], [1, 1]]);
    assert.deepEqual(rows(t).map(r => [r.momentum, r.kinetic]), [[2, 2], [2, 1]]);
  }
});

test('unequal masses swap roles, with the same loss at either impact', () => {
  const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, x + ' vs ' + y);
  for (const ratio of [2, 10, 100]) {
    const c = CLIPS['mass' + ratio];
    assert.equal(duration(c), 18);
    assert.deepEqual(frame(c), frame({ ...c, t: 18 }));
    for (const [impact, a, b] of [[3.6, 1, ratio], [12.6, ratio, 1]]) {
      const at = t => frame({ ...c, t }).counts.rows;
      assert.deepEqual(at(impact - 0.04)[0].v, [2, 0]);
      for (const t of [impact, impact + 2]) {
        const [elastic, stuck] = at(t);
        const cm = 2 * a / (a + b);
        // In the centre-of-mass frame both elastic velocities reverse.
        close(elastic.v[0] - cm, -(2 - cm));
        close(elastic.v[1] - cm, cm);
        for (const v of stuck.v) close(v, cm);
        for (const row of [elastic, stuck]) close(row.momentum, 2 * a);
        close(elastic.kinetic, 2 * a);
        close(elastic.kinetic - stuck.kinetic, 2 * a * b / (a + b));
      }
      assert.match(frame({ ...c, t: impact, lang: 'fi' }).svg, new RegExp('Punainen ' + a + ' kg, sininen ' + b + ' kg'));
      assert.doesNotMatch(frame({ ...c, t: impact, text: false }).svg, /<text/);
    }
  }
  assert.match(frame({ clip: 'mass100', lang: 'fi', t: 5 }).svg, /-1,96 m\/s/);
  assert.match(frame({ clip: 'mass100', t: 14 }).svg, /3\.96 m\/s/);
});
