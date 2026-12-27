import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from './magnets.mjs';
import { palette, BASE } from './core.mjs';
import { CLIPS, duration, frame } from './demos/magnets.mjs';
const P = palette('bench'), o = { ...BASE, palette: 'bench', style: 'plain' }, clean = s => assert.doesNotMatch(s, /NaN|undefined|Infinity/);

test('poles carry their letters, whatever the direction; text can be off', () => { for (const turn of [0, 90, 180, 217]) { const s = D.barMagnet(P, o, { x: 0, y: 0, turn }); clean(s); assert.match(s, />N</); assert.match(s, />S</); } assert.doesNotMatch(D.barMagnet(P, { ...o, text: false }, { x: 0, y: 0 }), /<text/); });
test('coil: the near half is in front, and a right-handed current (thumb to the right) runs down on the near side', () => {
  const c = D.coil(P, o, { x: 0, y: 0, turns: 5, radius: 100, moved: 0 }), dots = s => [...s.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)"/g)].map(m => [+m[1], +m[2]]); clean(c.back + c.front);
  const a = dots(c.front), b = dots(D.coil(P, o, { x: 0, y: 0, turns: 5, radius: 100, moved: 3 }).front), mid = a.findIndex(p => Math.abs(p[1]) < 60);
  assert.ok(b.some(q => Math.abs(q[0] - a[mid][0]) < 3 && q[1] > a[mid][1] + 1 && q[1] < a[mid][1] + 5)); assert.equal(c.turns, 5);
});
test('loop: the opening stays on the axis, one side is marked', () => { for (const angle of [0, 40, 90, 200]) { const l = D.loop3d(P, o, { x: 0, y: 0, angle, moved: 10 }); clean(l.svg); assert.ok(Math.hypot(l.ends[0][0] - l.ends[1][0], l.ends[0][1] - l.ends[1][1]) < 40); clean(D.slipRings(P, o, { x: 0, y: 0, ends: l.ends }).svg); } });
test('transformer counts its turns', () => { const t = D.transformer(P, o, { x: 0, y: 0, n1: 9, n2: 3 }); clean(t.svg); assert.deepEqual(t.counts, { primary: 9, secondary: 3 }); assert.equal((t.svg.match(new RegExp('stroke="#C77B3B"', 'g')) || []).length, 12); });
test('the other parts draw cleanly, light and dark', () => { for (const p of ['bench', 'nightlab']) { const Q = palette(p); [D.compass(Q, o, { x: 1, y: 1 }), D.page(Q, o, { pts: [[0, 0]], dir: -1 }), D.currentWire(Q, o, { x: 0, y: 0, dir: 0 }), D.galvanometer(Q, o, { x: 0, y: 0, value: -3 }), D.eddyPlate(Q, o, { x: 0, y: 0, sense: -1 }), D.poleShoe(Q, o, { x: 0, y: 0 })].forEach(clean); } });
test('demo: deterministic, loops, kit font, en and fi', () => { for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const f = t => frame({ ...c, lang, t, uid: 'a' }).svg; for (const t of [0, 2.6, 7.9]) { clean(f(t)); assert.equal(f(t), f(t)); } assert.equal(f(0), f(duration(c)), n); assert.match(f(1), /Kolumbus_variable/); } });
test('coil arrowheads: none without current, one a turn with it, and they turn round with the current', () => {
  const f = flow => D.coil(P, o, { x: 0, y: 0, turns: 5, flow }).front, tip = s => +s.match(/<path d="M[-\d.]+ ([-\d.]+)L[-\d. L]+Z" fill/)[1], base = s => +s.match(/<path d="M[-\d. ]+L[-\d.]+ ([-\d.]+)L[-\d. ]+Z" fill/)[1];
  assert.doesNotMatch(f(0), /Z"/); assert.equal(f(1).match(/Z" fill/g).length, 5); assert.ok(tip(f(1)) > base(f(1))); assert.ok(tip(f(-1)) < base(f(-1)));
});
test('loop arrowheads turn round with the current and vanish without it', () => { const f = flow => D.loop3d(P, o, { x: 0, y: 0, angle: 60, flow }).svg, n = s => (s.match(/stroke-width="2.5"/g) || []).length; assert.equal(n(f(0)), 0); assert.equal(n(f(0.5)), 2); assert.equal(n(f(-0.5)), 2); assert.notEqual(f(0.5), f(-0.5)); });
