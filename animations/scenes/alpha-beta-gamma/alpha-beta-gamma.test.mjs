import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './alpha-beta-gamma.mjs';
const base = { style: 'plain', palette: 'bench', width: 1920, height: 1080, uid: 't' }, near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, a + ' vs ' + b), at = (clip, key) => frame({ ...base, clip, key }).counts;
test('the numbers in the captions are the numbers of the model', () => {
  const v = at('kinds', 4).V; assert.deepEqual(v, [16000, 280000, 300000]); const s = at('shields', 4); near(s.share[0], 0.25, 0.02); near(s.share[1], 0.002, 0.0004); near(s.alu, 0.9, 0.006); assert.ok(s.beta < 5 && s.betaHard < 5); const a = at('air', 4); near(a.R, 4, 0.12); near(a.pairs, 160000, 2000); assert.ok(a.late > 1.8 * a.start); const h = at('halving', 4); near(h.H * 10, 5.5, 0.01); near(h.others[2], 8, 0.35); near(h.ten, 0.001, 1e-4); const x = at('xray', 4); near(x.F[0], 0.65, 0.005); near(x.F[1], 0.44, 0.002); assert.ok(x.contrast[1] < 1.07 && x.contrast[0] > 1.4); near(at('inside', 4).share, 2 / 3, 0.02); near(at('distance', 4).WALL, 1.1, 0.01);
});
test('every word a clip asks for exists in both languages', async () => { const { readdirSync, readFileSync } = await import('node:fs'), { TXT } = await import('./text.mjs'), dir = new URL('./clips/', import.meta.url); for (const f of readdirSync(dir)) for (const [, w] of readFileSync(new URL(f, dir), 'utf8').matchAll(/\bT\.(\w+)/g)) for (const l of ['en', 'fi']) assert.ok(TXT[l][w] !== undefined, f + ' ' + l + ' ' + w); });
test('deterministic, loops, no bad numbers, en and fi, light and dark', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const lang of ['en', 'fi']) { const d = duration(c); assert.equal(frame({ ...base, ...c, lang, t: 0 }).svg, frame({ ...base, ...c, lang, t: d }).svg);
    for (const palette of ['bench', 'nightlab']) for (const t of [0, 2.7, d / 2, d - 0.01]) { const a = frame({ ...base, ...c, palette, lang, t }).svg; assert.equal(a, frame({ ...base, ...c, palette, lang, t }).svg); assert.doesNotMatch(a, /NaN|undefined|Infinity/, n + t); } }
});
test('a quarter of the gamma rays is seen behind one centimetre of lead, none behind five', () => {
  const behind = (key, x0) => (frame({ ...base, clip: 'shields', key, lang: 'en' }).svg.match(/<path d="M[\d.]+ [\d.]+L[^"]*" fill="none"/g) || []).filter(p => { const [, x, y] = p.match(/M([\d.]+) ([\d.]+)/).map(Number); return x > x0 && x < 1130 && Math.abs(y - 750) < 30; }).length;
  assert.ok(behind(3, 919) >= 1); assert.equal(behind(4, 1055), 0);
});
