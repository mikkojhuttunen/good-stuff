// phonon-polarisations: transverse and longitudinal normal modes of the same chain, in one picture.
// Both rows have the same wavelength (mode n); the transverse row moves sideways, the longitudinal row moves along the chain.
// The longitudinal springs are stiffer (kL = 2 kT), so for the same wave number the longitudinal mode is faster.
// Clips: both (mode n), sequence (n = 1, 2, 4, N). frame(opts) -> { svg, counts, box, dur }; deterministic.
// Options: n, N, style, palette, text, lang, labels, transparent, font.

import { r1, palette, style, svgDoc, words, label, glowDot, fontFamily } from '../../engine/core.mjs';
import { ballDefs, chainRow, mix, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { chainModeShape, chainModeOmega } from '../../engine/physics/ode.mjs';

export const DEFAULTS = {
  clip: 'both', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'pp', n: 2, N: 15,
};
const KT = 1, KL = 2, FMAX = 1.7, SEG = 4;   // spring constants (relative); Hz of the fastest mode; seconds per mode
const TXT = {
  en: { both: () => ['Transverse and longitudinal phonons', 'Same wavelength: sideways motion, or motion along the chain'], sequence: () => ['Transverse and longitudinal phonons', 'Shorter wavelength, higher frequency, for both polarisations'] },
  fi: { both: () => ['Poikittaiset ja pitkittäiset fononit', 'Sama aallonpituus: sivuttaisliike tai liike ketjun suuntaan'], sequence: () => ['Poikittaiset ja pitkittäiset fononit', 'Lyhyempi aallonpituus, korkeampi taajuus, molemmilla polarisaatioilla'] },
};
export const CLIPS = { both: { clip: 'both', n: 2 }, sequence: { clip: 'sequence' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return o.clip === 'sequence' ? 4 * SEG : 8; }

// visual frequency in Hz of mode n with spring constant k
const fvis = (N, n, k) => (FMAX * chainModeOmega(N, n, k)) / chainModeOmega(N, N, KL);

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const N = o.N, dx = (1000 * k) / (N + 1), x0 = 520 * k + dx, ampT = 70 * k, rr = Math.min(18 * k, dx * 0.24), ampL = Math.min(26 * k, (dx - 2 * rr) * 0.45);
  let n = o.n;
  if (o.clip === 'sequence') n = [1, 2, 4, N][Math.min(3, Math.floor(o.t / SEG))];
  const tl = o.clip === 'sequence' ? o.t % SEG : o.t, sh = chainModeShape(N, n);
  const uT = sh.map((v) => v * Math.cos(2 * Math.PI * fvis(N, n, KT) * tl)), uL = sh.map((v) => v * Math.cos(2 * Math.PI * fvis(N, n, KL) * tl));
  const RT = mix(ATOM_RED, '#000000', 0.75), RL = mix(ATOM_BLUE, '#000000', 0.75);   // label and curve colours
  const rows = [[320 * k, ATOM_RED, RT, 'T'], [550 * k, ATOM_BLUE, RL, 'L']];
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  for (const [y, base, col, kind] of rows) {
    const u = kind === 'T' ? uT : uL, rest = Array.from({ length: N }, (_, i) => [x0 + i * dx, y]);
    const pts = u.map((v, i) => (kind === 'T' ? [x0 + i * dx, y - ampT * v] : [x0 + i * dx + ampL * v, y]));
    body.push(chainRow(P, { pts, rest, bases: base, radii: rr, left: { kind: 'wall', x: x0 - dx, y }, right: { kind: 'wall', x: x0 + N * dx, y }, guides: kind === 'T' ? 'vertical' : '', k, loops: 3, amp: Math.min(8, dx * 0.11 / k) }));
    if (o.text) body.push(label(P, o, 60 * k, y + 14 * k, kind === 'T' ? (o.lang === 'fi' ? 'poikittainen' : 'transverse') : (o.lang === 'fi' ? 'pitkittäinen' : 'longitudinal'), 40, col));
  }
  // dispersion curves for both polarisations
  const kx = (j) => (Math.PI * j) / (N + 1), wmax = chainModeOmega(N, N, KL) * 1.12;
  const pl = plot(P, o, { x: 700 * k, y: 700 * k, w: 560 * k, h: 250 * k, xlim: [0, Math.PI], ylim: [0, wmax], xlabel: o.lang === 'fi' ? 'aaltoluku' : 'wave number', ylabel: o.lang === 'fi' ? 'kulmataajuus' : 'frequency', k, ticks: { x: [[0, '0'], [Math.PI, 'π/a']], y: [] } });
  body.push(pl.axes);
  for (const [kk, col] of [[KT, RT], [KL, RL]]) {
    body.push(curve(Array.from({ length: 81 }, (_, i) => { const q = (Math.PI * i) / 80; return [q, 2 * Math.sqrt(kk) * Math.sin(q / 2)]; }), pl.tf, col, 4, k));
    body.push(glowDot(st, P, ...pl.tf([kx(n), chainModeOmega(N, n, kk)]), 11 * k, col));
  }
  if (o.text) body.push(label(P, o, 1360 * k, 820 * k, (o.lang === 'fi' ? 'muoto n = ' : 'mode n = ') + n, 52, P.accent));
  counts.mode = n;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}
