import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// random-walk: many seeded walkers spread out; the cloud's radius grows as the square root of the number of steps.
// Clips: diffusion (2D walkers on a lattice, circle of radius sqrt(n), rms against the sqrt curve),
// histogram (1D walkers, the histogram of positions fills in a Gaussian: central limit theorem).
// frame(opts) -> { svg, counts, box, dur }; deterministic (seeded). Options: style, palette, text, lang en/fi, labels,
// transparent, font; n (walkers), steps, seed. Physics: engine/physics/stochastic.mjs.

import { r1, seg, lerp, eio, eo, palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { walkers1d, walkers2d, histogram, gaussianPdf } from '../../engine/physics/stochastic.mjs';

export const DEFAULTS = {
  clip: 'diffusion', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'rw',
  n: 300, steps: 64, seed: 7, stepTime: 0.14,   // seconds per step
};
const TXT = {
  en: { diffusion: () => ['Random walks spread like the square root of time', 'Each walker steps at random; the cloud grows as √n, not as n'],
        histogram: () => ['Many small random steps make a bell curve', 'The histogram of positions approaches a Gaussian of variance n'] },
  fi: { diffusion: () => ['Satunnaiskulku leviää kuin ajan neliöjuuri', 'Jokainen kulkija astuu satunnaisesti; pilvi kasvaa kuin √n, ei kuin n'],
        histogram: () => ['Monta pientä satunnaista askelta tekee kellokäyrän', 'Paikkojen histogrammi lähestyy Gaussin käyrää, jonka varianssi on n'] },
};
export const CLIPS = { diffusion: { clip: 'diffusion' }, histogram: { clip: 'histogram' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return 1 + o.steps * o.stepTime + 1.6; }

const cache = new Map();
function data(dim, n, steps, seed) {
  const key = [dim, n, steps, seed].join('/');
  if (!cache.has(key)) cache.set(key, dim === 2 ? walkers2d(n, steps, seed) : walkers1d(n, steps, seed));
  return cache.get(key);
}
// Continuous step number at time t: eased within each step so dots glide instead of jumping.
const stepAt = (o, t) => Math.max(0, Math.min(o.steps, (t - 1) / o.stepTime));
function pos(arr, i, s) { const a = Math.floor(s), b = Math.min(arr.length - 1, a + 1), u = eio(s - a); return arr[a][i] + (arr[b][i] - arr[a][i]) * u; }

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en;
  const s = stepAt(o, o.t), body = [], counts = { walkers: o.n };
  if (o.clip === 'diffusion') {
    const w = data(2, o.n, o.steps, o.seed), U = 15 * k, cx = 560 * k, cy = 620 * k, a = Math.floor(s), b = Math.min(o.steps, a + 1), u = eio(s - a);
    const R = Math.sqrt(s) * U;
    body.push('<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(R) + '" fill="' + P.accent + '" fill-opacity=".07" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-dasharray="' + r1(14 * k) + ' ' + r1(10 * k) + '"/>');
    for (let i = 0; i < o.n; i++) {
      const x = pos(w.x, i, s), y = pos(w.y, i, s);
      body.push('<circle cx="' + r1(cx + x * U) + '" cy="' + r1(cy - y * U) + '" r="' + r1(5 * k) + '" fill="' + P.main + '" fill-opacity=".8"/>');
    }
    body.push(glowDot(st, P, cx, cy, 8 * k, P.extra));
    // right: rms displacement against sqrt(n)
    const pl = plot(P, o, { x: 1180 * k, y: 330 * k, w: 560 * k, h: 400 * k, xlim: [0, o.steps], ylim: [0, Math.sqrt(o.steps) * 1.15], xlabel: o.lang === 'fi' ? 'askelia n' : 'steps n', ylabel: o.lang === 'fi' ? 'keskimääräinen etäisyys' : 'rms distance', k, ticks: { x: [[0, '0'], [o.steps, String(o.steps)]], y: [] } });
    const sq = Array.from({ length: 65 }, (_, i) => [(o.steps * i) / 64, Math.sqrt((o.steps * i) / 64)]);
    const rms = (ss) => { const A = Math.floor(ss), B = Math.min(o.steps, A + 1), q = ss - A; const f = (j) => Math.sqrt(w.x[j].reduce((m, x, i) => m + x * x + w.y[j][i] ** 2, 0) / o.n); return f(A) + (f(B) - f(A)) * q; };
    const meas = []; for (let j = 0; j <= Math.floor(s); j++) meas.push([j, rms(j)]); if (s > Math.floor(s)) meas.push([s, rms(s)]);
    body.push(pl.axes, curve(sq, pl.tf, P.accent, 4, k, 'stroke-dasharray="' + r1(12 * k) + ' ' + r1(9 * k) + '"'), curve(meas, pl.tf, P.main, 5, k));
    const q = pl.tf([s, rms(s)]); body.push(glowDot(st, P, q[0], q[1], 9 * k, P.main));
    if (o.text) body.push(label(P, o, cx + R * 0.7 + 12 * k, cy - R * 0.7 - 10 * k, '√n', 34, P.accent));
    counts.steps = Math.round(s);
  } else {   // histogram
    const w = data(1, o.n, o.steps, o.seed), A = Math.floor(s), pl = plot(P, o, { x: 260 * k, y: 300 * k, w: 1400 * k, h: 560 * k, xlim: [-24, 24], ylim: [0, 1], xlabel: o.lang === 'fi' ? 'paikka' : 'position', ylabel: o.lang === 'fi' ? 'kulkijoita' : 'walkers', k, ticks: { x: [[-24, '-24'], [0, '0'], [24, '24']], y: [] } });
    const bins = 24, ymax = ((o.n * 2) / Math.sqrt(2 * Math.PI * Math.max(s, 8))) * 1.25, scaleY = (c) => Math.min(1, c / ymax);
    const hist = histogram(w[A], -24, 24, bins);
    hist.forEach((c, i) => { if (!c) return; const x0 = -24 + (48 * i) / bins, p0 = pl.tf([x0, 0]), p1 = pl.tf([x0 + 48 / bins, scaleY(c)]); body.push('<rect x="' + r1(p0[0] + 2 * k) + '" y="' + r1(p1[1]) + '" width="' + r1(p1[0] - p0[0] - 4 * k) + '" height="' + r1(p0[1] - p1[1]) + '" fill="' + P.main + '" fill-opacity=".75"/>'); });
    const sv = Math.max(s, 0.5), g = Array.from({ length: 121 }, (_, i) => { const x = -24 + (48 * i) / 120; return [x, scaleY(o.n * (48 / bins) * gaussianPdf(x, 0, sv))]; });
    body.push(pl.axes, curve(g, pl.tf, P.accent, 5, k));
    if (o.text) body.push(label(P, o, 1260 * k, 380 * k, 'n = ' + Math.round(s), 44, P.accent));
    counts.steps = A;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'diffusion': [0.0, 2.6, 5.2, 10.4],
  'histogram': [0.0, 2.6, 5.2, 10.4],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
