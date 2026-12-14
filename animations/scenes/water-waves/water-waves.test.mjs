import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './water-waves.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, several times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const t of [0, 0.7, 3.3, duration(c) - 0.01]) {
    const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
  }
});
test('loops without a seam', () => {
  const c = CLIPS.speed, d = duration(c);
  assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: d }).svg);
});
test('moves over time', () => { assert.notEqual(frame({ ...base, ...CLIPS.speed, t: 0 }).svg, frame({ ...base, ...CLIPS.speed, t: 1 }).svg); });
test('kit font, text off, unsafe font option', () => {
  assert.match(frame({ ...base, ...CLIPS.speed, t: 1 }).svg, /font-family="Kolumbus_variable, cursive"/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.speed, t: 1, text: false }).svg, /<text/);
  assert.doesNotMatch(frame({ ...base, ...CLIPS.speed, t: 1, font: 'x"><script>' }).svg, /<script/);
});

test('all clips loop, localize, and work without lettering', () => {
  for (const clip of Object.keys(CLIPS)) {
    assert.deepEqual(frame({ clip }), frame({ clip, t: duration({ clip }) }));
    const options = { clip, t: 9 };
    assert.notEqual(frame(options).svg, frame({ ...options, lang: 'fi' }).svg);
    assert.doesNotMatch(frame({ ...options, text: false }).svg, /<text/);
    assert.doesNotMatch(frame({ ...options, font: '"><script>' }).svg, /<script/);
  }
});
test('speed increases with wavelength and relative error falls as depth decreases', () => {
  const values = clip => [1, 5, 9].map(t => frame({ clip, t }).counts);
  const [a,b,c] = values('speed');
  assert.ok(a.c < b.c && b.c < c.c);
  const [x,y,z] = values('limit').map(r => r.estimate/r.c - 1);
  assert.ok(x > y && y > z && z < 0.001 && z > 0);
});
test('a pulse splits, slows and grows over the shelf', () => {
  const at = t => frame({ clip: 'tsunami', t }).counts;
  const deep = at(4), shelf = at(12);
  assert.ok(Math.abs(deep.crest.x - 0.198 * (deep.seconds - 60)) < 2);
  assert.ok(deep.crest.z < shelf.crest.z && deep.speed > shelf.speed);
  assert.equal(shelf.crest.h, 100);
  assert.ok(Math.abs((shelf.crest.x - at(11).crest.x) * 1000 / 360 - shelf.speed) < 1.5);
});

test('volume sweep and runup show the same water budget through retreat', () => {
  assert.equal(frame({ clip: 'volume', t: 10 }).counts.area, 3000);
  const at = t => frame({ clip: 'runup', t });
  assert.equal(at(1).counts.land, 0);
  assert.deepEqual(at(8).counts, at(9).counts);
  assert.ok(at(8).counts.land > at(5).counts.land);
  assert.ok(at(16).counts.land < 2);
  assert.match(at(8).svg, /3 000 000 l/);
  assert.match(frame({ clip: 'runup', lang: 'fi', t: 8 }).svg, /Maalla on nyt eniten vettä/);
});

test('float and tracers move clockwise, close after one cycle and flatten near the bed', () => {
  for (const [clip, period] of [['orbits',3], ['ellipses',6]]) {
    const at = t => frame({ clip, t }).counts.markers;
    assert.equal(at(0)[0].dz, 0.5);
    for (let i=0; i<3; i++) {
      assert.ok(at(period/4)[i].dx > 0);
      assert.ok(at(period/2)[i].dz < 0);
      assert.ok(Math.abs(at(period)[i].dx) < 1e-12);
    }
    const [surface, middle, deep] = at(0);
    assert.ok(surface.b > middle.b && middle.b > deep.b);
    if (clip === 'ellipses') assert.ok(deep.b/deep.a < 0.22);
    else assert.ok(deep.a/surface.a < 0.06);
  }
});
test('drift labels give the net advance per cycle at both depths', () => {
  const { counts, svg } = frame({ clip: 'drift', lang: 'fi', t: 11 });
  assert.equal(counts.cycles, 3);
  assert.match(svg,/61,7 cm/);
  assert.match(svg,/5,9 cm/);
});
