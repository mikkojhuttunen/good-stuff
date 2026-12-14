import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrow, registerArrowTip, setArrowDefaults, ARROW_DEFAULTS, ARROW_TIPS } from './arrows.mjs';
import { vector } from './vectors.mjs';
import { PALETTES } from './core.mjs';

const P = PALETTES.bench;

test('arrow: default is the course stealth head, nothing for a tiny arrow', () => {
  const s = arrow({}, P, 100, 100, 300, 100, { k: 1 });
  assert.match(s, /<path/); assert.doesNotMatch(s, /NaN/);
  assert.equal(arrow({}, P, 100, 100, 104, 100), '');
});

test('arrow: a registered tip is used, both ends and bend work, unknown tip falls back', () => {
  registerArrowTip('testtip', (c) => ({ svg: '<g class="tt" data-x="' + Math.round(c.x) + '"/>', back: 5 }));
  const s = arrow({ arrowTip: 'testtip' }, P, 100, 100, 300, 100, { both: true, bend: 0.2 });
  assert.equal((s.match(/class="tt"/g) || []).length, 2);
  assert.doesNotMatch(s, /NaN/);
  assert.ok(ARROW_TIPS.stealth);
  assert.match(arrow({ arrowTip: 'nope' }, P, 0, 0, 200, 0), /<path/);
});

test('arrow: same seed, same drawing', () => {
  const a = arrow({ line: 'pencil' }, P, 0, 0, 200, 50, { seed: 's' }), b = arrow({ line: 'pencil' }, P, 0, 0, 200, 50, { seed: 's' });
  assert.equal(a, b);
});

test('vector: unchanged without options, restyled with the scene options', () => {
  const plain = vector(0, 0, 200, 0, { color: '#000' });
  assert.equal(plain, vector(0, 0, 200, 0, { color: '#000', o: {} }));
  registerArrowTip('t2', () => ({ svg: '<g class="t2"/>', back: 0 }));
  assert.match(vector(0, 0, 200, 0, { color: '#000', o: { arrowTip: 't2' } }), /class="t2"/);
});

test('arrow: look defaults apply without options, options still win', () => {
  registerArrowTip('dflt', () => ({ svg: '<g class="dflt"/>', back: 0 }));
  registerArrowTip('own', () => ({ svg: '<g class="own"/>', back: 0 }));
  const old = { ...ARROW_DEFAULTS };
  try {
    setArrowDefaults({ tip: 'dflt' });
    assert.match(vector(0, 0, 200, 0, { color: '#000', o: {} }), /class="dflt"/);
    assert.match(arrow({ arrowTip: 'own' }, P, 0, 0, 200, 0), /class="own"/);
  } finally { setArrowDefaults(old); }
});
