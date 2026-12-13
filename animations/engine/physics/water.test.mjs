import test from 'node:test';
import assert from 'node:assert/strict';
import { phaseSpeed, longSpeed, propagate } from './water.mjs';

test('phase speed satisfies the free surface boundary condition and both limits', () => {
  for (const [h, L] of [[10, 15], [20, 100], [4000, 238000]]) {
    const k = 2 * Math.PI / L, omega = k * phaseSpeed(h, L);
    // Velocity potential proportional to cosh(k(z+h)). Differentiate numerically.
    const f = z => Math.cosh(k * (z + h));
    const derivative = (f(0.001) - f(-0.001)) / 0.002;
    assert.ok(Math.abs(9.81 * derivative / f(0) / omega ** 2 - 1) < 1e-6);
  }
  assert.ok(Math.abs(phaseSpeed(100, 1) - Math.sqrt(9.81 / (2 * Math.PI))) < 1e-12);
  assert.ok(Math.abs(phaseSpeed(1, 1e6) - longSpeed(1)) < 1e-9);
});

test('uplift splits into translated half pulses in uniform water', () => {
  const depth = Array(401).fill(100);
  const pulse = i => Math.exp(-(((i - 200) / 30) ** 2));
  const lift = depth.map((_, i) => pulse(i));
  const [, eta] = propagate(depth, lift, 100, 1, 1, 201, 201);
  const distance = Math.sqrt(981) * 200.5 / 100;
  eta.forEach((v, i) => assert.ok(Math.abs(v - (pulse(i - distance) + pulse(i + distance)) / 2) < 0.001));
  assert.throws(() => propagate(depth, lift, 100, 5, 1, 1, 1), RangeError);
});
