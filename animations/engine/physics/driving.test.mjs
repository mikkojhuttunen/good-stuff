import test from 'node:test';
import assert from 'node:assert/strict';
import { distance, chargeHours, kmPerHour, forces, steady, journey } from './driving.mjs';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), car = { m: 1900, crr: 0.01, cda: 0.65, eta: 0.85, aux: 0.5 };
test('range, charging time and kilometres per hour of charging fit together', () => { near(distance(65, 18), 361.111, 1e-3); near(chargeHours(45.5, 50) * 60, 54.6); near(kmPerHour(100, 18) * chargeHours(65, 100), distance(65, 18)); });
test('drag grows with the square of the speed, rolling does not', () => { const a = forces({ v: 10, ...car }), b = forces({ v: 20, ...car }); near(b.drag, 4 * a.drag); near(b.roll, a.roll); near(a.drag, 39); });
test('steady consumption: parts add up, energy equals power times time', () => { const s = steady({ kmh: 100, ...car }), f = forces({ v: 100 / 3.6, ...car }); near(s.roll + s.drag + s.other, s.total); near(((f.roll + f.drag) * (100 / 3.6)) / 850 + 0.5, s.total, 1e-6); assert.ok(s.total > 15 && s.total < 18); });
test('a long drive: energy balance, stops and times', () => {
  const j = journey({ E: 40, c: 18, D: 800, P: 50, v: 80 }); assert.equal(j.stops, 4); near((j.minutes / 60) * 50, 144 - 40 + 4, 1e-9); near(j.hours, 10 + j.minutes / 60, 1e-9); near(j.at(99).km, 800, 1e-9); near(j.at(99).s, 0.1, 1e-9); near(j.at(2.5).km, 200, 1e-9);
  for (let t = 0; t < j.hours; t += 0.05) assert.ok(j.at(t).s > 0.1 - 1e-9 && j.at(t).km <= j.at(t + 0.05).km + 1e-9); assert.equal(journey({ E: 90, c: 21, D: 100, P: 50, v: 80 }).stops, 0);
});
