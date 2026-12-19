import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// decay: radioactive decay. Each nucleus decays at a random time; the crowd follows the exponential law.
// Clips: decay (100 nuclei, survivors against time, half-lives marked), chain (parent -> daughter -> stable, Bateman curves).
// frame(opts) -> { svg, counts, box, dur }; deterministic (seeded). Options: style, palette, text, lang en/fi, labels,
// transparent, font; seed, half (half-life of the parent in seconds). Physics: engine/physics/decay.mjs.

import { r1, seg, eo, palette, style, svgDoc, words, label, glowDot, fontFamily } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { rng } from '../../engine/physics/stochastic.mjs';
import { decayConstant, decayTimes, countAlive, survivors, bateman } from '../../engine/physics/decay.mjs';

export const DEFAULTS = {
  clip: 'decay', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'dc',
  seed: 11, half: 2,          // half-life of the parent in clip seconds
};
const N0 = 100, T0 = 0.8;     // nuclei; decay starts at T0 seconds
const TXT = {
  en: { decay: () => ['Random nuclei, predictable crowd', 'After every half-life, half of the nuclei that are left are gone'],
        chain: () => ['A decay chain: parent, daughter, stable', 'The daughter first grows, then follows the parent down (Bateman equations)'] },
  fi: { decay: () => ['Satunnaiset ytimet, ennustettava joukko', 'Jokaisen puoliintumisajan jälkeen puolet jäljellä olevista ytimistä on hävinnyt'],
        chain: () => ['Hajoamisketju: lähtöydin, tytär, pysyvä', 'Tytär ensin kasvaa ja seuraa sitten lähtöydintä alas (Batemanin yhtälöt)'] },
};
export const CLIPS = { decay: { clip: 'decay' }, chain: { clip: 'chain' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return { decay: T0 + 5 * o.half + 1.2, chain: 13 }[o.clip] || 10; }

const cache = new Map();
const times = (seed, lam) => { const key = seed + '/' + lam; if (!cache.has(key)) cache.set(key, decayTimes(N0, lam, rng(seed))); return cache.get(key); };

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const tt = Math.max(0, o.t - T0);
  if (o.clip === 'decay') {
    const lam = decayConstant(o.half), dt = times(o.seed, lam), cell = 64 * k, gx = 130 * k, gy = 380 * k;
    for (let i = 0; i < N0; i++) {
      const cx = gx + (i % 10) * cell + cell / 2, cy = gy + Math.floor(i / 10) * cell + cell / 2, d = dt[i];
      if (tt < d) body.push(glowDot(st, P, cx, cy, 18 * k, P.main));
      else {
        const age = tt - d;
        body.push('<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(18 * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".3" stroke-width="' + r1(3 * k) + '"/>');
        if (age < 0.5) body.push('<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1((18 + 40 * eo(age / 0.5)) * k) + '" fill="none" stroke="' + P.extra + '" stroke-opacity="' + r1((1 - age / 0.5) * 100) / 100 + '" stroke-width="' + r1(4 * k) + '"/>');
      }
    }
    const tmax = 5 * o.half, pl = plot(P, o, { x: 900 * k, y: 380 * k, w: 880 * k, h: 560 * k, xlim: [0, tmax], ylim: [0, N0], xlabel: o.lang === 'fi' ? 'aika' : 'time', ylabel: o.lang === 'fi' ? 'jäljellä olevat ytimet' : 'nuclei left', k, ticks: { x: [1, 2, 3, 4, 5].map((n) => [n * o.half, n === 1 ? 'T½' : n + ' T½']), y: [[N0, String(N0)], [N0 / 2, '50'], [N0 / 4, '25']] } });
    const exp = Array.from({ length: 101 }, (_, i) => [(tmax * i) / 100, survivors(N0, lam, (tmax * i) / 100)]);
    body.push(pl.axes, curve(exp, pl.tf, P.accent, 4, k, 'stroke-dasharray="' + r1(12 * k) + ' ' + r1(9 * k) + '"'));
    for (let n = 1; n <= 3; n++) { const a = pl.tf([0, N0 / 2 ** n]), b = pl.tf([n * o.half, N0 / 2 ** n]), c = pl.tf([n * o.half, 0]); body.push('<path d="M' + r1(a[0]) + ' ' + r1(a[1]) + ' H' + r1(b[0]) + ' V' + r1(c[1]) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(6 * k) + ' ' + r1(8 * k) + '"/>'); }
    const meas = []; for (let s = 0; s <= tt + 1e-9; s += 0.05) meas.push([s, countAlive(dt, s)]); meas.push([tt, countAlive(dt, tt)]);
    body.push(curve(meas, pl.tf, P.main, 5, k));
    const alive = countAlive(dt, tt), q = pl.tf([Math.min(tt, tmax), alive]); body.push(glowDot(st, P, q[0], q[1], 9 * k, P.main));
    if (o.text) body.push(label(P, o, gx, gy - 30 * k, (o.lang === 'fi' ? 'jäljellä ' : 'left ') + alive + ' / ' + N0, 44, P.accent));
    counts.alive = alive;
  } else {   // chain
    const lamA = decayConstant(o.half), lamB = decayConstant(o.half * 1.6), tmax = 12, pl = plot(P, o, { x: 740 * k, y: 330 * k, w: 980 * k, h: 480 * k, xlim: [0, tmax], ylim: [0, N0], xlabel: o.lang === 'fi' ? 'aika' : 'time', ylabel: o.lang === 'fi' ? 'ytimiä' : 'nuclei', k, ticks: { x: [], y: [[N0, String(N0)]] } });
    const col = [P.main, P.extra, P.accent], names = o.lang === 'fi' ? ['lähtöydin', 'tytär', 'pysyvä'] : ['parent', 'daughter', 'stable'];
    body.push(pl.axes);
    const now = Math.min(tt, tmax);
    for (let m = 0; m < 3; m++) {
      const pts = []; for (let s = 0; s <= now + 1e-9; s += 0.1) pts.push([s, bateman(N0, [lamA, lamB], s)[m]]); pts.push([now, bateman(N0, [lamA, lamB], now)[m]]);
      body.push(curve(pts, pl.tf, col[m], 5, k));
      const q = pl.tf([now, bateman(N0, [lamA, lamB], now)[m]]); body.push(glowDot(st, P, q[0], q[1], 9 * k, col[m]));
    }
    // columns on the left: current populations
    const nowPop = bateman(N0, [lamA, lamB], now);
    nowPop.forEach((v, m) => { const x = 190 * k + m * 150 * k, h = (440 * k * v) / N0, y = 780 * k - h; body.push('<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(100 * k) + '" height="' + r1(h) + '" fill="' + col[m] + '" fill-opacity=".7"/>'); if (o.text) body.push('<text x="' + r1(x + 50 * k) + '" y="' + r1(830 * k) + '" text-anchor="middle" font-family="' + fontFamily(o) + '" font-size="' + r1(30 * k) + '" font-weight="700" fill="' + P.ink + '">' + names[m] + '</text>'); });
    counts.alive = Math.round(nowPop[0]);
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'decay': [0.8, 2.8, 4.8, 6.8, 10.8],
  'chain': [0.8, 2.5, 5.0, 11.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
