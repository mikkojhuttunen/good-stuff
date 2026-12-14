import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plot } from './plot.mjs';
import { registerLineStyle, rng } from './line-styles.mjs';
import { PALETTES } from './core.mjs';

const P = PALETTES.bench;
const args = { x: 100, y: 100, w: 400, h: 300, xlim: [0, 1], ylim: [0, 1], k: 1, ticks: { x: [[0.5, '0.5']], y: [[0.5, '0.5']] } };

test('plot: default axes are plain paths, text kept', () => {
  const { axes } = plot(P, { text: true, uid: 'a' }, { ...args, xlabel: 'x' });
  assert.match(axes, /<path d="M100 400L100 84"/);
  assert.match(axes, /<text/);
  assert.doesNotMatch(axes, /ls-marker/);
});

test('plot: axisStyle picks a registered line style and keeps the same output for the same seed', async () => {
  const m = await import('../../../graphics-styles/animation-look/marker-axes.mjs').catch(() => null);
  if (!m) return;   // the private look module is not checked out next to this repository
  m.register({ registerLineStyle, rng });
  const a = plot(P, { text: false, uid: 'a', axisStyle: 'marker' }, args).axes;
  const b = plot(P, { text: false, uid: 'a', axisStyle: 'marker' }, args).axes;
  const c = plot(P, { text: false, uid: 'b', axisStyle: 'marker' }, args).axes;
  assert.match(a, /ls-marker/);
  assert.equal(a, b);       // stable from frame to frame
  assert.notEqual(a, c);    // another plot, another hand
  assert.doesNotMatch(a, /NaN|undefined/);
});

test('plot: an unknown axisStyle falls back to plain', () => {
  const { axes } = plot(P, { text: false, uid: 'a', axisStyle: 'nope' }, args);
  assert.match(axes, /<path d="M100 400/);
});

test('lAxis: plain by default, uses axisStyle, wrapped at 60 % ink', async () => {
  const { lAxis } = await import('./plot.mjs');
  const a = lAxis(P, { uid: 'z' }, { x: 10, y: 10, w: 100, h: 80, k: 1 });
  assert.match(a, /^<g opacity="\.6">/); assert.match(a, /<path d="M10 90L10 -6"/);
  registerLineStyle('teststyle', (c) => '<g class="ts" data-n="' + c.pts.length + '"/>');
  assert.match(lAxis(P, { uid: 'z', axisStyle: 'teststyle' }, { x: 10, y: 10, w: 100, h: 80 }), /class="ts"/);
});
