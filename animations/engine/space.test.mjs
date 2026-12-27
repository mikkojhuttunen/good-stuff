import test from 'node:test';
import assert from 'node:assert/strict';
import { arrow3, face, grid, box } from './space.mjs';
import { camera } from './table3d.mjs';
import { palette, BASE } from './core.mjs';
const o = { ...BASE, palette: 'bench', style: 'plain' }, cam = camera({ scale: 60, at: [500, 500] });
test('space drawings are clean in light and dark; a zero vector has no arrow', () => { for (const p of ['bench', 'nightlab']) { const P = palette(p), s = arrow3(P, o, cam, [0, 0, 0], [1, 2, 3], { color: P.main, label: 'a' }) + face(cam, [[0, 0, 0], [1, 0, 0], [0, 1, 0]]) + grid(P, cam, [0, 2, 0, 2]) + box(P, cam, [4, 0, 0], [0, 3, 0], [1, 1, 2]); assert.doesNotMatch(s, /NaN|undefined|Infinity/); assert.equal(arrow3(P, o, cam, [1, 1, 1], [1, 1, 1], { color: P.main }), ''); assert.equal((box(P, cam, [1, 0, 0], [0, 1, 0], [0, 0, 1]).match(/<path/g) || []).length, 6); } });
