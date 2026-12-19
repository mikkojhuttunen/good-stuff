import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// phonon-2d: a plane phonon wave in a two-dimensional square lattice of atoms (in-plane motion), course-style atoms and springs.
// Clips: horizontal (k along x), vertical (k along y), oblique (k at 30 degrees). Each shows a quasi-longitudinal wave, then a quasi-transverse one.
// The wave is a plane wave imposed on a patch of an infinite lattice (no edge effects). Springs: nearest neighbours (drawn as coils) and diagonal
// neighbours (drawn as faint lines, they give the lattice its shear stiffness). Dashed lines mark the wave fronts, moving in +k.
// Right column: the propagation direction and the wave vector in the first Brillouin zone. frame(opts) -> { svg, counts, box, dur }; deterministic.
// Options: kfrac (|k| in units of pi/a), angle (degrees, for custom directions), pol ('L', 'T' or 'both'), cols, rows, style, palette, text, lang, labels.
// Physics: engine/physics/lattice.mjs (squareModes).

import { r1, palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { ballDefs, ball, ghost, coil, ATOM_RED } from '../../engine/atoms.mjs';
import { squareModes } from '../../engine/physics/lattice.mjs';

export const DEFAULTS = {
  clip: 'horizontal', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'p2', kfrac: 0.35, angle: null, pol: 'both', cols: 14, rows: 8,
};
const PAR = { K1: 1, K2: 0.5, m: 1 }, FMAX = 1.7, SEG = 6;   // spring constants (relative); Hz of the fastest mode; seconds per polarisation
const ANGLE = { horizontal: 0, vertical: 90, oblique: 30 };
const TXT = {
  en: { horizontal: () => ['A phonon in a 2D lattice: along x', 'The wave moves to the right; first longitudinal, then transverse'], vertical: () => ['A phonon in a 2D lattice: along y', 'The wave moves up; first longitudinal, then transverse'],
        oblique: () => ['A phonon in a 2D lattice: oblique direction', 'Wave fronts are tilted; the atoms move partly along, partly across the wave'],
        L: 'longitudinal', T: 'transverse', dir: 'direction', fronts: 'wave fronts' },
  fi: { horizontal: () => ['Fononi 2D-hilassa: x-suuntaan', 'Aalto etenee oikealle; ensin pitkittäinen, sitten poikittainen'], vertical: () => ['Fononi 2D-hilassa: y-suuntaan', 'Aalto etenee ylös; ensin pitkittäinen, sitten poikittainen'],
        oblique: () => ['Fononi 2D-hilassa: vino suunta', 'Aaltorintamat ovat vinossa; atomit liikkuvat osin aallon suuntaan, osin sitä vasten'],
        L: 'pitkittäinen', T: 'poikittainen', dir: 'suunta', fronts: 'aaltorintamat' },
};
export const CLIPS = { horizontal: { clip: 'horizontal' }, vertical: { clip: 'vertical' }, oblique: { clip: 'oblique' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return o.pol === 'both' ? 2 * SEG : SEG; }

// highest frequency over the zone, the reference for the visual time scale (same for every clip, so clips look alike in speed)
let wref = 0;
for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const m = squareModes([(Math.PI * i) / 12, (Math.PI * j) / 12], PAR); wref = Math.max(wref, m.omegaL, m.omegaT); }

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const ang = ((o.angle == null ? ANGLE[o.clip] ?? 0 : o.angle) * Math.PI) / 180, kk = o.kfrac * Math.PI, kv = [kk * Math.cos(ang), kk * Math.sin(ang)];
  const seg = o.pol === 'both' ? Math.min(1, Math.floor(o.t / SEG)) : o.pol === 'T' ? 1 : 0, tl = o.pol === 'both' ? o.t % SEG : o.t, isT = seg === 1;
  const m = squareModes(kv, PAR), w = isT ? m.omegaT : m.omegaL, e = isT ? m.eT : m.eL, fv = (FMAX * w) / wref, wt = 2 * Math.PI * fv * tl;
  const a = 80 * k, cols = o.cols, rows = o.rows, x0 = 150 * k, y0 = 280 * k, rr = 15 * k, amp = 0.3 * a;   // lattice constant, atom radius, displacement amplitude (3/10 of a)
  const site = (i, j) => [x0 + i * a, y0 + (rows - 1 - j) * a];   // j counts upwards, so +y is up on the screen
  const phase = (i, j) => kv[0] * i + kv[1] * j - wt;
  const pts = (i, j) => { const [x, y] = site(i, j), d = Math.cos(phase(i, j)); return [x + amp * e[0] * d, y - amp * e[1] * d]; };
  body.push(ballDefs([ATOM_RED]));
  // wave fronts: lines of constant phase, perpendicular to k, clipped to the lattice rectangle
  const [xa, ya] = site(0, rows - 1), [xb, yb] = site(cols - 1, 0), kh = [Math.cos(ang), Math.sin(ang)], lam = (2 * Math.PI) / kk;
  const centre = [(xa + xb) / 2, (ya + yb) / 2], span = Math.hypot(xb - xa, yb - ya);
  for (let q = -30; q <= 30; q++) {
    const s = (q * lam * a + (wt * a) / kk) % (lam * a * 30), off = s;   // distance of the front along k from the centre, in px
    const cx = centre[0] + kh[0] * off, cy = centre[1] - kh[1] * off, tx = -kh[1], ty = -kh[0];   // direction along the front (screen coordinates)
    const pts2 = []; for (let u = -span; u <= span; u += 6 * k) { const px = cx + tx * u, py = cy + ty * u; if (px >= xa - a / 2 && px <= xb + a / 2 && py >= ya - a / 2 && py <= yb + a / 2) pts2.push([px, py]); }
    if (pts2.length > 1) body.push('<path d="M' + r1(pts2[0][0]) + ' ' + r1(pts2[0][1]) + ' L' + r1(pts2[pts2.length - 1][0]) + ' ' + r1(pts2[pts2.length - 1][1]) + '" stroke="' + P.accent + '" stroke-opacity=".35" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '" stroke-linecap="round"/>');
  }
  const R = rr, seglen = (a - 2 * R) / 3, pos = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) pos.push(pts(i, j));
  const at = (i, j) => pos[j * cols + i];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) body.push(ghost(...site(i, j), R, ATOM_RED));
  const faint = '<path d="'; let diag = '';   // diagonal springs, faint straight lines
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const A = at(i, j), B = at(i + 1, j + 1), C = at(i + 1, j), D = at(i, j + 1); diag += 'M' + r1(A[0]) + ' ' + r1(A[1]) + 'L' + r1(B[0]) + ' ' + r1(B[1]) + 'M' + r1(C[0]) + ' ' + r1(C[1]) + 'L' + r1(D[0]) + ' ' + r1(D[1]); }
  body.push(faint + diag + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".1" stroke-width="' + r1(1.5 * k) + '" stroke-linecap="round"/>');
  const spring = (A, B) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    return coil(A[0] + ux * R, A[1] + uy * R, B[0] - ux * R, B[1] - uy * R, { loops: Math.max(2, Math.round((L - 2 * R) / seglen)), amp: 7 * k, pre: 3 * k, post: 3 * k, width: 1.6 * k, color: P.ink, op: 0.8 }); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (i < cols - 1) body.push(spring(at(i, j), at(i + 1, j))); if (j < rows - 1) body.push(spring(at(i, j), at(i, j + 1))); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) body.push(ball(...at(i, j), R, ATOM_RED));
  // right column: propagation arrow and the Brillouin zone with the wave vector
  const cx0 = 1590 * k, ay = 400 * k, ex = cx0 + 110 * k * kh[0], ey = ay - 110 * k * kh[1], sx = cx0 - 110 * k * kh[0], sy = ay + 110 * k * kh[1];
  const head = (x, y, ux, uy) => 'M' + r1(x - 24 * k * ux - 14 * k * -uy) + ' ' + r1(y - 24 * k * uy - 14 * k * ux) + ' L' + r1(x) + ' ' + r1(y) + ' L' + r1(x - 24 * k * ux + 14 * k * -uy) + ' ' + r1(y - 24 * k * uy + 14 * k * ux);
  body.push('<path d="M' + r1(sx) + ' ' + r1(sy) + ' L' + r1(ex) + ' ' + r1(ey) + ' ' + head(ex, ey, kh[0], -kh[1]) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
  const bc = [cx0, 690 * k], hs = 130 * k;   // Brillouin zone: square of half side hs stands for [-pi/a, pi/a]^2
  body.push('<rect x="' + r1(bc[0] - hs) + '" y="' + r1(bc[1] - hs) + '" width="' + r1(2 * hs) + '" height="' + r1(2 * hs) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '"/>',
    '<path d="M' + r1(bc[0] - hs) + ' ' + r1(bc[1]) + ' H' + r1(bc[0] + hs) + ' M' + r1(bc[0]) + ' ' + r1(bc[1] - hs) + ' V' + r1(bc[1] + hs) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2 * k) + '"/>');
  const tip = [bc[0] + (hs * kv[0]) / Math.PI, bc[1] - (hs * kv[1]) / Math.PI];
  body.push('<path d="M' + r1(bc[0]) + ' ' + r1(bc[1]) + ' L' + r1(tip[0]) + ' ' + r1(tip[1]) + '" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>', glowDot(st, P, tip[0], tip[1], 10 * k, P.extra));
  if (o.text) {
    body.push(label(P, o, cx0 - 70 * k, ay - 140 * k, T.dir, 34, P.ink), label(P, o, bc[0] - hs, bc[1] - hs - 24 * k, 'k', 36, P.ink));
    body.push(label(P, o, 1360 * k, 940 * k, T[isT ? 'T' : 'L'], 52, P.extra));
    body.push(label(P, o, 1360 * k, 1000 * k, 'k = ' + (o.lang === 'fi' ? o.kfrac.toFixed(2).replace('.', ',') : o.kfrac.toFixed(2)) + ' π/a', 40, P.accent));
  }
  counts.pol = isT ? 'T' : 'L'; counts.omega = w;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'horizontal': [0.0, 0.6, 6.0, 6.6],
  'vertical': [0.0, 0.6, 6.0, 6.6],
  'oblique': [0.0, 0.6, 6.0, 6.6],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
