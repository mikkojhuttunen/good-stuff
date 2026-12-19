import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// phonon-diatomic: a diatomic chain (masses m1 < m2, same springs) with acoustic and optical branches, as waves travelling in +k.
// Clips: wave (one branch at one wave number; params branch 'acoustic' | 'optical', kfrac in units of pi/a), branches (four segments:
//   acoustic small k, acoustic zone edge, optical zone edge, optical small k). Option pol: 'T' (sideways, default) or 'L' (along the chain).
// Acoustic: neighbours move together; optical: the two species move against each other. Dispersion plot over -pi/a..pi/a with the band gap.
// frame(opts) -> { svg, counts, box, dur }; deterministic. Physics: engine/physics/lattice.mjs. Look: engine/atoms.mjs (SSP course atoms and springs).
// Options: branch, kfrac, pol, dir (+1 or -1), M (number of cells), style, palette, text, lang, labels, transparent, font.

import { palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { ballDefs, chainRow, mix, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { diatomicOmega, diatomicAmplitudes } from '../../engine/physics/lattice.mjs';

export const DEFAULTS = {
  clip: 'branches', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'pd', branch: 'acoustic', kfrac: 0.25, pol: 'T', dir: 1, M: 8,
};
const PAR = { K: 1, m1: 1, m2: 2 }, FMAX = 1.5, SEG = 5;   // light and heavy mass; Hz of the fastest oscillation (optical, k = 0); seconds per segment
const PLAN = [['acoustic', 0.25], ['acoustic', 0.9], ['optical', 0.9], ['optical', 0.25]];
const TXT = {
  en: { wave: () => ['Acoustic and optical phonons', 'One wave number, two branches'], branches: () => ['Acoustic and optical phonons', 'Acoustic: neighbours move together. Optical: the two species move against each other'],
        names: { acoustic: 'acoustic branch', optical: 'optical branch' }, gap: 'gap', light: 'light', heavy: 'heavy' },
  fi: { wave: () => ['Akustiset ja optiset fononit', 'Yksi aaltoluku, kaksi haaraa'], branches: () => ['Akustiset ja optiset fononit', 'Akustinen: naapurit liikkuvat yhdessä. Optinen: lajit liikkuvat vastakkain'],
        names: { acoustic: 'akustinen haara', optical: 'optinen haara' }, gap: 'aukko', light: 'kevyt', heavy: 'raskas' },
};
export const CLIPS = { wave: { clip: 'wave', branch: 'acoustic', kfrac: 0.25 }, branches: { clip: 'branches' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return o.clip === 'branches' ? PLAN.length * SEG : 8; }

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  let branch = o.branch, kfrac = o.kfrac, tl = o.t, seg = 0;
  if (o.clip === 'branches') { seg = Math.min(PLAN.length - 1, Math.floor(o.t / SEG)); [branch, kfrac] = PLAN[seg]; tl = o.t % SEG; }
  const kk = kfrac * Math.PI, sg = Math.sign(o.dir || 1), w = diatomicOmega(kk, PAR)[branch], [A1, A2] = diatomicAmplitudes(kk, w, PAR);
  const wtop = diatomicOmega(0, PAR).optical, fv = (FMAX * w) / wtop, wt = 2 * Math.PI * fv * tl;
  // chain: 2 M atoms, spacing a/2; even index = light (type 1, red), odd = heavy (type 2, blue)
  const M = o.M, n = 2 * M, dxh = (1000 * k) / (n + 1), x0 = 410 * k + dxh, yc = 400 * k, rL = Math.min(15 * k, dxh * 0.22), rH = rL * 1.3;
  const ampT = 55 * k, ampL = Math.min(22 * k, dxh * 0.3);
  const pts = [], rest = [], bases = [], radii = [];
  for (let i = 0; i < n; i++) {
    const heavy = i % 2 === 1, amp = heavy ? A2 : A1, d = amp * Math.cos(sg * kk * (i / 2) - wt), xr = x0 + i * dxh;
    rest.push([xr, yc]); pts.push(o.pol === 'L' ? [xr + ampL * d, yc] : [xr, yc - ampT * d]);
    bases.push(heavy ? ATOM_BLUE : ATOM_RED); radii.push(heavy ? rH : rL);
  }
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  body.push(chainRow(P, { pts, rest, bases, radii, left: { kind: 'open', x: x0 - dxh * 1.2, y: yc }, right: { kind: 'open', x: x0 + (n - 1) * dxh + dxh * 1.2, y: yc }, guides: o.pol === 'L' ? '' : 'vertical', k, loops: 3, amp: Math.min(8, dxh * 0.11 / k) }));
  // +k arrow
  const ax = 720 * k, ay = 250 * k, x2 = ax + 240 * k * sg;
  body.push('<path d="M' + ax + ' ' + ay + ' H' + x2 + ' M' + (x2 - 22 * k * sg) + ' ' + (ay - 14 * k) + ' L' + x2 + ' ' + ay + ' L' + (x2 - 22 * k * sg) + ' ' + (ay + 14 * k) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + 5 * k + '" stroke-linecap="round" stroke-linejoin="round"/>');
  if (o.text) body.push(label(P, o, x2 + 30 * k * sg - (sg < 0 ? 90 * k : 0), ay + 16 * k, sg > 0 ? '+k' : '−k', 50, P.accent));
  // dispersion over the full zone, both branches, band gap tinted
  const pl = plot(P, o, { x: 640 * k, y: 640 * k, w: 640 * k, h: 280 * k, xlim: [-Math.PI, Math.PI], ylim: [0, wtop * 1.12], xlabel: o.lang === 'fi' ? 'aaltoluku' : 'wave number', ylabel: o.lang === 'fi' ? 'kulmataajuus' : 'frequency', k, ticks: { x: [[-Math.PI, '−π/a'], [0, '0'], [Math.PI, 'π/a']], y: [] } });
  const e = diatomicOmega(Math.PI, PAR), g0 = pl.tf([-Math.PI, e.optical]), g1 = pl.tf([Math.PI, e.acoustic]);
  body.push('<rect x="' + g0[0] + '" y="' + g0[1] + '" width="' + (g1[0] - g0[0]) + '" height="' + (g1[1] - g0[1]) + '" fill="' + P.ink + '" fill-opacity=".06"/>', pl.axes);
  const RA = mix(ATOM_RED, '#000000', 0.75), RO = mix(ATOM_BLUE, '#000000', 0.75), cols = { acoustic: RA, optical: RO };
  for (const br of ['acoustic', 'optical']) body.push(curve(Array.from({ length: 161 }, (_, i) => { const q = -Math.PI + (2 * Math.PI * i) / 160; return [q, diatomicOmega(q, PAR)[br]]; }), pl.tf, cols[br], 4, k, br === branch ? '' : 'stroke-opacity=".55"'));
  body.push(glowDot(st, P, ...pl.tf([sg * kk, w]), 11 * k, P.extra));
  if (o.text) {
    body.push(label(P, o, 1360 * k, 770 * k, T.names[branch], 48, cols[branch]));
    body.push(label(P, o, 1360 * k, 850 * k, 'k = ' + (o.lang === 'fi' ? kfrac.toFixed(2).replace('.', ',') : kfrac.toFixed(2)) + ' π/a', 44, P.extra));
    const gc = pl.tf([0, (e.optical + e.acoustic) / 2]); body.push(label(P, o, gc[0] - 40 * k, gc[1] + 12 * k, T.gap, 30, P.ink));
  }
  counts.branch = branch; counts.segment = seg;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'wave': [0.0, 0.4, 0.8, 1.2],
  'branches': [0.0, 5.0, 10.0, 15.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
