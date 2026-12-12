import test from 'node:test';
import assert from 'node:assert/strict';
import { CLIPS, duration, frame } from './phonon-chain.mjs';

function atoms(svg) {
  return [...svg.matchAll(/data-atom="\d+" cx="([^"]+)" cy="([^"]+)"/g)]
    .map(([, x, y]) => [Number(x), Number(y)]);
}

test('the comparison has ten atoms per row with perpendicular directions of motion', () => {
  const start = atoms(frame().svg);
  const later = atoms(frame({ t: duration() / 4 }).svg);
  assert.equal(start.length, 20);
  assert.deepEqual(start.slice(0, 10).map(p => p[1]), later.slice(0, 10).map(p => p[1]));
  assert.notDeepEqual(start.slice(0, 10).map(p => p[0]), later.slice(0, 10).map(p => p[0]));
  assert.deepEqual(start.slice(10).map(p => p[0]), later.slice(10).map(p => p[0]));
  assert.notDeepEqual(start.slice(10).map(p => p[1]), later.slice(10).map(p => p[1]));
});

test('each clip loops for the supported atom counts and a custom wavevector', () => {
  for (const clip of Object.keys(CLIPS)) {
    for (const count of [7, 12]) {
      const o = { clip, atoms: count, ka: Math.PI / 2, t: 0.41 };
      const start = frame(o);
      const end = frame({ ...o, t: o.t + start.dur });
      assert.equal(start.counts.atoms, count * (clip === 'compare' ? 2 : 1));
      assert.equal(start.svg, end.svg);
    }
  }
});

test('Finnish captions and transparent text-free export', () => {
  assert.match(frame({ lang: 'fi' }).svg, /Pitkittäiset ja poikittaiset fononit/);
  const { svg } = frame({ text: false, transparent: true });
  assert.doesNotMatch(svg, /<text|<rect/);
});
