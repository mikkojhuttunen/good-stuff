import test from 'node:test';
import assert from 'node:assert/strict';
import { level, intensity, together, atDistance, tones, safeHours } from './sound.mjs';
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b);
test('levels and intensities', () => { near(level(1e-12), 0, 1e-12); near(level(1), 120, 1e-9); near(intensity(60), 1e-6, 1e-18); near(level(intensity(37.5)), 37.5, 1e-9); });
test('independent sources, distance and safe time', () => { near(together([70, 70]), 73.01, 0.01); near(together(Array(10).fill(70)), 80, 1e-9); near(together([70, 30]), 70, 1e-3); near(atDistance(80, 2), 73.98, 0.01); near(atDistance(80, 10), 60, 1e-9); near(safeHours(83), 20, 1e-9); near(safeHours(90), 4, 0.05); near(safeHours(100), 0.4, 0.01); });
test('two equal tones: from four times the intensity to silence, on average twice', () => { near(tones(0), 6.02, 0.01); near(tones(Math.PI / 2), 3.01, 0.01); assert.ok(tones(Math.PI) < -60); let s = 0; for (let i = 0; i < 360; i++) s += 10 ** (tones((i * Math.PI) / 180) / 10) / 360; near(s, 2, 1e-9); });
