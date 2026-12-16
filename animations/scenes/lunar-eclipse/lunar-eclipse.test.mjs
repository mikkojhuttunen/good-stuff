import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, phase } from './lunar-eclipse.mjs';
import { RE, D_MOON, R_MOON, SUN_HALF, umbraRadius, penumbraRadius, angularRadius, deflection, transmission, solveHeight, irradiance, brightness, spectrum, umbralMagnitude, ozoneSlant, moonColour } from '../../engine/physics/optics/eclipse.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };

test('deterministic, no bad numbers, en and fi, loop seam', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    for (const lang of ['en', 'fi']) for (const t of [0, 3, 7.5, 12]) {
      const a = frame({ ...base, ...c, t, lang }).svg; assert.equal(a, frame({ ...base, ...c, t, lang }).svg);
      assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' t=' + t);
    }
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name + ' seam');
    assert.notEqual(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: 3 }).svg, name + ' moves');
    assert.doesNotMatch(frame({ ...base, ...c, t: 3, text: false }).svg, /<text/);
  }
});

test('shadow geometry: angular radii of umbra and penumbra at the Moon', () => {
  assert.ok(Math.abs(angularRadius(umbraRadius()) - 41.1) < 0.5, 'umbra ' + angularRadius(umbraRadius())); assert.ok(Math.abs(angularRadius(penumbraRadius()) - 73.1) < 0.6);
  assert.ok(Math.abs(angularRadius(R_MOON) - 15.5) < 0.2); assert.ok(Math.abs((SUN_HALF * 180) / Math.PI - 0.2666) < 0.003);
  assert.ok(Math.abs(umbraRadius() - 4600) < 40); assert.ok(Math.abs(penumbraRadius() - 8175) < 40);
  assert.ok(umbralMagnitude(0) > 1.8 && umbralMagnitude(umbraRadius() * 1.02 + R_MOON) < 1e-9 && umbralMagnitude(umbraRadius() * 1.02 - R_MOON) > 0.999);
});

test('refraction at the limb: 1.1 degrees at the ground, falling with height, blue bent more than red', () => {
  const d = (h, nm = 550) => (deflection(h, nm) * 180) / Math.PI;
  assert.ok(Math.abs(d(0) - 1.1) < 0.05, 'ground ' + d(0)); for (let h = 0; h < 60; h += 5) assert.ok(d(h + 5) < d(h));
  assert.ok(d(0, 450) > d(0, 650));
  const h0 = solveHeight(0, 0, 550); assert.ok(h0 > 0.5 && h0 < 3, 'centre of the umbra is lit by rays grazing at ' + h0);      // bent by about the Earth's angular radius
});

test('transmission: red passes the limb air far better than blue, and the ozone layer is smooth', () => {
  for (const h of [0, 3, 8]) assert.ok(transmission(h, 650) > transmission(h, 550) && transmission(h, 550) > transmission(h, 450), 'h=' + h);
  assert.ok(transmission(0, 650) < 1e-3 && transmission(40, 550) > 0.9);
  for (let h = 5; h < 40; h += 0.5) assert.ok(Math.abs(Math.log(ozoneSlant(h + 0.5) / ozoneSlant(h))) < 0.5, 'jump at ' + h);
});

test('brightness: full sunlight outside the penumbra, a smooth fall through it, 1e-6 to 1e-3 in the umbra, red', () => {
  assert.ok(Math.abs(brightness(8800) - 1) < 0.01, 'outside ' + brightness(8800));
  let prev = 1.01; for (let y = 8600; y >= 4800; y -= 200) { const b = brightness(y); assert.ok(b < prev + 1e-9, 'monotone ' + y); prev = b; }
  for (const y of [0, 1500, 3000]) { const b = brightness(y); assert.ok(b > 1e-6 && b < 1e-3, y + ' km: ' + b); }
  const S = spectrum(1500); assert.ok(S[S.length - 4] > 10 * S[3], 'red beats blue in the umbra');
  const c = moonColour(1500); assert.ok(parseInt(c.slice(1, 3), 16) > parseInt(c.slice(5, 7), 16) * 2, 'colour ' + c);
  assert.ok(brightness(5200) > 0.05 && brightness(5200) < 0.2);
});

test('phases along the pass: penumbral, partial, total and back', () => {
  assert.equal(phase(10500), 0); assert.equal(phase(9500), 1); assert.equal(phase(7000), 1); assert.equal(phase(4600), 2); assert.equal(phase(1000), 3);
  const g = frame({ ...base, ...CLIPS.moon, t: 4.5 }); assert.ok(g.counts.rho <= 1000.01 && g.counts.um > 1);
});
