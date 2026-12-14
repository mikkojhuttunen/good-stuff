import test from 'node:test';
import assert from 'node:assert/strict';
import { driftPerPeriod, orbit, beachRun, pulseArea, pulseHeight, pulseLength, phaseSpeed, longSpeed, propagate } from './water.mjs';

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

test('integrated excess agrees with midpoint quadrature across the lobe', () => {
  for (const f of [0, 0.2, 0.5, 0.9, 1]) {
    const dx = f * pulseLength / 10000;
    let sum = 0;
    for (let i = 0; i < 10000; i++) sum += dx * pulseHeight((i+0.5)*dx - pulseLength/2);
    assert.ok(Math.abs(sum - pulseArea(f)) < 1e-4);
  }
  assert.equal(pulseArea(1), 3000);
});

test('the beach stays at rest without a pulse', () => {
  for (const { land, sea, depth } of beachRun(4, 0)) {
    assert.ok(Math.abs(land) + Math.abs(sea) < 1e-8);
    assert.ok(Math.abs(depth[0] - 4.99) < 1e-10);
  }
});

test('wetting and drying conserve water and agree with independent shoreline flux accounting', () => {
  const peak = dx => {
    const frames = beachRun(dx);
    for (const { land, sea, crossed, depth } of frames) {
      assert.ok(Math.abs(land + sea - 3000) < 1e-6);
      assert.ok(Math.abs(land - crossed) < 1e-6);
      assert.ok(depth.every(d => d >= 0 && Number.isFinite(d)));
      assert.equal(depth.at(-1), 0);
    }
    assert.ok(frames.at(-1).land < 1);
    return Math.max(...frames.map(f => f.land));
  };
  const coarse = peak(4), fine = peak(2);
  assert.ok(coarse > 600 && coarse < 750);
  assert.ok(Math.abs(coarse/fine - 1) < 0.01);
});

test('orbits satisfy surface and bed conditions, incompressibility and zero curl', () => {
  for (const L of [16, 60]) {
    const k = 2*Math.PI/L, eps = 1e-4;
    const at = (x,z) => orbit(10,L,0.5,-z,0.7-k*x);
    assert.ok(Math.abs(at(0,0).dz - 0.5*Math.cos(0.7)) < 1e-12);
    assert.equal(at(0,-10).dz, 0);
    // Differentiate the displacement field. Its time derivative inherits both identities.
    for (const z of [-1,-3,-8]) {
      const X = f => (at(eps,z)[f]-at(-eps,z)[f])/(2*eps);
      const Z = f => (at(0,z+eps)[f]-at(0,z-eps)[f])/(2*eps);
      assert.ok(Math.abs(X('dx')+Z('dz')) < 1e-8);
      assert.ok(Math.abs(X('dz')-Z('dx')) < 1e-8);
    }
    const omega = k*phaseSpeed(10,L);
    assert.ok(Math.abs(at(0,0).a*omega**2 - 9.81*k*0.5) < 1e-12);
  }
  assert.ok(Math.abs(orbit(100,16,0.5,3,0).a - 0.5*Math.exp(-3*Math.PI/8)) < 1e-12);
});

test('Stokes displacement agrees with velocity sampled along the linear orbit', () => {
  for (const d of [0,3,8]) {
    const k = 2*Math.PI/16, n = 1000, eps = 1e-5;
    let sum = 0;
    for (let i=0; i<n; i++) {
      const t = 2*Math.PI*i/n;
      const p = orbit(10,16,0.5,d,t);
      const u = e => orbit(10,16,0.5,d-e*p.dz,0).a*Math.cos(t-k*e*p.dx);
      sum += (u(eps)-u(-eps))/(2*eps) * 2*Math.PI/n;
    }
    assert.ok(Math.abs(sum-driftPerPeriod(10,16,0.5,d)) < 1e-9);
  }
});
