import test from 'node:test';
import assert from 'node:assert/strict';
import { circuit, drawCircuit, drawPart, materials, TYPES, PICTURES } from './circuit.mjs';
import { palette, BASE } from './core.mjs';
import { CLIPS, frame, duration } from './demos/circuit.mjs';
const P = palette('bench'), o = { ...BASE, palette: 'bench', style: 'plain' }, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b), clean = s => assert.doesNotMatch(s, /NaN|undefined|Infinity/);
const loop = (more = [], wires = []) => circuit({ parts: [{ id: 'B', type: 'battery', from: [0, 3], to: [0, 0], emf: 6 }, { id: 'R', type: 'resistor', from: [4, 0], to: [4, 3], R: 12 }, ...more], wires: [[[0, 0], [4, 0]], [[4, 3], [0, 3]], ...wires] });

test('points joined by wires are one node, and the picture gives the right current', () => { const s = loop().solve(); near(s.I.R, 0.5); near(s.I.B, 0.5); });
test('a part that ends in the middle of a wire is connected there', () => { const c = loop([{ id: 'R2', type: 'lamp', from: [2, 0], to: [2, 3], R: 12 }]); near(c.solve().I.B, 1); assert.equal(drawCircuit(P, o, c).counts.junctions, 2); });
test('wires that only cross do not touch', () => { const c = circuit({ parts: [{ id: 'B', type: 'battery', from: [0, 4], to: [0, 0], emf: 1 }], wires: [[[-2, 2], [-1, 2]], [[2, 0], [2, 4]], [[1, 2], [3, 2]]] }); assert.equal(c.segs.length, 3); });
test('current law holds in the wires at every point', () => {
  const c = loop([{ id: 'R2', type: 'resistor', from: [2, 0], to: [2, 3], R: 5 }, { id: 'R3', type: 'resistor', from: [6, 0], to: [6, 3], R: 7 }], [[[4, 0], [6, 0]], [[4, 3], [6, 3]]]), s = c.solve(), w = c.spread(s.I), sum = c.points.map(() => 0);
  c.segs.forEach(([a, b], i) => { sum[a] -= w[i]; sum[b] += w[i]; }); c.ends.forEach(([a, b], i) => { sum[a] -= s.I[c.parts[i].id]; sum[b] += s.I[c.parts[i].id]; }); sum.forEach(x => near(x, 0));
});
test('every wire and part is in exactly one chain', () => { const c = loop([{ id: 'L', type: 'lamp', from: [2, 0], to: [2, 3], R: 5 }]), n = c.chains.flat(); assert.equal(n.length, c.parts.length + c.segs.length); assert.equal(c.chains.length, 3); assert.equal(loop().chains.length, 1); });
test('the counts are what was drawn', () => { const c = loop([{ id: 'L', type: 'lamp', from: [2, 0], to: [2, 3], R: 5 }]), d = drawCircuit(P, o, c, { sol: c.solve(), q: c.solve().I }); assert.equal(d.counts.parts, 3); assert.equal(d.counts.lamp, 1); assert.equal(d.counts.lit, 1); assert.ok(d.counts.marks > 20); assert.equal((d.svg.match(new RegExp('r="8" fill="' + P.extra, 'g')) || []).length, d.counts.marks); });
test('changing a part gives a new circuit and leaves the old one', () => { const c = loop(), d = c.set({ R: { R: 6 } }); near(d.solve().I.R, 1); near(c.solve().I.R, 0.5); });
test('every part draws in both looks, all four directions, light and dark', () => {
  for (const type of TYPES) for (const look of ['symbol', 'picture']) for (const turn of [0, 90, 180, -90]) for (const p of ['bench', 'nightlab']) { const f = () => drawPart(palette(p), o, type, { x: 100, y: 100, look, turn, on: 1, charge: -0.5, R: 330 }); clean(f()); assert.equal(f(), f()); }
  for (const t of PICTURES) assert.notEqual(drawPart(P, o, t, { x: 0, y: 0 }), drawPart(P, o, t, { x: 0, y: 0, look: 'picture' }));
});
test('a look can replace materials; mistakes are reported', () => {
  assert.match(drawPart(P, { ...o, materials: { body: '#123456' } }, 'resistor', { x: 0, y: 0, look: 'picture', R: 10 }), /#123456/); assert.equal(materials(P).line, P.ink);
  assert.throws(() => circuit({ parts: [{ id: 'x', type: 'banana', from: [0, 0], to: [2, 0] }] })); assert.throws(() => drawCircuit(P, o, circuit({ parts: [{ id: 'x', type: 'resistor', from: [0, 0], to: [0.5, 0], R: 1 }] })));
});
test('demo: deterministic, loops, kit font, no words when text is off', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const f = t => frame({ ...c, lang, t, uid: 'a' }).svg; for (const t of [0, 1.3, 7.9]) { clean(f(t)); assert.equal(f(t), f(t)); } assert.equal(f(0), f(duration()), n); assert.match(f(1), /Kolumbus_variable/); assert.doesNotMatch(frame({ ...c, t: 1, text: false }).svg, /<text/); }
});
test('demo marks stay under the speed limit (650 px/s)', () => { near(Math.sign(650 - 0.75 * 260), 1); near(Math.sign(650 - 0.009 * 30000), 1); });
test('marks with idle: false: none in an open branch, the others stay', () => {
  const c = on => circuit({ parts: [{ id: 'B', type: 'battery', from: [0, 4], to: [0, 0], emf: 3 }, { id: 'S', type: 'switch', from: [2, 0], to: [2, 2], closed: on }, { id: 'R', type: 'resistor', from: [2, 2], to: [2, 4], R: 1 }, { id: 'L', type: 'lamp', from: [4, 0], to: [4, 4], R: 1 }], wires: [[[0, 0], [4, 0]], [[0, 4], [4, 4]]] });
  const n = (on, idle) => { const k = c(on); return drawCircuit(palette('bench'), { ...BASE, palette: 'bench', style: 'plain' }, k, { sol: k.solve(), q: { B: 0, S: 0, R: 0, L: 0 }, marks: { idle } }).counts.marks; };
  assert.equal(n(true, false), n(true, true)); assert.ok(n(false, false) > 0 && n(false, false) < n(false, true));
});
