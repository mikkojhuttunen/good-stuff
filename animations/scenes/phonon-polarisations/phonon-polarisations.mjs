import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// phonon-polarisations: transverse and longitudinal normal modes of the same chain, in one picture.
// Both rows have the same wavelength (mode n); the transverse row moves sideways, the longitudinal row moves along the chain.
// The longitudinal springs are stiffer (kL = 2 kT), so for the same wave number the longitudinal mode is faster.
// Clips: both (mode n), sequence (n = 1, 2, 4, N), travelling (a transverse and a longitudinal wave of the same k moving in +k, k = 0.2, 0.5, 0.9 pi/a;
// the longitudinal one is faster, sqrt(2) times, and the dashed lines mark one crest of each). frame(opts) -> { svg, counts, box, dur }; deterministic.
// Options: n, N, style, palette, text, lang, labels, transparent, font.

import { r1, palette, style, svgDoc, words, label, glowDot, fontFamily } from '../../engine/core.mjs';
import { ballDefs, chainRow, mix, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { chainModeShape, chainModeOmega } from '../../engine/physics/ode.mjs';
import { monoOmega } from '../../engine/physics/lattice.mjs';

export const DEFAULTS = {
  clip: 'both', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'pp', n: 2, N: 15, dir: 1,
};
const KT = 1, KL = 2, FMAX = 1.7, SEG = 4, KFRAC = [0.2, 0.5, 0.9];   // spring constants (relative); Hz of the fastest mode; seconds per mode
const TXT = {
  en: { both: () => ['Transverse and longitudinal phonons', 'Same wavelength: sideways motion, or motion along the chain'], sequence: () => ['Transverse and longitudinal phonons', 'Shorter wavelength, higher frequency, for both polarisations'], travelling: () => ['Transverse and longitudinal phonons travelling in +k', 'Same wave number: the longitudinal wave moves faster'] },
  fi: { both: () => ['Poikittaiset ja pitkittäiset fononit', 'Sama aallonpituus: sivuttaisliike tai liike ketjun suuntaan'], sequence: () => ['Poikittaiset ja pitkittäiset fononit', 'Lyhyempi aallonpituus, korkeampi taajuus, molemmilla polarisaatioilla'], travelling: () => ['Poikittainen ja pitkittäinen fononi etenevät +k-suuntaan', 'Sama aaltoluku: pitkittäinen aalto etenee nopeammin'] },
};
export const CLIPS = { both: { clip: 'both', n: 2 }, sequence: { clip: 'sequence' }, travelling: { clip: 'travelling' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return o.clip === 'sequence' ? 4 * SEG : o.clip === 'travelling' ? 3 * SEG : 8; }

// visual frequency in Hz of mode n with spring constant k
const fvis = (N, n, k) => (FMAX * chainModeOmega(N, n, k)) / chainModeOmega(N, N, KL);

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  if (o.clip === 'travelling') return travelling(o, P, st, k, W, H, T);
  const N = o.N, dx = (1000 * k) / (N + 1), x0 = 520 * k + dx, ampT = 70 * k, rr = Math.min(18 * k, dx * 0.24), ampL = Math.min(26 * k, (dx - 2 * rr) * 0.45);
  let n = o.n;
  if (o.clip === 'sequence') n = [1, 2, 4, N][Math.min(3, Math.floor(o.t / SEG))];
  const tl = o.clip === 'sequence' ? o.t % SEG : o.t, sh = chainModeShape(N, n);
  const uT = sh.map((v) => v * Math.cos(2 * Math.PI * fvis(N, n, KT) * tl)), uL = sh.map((v) => v * Math.cos(2 * Math.PI * fvis(N, n, KL) * tl));
  const RT = mix(ATOM_RED, '#000000', 0.75), RL = mix(ATOM_BLUE, '#000000', 0.75);   // label and curve colours
  const rows = [[320 * k, ATOM_RED, RT, 'T'], [550 * k, ATOM_BLUE, RL, 'L']];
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

// Both polarisations travelling with the same wave number in +k (or -k with dir = -1). One shared time scale and one dispersion plot.
function travelling(o, P, st, k, W, H, T) {
  const body = [], N = o.N, sg = Math.sign(o.dir || 1), seg = Math.min(2, Math.floor(o.t / SEG)), kappa = KFRAC[seg] * Math.PI, tl = o.t % SEG;
  const dx = (1500 * k) / (N + 1), x0 = 190 * k + dx, rr = Math.min(18 * k, dx * 0.24), RT = mix(ATOM_RED, '#000000', 0.75), RL = mix(ATOM_BLUE, '#000000', 0.75);
  const wT = monoOmega(kappa, KT), wL = monoOmega(kappa, KL), ref = 2 * Math.sqrt(KL), phT = 2 * Math.PI * ((FMAX * wT) / ref) * tl, phL = 2 * Math.PI * ((FMAX * wL) / ref) * tl;
  const ampT = 60 * k, ampL = Math.min(40 * k, (0.45 * (dx - 2 * rr)) / (2 * Math.sin(kappa / 2)));
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  const rows = [[340 * k, ATOM_RED, RT, 'T', phT], [570 * k, ATOM_BLUE, RL, 'L', phL]];
  for (const [y, base, col, kind, ph] of rows) {
    const rest = Array.from({ length: N }, (_, j) => [x0 + j * dx, y]), u = rest.map((_, j) => Math.cos(sg * kappa * j - ph));
    const pts = u.map((v, j) => (kind === 'T' ? [x0 + j * dx, y - ampT * v] : [x0 + j * dx + ampL * v, y]));
    for (let m = -40; m <= 40; m++) {   // one dashed crest line per wavelength: cos(sg k j - ph) = 1 at j = sg (ph + 2 pi m) / k
      const j = (sg * (ph + 2 * Math.PI * m)) / kappa, x = x0 + j * dx;
      if (x > x0 - dx / 2 && x < x0 + (N - 0.5) * dx) body.push('<path d="M' + r1(x) + ' ' + r1(y - 85 * k) + ' V' + r1(y + 85 * k) + '" stroke="' + col + '" stroke-opacity=".4" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '" stroke-linecap="round"/>');
    }
    body.push(chainRow(P, { pts, rest, bases: base, radii: rr, left: { kind: 'open', x: x0 - dx, y }, right: { kind: 'open', x: x0 + N * dx, y }, guides: kind === 'T' ? 'vertical' : '', k, loops: 3, amp: Math.min(8, dx * 0.11 / k) }));
    if (o.text) body.push(label(P, o, 190 * k, y - 95 * k, kind === 'T' ? (o.lang === 'fi' ? 'poikittainen' : 'transverse') : (o.lang === 'fi' ? 'pitkittäinen' : 'longitudinal'), 40, col));
  }
  const ax = 1250 * k, ay = 235 * k, x2 = ax + 240 * k * sg;   // +k arrow
  body.push('<path d="M' + r1(ax) + ' ' + r1(ay) + ' H' + r1(x2) + ' M' + r1(x2 - 22 * k * sg) + ' ' + r1(ay - 14 * k) + ' L' + r1(x2) + ' ' + r1(ay) + ' L' + r1(x2 - 22 * k * sg) + ' ' + r1(ay + 14 * k) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
  if (o.text) body.push(label(P, o, x2 + 30 * k * sg - (sg < 0 ? 90 * k : 0), ay + 16 * k, sg > 0 ? '+k' : '−k', 50, P.accent));
  const pl = plot(P, o, { x: 640 * k, y: 730 * k, w: 640 * k, h: 230 * k, xlim: [-Math.PI, Math.PI], ylim: [0, ref * 1.12], xlabel: o.lang === 'fi' ? 'aaltoluku' : 'wave number', ylabel: o.lang === 'fi' ? 'kulmataajuus' : 'frequency', k, ticks: { x: [[-Math.PI, '−π/a'], [0, '0'], [Math.PI, 'π/a']], y: [] } });
  body.push(pl.axes);
  for (const [kk, col, w] of [[KT, RT, wT], [KL, RL, wL]]) {
    body.push(curve(Array.from({ length: 121 }, (_, i) => { const q = -Math.PI + (2 * Math.PI * i) / 120; return [q, monoOmega(q, kk)]; }), pl.tf, col, 4, k));
    body.push(glowDot(st, P, ...pl.tf([sg * kappa, w]), 11 * k, col));
  }
  if (o.text) body.push(label(P, o, 1360 * k, 850 * k, 'k = ' + (o.lang === 'fi' ? KFRAC[seg].toFixed(2).replace('.', ',') : KFRAC[seg].toFixed(2)) + ' π/a', 52, P.accent));
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T.travelling()), 'travelling'), counts: { mode: seg, phaseSpeed: { T: wT / kappa, L: wL / kappa } }, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'both': [0.0, 0.75, 1.5, 2.1],
  'sequence': [0.0, 0.7, 4.0, 8.0],
  'travelling': [0.0, 0.7, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
