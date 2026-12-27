import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './induction.mjs';
import { run, V, MOVES, ONE, FLAT, COIL, MAG, turnVoltage, peakAt, peakByLength } from './setup.mjs';
import { TXT } from './text.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;

test('the numbers in the captions are the numbers in the picture', () => {
  near(at('through', 1).u * 1000, -66, 0.5); near(at('through', 1).slope * 1000, 66, 0.5); near(at('through', 2).u, 0, 2e-4); assert.ok(at('through', 3).u > 0); near(at('speed', 1).fast * 1000, 133, 0.5); near(at('speed', 1).slow * 1000, 66, 0.5);
  for (const l of ['en', 'fi']) { assert.match(TXT[l].keys.through[1], /\+66.*−66/); assert.match(TXT[l].keys.speed[1], /133/); }
});
test('at rest there is no voltage although the flux is at its largest', () => { const c = at('inout', 2); near(c.u, 0, 1e-9); near(c.flux, run('inout').top.flux, 1e-9); assert.ok(at('inout', 1).u < 0 && at('inout', 3).u > 0); });
test('the areas of the pulses equal the change of the flux, at both speeds', () => { const A = run('slow'), d = (A.top.flux - A.at(0).flux) * 1000; for (const a of at('speed', 4).area) near(a, d, 0.05); near(at('speed', 4).fast / at('speed', 4).slow, 2, 0.01); });
test('Lenz: the coil shows a north pole to the coming north pole, a north pole behind the leaving south pole, and always brakes', () => {
  assert.equal(at('lenz', 1).left, 'N'); assert.equal(at('lenz', 3).left, 'S'); for (const k of [1, 3]) assert.ok(at('lenz', k).F < 0); assert.equal(at('lenz', 2).left, null); near(-at('lenz', 1).F * V, at('lenz', 1).u ** 2 / 100, 1e-9);
});
test('marks and magnets stay under 650 px/s', () => { assert.ok(run('fast').fall.i * 4e5 < 650); assert.ok(2 * V * 100 * 26 < 650); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.3, 5.1, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
test('300 turns in one place give 300 times the voltage of one turn, at every moment; a long coil gives less', () => {
  const A = run('slow', ONE), B = run('slow', FLAT), c = at('turns', 1); for (const t of [1, 2, 3.4, 5]) near(B.at(t).u, 300 * A.at(t).u, 1e-9); near(c.one, 0.35, 0.005); near(c.many, 105, 0.5); near(c.long, 66, 0.5); assert.ok(A.at(6).u === 0);
});
test('the magnet starts and stops softly: no step in the voltage', () => { for (const n of ['inout', 'slow', 'fast']) { const r = run(n).rows; for (let i = 1; i < r.length; i++) assert.ok(Math.abs(r[i].u - r[i - 1].u) < 0.012, n + r[i].t); near(MOVES[n](0), -0.13, 1e-12); } assert.ok(Math.abs(run('slow').rows[12].u) < 0.002); near(run('inout').rise.u, run('slow').rise.u, 1e-4); });
test('long coil: the sum of the turns is the voltage of the coil, and the captions are right', () => {
  const c = at('long', 1), sum = t => { let u = 0; for (let i = 0; i < 60; i++) u += 5 * turnVoltage(COIL.l * ((i + 0.5) / 60 - 0.5), t); return u; };
  for (const t of [1.5, 2.05, 3.6]) near(sum(t), run('slow').at(t).u, 3e-4); near(c.flat, 105, 0.5); near(c.u, 66, 0.5); assert.ok(c.lastPeak[0] - c.first[0] > 1);
  const r = run('slow').rise; near(r.z + MAG.L / 2, 0, 0.006);
});
test('20 cm coil: the magnet moves in the middle and the voltage is zero; the peak falls with the length', () => {
  const m = at('length', 2); near(m.v, 0.05, 1e-6); near(m.u, 0, 0.3); assert.ok(at('length', 1).a > 10 * at('length', 1).b); near(peakAt(COIL.l) * 1000, 66, 0.7); near(peakAt(0) * 1000, 105, 1); const p = peakByLength(); for (let i = 1; i < p.length; i++) assert.ok(p[i][1] < p[i - 1][1] + 1e-6);
});
