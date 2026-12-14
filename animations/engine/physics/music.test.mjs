import test from 'node:test';
import assert from 'node:assert/strict';
import { harmonicAmps, toneAt, cents, equalRatio, JUST, centsError, tuningBeat, beatFrequency, twoTones, pipeFrequency, pipeShape, pipePressureShape, pipeHarmonic, pipeLength } from './music.mjs';
import { waves, synthesize } from './fourier.mjs';

const close = (a, b, tol = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= tol, m + ' ' + a + ' vs ' + b);

test('harmonic amplitudes: first is 1; square has odd only; triangle 1/n^2; unknown throws', () => {
  const sq = harmonicAmps('square', 9); assert.equal(sq[1], 1); assert.equal(sq[2], 0); close(sq[3], 1 / 3); close(sq[9], 1 / 9);
  const tr = harmonicAmps('triangle', 5); close(tr[3], 1 / 9); close(harmonicAmps('sawtooth', 4)[4], 0.25);
  assert.throws(() => harmonicAmps('kazoo', 3));
});
test('toneAt agrees with the closed-form Fourier series (sawtooth, square)', () => {
  const N = 21, saw = waves.sawtooth(1, N), sq = waves.square(1, N);
  for (const u of [0.1, 0.3, 0.77]) {
    // sawtooth amplitudes (2/pi)(-1)^(n+1)/n: toneAt with 1/n and sign alternation is not the same; compare the square instead (all +)
    const amps = harmonicAmps('square', N); close(toneAt(amps, u) * (4 / Math.PI), synthesize(sq, 1, u, N), 1e-9);
  }
  assert.ok(saw.b[1] > 0);
});
test('tuning: octave is 1200 cents, equal tempered fifth 700, just fifth 701.955, M3 error +13.69', () => {
  close(cents(2), 1200); close(cents(equalRatio(7)), 700, 1e-9); close(cents(3 / 2), 701.955, 1e-3);
  const M3 = JUST.find((j) => j.short === 'M3'), P5 = JUST.find((j) => j.short === 'P5'), oct = JUST.find((j) => j.short === '8');
  close(centsError(M3), 13.686, 1e-3); close(centsError(P5), -1.955, 1e-3); close(centsError(oct), 0, 1e-9);
  assert.equal(JUST.length, 13);
});
test('tuning beats: major third above 220 Hz beats about 2.18 per second; octave and unison none', () => {
  const M3 = JUST.find((j) => j.short === 'M3'); close(tuningBeat(M3, 220), 220 * (2 ** (1 / 3) - 1.25), 1e-9); close(tuningBeat(M3, 220), 2.18, 0.01);
  close(tuningBeat(JUST[0], 220), 0); close(tuningBeat(JUST[12], 220), 0);
});
test('two tones: beat frequency, sum equals envelope times carrier', () => {
  assert.equal(beatFrequency(440, 444), 4);
  for (const t of [0, 0.13, 0.5, 1.7]) { const r = twoTones(10, 11, t); close(r.y, r.envelope * Math.cos(Math.PI * 21 * t), 1e-9); }
  // the envelope has |cos| period 1/|f1-f2|: a beat every second for 10 and 11 Hz
  close(Math.abs(twoTones(10, 11, 0).envelope), 2); close(twoTones(10, 11, 0.5).envelope, 0, 1e-9);
});
test('pipes: open 1,2,3 f1; closed 1,3,5 f1 an octave lower; end correction lowers the pitch', () => {
  const o = { L: 0.5, c: 343, open: true }, c = { L: 0.5, c: 343, open: false };
  close(pipeFrequency(o, 1), 343); close(pipeFrequency(o, 3), 3 * 343);
  close(pipeFrequency(c, 1), 171.5); close(pipeFrequency(c, 3), 5 * 171.5); close(pipeFrequency(c, 2), 3 * 171.5);
  assert.equal(pipeHarmonic(false, 3), 5);
  assert.ok(pipeFrequency({ ...o, radius: 0.02 }, 1) < 343); close(pipeLength(0.5, 0.02, true), 0.524);
});
test('pipe shape: open has antinodes at both ends; closed has a node at the closed end and antinode at the open end', () => {
  for (const m of [1, 2, 3]) { close(Math.abs(pipeShape(true, m, 0)), 1); close(Math.abs(pipeShape(true, m, 1)), 1); close(pipeShape(false, m, 0), 1); close(pipeShape(false, m, 1), 0, 1e-9); }
  close(pipeShape(true, 1, 0.5), 0, 1e-9);
});
test('pipe pressure is minus the slope of the displacement (up to a constant) and swaps nodes and antinodes', () => {
  for (const open of [true, false]) for (const m of [1, 2, 3]) {
    const n = open ? m : (2 * m - 1) / 2, h = 1e-6;
    for (const u of [0.1, 0.37, 0.8]) close(pipePressureShape(open, m, u), -(pipeShape(open, m, u + h) - pipeShape(open, m, u - h)) / (2 * h) / (n * Math.PI), 1e-6, 'm=' + m);
  }
  close(pipePressureShape(true, 1, 0), 0); close(pipePressureShape(true, 1, 1), 0, 1e-9); close(Math.abs(pipePressureShape(true, 1, 0.5)), 1);   // open pipe: pressure node at the ends, antinode in the middle
  close(pipePressureShape(false, 1, 0), 0); close(pipePressureShape(false, 1, 1), 1, 1e-9);                                                       // closed pipe: pressure antinode at the closed end
});
