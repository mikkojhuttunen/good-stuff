import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// radon-chain: the Rn-222 decay chain with real half-lives.
// Clips: equilibrium (activities of Rn-222 and its daughters against log time: secular equilibrium),
//        lifelines (twelve single atoms after the radon decay: random times for each later step).
// frame(opts) -> { svg, counts, box, dur }; deterministic (seeded). Options: style, palette, text, lang en/fi, labels,
// transparent, font; seed (lifelines). Physics: engine/physics/decay.mjs (Bateman, activities, jumpTimes).
// Look: bench palette, shaded balls from engine/atoms.mjs (as in the phonon scenes), graph from engine/plot.mjs.
// Each clip ends with a short cross-fade back to its first frame, so frame(0) equals frame(duration) and it loops.

import { r1, seg, palette, style, svgDoc, words, label, glowDot, fontFamily, esc } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { ballDefs, ball, mix } from '../../engine/atoms.mjs';
import { rng } from '../../engine/physics/stochastic.mjs';
import { RADON_CHAIN, radonLambdas, activities, jumpTimes, stageAt } from '../../engine/physics/decay.mjs';

export const DEFAULTS = {
  clip: 'equilibrium', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'rc', seed: 5,
};
const TXT = {
  en: { equilibrium: () => ['Radon in a closed room: secular equilibrium', 'Every short-lived daughter ends up with the same activity as the radon'],
        lifelines: () => ['Life after radon: twelve atoms, twelve stories', 'Each row starts at a radon decay; the later steps come at random times'] },
  fi: { equilibrium: () => ['Radon suljetussa tilassa: sekulaarinen tasapaino', 'Jokaisen lyhytikäisen tyttärenytimen aktiivisuus nousee radonin tasolle'],
        lifelines: () => ['Radonin jälkeen: 12 atomia, 12 tarinaa', 'Rivi alkaa radonin hajoamisesta, myöhemmät vaiheet ovat satunnaisia'] },
};
export const CLIPS = { equilibrium: { clip: 'equilibrium' }, lifelines: { clip: 'lifelines' } };
const DUR = { equilibrium: 12, lifelines: 14 }, FADE = 0.8, RUN = { equilibrium: [0.5, 10.5], lifelines: [0.5, 11] };
export function duration(o) { o = { ...DEFAULTS, ...o }; return DUR[o.clip] || 12; }

const LAM = radonLambdas(), N_ROWS = 12, T_MAX_MIN = 180, L0 = 0, L1 = 6.6;   // log10 of seconds: 1 s to 46 days
const colours = (P) => [P.main, P.extra, P.accent, mix(P.ink, '#FFFFFF', 0.5), P.ink];
const dark = (c) => mix(c, '#000000', 0.75);
const cache = new Map();
const lives = (seed) => { if (!cache.has(seed)) { const r = rng(seed); cache.set(seed, Array.from({ length: N_ROWS }, () => jumpTimes(LAM.slice(1), r))); } return cache.get(seed); };

// Time in seconds as words: 45 s, 12 min, 4 h 20 min, 12 d 3 h.
function clock(s, fi) {
  const d = fi ? 'vrk' : 'd';
  if (s < 60) return Math.round(s) + ' s';
  if (s < 3600) return Math.round(s / 60) + ' min';
  if (s < 86400) { const h = Math.floor(s / 3600); return h + ' h ' + Math.round((s - h * 3600) / 60) % 60 + ' min'; }
  const dd = Math.floor(s / 86400); return dd + ' ' + d + ' ' + Math.floor((s - dd * 86400) / 3600) + ' h';
}
const hl = (i, fi) => { const s = RADON_CHAIN.halfLives[i], dec = (v, n) => v.toFixed(n).replace('.', fi ? ',' : '.');
  return i === 0 ? dec(s / 86400, 2) + (fi ? ' vrk' : ' d') : i === 4 ? dec(s / (365.25 * 86400), 1) + (fi ? ' a' : ' y') : dec(s / 60, i === 1 ? 1 : 1) + ' min'; };

// The row of five members with arrows, names and half-lives: the same in both clips.
function chainRow(P, o, k) {
  const col = colours(P), X = (i) => (170 + i * 240) * k, Y = 340 * k, R = 34 * k, fam = fontFamily(o), out = [ballDefs(col)];
  const txt = (x, y, s, size, fill, w = 700, anchor = 'middle') => '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + anchor + '" font-family="' + fam + '" font-size="' + r1(size * k) + '" font-weight="' + w + '" fill="' + fill + '">' + esc(s) + '</text>';
  for (let i = 0; i < 5; i++) {
    out.push(ball(X(i), Y, R, col[i]));
    if (o.text) { out.push(txt(X(i), Y + R + 46 * k, RADON_CHAIN.names[i], 36, dark(col[i]))); out.push(txt(X(i), Y + R + 86 * k, hl(i, o.lang === 'fi'), 30, P.ink, 400)); }
    if (i < 4) {
      const a = X(i) + R + 16 * k, b = X(i + 1) - R - 16 * k, hd = 12 * k;
      out.push('<path d="M' + r1(a) + ' ' + r1(Y) + ' H' + r1(b) + ' M' + r1(b - hd) + ' ' + r1(Y - hd * 0.7) + ' L' + r1(b) + ' ' + r1(Y) + ' L' + r1(b - hd) + ' ' + r1(Y + hd * 0.7) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".7" stroke-width="' + r1(3 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
      if (o.text) out.push(txt((a + b) / 2, Y - 22 * k, RADON_CHAIN.modes[i] === 'alpha' ? 'α' : 'β', 38, P.ink));
    }
  }
  return out.join('');
}

// Everything that moves, as a function of the clip time tt (the picture without the fixed parts).
function equilibrium(P, o, st, k, tt, counts) {
  const fi = o.lang === 'fi', col = colours(P), pl = plot(P, o, { x: 260 * k, y: 580 * k, w: 1400 * k, h: 330 * k, xlim: [L0, L1], ylim: [0, 1.15],
    xlabel: fi ? 'aika (logaritminen asteikko)' : 'time (logarithmic scale)', ylabel: fi ? 'aktiivisuus suhteessa radonin alkuaktiivisuuteen' : 'activity relative to the starting radon activity', k,
    ticks: { x: [[0, '1 s'], [Math.log10(60), '1 min'], [Math.log10(3600), '1 h'], [Math.log10(86400), fi ? '1 vrk' : '1 d'], [Math.log10(864000), fi ? '10 vrk' : '10 d']], y: [[1, '1']] } });
  const a0 = LAM[0], rel = (L) => activities(1, LAM, 10 ** L).map((a) => a / a0), now = L0 + (L1 - L0) * seg(tt, RUN.equilibrium[0], RUN.equilibrium[1]);
  const out = [pl.axes, '<path d="M' + r1(pl.tf([L0, 1])[0]) + ' ' + r1(pl.tf([L0, 1])[1]) + ' H' + r1(pl.tf([L1, 1])[0]) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(6 * k) + ' ' + r1(8 * k) + '" fill="none"/>'];
  const widths = [10, 7.5, 5, 2.8];
  for (let i = 0; i < 4; i++) {
    const pts = []; for (let L = L0; L <= now + 1e-9; L += 0.02) pts.push([L, rel(L)[i]]); pts.push([now, rel(now)[i]]);
    out.push(curve(pts, pl.tf, col[i], widths[i], k));
  }
  const rn = rel(now); for (let i = 0; i < 4; i++) { const q = pl.tf([now, rn[i]]); out.push(glowDot(st, P, q[0], q[1], (11 - 2 * i) * k, col[i])); }
  const eq = rn.every((v) => Math.abs(v / rn[0] - 1) < 0.03);
  if (o.text) {
    out.push(label(P, o, 1360 * k, 340 * k, 't = ' + clock(10 ** now, fi), 52, P.extra));
    if (eq) out.push(label(P, o, 1360 * k, 410 * k, fi ? 'kaikki yhtä suuria' : 'all four equal', 44, P.accent));
  }
  counts.logt = now; counts.equilibrium = eq; counts.rel = rn;
  return out.join('');
}
function lifelines(P, o, st, k, tt, counts) {
  const fi = o.lang === 'fi', col = colours(P).slice(1), J = lives(o.seed), y0 = 520 * k, h = 395 * k, pl = plot(P, o, { x: 260 * k, y: y0, w: 1400 * k, h, xlim: [0, T_MAX_MIN], ylim: [0, N_ROWS],
    xlabel: fi ? 'aika radonin hajoamisesta' : 'time since the radon decay', k, ticks: { x: [0, 1, 2, 3].map((n) => [n * 60, n ? n + ' h' : '0']), y: [] } });
  const nowMin = T_MAX_MIN * seg(tt, RUN.lifelines[0], RUN.lifelines[1]), out = [pl.axes], rowH = h / N_ROWS, bar = 15 * k, counts4 = [0, 0, 0, 0];
  J.forEach((jt, row) => {
    const yc = y0 + (row + 0.5) * rowH, edges = [0, ...jt.map((s) => s / 60), Infinity];
    for (let s = 0; s < 4; s++) {
      const a = edges[s], b = Math.min(edges[s + 1], nowMin); if (b <= a) continue;
      const x1 = pl.tf([a, 0])[0], x2 = pl.tf([b, 0])[0];
      out.push('<rect x="' + r1(x1) + '" y="' + r1(yc - bar / 2) + '" width="' + r1(x2 - x1) + '" height="' + r1(bar) + '" fill="' + col[s] + '" fill-opacity=".75"/>');
    }
    const stage = stageAt(jt.map((s) => s / 60), nowMin); counts4[stage]++;
    out.push(ball(pl.tf([nowMin, 0])[0], yc, Math.min(14 * k, rowH * 0.42), col[stage]));
  });
  const qx = pl.tf([nowMin, 0])[0];
  out.push('<path d="M' + r1(qx) + ' ' + r1(y0 - 6 * k) + ' V' + r1(y0 + h) + '" stroke="' + P.extra + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(6 * k) + ' ' + r1(8 * k) + '" fill="none"/>');
  if (o.text) out.push(label(P, o, 1360 * k, 340 * k, (fi ? 'aikaa ' : 'after ') + Math.round(nowMin) + ' min', 52, P.extra));
  counts.nowMin = nowMin; counts.stages = counts4;
  return out.join('');
}

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, counts = {}, D = duration(o);
  const dyn = (tt, c) => (o.clip === 'lifelines' ? lifelines(P, o, st, k, tt, c) : equilibrium(P, o, st, k, tt, c));
  const w = seg(o.t, D - FADE, D);   // cross-fade from the held last picture to the first one, so the clip loops
  let live;
  if (w <= 0) live = dyn(o.t, counts);
  else if (w >= 1) live = dyn(0, counts);
  else live = '<g opacity="' + r1((1 - w) * 100) / 100 + '">' + dyn(D - FADE, counts) + '</g><g opacity="' + r1(w * 100) / 100 + '">' + dyn(0, {}) + '</g>';
  const body = chainRow(P, o, k) + live;
  return { svg: svgDoc(P, o, body + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: D };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'equilibrium': [0.5, 3.0, 6.0, 10.0],
  'lifelines': [0.5, 2.0, 5.0, 10.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
