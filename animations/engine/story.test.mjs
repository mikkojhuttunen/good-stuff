import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, stage, mini, point, hold } from './story.mjs';
test('clock waits between its pieces', () => { const l = [[1, 2, 0, 5], [4, 6, 5, 9]]; assert.deepEqual([0, 1.5, 3, 5, 9].map(s => clock(s, l)), [0, 2.5, 5, 7, 9]); });
test('a caption never comes long before its moment', () => { assert.equal(stage([2, 5, 9], 3.7), 0); assert.equal(stage([2, 5, 9], 3.9), 1); assert.equal(stage([2, 5, 9], 50), 2); });
test('cue lists use page centimetres', () => { const c = mini({ kind: 'wonder' }, hold, point(600, 480)); assert.deepEqual(c.cues[2].target_cm, [5, 5]); assert.equal(c.at.length, 2); });
