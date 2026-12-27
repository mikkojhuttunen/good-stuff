import test from 'node:test';
import assert from 'node:assert/strict';
import * as n from './shields.mjs';
import { palette } from './core.mjs';
test('drawings of radiation are clean in light and dark', () => { for (const q of ['bench', 'nightlab']) { const P = palette(q), out = [], e = { P, k: 1, add: (...a) => out.push(...a) }; n.alpha(e, 9, 9); n.beta(e, 9, 9); n.gamma(e, 99, 9); for (const kind of ['paper', 'aluminium', 'lead']) n.plate(e, { x: 9, y: 9, w: 9, h: 9, kind }); n.source(e, { x: 99, y: 99 }); n.hand(e, { x: 300, y: 300, flesh: '#aaaaaa', bone: '#ffffff' }); n.hand(e, { x: 300, y: 300, flesh: '#aaaaaa' }); n.body(e, { x: 300, y: 300, lungs: 1 }); for (const s of out) assert.doesNotMatch(s, /NaN|undefined|Infinity/); } });
