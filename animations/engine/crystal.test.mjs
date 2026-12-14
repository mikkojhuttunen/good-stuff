import test from 'node:test';
import assert from 'node:assert/strict';
import { cellSites } from './crystal.mjs';
import { CUBIC } from './physics/xray.mjs';

test('cellSites: atoms drawn in the conventional cube', () => {
  assert.equal(cellSites(CUBIC.sc).length, 8);
  assert.equal(cellSites(CUBIC.bcc).length, 9);
  assert.equal(cellSites(CUBIC.fcc).length, 14);
  const nacl = cellSites(CUBIC.nacl(0.6)); assert.equal(nacl.filter((s) => s[3] === 'A').length, 14); assert.equal(nacl.filter((s) => s[3] === 'B').length, 13);
  assert.equal(cellSites(CUBIC.zincblende(0.6)).filter((s) => s[3] === 'B').length, 4);
});
