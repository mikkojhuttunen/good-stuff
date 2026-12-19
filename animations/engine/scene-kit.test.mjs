import test from 'node:test';
import assert from 'node:assert/strict';
import { makeScene, fmtNum, clamp, dark } from './scene-kit.mjs';
import { vector, guide } from './vectors.mjs';
import { hatch, surface, post } from './surfaces.mjs';
import { blockDefs, block, can, slopeFrame } from './bodies.mjs';
import { stack } from './bars.mjs';
import { trace } from './trace.mjs';
import { LINE_STYLES } from './line-styles.mjs';
import * as throws from '../scenes/throws/throws.mjs';
import * as ramp from '../scenes/ramp/ramp.mjs';

const P = { ink: '#1F2933', main: '#D62F2F', accent: '#1F5F99', extra: '#E58A00' };

test('makeScene: clip table, duration, fade and loop seam, title from the words', () => {
  const clips = { a: { spec: { dur: 4, t0: 0.5, slow: 0.5 }, params: { n: 2 }, draw: e => ({ s: e.s, n: e.params.n }) }, b: { spec: { dur: 6, t0: 1, slow: 1 }, draw: () => ({}) } };
  const txt = { en: { titles: { a: ['Title A', 'sub'], b: ['Title B', 'sub'] }, slow: f => 'slow ' + f }, fi: { titles: { a: ['Otsikko A', 'ala'], b: ['Otsikko B', 'ala'] }, slow: f => 'hidas ' + f } };
  const S = makeScene({ uid: 'x', clips, txt });
  assert.deepEqual(Object.keys(S.CLIPS), ['a', 'b']); assert.equal(S.CLIPS.a.n, 2);
  assert.equal(S.duration({ clip: 'b' }), 6);
  assert.equal(S.frame({ clip: 'a', t: 0 }).svg, S.frame({ clip: 'a', t: 4 }).svg);
  assert.match(S.frame({ clip: 'a', t: 0 }).svg, /<g opacity="0">/);
  assert.match(S.frame({ clip: 'a', t: 2, lang: 'fi' }).svg, /Otsikko A/);
  assert.equal(S.frame({ clip: 'a', t: 2 }).counts.s, 0.75); assert.equal(S.frame({ clip: 'a', t: 2 }).counts.n, 2);
  assert.doesNotMatch(S.frame({ clip: 'a', t: 2, text: false }).svg, /<text/);
});
test('number format and helpers', () => {
  assert.equal(fmtNum({ lang: 'fi' }, 1.234, 2), '1,23'); assert.equal(fmtNum({ lang: 'en' }, -0.001, 1), '0.0'); assert.equal(clamp(5, 0, 3), 3); assert.match(dark('#FF0000'), /^#bf0000$/);
});
test('vector: stealth head, nothing for a zero vector, shortened ends', () => {
  assert.equal(vector(0, 0, 3, 0, { k: 1 }), ''); assert.match(vector(0, 0, 100, 0, { color: '#123456' }), /#123456/);
  assert.match(vector(0, 0, 100, 0, { shorten: 10 }), /M10 0/); assert.match(guide(0, 0, 10, 0, {}), /stroke-dasharray/);
});
test('hatch: ticks on the chosen side, scaled with k', () => {
  const below = hatch(P, [[0, 0], [200, 0]], { side: 1 }), above = hatch(P, [[0, 0], [200, 0]], { side: -1 });
  assert.match(below, /l-?\d+(\.\d+)? \d+(\.\d+)?/); const dy = s => +s.match(/l-?[\d.]+ (-?[\d.]+)/)[1];
  assert.ok(dy(below) > 0 && dy(above) < 0, 'below the line on screen is +y');
  assert.ok(hatch(P, [[0, 0], [400, 0]], { k: 2 }).length > 0); assert.match(surface(P, 0, 0, 100, 0, { ticks: false }), /^<path d="M0 0 L100 0"/); assert.match(post(P, 0, 0, 0, -1, 40), /l0 -40/);
});
test('bodies and bars: gradients defined for the blocks used, can pool, stack heights', () => {
  assert.match(blockDefs(['#FF0000']), /id="blkff0000"/); assert.match(block(10, 10, 46, '#FF0000'), /url\(#blkff0000\)/);
  const fr = slopeFrame(0); assert.deepEqual(fr.dir(0).map(v => +v.toFixed(9)), [0, -1]);   // up on screen
  assert.match(can(P, 0, 0, 50, { frame: fr, pool: Math.PI, mark: 0, fill: '#BFE1F6', edge: '#2B6CA3' }), /#BFE1F6/);
  const s = stack(0, 100, 10, [{ v: 2, fill: '#000' }, { v: 3, fill: '#111' }], 10, 1);
  assert.match(s, /y="80"[^>]*height="20"/); assert.match(s, /y="50"[^>]*height="30"/);
});
test('trace: every kit line style works and is deterministic', () => {
  const pts = Array.from({ length: 20 }, (_, i) => [i * 10, 5 * Math.sin(i / 3)]);
  for (const line of Object.keys(LINE_STYLES)) { const o = { line, uid: 'u' }, a = trace(o, P, pts, { color: '#D62F2F', t: 0.3 }); assert.equal(a, trace(o, P, pts, { color: '#D62F2F', t: 0.3 })); assert.doesNotMatch(a, /NaN/, line); }
});

for (const [name, S] of Object.entries({ throws, ramp })) {
  test(name + ': every gradient or filter an element refers to is defined in the same frame, in all line styles', () => {
    for (const clip of Object.keys(S.CLIPS)) for (const line of ['plain', 'pencil']) for (const t of [3, 5, 7]) {
      const { svg } = S.frame({ ...S.CLIPS[clip], t, line }), ids = new Set([...svg.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
      for (const m of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(m[1]), name + ' ' + clip + ': missing ' + m[1]);
    }
  });
}

test('wrapCaption breaks at spaces and keeps every word', async () => {
  const { wrapCaption } = await import('./scene-kit.mjs');
  const s = 'At the very top the speed is zero, but the acceleration is still 9.81 m/s² down. Coming down it speeds up again, the same way, and lands.';
  const lines = wrapCaption(s); assert.ok(lines.length >= 1 && lines.every((l) => l.length <= 78)); assert.equal(lines.join(' '), s);
  assert.deepEqual(wrapCaption('short'), ['short']);
});

test('export playback rate changes the clock note without moving the model or the slides', () => {
  const opts = { clip: 'blocks', t: 2 };
  const slow = ramp.frame({ ...opts, playbackRate: 0.5 });
  assert.deepEqual(slow.counts, ramp.frame(opts).counts);
  assert.match(slow.svg, /0\.15 × real time/);
  assert.equal(ramp.frame({ ...opts, key: 1, playbackRate: 0.5 }).svg, ramp.frame({ ...opts, key: 1 }).svg);
});
