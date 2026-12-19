import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// diamond: X-ray diffraction of the diamond and zinc-blende structures, bench look. Both are an fcc lattice with a two-atom basis: A at (0, 0, 0) and B at (1/4, 1/4, 1/4).
//   S(h k l) = S_fcc(h k l) x (fA + fB exp(i pi (h + k + l) / 2)): the fcc factor needs h, k, l all odd or all even; the basis factor then
//   |fA + fB i^(h+k+l)|^2 gives: all odd -> fA^2 + fB^2 (the phasors are at 90 degrees), h+k+l = 4n -> (fA + fB)^2, h+k+l = 4n+2 -> (fA - fB)^2 (they cancel when fB = fA: diamond has no 200, 222, 420).
// Clips: basis (14 s) the strength fB of the second sublattice goes 0 -> 1 -> 0: left the cell (B atoms and bonds grow), middle the powder lines (200 and 222 in orange fade out
//   and back), right the phasor diagrams of the basis factor for (1 1 1) and (2 0 0).
//   compare (15 s) fcc (fB = 0), zinc blende (fB = 0.6, GaAs or ZnS like) and diamond (fB = 1, Si, Ge, C): 5 s each with 0.7 s blends: cell, Debye-Scherrer rings, lines and the rule.
// lambda / a = 0.45, lines to 2 theta = 120 degrees. Intensities |S|^2 summed over the shell times exp(-N / 25). frame(opts) -> { svg, counts, box, dur }; deterministic; loops.
// Physics: engine/physics/xray.mjs (CUBIC.zincblende, powderShells); drawing: engine/crystal.mjs, engine/atoms.mjs. Options: fB, type (compare clip), style, palette, text, lang, labels, transparent, font.

import { r1, seg, lerp, eio, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot } from '../../engine/plot.mjs';
import { ballDefs, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { project, cubeEdges, atomsSvg, bondsSvg, arrow } from '../../engine/crystal.mjs';
import { CUBIC, powderShells } from '../../engine/physics/xray.mjs';

export const DEFAULTS = {
  clip: 'basis', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'dm', fB: null, type: null,
};
const DURS = { basis: 14, compare: 15 }, LOA = 0.45, TWOMAX = 120, NMAX = 15, TYPES = [['fcc', 0], ['zb', 0.6], ['dia', 1]], SEGT = 5, BLEND = 0.7;
const TXT = {
  en: {
    basis: () => ['Diamond and zinc blende: the second sublattice', 'B sits at ¼ ¼ ¼; as its strength grows the (200) line fades out and (111) grows'],
    compare: () => ['fcc, zinc blende and diamond', 'The same lattice, a different basis: which lines survive'],
    cell: 'fcc + B at (¼ ¼ ¼)', fB: 'strength of B: fB', note: 'fB = 0: fcc. fB = fA: diamond (Si, Ge, C). In between: zinc blende (GaAs, ZnS)', fac: 'basis factor |fA + fB exp(iφ)|²', phase: 'φ = 2π (h + k + l) / 4', ang: '2θ (degrees)', inten: 'intensity', rings: 'Debye–Scherrer rings',
    fcc: 'fcc: one kind of atom', zb: 'zinc blende: fB = 0.6', dia: 'diamond: fB = fA', rfcc: 'rule: h, k, l all odd or all even', rzb: 'fcc rule; 200, 222, 420 weak', rdia: 'fcc rule; 200, 222, 420 absent', lines: 'lines N =',
  },
  fi: {
    basis: () => ['Timantti ja sinkkivälke: toinen alihila', 'B on kohdassa ¼ ¼ ¼; sen kasvaessa (200)-viiva heikkenee ja (111) vahvistuu'],
    compare: () => ['fcc, sinkkivälke ja timantti', 'Sama hila, eri kanta: mitkä viivat jäävät'],
    cell: 'fcc + B kohdassa (¼ ¼ ¼)', fB: 'B:n sirontakyky: fB', note: 'fB = 0: fcc. fB = fA: timantti (Si, Ge, C). Välillä: sinkkivälke (GaAs, ZnS)', fac: 'kantatekijä |fA + fB exp(iφ)|²', phase: 'φ = 2π (h + k + l) / 4', ang: '2θ (astetta)', inten: 'intensiteetti', rings: 'Debye–Scherrer-renkaat',
    fcc: 'fcc: yksi atomilaji', zb: 'sinkkivälke: fB = 0,6', dia: 'timantti: fB = fA', rfcc: 'sääntö: h, k, l kaikki parittomia tai kaikki parillisia', rzb: 'fcc-sääntö; 200, 222, 420 heikkoja', rdia: 'fcc-sääntö; 200, 222, 420 puuttuvat', lines: 'viivat N =',
  },
};
export const CLIPS = { basis: { clip: 'basis' }, compare: { clip: 'compare' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'basis'];

const FCC = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
const A_SITES = [...[0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z, 'A']))), [0.5, 0.5, 0, 'A'], [0.5, 0.5, 1, 'A'], [0.5, 0, 0.5, 'A'], [0.5, 1, 0.5, 'A'], [0, 0.5, 0.5, 'A'], [1, 0.5, 0.5, 'A']];
const B_SITES = [[0.25, 0.25, 0.25, 'B'], [0.75, 0.75, 0.25, 'B'], [0.75, 0.25, 0.75, 'B'], [0.25, 0.75, 0.75, 'B']];
const BONDS = B_SITES.flatMap(([x, y, z]) => [[-1, -1, -1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]].map(([a, b, c]) => [x, y, z, x + a / 4, y + b / 4, z + c / 4]));
const twoT = (N) => (2 * Math.asin((LOA * Math.sqrt(N)) / 2) * 180) / Math.PI;
const IMAX = Math.max(...[0, 0.6, 1].flatMap((f) => powderShells(CUBIC.zincblende(f), { lambdaOverA: LOA }).map((s) => s.I)));
const fmt = (o, x, n = 2) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n));

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const dur = DURS[o.clip] || 14, t = ((o.t % dur) + dur) % dur, ph = 2 * Math.PI * (t / dur), cmp = o.clip === 'compare';
  const txt = (x, y, s, size, c) => (o.text ? label(P, o, x * k, y * k, s, size, c) : '');
  let fB, type = null, e = 1;
  if (cmp) { const i = o.type != null ? TYPES.findIndex((q) => q[0] === o.type) : Math.floor(t / SEGT) % 3; type = TYPES[i][0]; e = o.type != null ? 1 : eio(seg(t - Math.floor(t / SEGT) * SEGT, 0, BLEND)); fB = lerp(TYPES[(i + 2) % 3][1], TYPES[i][1], e); }
  else fB = 0.5 - 0.5 * Math.cos(ph);
  if (o.fB != null) fB = o.fB;
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  // cell
  const pr = project([cmp ? 150 * k : 130 * k, 760 * k], 230 * k, k);
  body.push(cubeEdges(P, k, pr), bondsSvg(P, k, pr, BONDS, fB), atomsSvg(pr, k, A_SITES, 1), atomsSvg(pr, k, fB > 0.02 ? B_SITES : [], 1, { A: 17, B: 5 + 11 * fB }));
  const shells = powderShells(CUBIC.zincblende(fB), { lambdaOverA: LOA, hmax: 4 }).filter((s) => s.N <= NMAX);
  const Iof = (N) => (shells.find((s) => s.N === N) || { I: 0 }).I / IMAX;
  const px = cmp ? 1230 : 640, pw = cmp ? 540 : 560;
  const pl = plot(P, o, { x: px * k, y: 370 * k, w: pw * k, h: 330 * k, xlim: [0, TWOMAX], ylim: [0, 1.12], k, xlabel: T.ang, ylabel: T.inten, ticks: { x: [[30, '30'], [60, '60'], [90, '90'], [120, '120']] } });
  body.push(pl.axes);
  let lastX = -1e9;
  for (let N = 1; N <= NMAX; N++) {
    const v = Iof(N), tt = twoT(N); if (v < 0.004 || tt > TWOMAX) continue;
    const [sx, sy] = pl.tf([tt, v]), [, s0] = pl.tf([tt, 0]), weak = N === 4 || N === 12, hkl = shells.find((s) => s.N === N).hkl.join('');
    body.push('<path d="M' + r1(sx) + ' ' + r1(s0) + ' V' + r1(sy) + '" stroke="' + (weak ? P.extra : P.main) + '" stroke-width="' + r1(7 * k) + '" stroke-linecap="round"/>');
    if (v > 0.05 && sx - lastX > 34 * k) { lastX = sx; body.push(txt(sx / k - 22, sy / k - 12, hkl, 26, P.ink)); }
  }
  for (const N of [4, 12]) { const v = Iof(N), tt = twoT(N), [sx, s0] = pl.tf([tt, 0]); if (v < 0.004) body.push('<circle cx="' + r1(sx) + '" cy="' + r1(s0 - 8 * k) + '" r="' + r1(6 * k) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(2.5 * k) + '"/>'); }
  if (cmp) {
    const rc = [880 * k, 600 * k], R0 = 235 * k;
    body.push('<rect x="' + r1(rc[0] - R0 - 14 * k) + '" y="' + r1(rc[1] - R0 - 14 * k) + '" width="' + r1(2 * R0 + 28 * k) + '" height="' + r1(2 * R0 + 28 * k) + '" rx="' + r1(10 * k) + '" fill="' + P.ink + '" fill-opacity=".04" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2.5 * k) + '"/>');
    for (let N = 1; N <= NMAX; N++) { const v = Iof(N), tt = twoT(N); if (v < 0.004 || tt > TWOMAX) continue; body.push('<circle cx="' + r1(rc[0]) + '" cy="' + r1(rc[1]) + '" r="' + r1((R0 * tt) / TWOMAX) + '" fill="none" stroke="' + (N === 4 || N === 12 ? P.extra : P.main) + '" stroke-opacity="' + r1((0.18 + 0.82 * Math.sqrt(v)) * 100) / 100 + '" stroke-width="' + r1((2 + 7 * Math.sqrt(v)) * k) + '"/>'); }
    body.push('<circle cx="' + r1(rc[0]) + '" cy="' + r1(rc[1]) + '" r="' + r1(5 * k) + '" fill="' + P.ink + '" fill-opacity=".6"/>');
    body.push(txt(110, 330, T[type], 34, P.accent), txt(640, 300, T.rings, 34, P.ink), txt(1230, 865, T['r' + type], 32, P.extra));
    body.push(txt(1230, 920, T.lines + ' ' + shells.filter((s) => Iof(s.N) > 0.004).slice(0, 8).map((s) => s.N).join(' '), 30, P.ink));
  } else {
    // phasor panels for (1 1 1) and (2 0 0): basis factor fA + fB exp(i phi), phi = 2 pi (h + k + l) / 4
    const R = 90 * k, pcx = 1600 * k;
    [[1, 1, 1], [2, 0, 0]].forEach((hkl, idx) => {
      const pcy = (idx ? 800 : 470) * k, phi = (2 * Math.PI * (hkl[0] + hkl[1] + hkl[2])) / 4, sx = 1 + fB * Math.cos(phi), sy = fB * Math.sin(phi);
      body.push('<circle cx="' + r1(pcx) + '" cy="' + r1(pcy) + '" r="' + r1(R) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".18" stroke-width="' + r1(2 * k) + '"/>');
      body.push('<path d="M' + r1(pcx - 1.2 * R) + ' ' + r1(pcy) + ' H' + r1(pcx + 2.2 * R) + ' M' + r1(pcx) + ' ' + r1(pcy - 1.5 * R) + ' V' + r1(pcy + 1.5 * R) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2 * k) + '"/>');
      const t1 = [pcx + R, pcy], t2 = [pcx + R * sx, pcy - R * sy];
      body.push(arrow(pcx, pcy, t1[0], t1[1], P.main, 6, k), arrow(t1[0], t1[1], t2[0], t2[1], P.accent, 6, k, fB > 0.02 ? 1 : 0.3), arrow(pcx, pcy + 16 * k, t2[0], t2[1] + 16 * k, P.extra, 4, k, 0.95));
      body.push(txt(1330, pcy / k - 50, '(' + hkl.join(' ') + ')', 44, P.extra), txt(1330, pcy / k - 8, 'φ = ' + Math.round((phi * 180) / Math.PI) % 360 + '°', 30, P.accent), txt(1330, pcy / k + 30, '|S|² = ' + fmt(o, sx * sx + sy * sy), 32, P.main));
    });
    body.push(txt(1330, 250, T.fac, 32, P.ink), txt(1330, 292, T.phase, 28, P.ink), txt(110, 950, T.fB + ' = ' + fmt(o, fB), 38, P.accent), txt(110, 1000, T.note, 26, P.ink), txt(110, 330, T.cell, 34, P.accent));
  }
  counts.fB = fB; counts.type = type; counts.I200 = Iof(4); counts.I111 = Iof(3); counts.I220 = Iof(8); counts.lines = shells.filter((s) => Iof(s.N) > 0.004).map((s) => s.N);
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'basis': [0.0, 2.0, 4.0, 7.0],
  'compare': [1.0, 5.35, 6.0, 11.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
