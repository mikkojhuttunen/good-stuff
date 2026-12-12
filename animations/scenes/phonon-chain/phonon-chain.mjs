// phonon-chain: a chain of masses and springs, shown as transverse displacement. Normal modes and the dispersion curve.
// Clips: mode (one normal mode, param n), sequence (n = 1, 2, 4, 8), pluck (one mass displaced, all modes at once).
// frame(opts) -> { svg, counts, box, dur }; deterministic. Options: n (mode number), N (masses), style, palette, text, lang, labels.
// Physics: engine/physics/ode.mjs (chainModeShape, chainModeOmega, chain, integrate). Visual frequencies are scaled so that
// the highest mode runs at FMAX Hz and the lowest stays slow.

import { r1, palette, style, svgDoc, words, label, glowDot, fontFamily } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { chainModeShape, chainModeOmega, chain, integrate, at } from '../../engine/physics/ode.mjs';

export const DEFAULTS = {
  clip: 'mode', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'pc', n: 2, N: 8,
};
const FMAX = 1.7, SEG = 4;   // Hz of the highest mode; seconds per mode in the sequence clip
const TXT = {
  en: { mode: () => ['Normal modes of a chain of masses', 'Every mode oscillates at its own frequency'], sequence: () => ['Normal modes of a chain of masses', 'Higher modes: shorter wavelength, higher frequency'], pluck: () => ['Plucking one mass excites all the modes', 'The sum of the modes spreads along the chain'] },
  fi: { mode: () => ['Massaketjun ominaismuodot', 'Jokainen muoto värähtelee omalla taajuudellaan'], sequence: () => ['Massaketjun ominaismuodot', 'Korkeammat muodot: lyhyempi aallonpituus, korkeampi taajuus'], pluck: () => ['Yhden massan nykäisy herättää kaikki muodot', 'Muotojen summa leviää ketjussa'] },
};
export const CLIPS = { mode: { clip: 'mode', n: 2 }, sequence: { clip: 'sequence' }, pluck: { clip: 'pluck' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return o.clip === 'sequence' ? 4 * SEG : o.clip === 'pluck' ? 10 : 8; }

const fvis = (N, n) => (FMAX * chainModeOmega(N, n)) / chainModeOmega(N, N);   // visual frequency in Hz
const cache = new Map();
function plucked(N) {
  if (!cache.has(N)) {
    const w1 = chainModeOmega(N, N), s = (2 * Math.PI * FMAX) / w1, sys = chain({ N, k: 1, m: 1 });   // time scale s: model time = clip time * s
    const y0 = new Array(2 * N).fill(0); y0[Math.floor(N / 2)] = 1;
    const sol = integrate(sys, y0, { tEnd: 10 * s, dt: 0.01 }); cache.set(N, { sol, s });
  }
  return cache.get(N);
}

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const N = o.N, x0 = 150 * k, dx = 100 * k, yc = 400 * k, amp = 140 * k;
  let u, n = o.n;
  if (o.clip === 'sequence') { n = [1, 2, 4, N][Math.min(3, Math.floor(o.t / SEG))]; }
  if (o.clip === 'pluck') {
    const { sol, s } = plucked(N), y = at(sol, o.t * s); u = Array.from({ length: N }, (_, i) => y[i]); u = u.map((v) => v * 0.85);
  } else {
    const sh = chainModeShape(N, n), tl = o.clip === 'sequence' ? o.t % SEG : o.t, ph = Math.cos(2 * Math.PI * fvis(N, n) * tl);
    u = sh.map((v) => v * ph);
  }
  // wall posts and rest line
  body.push('<path d="M' + r1(x0 - dx) + ' ' + r1(yc - 70 * k) + ' V' + r1(yc + 70 * k) + ' M' + r1(x0 + N * dx) + ' ' + r1(yc - 70 * k) + ' V' + r1(yc + 70 * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>');
  body.push('<path d="M' + r1(x0 - dx) + ' ' + r1(yc) + ' H' + r1(x0 + N * dx) + '" stroke="' + P.ink + '" stroke-opacity=".18" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(10 * k) + '"/>');
  const pts = [[x0 - dx, yc], ...u.map((v, i) => [x0 + i * dx, yc - amp * v]), [x0 + N * dx, yc]];
  body.push('<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('') + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".55" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
  u.forEach((v, i) => body.push(glowDot(st, P, pts[i + 1][0], pts[i + 1][1], 17 * k, P.main)));
  // dispersion curve
  const kx = (j) => (Math.PI * j) / (N + 1), pl = plot(P, o, { x: 400 * k, y: 760 * k, w: 560 * k, h: 220 * k, xlim: [0, Math.PI], ylim: [0, 2.1], xlabel: o.lang === 'fi' ? 'aaltoluku' : 'wave number', ylabel: o.lang === 'fi' ? 'kulmataajuus' : 'frequency', k, ticks: { x: [[0, '0'], [Math.PI, 'π/a']], y: [] } });
  body.push(pl.axes);
  const disp = Array.from({ length: 81 }, (_, i) => { const q = (Math.PI * i) / 80; return [q, 2 * Math.sin(q / 2)]; });
  body.push(curve(disp, pl.tf, P.accent, 4, k));
  for (let j = 1; j <= N; j++) { const q = pl.tf([kx(j), chainModeOmega(N, j)]); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(6 * k) + '" fill="' + P.ink + '" fill-opacity=".4"/>'); }
  const q = pl.tf([kx(n), chainModeOmega(N, n)]);
  if (o.clip !== 'pluck') body.push(glowDot(st, P, q[0], q[1], 11 * k, P.extra));
  if (o.text && o.clip !== 'pluck') body.push(label(P, o, 1050 * k, 880 * k, (o.lang === 'fi' ? 'muoto n = ' : 'mode n = ') + n, 52, P.extra));
  counts.mode = n;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}
