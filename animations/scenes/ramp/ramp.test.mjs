import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS, SPEC, G, H_DROP } from './ramp.mjs';

const base = { style: 'glow', palette: 'nightlab', width: 1920, height: 1080, uid: 't' };
const close = (a, b, tol = 1e-9, m = '') => assert.ok(Math.abs(a - b) <= tol, m + ' ' + a + ' vs ' + b);
const at = (clip, s, extra = {}) => frame({ ...CLIPS[clip], t: SPEC[clip].t0 + s / SPEC[clip].slow, ...extra });

test('deterministic, no bad numbers, en and fi, all palettes, many times', () => {
  for (const [name, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) for (const palette of ['nightlab', 'bench', 'slide']) for (const t of [0, 1.2, 3, 5, 7, duration(c) - 0.01]) {
    const a = frame({ ...base, palette, ...c, t, lang }).svg;
    assert.equal(a, frame({ ...base, palette, ...c, t, lang }).svg);
    assert.match(a, /^<svg/); assert.doesNotMatch(a, /NaN|undefined|Infinity/, name + ' ' + lang + ' ' + palette + ' t=' + t);
  }
});
test('loops without a seam, hidden at the seam, kit font, text off', () => {
  for (const [name, c] of Object.entries(CLIPS)) {
    assert.equal(frame({ ...base, ...c, t: 0 }).svg, frame({ ...base, ...c, t: duration(c) }).svg, name);
    assert.match(frame({ ...base, ...c, t: 0 }).svg, /<g opacity="0">/);
    assert.match(frame({ ...c, t: 3 }).svg, /font-family="Kolumbus_variable, cursive"/);
    assert.doesNotMatch(frame({ ...c, t: 6, text: false }).svg, /<text/, name);
    assert.doesNotMatch(frame({ ...c, t: 3, font: 'x"><script>' }).svg, /<script/);
  }
  assert.match(frame({ clip: 'blocks' }).svg, /Energy on a ramp/); assert.match(frame({ clip: 'liquid', lang: 'fi' }).svg, /Vierivä purkki/);
});

test('blocks: equal speed at equal height, equal total energy, different arrival times', () => {
  const vEnd = Math.sqrt(2 * G * H_DROP), a0 = at('blocks', 0.01).counts, { arrive } = a0;
  assert.ok(arrive[1] < arrive[0] && arrive[0] < arrive[2], 'steep first, straight, flat first: ' + arrive);
  for (const s of [0.2, 0.5, 0.7, 1.0, 1.4, 2]) {
    const c = at('blocks', s).counts;
    c.v.forEach((v, i) => { close(c.pe[i] + c.ke[i], G * H_DROP, 1e-9, 'total energy'); close(v, Math.sqrt(2 * G * (H_DROP - c.pe[i] / G)), 1e-9); });
  }
  const end = at('blocks', arrive[2] + 0.2).counts;
  end.v.forEach(v => close(v, vEnd, 1e-9)); end.pe.forEach(pe => close(pe, 0, 1e-9));
  // after the finish the blocks keep their speed, so the gaps are the time differences times the speed
  close(end.x[0] - end.x[2], vEnd * (arrive[2] - arrive[0]), 1e-9);
  assert.match(at('blocks', arrive[2] + 0.2).svg, /at the bottom after/);
  assert.match(at('blocks', arrive[2] + 0.2, { lang: 'fi' }).svg, /alhaalla ajassa/);
});

test('liquid: thick liquid is dragged with the can and surges, thin liquid slides and the can runs smoothly', () => {
  const end = at('liquid', 2.2).counts, mid = at('liquid', 1.0).counts;
  assert.ok(end.arrive[1] > end.arrive[0] + 0.1, 'thick liquid arrives later: ' + end.arrive);
  // slip between pool and shell: large for the thin liquid, small for the thick one
  const slip = i => Math.abs(mid.psi[i] - mid.phi[i] - at('liquid', 0).counts.psi[i]);
  assert.ok(slip(0) > 3 && slip(1) < 0.3, slip(0) + ' ' + slip(1));
  // energy bookkeeping: gravity's drop is exactly kinetic plus heat, and the thin liquid loses more heat
  for (const e of end.energies) close(e.drop, e.shell + e.liquid + e.heat, 3e-3);
  assert.ok(end.energies[0].heat > 3 * end.energies[1].heat);
  // surging: the thick can's speed drops while it still rolls down the slope; the thin can's never drops by much
  const drops = i => { let n = 0, v = 0; for (let s = 0.02; s < end.arrive[i]; s += 0.01) { const w = at('liquid', s).counts.v[i]; if (w < v - 0.05) n++; v = w; } return n; };
  assert.ok(drops(1) > 3 && drops(0) <= 3, drops(0) + ' ' + drops(1));
  assert.match(at('liquid', 2.2).svg, /bottom after/); assert.match(at('liquid', 2.2, { lang: 'fi' }).svg, /alhaalla ajassa/);
});
