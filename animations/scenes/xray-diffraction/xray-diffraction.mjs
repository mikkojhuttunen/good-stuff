// xray-diffraction: X-ray diffraction from a crystal, three clips, bench look.
//   bragg   Real space. Rays reflect from planes of atoms (spacing d = 2 wavelengths); the glancing angle sweeps from 5 to 60 degrees. The path difference
//           of two neighbouring planes is 2 d sin(theta) (orange). The graph shows the intensity from N = 8 planes: sharp peaks where 2 d sin(theta) = n lambda.
//   weight  The basis. A 2D square lattice with atom A at the corner and atom B at the centre of the cell. B's scattering strength fB goes from 0 to 1 and back.
//           Left the crystal, middle the diffraction pattern (spot area ~ |S|^2), right the phasors of two reflections (1 0) and (1 1): S = fA + fB exp(i phi).
//           fB = 0: simple square lattice, all spots. fB = fA: the cell is really a smaller square lattice, the (h + k odd) spots vanish. In between (CsCl-like) they are weak.
//   move    Same layout, fB = fA = 1, B moves along the cell diagonal from (0, 0) to (1, 1): the phase of each reflection follows the position of B.
// Spots (h, k) for h, k = -3..3; brightness model: |S|^2 times a gentle form factor exp(-(h^2 + k^2) / 16). Hollow dots mark spots with zero intensity (systematic absences).
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/xray.mjs. Atoms drawn with engine/atoms.mjs (the FYS-310 atom style).
// Options: theta (degrees, bragg clip), fB, u, v (override the animated values), style, palette, text, lang, labels, transparent, font.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, poly } from '../../engine/plot.mjs';
import { ballDefs, ball, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { braggPlanes, braggAngle, spotIntensity, phasors, twoAtomBasis } from '../../engine/physics/xray.mjs';

export const DEFAULTS = {
  clip: 'bragg', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'xr', fB: null, u: null, v: null,
};
const DUR = 12, LAM = 1, DPL = 2, NPL = 8, HK = 3, SPOT = 80, RMAX = 36, CELL = 110;   // wavelength, plane spacing (wavelengths), planes in the graph, spot range, spot spacing and largest spot radius in px, cell size in px
const TXT = {
  en: {
    bragg: () => ['X-ray diffraction: Bragg reflection', 'Waves from neighbouring planes add up when 2 d sin θ = n λ'],
    weight: () => ['X-ray diffraction: the basis of the lattice', 'The scattering strength of the second atom decides which spots survive'],
    move: () => ['X-ray diffraction: where the atom sits in the cell', 'The phase of each reflection follows the position of the second atom'],
    path: 'path difference', cond: '2 d sin θ', ang: 'glancing angle θ', inten: 'intensity from 8 planes', th: 'θ',
    cry: 'crystal', pat: 'diffraction pattern', sf: 'S = fA + fB exp(iφ)', cell: 'unit cell', fB: 'strength of B', pos: 'B at', abs: 'absent: S = 0', refl: 'reflection', ph: 'phase', note: 'spot area is proportional to |S|²', A: 'atom A', B: 'atom B',
  },
  fi: {
    bragg: () => ['Röntgendiffraktio: Braggin heijastus', 'Viereisten tasojen aallot summautuvat, kun 2 d sin θ = n λ'],
    weight: () => ['Röntgendiffraktio: hilan kanta', 'Toisen atomin sirontakyky ratkaisee, mitkä pisteet jäävät'],
    move: () => ['Röntgendiffraktio: atomin paikka solussa', 'Kunkin heijastuksen vaihe seuraa toisen atomin paikkaa'],
    path: 'kulkuero', cond: '2 d sin θ', ang: 'liukukulma θ', inten: 'intensiteetti 8 tasolta', th: 'θ',
    cry: 'kide', pat: 'diffraktiokuvio', sf: 'S = fA + fB exp(iφ)', cell: 'alkeiskoppi', fB: 'B:n sirontakyky', pos: 'B kohdassa', abs: 'puuttuu: S = 0', refl: 'heijastus', ph: 'vaihe', note: 'pisteen pinta-ala on verrannollinen arvoon |S|²', A: 'atomi A', B: 'atomi B',
  },
};
export const CLIPS = { bragg: { clip: 'bragg' }, weight: { clip: 'weight' }, move: { clip: 'move' } };
export const duration = () => DUR;
const arrow = (x1, y1, x2, y2, color, w, k, op = 1) => {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return '';
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, hl = Math.min(14 * k, L * 0.5), hw = 6 * k;
  return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2 - ux * hl * 0.6) + ' ' + r1(y2 - uy * hl * 0.6) + '" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" fill="none"/>' +
    '<path d="M' + r1(x2) + ' ' + r1(y2) + ' L' + r1(x2 - ux * hl - uy * hw) + ' ' + r1(y2 - uy * hl + ux * hw) + ' L' + r1(x2 - ux * hl + uy * hw) + ' ' + r1(y2 - uy * hl - ux * hw) + ' Z" fill="' + color + '" fill-opacity="' + op + '"/>';
};
const fmt = (o, x, n = 1) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n));

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const t = ((o.t % DUR) + DUR) % DUR, ph = 2 * Math.PI * (t / DUR);
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  const txt = (x, y, s, size, c) => o.text ? label(P, o, x * k, y * k, s, size, c) : '';
  let out;
  if (o.clip === 'bragg') out = bragg();
  else out = basis();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: DUR, ...out };

  function bragg() {
    const theta = ((32.5 - 27.5 * Math.cos(ph)) * Math.PI) / 180, ths = (o.theta != null ? o.theta : theta * 180 / Math.PI) * Math.PI / 180;
    const th = o.theta != null ? ths : theta, dpx = 64 * k, lpx = (dpx * LAM) / DPL, y0 = 480 * k, xa = 470 * k, nx = 9, ax = 60 * k;
    // planes of atoms
    for (let j = 0; j < 7; j++) { const y = y0 + j * dpx; body.push('<path d="M' + r1(xa - 330 * k) + ' ' + r1(y) + ' H' + r1(xa + 300 * k) + '" stroke="' + P.ink + '" stroke-opacity=".12" stroke-width="' + r1(2 * k) + '"/>'); }
    for (let j = 0; j < 7; j++) for (let i = -4; i <= 4; i++) body.push(ball(xa + i * ax, y0 + j * dpx, 15 * k, ATOM_RED));
    // two rays: A on plane 0, B on plane 1 directly below; F, G are the feet of the perpendiculars (the extra path is F-B-G = 2 d sin theta)
    const u = [Math.cos(th), Math.sin(th)], r = [Math.cos(th), -Math.sin(th)], A = [xa, y0], B = [xa, y0 + dpx], Lr = 250 * k;
    const F = [B[0] - dpx * Math.sin(th) * u[0], B[1] - dpx * Math.sin(th) * u[1]], G = [B[0] + dpx * Math.sin(th) * r[0], B[1] + dpx * Math.sin(th) * r[1]];
    const ray = (P0, dir, from, to, c, w, op = 1) => '<path d="M' + r1(P0[0] + dir[0] * from) + ' ' + r1(P0[1] + dir[1] * from) + ' L' + r1(P0[0] + dir[0] * to) + ' ' + r1(P0[1] + dir[1] * to) + '" stroke="' + c + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round"/>';
    body.push(ray(A, u, -Lr, 0, P.accent, 4), ray(A, r, 0, Lr, P.accent, 4));
    body.push(ray(B, u, -Lr, 0, P.accent, 4, 0.75), ray(B, r, 0, Lr, P.accent, 4, 0.75));
    body.push(ray(B, u, -dpx * Math.sin(th), 0, P.extra, 8), ray(B, r, 0, dpx * Math.sin(th), P.extra, 8));
    body.push('<path d="M' + r1(A[0]) + ' ' + r1(A[1]) + ' L' + r1(F[0]) + ' ' + r1(F[1]) + ' M' + r1(A[0]) + ' ' + r1(A[1]) + ' L' + r1(G[0]) + ' ' + r1(G[1]) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(6 * k) + '" stroke-linecap="round"/>');
    // angle arc and the spacing mark
    body.push('<path d="M' + r1(A[0] - 120 * k * Math.cos(th)) + ' ' + r1(A[1] - 120 * k * Math.sin(th)) + ' A' + r1(120 * k) + ' ' + r1(120 * k) + ' 0 0 1 ' + r1(A[0] - 120 * k) + ' ' + r1(A[1]) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".7" stroke-width="' + r1(2.5 * k) + '"/>');
    body.push('<path d="M' + r1(xa + 4 * ax - 5 * k) + ' ' + r1(y0) + ' V' + r1(y0 + dpx) + '" stroke="' + P.ink + '" stroke-opacity=".8" stroke-width="' + r1(3 * k) + '"/>');
    body.push(txt(xa + 4 * ax + 14, y0 + dpx / k * 0.6, 'd', 36, P.ink), txt(xa - 190, y0 - 30 + 0, T.th, 34, P.ink));
    const delta = 2 * DPL * Math.sin(th), n = delta / LAM, near = Math.min(Math.abs(n - Math.round(n)), 1) < 0.06 && Math.round(n) >= 1;
    // graph: intensity from NPL planes against glancing angle
    const gx = 1040 * k, gy = 370 * k, gw = 700 * k, gh = 380 * k, TH = Array.from({ length: 601 }, (_, i) => 3 + (62 * i) / 600);
    const pl = plot(P, o, { x: gx, y: gy, w: gw, h: gh, xlim: [0, 65], ylim: [0, 1.3], k, xlabel: T.ang, ylabel: T.inten, ticks: { x: [[15, '15°'], [30, '30°'], [45, '45°'], [60, '60°']] } });
    body.push(pl.axes);
    const I = (a) => braggPlanes((a * Math.PI) / 180, { d: DPL, lambda: LAM, N: NPL });
    for (const m of [1, 2, 3]) { const a = (braggAngle(DPL, LAM, m) * 180) / Math.PI, [px] = pl.tf([a, 0]); body.push('<path d="M' + r1(px) + ' ' + r1(gy) + ' V' + r1(gy + gh) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(7 * k) + '" stroke-linecap="round"/>', txt((px / k) - 14, pl.tf([a, 1.1])[1] / k, 'n=' + m, 30, P.ink)); }
    body.push('<path d="' + poly(TH.map((a) => pl.tf([a, I(a)]))) + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
    const deg = (th * 180) / Math.PI, [mx, my] = pl.tf([deg, I(deg)]);
    body.push('<path d="M' + r1(mx) + ' ' + r1(gy + gh) + ' V' + r1(my) + '" stroke="' + P.extra + '" stroke-width="' + r1(2.5 * k) + '"/>', '<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(9 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(1040, 900, T.cond + ' = ' + fmt(o, delta, 2) + ' λ', 44, P.extra), txt(1040, 960, T.path + ' / λ = ' + fmt(o, n, 2), 34, near ? P.main : P.ink));
    counts.theta = deg; counts.n = n;
    return {};
  }

  function basis() {
    const wt = o.clip === 'weight', fB = o.fB != null ? o.fB : wt ? 0.5 - 0.5 * Math.cos(ph) : 1, u = o.u != null ? o.u : wt ? 0.5 : t / DUR, v = o.v != null ? o.v : wt ? 0.5 : t / DUR;
    const B = twoAtomBasis(1, fB, u, v), ff = (h, kk) => Math.exp(-(h * h + kk * kk) / 16);
    // real space: 4 x 4 cells, atoms whose centres lie inside the box; the middle cell is outlined
    const bx = 110 * k, by = 430 * k, bs = 4 * CELL * k, inside = (x, y) => x >= bx - 0.5 && x <= bx + bs + 0.5 && y >= by - 0.5 && y <= by + bs + 0.5;
    body.push('<rect x="' + r1(bx - 24 * k) + '" y="' + r1(by - 24 * k) + '" width="' + r1(bs + 48 * k) + '" height="' + r1(bs + 48 * k) + '" rx="' + r1(10 * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2.5 * k) + '"/>');
    const cx0 = bx + CELL * k, cy0 = by + 2 * CELL * k;   // outlined cell: second column from the left, third row from the top (lower-left corner at (cx0, cy0 + CELL))
    body.push('<rect x="' + r1(cx0) + '" y="' + r1(cy0) + '" width="' + r1(CELL * k) + '" height="' + r1(CELL * k) + '" fill="' + P.accent + '" fill-opacity=".08" stroke="' + P.accent + '" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(6 * k) + '"/>');
    const rB = (8 + 14 * fB) * k;
    for (let j = -2; j <= 6; j++) for (let i = -2; i <= 6; i++) {
      const xA = bx + i * CELL * k, yA = by + bs - j * CELL * k;
      if (inside(xA, yA)) body.push(ball(xA, yA, 30 * k, ATOM_RED));
    }
    for (let j = -2; j <= 6; j++) for (let i = -2; i <= 6; i++) {
      const xB = bx + (i + u) * CELL * k, yB = by + bs - (j + v) * CELL * k;
      if (inside(xB, yB) && fB > 0.02) body.push(ball(xB, yB, rB, ATOM_BLUE));
    }
    // diffraction pattern
    const px0 = 980 * k, py0 = 530 * k, S = SPOT * k, Imax = 4;
    body.push('<rect x="' + r1(px0 - 3.5 * S) + '" y="' + r1(py0 - 3.5 * S - 24 * k) + '" width="' + r1(7 * S) + '" height="' + r1(7 * S + 48 * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity="0" />');
    body.push('<path d="M' + r1(px0 - 3.6 * S) + ' ' + r1(py0) + ' H' + r1(px0 + 3.6 * S) + ' M' + r1(px0) + ' ' + r1(py0 - 3.6 * S) + ' V' + r1(py0 + 3.6 * S) + '" stroke="' + P.ink + '" stroke-opacity=".12" stroke-width="' + r1(2 * k) + '"/>');
    let absent = 0;
    for (let h = -HK; h <= HK; h++) for (let kk = -HK; kk <= HK; kk++) {
      const I = spotIntensity(h, kk, B) * ff(h, kk), r = RMAX * k * Math.sqrt(Math.min(1, I / Imax)), x = px0 + h * S, y = py0 - kk * S;
      if (spotIntensity(h, kk, B) < 1e-3) { absent++; body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(5 * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + r1(1.8 * k) + '"/>'); }
      else body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(Math.max(r, 2.5 * k)) + '" fill="' + P.main + '" fill-opacity=".9"/>');
    }
    // the two highlighted reflections
    const sel = [[1, 0], [1, 1]];
    for (const [h, kk] of sel) body.push('<circle cx="' + r1(px0 + h * S) + '" cy="' + r1(py0 - kk * S) + '" r="' + r1((RMAX + 6) * k) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(6 * k) + ' ' + r1(5 * k) + '"/>');
    // phasor panels
    const R = 90 * k, pcx = 1580 * k;
    sel.forEach(([h, kk], idx) => {
      const pcy = (idx ? 800 : 470) * k, p = phasors(h, kk, B), [a, b] = p, sx = a.f * Math.cos(a.phase) + b.f * Math.cos(b.phase), sy = a.f * Math.sin(a.phase) + b.f * Math.sin(b.phase);
      body.push('<circle cx="' + r1(pcx) + '" cy="' + r1(pcy) + '" r="' + r1(R) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".18" stroke-width="' + r1(2 * k) + '"/>');
      body.push('<path d="M' + r1(pcx - 1.2 * R) + ' ' + r1(pcy) + ' H' + r1(pcx + 2.3 * R) + ' M' + r1(pcx) + ' ' + r1(pcy - 1.5 * R) + ' V' + r1(pcy + 1.5 * R) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2 * k) + '"/>');
      const t1 = [pcx + R * a.f * Math.cos(a.phase), pcy - R * a.f * Math.sin(a.phase)], t2 = [pcx + R * sx, pcy - R * sy];
      body.push(arrow(pcx, pcy, t1[0], t1[1], P.main, 6, k), arrow(t1[0], t1[1], t2[0], t2[1], P.accent, 6, k, fB > 0.02 ? 1 : 0.3), arrow(pcx, pcy + 16 * k, t2[0], t2[1] + 16 * k, P.extra, 4, k, 0.95));
      body.push('<circle cx="' + r1(px0 + h * S) + '" cy="' + r1(py0 - kk * S) + '" r="0"/>');
      body.push(txt(1330, pcy / k - 50, '(' + h + ' ' + kk + ')', 44, P.extra), txt(1330, pcy / k - 8, T.ph + ' φ = ' + Math.round((((p[1].phase * 180) / Math.PI) % 360 + 360) % 360) + '°', 30, P.accent), txt(1330, pcy / k + 30, '|S|² = ' + fmt(o, sx * sx + sy * sy, 2), 32, P.main));
    });
    if (o.text) {
      body.push(txt(110, 392, T.cry, 36, P.ink), txt(980 - 3.5 * SPOT, 250, T.pat, 36, P.ink), txt(1330, 250, T.sf, 34, P.ink), txt(1330, 290, 'fA = 1', 30, P.main));
      body.push(txt(110, 950, T.fB + ' fB = ' + fmt(o, fB, 2), 36, P.accent));
      body.push(txt(110, 1000, T.pos + ' (' + fmt(o, u, 2) + ', ' + fmt(o, v, 2) + ')', 34, P.ink));
      body.push(txt(980 - 3.5 * SPOT, 850, T.note, 26, P.ink));
    }
    counts.fB = fB; counts.u = u; counts.v = v; counts.absent = absent; counts.I10 = spotIntensity(1, 0, B); counts.I11 = spotIntensity(1, 1, B);
    return {};
  }
}
