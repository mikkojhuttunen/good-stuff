import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// phonon-chain: a chain of N masses and springs (default N = 15), transverse displacement, course-style atoms and springs.
// Clips: mode (one normal mode, fixed both ends, param n), sequence (n = 1, 2, 4, N), pluck (one mass displaced, all modes),
//        halfopen (fixed left end, free right end; sequence of modes), travelling (a wave moving in +k, or -k with dir = -1).
// frame(opts) -> { svg, counts, box, dur }; deterministic. Options: n, N, dir (+1 or -1), style, palette, text, lang, labels, transparent, font.
// Physics: engine/physics/ode.mjs (fixed-fixed chain), engine/physics/lattice.mjs (fixed-free chain, dispersion).
// Visual frequencies are scaled so the fastest mode of a clip runs at FMAX Hz. Look: engine/atoms.mjs (SSP course atoms and springs).

import { r1, palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { ballDefs, chainRow, ATOM_RED } from '../../engine/atoms.mjs';
import { chainModeShape, chainModeOmega, chain, integrate, at } from '../../engine/physics/ode.mjs';
import { fixedFreeShape, fixedFreeOmega, monoOmega } from '../../engine/physics/lattice.mjs';

export const DEFAULTS = {
  clip: 'mode', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'pc', n: 2, N: 15, dir: 1, pol: 'T',
};
const KT = 1, KL = 2, FMAX = 1.7, SEG = 4, KFRAC = [0.2, 0.5, 0.9];   // Hz of the fastest mode; seconds per segment; wave numbers (units of pi/a) of the travelling clip
const TXT = {
  en: { mode: () => ['Normal modes of a chain of masses', 'Every mode oscillates at its own frequency'], sequence: () => ['Normal modes of a chain of masses', 'Higher modes: shorter wavelength, higher frequency'],
        pluck: () => ['Plucking one mass excites all the modes', 'The sum of the modes spreads along the chain'], halfopen: () => ['A chain fixed at one end and free at the other', 'The free end is an antinode: wavelengths are 4L/(2n−1)'],
        travelling: (pol) => pol === 'L' ? ['A longitudinal phonon travelling in the +k direction', 'The atoms move along the chain: compressions and rarefactions travel'] : ['A transverse phonon travelling in the +k direction', 'The wave crests move with the phase velocity'] },
  fi: { mode: () => ['Massaketjun ominaismuodot', 'Jokainen muoto värähtelee omalla taajuudellaan'], sequence: () => ['Massaketjun ominaismuodot', 'Korkeammat muodot: lyhyempi aallonpituus, korkeampi taajuus'],
        pluck: () => ['Yhden massan nykäisy herättää kaikki muodot', 'Muotojen summa leviää ketjussa'], halfopen: () => ['Ketju kiinnitetty toisesta päästä, vapaa toisesta', 'Vapaa pää on värähtelyn maksimi: aallonpituudet 4L/(2n−1)'],
        travelling: (pol) => pol === 'L' ? ['Pitkittäinen fononi etenee +k-suuntaan', 'Atomit liikkuvat ketjun suunnassa: tihentymät ja harventumat etenevät'] : ['Poikittainen fononi etenee +k-suuntaan', 'Aallon harjat etenevät vaihenopeudella'] },
};
export const CLIPS = { mode: { clip: 'mode', n: 2 }, sequence: { clip: 'sequence' }, pluck: { clip: 'pluck' }, halfopen: { clip: 'halfopen' }, travelling: { clip: 'travelling' }, travellingL: { clip: 'travelling', pol: 'L' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return { sequence: 4 * SEG, halfopen: 4 * SEG, pluck: 10, travelling: 3 * SEG }[o.clip] || 8; }

const cache = new Map();
function plucked(N) {
  if (!cache.has(N)) {
    const s = (2 * Math.PI * FMAX) / chainModeOmega(N, N), y0 = new Array(2 * N).fill(0); y0[Math.floor(N / 2)] = 1;   // model time = clip time * s
    cache.set(N, { sol: integrate(chain({ N, k: 1, m: 1 }), y0, { tEnd: 10 * s, dt: 0.01 }), s });
  }
  return cache.get(N);
}
const nth = (o) => [1, 2, 4, o.N][Math.min(3, Math.floor(o.t / SEG))];
const num = (x, lang) => (lang === 'fi' ? x.replace('.', ',') : x);

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const N = o.N, trav0 = o.clip === 'travelling', dx = ((trav0 ? 1500 : 1100) * k) / (N + 1), x0 = (trav0 ? 190 : 410) * k + dx, yc = 400 * k, amp = 120 * k, rr = Math.min(18 * k, dx * 0.24), x = (j) => x0 + j * dx;
  const half = o.clip === 'halfopen', trav = o.clip === 'travelling';
  const L = trav && o.pol === 'L', Kpol = L ? KL : KT;
  let n = o.n, kappa = 0, u;
  if (o.clip === 'sequence' || half) n = nth(o);
  if (trav) {
    kappa = KFRAC[Math.min(2, Math.floor(o.t / SEG))] * Math.PI;
    const sg = Math.sign(o.dir || 1), fv = (FMAX * monoOmega(kappa, Kpol)) / (2 * Math.sqrt(KL)), wt = 2 * Math.PI * fv * (o.t % SEG);   // same time scale for both polarisations
    u = Array.from({ length: N }, (_, j) => 0.5 * Math.cos(sg * kappa * j - wt));   // cos(sg k x - w t): crests move towards sg * (+x)
  } else if (o.clip === 'pluck') {
    const { sol, s } = plucked(N), y = at(sol, o.t * s); u = Array.from({ length: N }, (_, i) => y[i] * 0.85);
  } else if (half) {
    const w = fixedFreeOmega(N, n), wmax = fixedFreeOmega(N, N), tl = o.t % SEG; u = fixedFreeShape(N, n).map((v) => v * Math.cos(2 * Math.PI * ((FMAX * w) / wmax) * tl));
  } else {
    const tl = o.clip === 'sequence' ? o.t % SEG : o.t; u = chainModeShape(N, n).map((v) => v * Math.cos(2 * Math.PI * ((FMAX * chainModeOmega(N, n)) / chainModeOmega(N, N)) * tl));
  }
  body.push(ballDefs([ATOM_RED]));
  const ampL = L ? Math.min(40 * k, (0.45 * (dx - 2 * rr)) / (2 * Math.sin(kappa / 2))) / 0.5 : 0;   // longitudinal: neighbours must not touch; u has amplitude 0.5
  const rest = Array.from({ length: N }, (_, j) => [x(j), yc]), pts = u.map((v, j) => (L ? [x(j) + ampL * v, yc] : [x(j), yc - amp * v]));
  const end = (side) => (trav ? { kind: 'open', x: side < 0 ? x(0) - dx : x(N - 1) + dx, y: yc } : side < 0 ? { kind: 'wall', x: x(0) - dx, y: yc } : half ? { kind: 'free' } : { kind: 'wall', x: x(N - 1) + dx, y: yc });
  body.push(chainRow(P, { pts, rest, bases: ATOM_RED, radii: rr, left: end(-1), right: end(1), guides: L ? '' : 'vertical', k, loops: 3, amp: Math.min(8, dx * 0.11 / k) }));
  if (L) {   // displacement profile u(x) of the atoms, drawn below the chain: the wave is along x, so a graph shows it clearly
    const py = yc + 130 * k, ph = 38 * k, prof = u.map((v, j) => [x(j), py - ph * 2 * v]);
    body.push('<path d="M' + r1(x(0) - dx) + ' ' + r1(py) + ' H' + r1(x(N - 1) + dx) + '" stroke="' + P.ink + '" stroke-opacity=".2" stroke-width="' + r1(2 * k) + '"/>', curve(prof, (q) => q, P.main, 4, k));
    for (const q of prof) body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(5 * k) + '" fill="' + P.main + '"/>');
    if (o.text) body.push(label(P, o, x(0) - dx, py - 62 * k, o.lang === 'fi' ? 'poikkeama' : 'displacement', 30, P.ink));
  }
  // dispersion
  const full = trav, xl = full ? [-Math.PI, Math.PI] : [0, Math.PI];
  const pl = plot(P, o, { x: 640 * k, y: 640 * k, w: 640 * k, h: 280 * k, xlim: xl, ylim: [0, 2.2 * (trav ? Math.sqrt(Kpol) : 1)], xlabel: o.lang === 'fi' ? 'aaltoluku' : 'wave number', ylabel: o.lang === 'fi' ? 'kulmataajuus' : 'frequency', k, ticks: { x: full ? [[-Math.PI, '−π/a'], [0, '0'], [Math.PI, 'π/a']] : [[0, '0'], [Math.PI, 'π/a']], y: [] } });
  body.push(pl.axes, curve(Array.from({ length: 121 }, (_, i) => { const q = xl[0] + ((xl[1] - xl[0]) * i) / 120; return [q, monoOmega(q, trav ? Kpol : 1)]; }), pl.tf, P.accent, 4, k));
  if (trav) body.push(glowDot(st, P, ...pl.tf([kappa * Math.sign(o.dir || 1), monoOmega(kappa, Kpol)]), 11 * k, P.extra));
  else {
    const kk = half ? (j) => ((2 * j - 1) * Math.PI) / (2 * N + 1) : (j) => (Math.PI * j) / (N + 1), ww = half ? (j) => fixedFreeOmega(N, j) : (j) => chainModeOmega(N, j);
    for (let j = 1; j <= N; j++) { const q = pl.tf([kk(j), ww(j)]); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(5 * k) + '" fill="' + P.ink + '" fill-opacity=".4"/>'); }
    if (o.clip !== 'pluck') body.push(glowDot(st, P, ...pl.tf([kk(n), ww(n)]), 11 * k, P.extra));
  }
  if (trav) {   // +k arrow above the chain
    const ax = 700 * k, ay = 250 * k, sg = Math.sign(o.dir || 1), x1 = ax, x2 = ax + 240 * k * sg;
    body.push('<path d="M' + r1(x1) + ' ' + r1(ay) + ' H' + r1(x2) + ' M' + r1(x2 - 22 * k * sg) + ' ' + r1(ay - 14 * k) + ' L' + r1(x2) + ' ' + r1(ay) + ' L' + r1(x2 - 22 * k * sg) + ' ' + r1(ay + 14 * k) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
    if (o.text) body.push(label(P, o, x2 + 30 * k * sg - (sg < 0 ? 90 * k : 0), ay + 16 * k, (sg > 0 ? '+k' : '−k'), 50, P.accent));
  }
  if (o.text && o.clip !== 'pluck') body.push(label(P, o, 1360 * k, 800 * k, trav ? 'k = ' + num((KFRAC[Math.min(2, Math.floor(o.t / SEG))]).toFixed(2), o.lang) + ' π/a' : (o.lang === 'fi' ? 'muoto n = ' : 'mode n = ') + n, 52, P.extra));
  counts.mode = trav ? Math.min(2, Math.floor(o.t / SEG)) : n;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip](o.pol)), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'mode': [0.0, 0.53, 1.06, 2.12],
  'sequence': [0.0, 4.0, 8.0, 12.0],
  'halfopen': [0.0, 4.0, 8.0, 12.0],
  'pluck': [0.0, 0.8, 2.7, 5.0],
  'travelling': [0.0, 0.7, 4.0, 8.0],
  'travellingL': [0.0, 0.7, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
