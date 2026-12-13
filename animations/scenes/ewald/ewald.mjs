// ewald: 3D X-ray diffraction of cubic crystals, bench look. Three clips.
//   rotation          Rotating-crystal method with the Ewald construction, in a plane. Left (real space, lab frame): a square-lattice crystal rotates in an X-ray beam
//                     from the left; scattered rays appear when a reflection is allowed. Right (reciprocal space): the reciprocal lattice rotates, the Ewald circle
//                     (radius k, centre C = -k_in, through the origin O) stays put; a reflection happens when a reciprocal lattice point G lies on the circle, and the scattered
//                     wave vector is k' = G + k_in (from C to G). |G| = 2 k sin(theta) is Bragg's law, 2 d sin(theta) = n lambda. One turn takes 18 s.
//   rotation-centred  The same for a centred square cell (corner + centre atom): points with h + k odd are absent (hollow): the structure factor decides which points can light up.
//   powder            Powder (Debye-Scherrer) pattern of cubic crystals: simple cubic, body-centred (bcc), face-centred (fcc), then NaCl (fcc with a two-atom basis). 5 s each,
//                     0.7 s changes. Left the conventional cell, middle the diffraction rings (every orientation is present, so every allowed shell h^2 + k^2 + l^2 = N gives a ring),
//                     right the intensity against 2 theta with the (hkl) labels, and the selection rule. Intensities |S|^2 summed over the shell (multiplicity) times exp(-N / 25).
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/xray.mjs. Atoms: engine/atoms.mjs (FYS-310 atom style).
// Options: alpha (degrees, rotation clips), type ('sc' | 'bcc' | 'fcc' | 'nacl', powder clip), style, palette, text, lang, labels, transparent, font.

import { r1, seg, lerp, eio, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot } from '../../engine/plot.mjs';
import { ballDefs, ball, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { CUBIC, powderShells, ewaldDistance, rotate } from '../../engine/physics/xray.mjs';

export const DEFAULTS = {
  clip: 'rotation', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'ew', alpha: null, type: null,
};
const DURS = { rotation: 18, 'rotation-centred': 18, powder: 20 }, KEW = 2.2, UREC = 72, SIGMA = 0.09, LOA = 0.45, TWOMAX = 120, TYPES = ['sc', 'bcc', 'fcc', 'nacl'], SEGT = 5, BLEND = 0.7, NMAX = 15;
const TXT = {
  en: {
    rotation: () => ['Ewald construction: a rotating crystal', 'A reflection happens when a reciprocal lattice point lies on the Ewald circle'],
    'rotation-centred': () => ['Ewald construction: a centred cell', 'The structure factor removes the points with h + k odd'],
    powder: () => ['Powder diffraction of cubic crystals', 'Every orientation is present: each allowed shell h² + k² + l² = N gives a ring'],
    real: 'crystal in the beam', rec: 'reciprocal space', circ: 'Ewald circle', kin: 'k', O: 'O', beam: 'X-rays', two: 'scattering angle 2θ', G: '|G| = 2 k sin θ', bragg: '= 2π n / d: Bragg’s law', absent: 'absent (S = 0)', none: 'no reflection now',
    sc: 'simple cubic', bcc: 'body-centred cubic', fcc: 'face-centred cubic', nacl: 'NaCl: fcc + basis',
    rsc: 'rule: all (h k l)', rbcc: 'rule: h + k + l even', rfcc: 'rule: h, k, l all odd or all even', rnacl: 'odd reflections weak: (fA − fB)²', lines: 'first lines N =', rings: 'Debye–Scherrer rings', ang: '2θ (degrees)', inten: 'intensity',
  },
  fi: {
    rotation: () => ['Ewaldin konstruktio: pyörivä kide', 'Heijastus syntyy, kun käänteishilan piste on Ewaldin ympyrällä'],
    'rotation-centred': () => ['Ewaldin konstruktio: keskitetty solu', 'Rakennetekijä poistaa pisteet, joille h + k on pariton'],
    powder: () => ['Kuutiollisten kiteiden jauhediffraktio', 'Kaikki suunnat ovat mukana: jokainen sallittu kuori h² + k² + l² = N antaa renkaan'],
    real: 'kide säteessä', rec: 'käänteisavaruus', circ: 'Ewaldin ympyrä', kin: 'k', O: 'O', beam: 'röntgensäde', two: 'sirontakulma 2θ', G: '|G| = 2 k sin θ', bragg: '= 2π n / d: Braggin laki', absent: 'puuttuu (S = 0)', none: 'ei heijastusta nyt',
    sc: 'yksinkertainen kuutiohila', bcc: 'tilakeskinen kuutiohila', fcc: 'pintakeskinen kuutiohila', nacl: 'NaCl: fcc + kanta',
    rsc: 'sääntö: kaikki (h k l)', rbcc: 'sääntö: h + k + l parillinen', rfcc: 'sääntö: h, k, l kaikki parittomia tai kaikki parillisia', rnacl: 'parittomat heijastukset heikkoja: (fA − fB)²', lines: 'ensimmäiset viivat N =', rings: 'Debye–Scherrer-renkaat', ang: '2θ (astetta)', inten: 'intensiteetti',
  },
};
export const CLIPS = { rotation: { clip: 'rotation' }, 'rotation-centred': { clip: 'rotation-centred' }, powder: { clip: 'powder' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'rotation'];

const BASIS = { sc: CUBIC.sc, bcc: CUBIC.bcc, fcc: CUBIC.fcc, nacl: CUBIC.nacl(0.6) };
const SHELLS = Object.fromEntries(TYPES.map((n) => [n, new Map(powderShells(BASIS[n], { lambdaOverA: LOA }).map((s) => [s.N, s]))]));
const ATOMS = {   // sites in the cell [x, y, z, 'A' | 'B']
  sc: [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z, 'A']))),
  bcc: [...[0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z, 'A']))), [0.5, 0.5, 0.5, 'A']],
  fcc: [...[0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => [x, y, z, 'A']))), [0.5, 0.5, 0, 'A'], [0.5, 0.5, 1, 'A'], [0.5, 0, 0.5, 'A'], [0.5, 1, 0.5, 'A'], [0, 0.5, 0.5, 'A'], [1, 0.5, 0.5, 'A']],
};
ATOMS.nacl = [...ATOMS.fcc, ...[0, 1].flatMap((a) => [0, 1].flatMap((b) => [[0.5, a, b, 'B'], [a, 0.5, b, 'B'], [a, b, 0.5, 'B']])), [0.5, 0.5, 0.5, 'B']];
const fmt = (o, x, n = 1) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n));
const arrow = (x1, y1, x2, y2, color, w, k, op = 1) => {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return '';
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, hl = Math.min(16 * k, L * 0.5), hw = 7 * k;
  return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2 - ux * hl * 0.6) + ' ' + r1(y2 - uy * hl * 0.6) + '" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" fill="none"/>' +
    '<path d="M' + r1(x2) + ' ' + r1(y2) + ' L' + r1(x2 - ux * hl - uy * hw) + ' ' + r1(y2 - uy * hl + ux * hw) + ' L' + r1(x2 - ux * hl + uy * hw) + ' ' + r1(y2 - uy * hl - ux * hw) + ' Z" fill="' + color + '" fill-opacity="' + op + '"/>';
};

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const dur = DURS[o.clip] || 18, t = ((o.t % dur) + dur) % dur;
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  const txt = (x, y, s, size, c) => (o.text ? label(P, o, x * k, y * k, s, size, c) : '');
  if (o.clip === 'powder') powder(); else rotation(o.clip === 'rotation-centred');
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur };

  function rotation(centred) {
    const alpha = o.alpha != null ? (o.alpha * Math.PI) / 180 : (2 * Math.PI * t) / dur;
    // lattice points G = (h, k) rotated by alpha (units of the reciprocal lattice spacing b = 2 pi / a)
    const O = [1260 * k, 620 * k], u = UREC * k, C = [O[0] - KEW * u, O[1]], pix = (g) => [O[0] + g[0] * u, O[1] - g[1] * u];
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(KEW * u) + '" fill="' + P.accent + '" fill-opacity=".06" stroke="' + P.accent + '" stroke-width="' + r1(3.5 * k) + '"/>');
    const pts = []; let best = null;
    for (let h = -4; h <= 4; h++) for (let kk = -4; kk <= 4; kk++) {
      if (h === 0 && kk === 0) continue;
      const allowed = !centred || (h + kk) % 2 === 0, G = rotate([h, kk], alpha), d = ewaldDistance(G, KEW), e = allowed ? Math.exp(-((d / SIGMA) ** 2)) : 0;
      pts.push({ h, k: kk, G, allowed, e }); if (e > 0.05 && (!best || e > best.e)) best = pts[pts.length - 1];
    }
    for (const p of pts) {
      const [x, y] = pix(p.G);
      if (x < 760 * k || x > 1700 * k || y < 345 * k || y > 1000 * k) continue;
      if (!p.allowed) body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(5 * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + r1(1.8 * k) + '"/>');
      else body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1((7 + 9 * p.e) * k) + '" fill="' + (p.e > 0.05 ? P.main : P.ink) + '" fill-opacity="' + r1((p.e > 0.05 ? 0.35 + 0.65 * p.e : 0.4) * 100) / 100 + '"/>');
    }
    body.push('<circle cx="' + r1(O[0]) + '" cy="' + r1(O[1]) + '" r="' + r1(6 * k) + '" fill="' + P.ink + '"/>');
    body.push(arrow(C[0], C[1], O[0], O[1], P.accent, 5, k));
    // scattered wave vector and G of the strongest reflection
    if (best) { const [gx, gy] = pix(best.G); body.push(arrow(C[0], C[1], gx, gy, P.main, 5, k, 0.35 + 0.65 * best.e), arrow(O[0], O[1], gx, gy, P.extra, 4, k, 0.35 + 0.65 * best.e), txt(gx / k + 14, gy / k - 14, '(' + best.h + ' ' + best.k + ')', 34, P.ink)); }
    // real space: the crystal and the beam in the lab frame
    const cx = 380 * k, cy = 620 * k, a = (centred ? 56 : 40) * k, kv = best ? [best.G[0] + KEW, best.G[1]] : null;
    body.push('<path d="M' + r1(110 * k) + ' ' + r1(cy) + ' H' + r1(cx - 150 * k) + '" stroke="' + P.accent + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round" stroke-dasharray="' + r1(14 * k) + ' ' + r1(10 * k) + '"/>');
    body.push(arrow(cx - 190 * k, cy, cx - 140 * k, cy, P.accent, 5, k));
    for (const p of pts) if (p.e > 0.05) { const kk = [p.G[0] + KEW, p.G[1]], L = Math.hypot(kk[0], kk[1]), dx = kk[0] / L, dy = -kk[1] / L; body.push('<path d="M' + r1(cx + dx * 120 * k) + ' ' + r1(cy + dy * 120 * k) + ' L' + r1(cx + dx * 250 * k) + ' ' + r1(cy + dy * 250 * k) + '" stroke="' + P.main + '" stroke-opacity="' + r1((0.25 + 0.75 * p.e) * 100) / 100 + '" stroke-width="' + r1(6 * k) + '" stroke-linecap="round"/>'); }
    const lat = [];   // rotated patch of the lattice (corner atoms, plus centre atoms for the centred cell)
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { lat.push([i, j]); if (centred && i < 2 && j < 2) lat.push([i + 0.5, j + 0.5]); }
    for (const [i, j] of lat) { const v = rotate([i * a, j * a], alpha); body.push(ball(cx + v[0], cy - v[1], 9 * k, ATOM_RED)); }
    // text
    body.push(txt(110, 330, T.real, 34, P.ink), txt(1000, 290, T.rec, 34, P.ink), txt(1000, 330, T.circ, 30, P.accent), txt(110, 880, T.beam + ' →', 32, P.accent));
    if (best) {
      const two = (Math.acos(Math.max(-1, Math.min(1, kv[0] / Math.hypot(kv[0], kv[1])))) * 180) / Math.PI, g = Math.hypot(best.G[0], best.G[1]);
      body.push(txt(110, 940, T.two + ' = ' + Math.round(two) + '°', 38, P.main), txt(110, 990, T.G + ' = ' + fmt(o, g, 2) + ' (2π / a)', 30, P.extra));
      counts.two = two; counts.g = g; counts.h = best.h; counts.k = best.k;
    } else body.push(txt(110, 940, T.none, 34, P.ink));
    counts.lit = pts.filter((p) => p.e > 0.05).length; counts.alpha = (alpha * 180) / Math.PI; counts.absent = pts.filter((p) => !p.allowed).length;
  }

  function powder() {
    const forced = o.type != null, i = forced ? TYPES.indexOf(o.type) : Math.floor(t / SEGT) % TYPES.length, type = TYPES[i], prev = TYPES[(i + TYPES.length - 1) % TYPES.length];
    const e = forced ? 1 : eio(seg(t - Math.floor(t / SEGT) * SEGT, 0, BLEND));
    const Ib = Array.from({ length: NMAX + 1 }, (_, N) => lerp((SHELLS[prev].get(N) || { I: 0 }).I, (SHELLS[type].get(N) || { I: 0 }).I, e));
    const Imax = Math.max(...Ib, 1e-9), twoT = (N) => (2 * Math.asin((LOA * Math.sqrt(N)) / 2) * 180) / Math.PI;
    // cell (oblique projection, z towards the back): atoms sorted far to near
    const s = 220 * k, F = [160 * k, 760 * k], proj = (x, y, z) => [F[0] + s * (x + 0.42 * z), F[1] - s * (y + 0.42 * z)];
    const edges = []; for (const [a, b] of [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]]) { const c = (n) => [(n >> 2) & 1, (n >> 1) & 1, n & 1]; edges.push([c(a), c(b)]); }
    for (const [A, B] of edges) { const p = proj(...A.slice().reverse().map((v, q) => v)), q2 = proj(...B.slice().reverse()); body.push('<path d="M' + r1(p[0]) + ' ' + r1(p[1]) + ' L' + r1(q2[0]) + ' ' + r1(q2[1]) + '" stroke="' + P.ink + '" stroke-opacity=".3" stroke-width="' + r1(2.5 * k) + '"/>'); }
    const draw = (name, op) => { if (op < 0.01) return; for (const [x, y, z, sp] of [...ATOMS[name]].sort((p, q) => q[2] - p[2])) { const [px, py] = proj(x, y, z); body.push(ball(px, py, (sp === 'A' ? 17 : 12) * k * (1 - 0.18 * z), sp === 'A' ? ATOM_RED : ATOM_BLUE, r1(op * 100) / 100)); } };
    if (e < 1) draw(prev, 1 - e); draw(type, e);
    // rings on a film
    const rc = [880 * k, 600 * k], R0 = 240 * k;
    body.push('<rect x="' + r1(rc[0] - R0 - 14 * k) + '" y="' + r1(rc[1] - R0 - 14 * k) + '" width="' + r1(2 * R0 + 28 * k) + '" height="' + r1(2 * R0 + 28 * k) + '" rx="' + r1(10 * k) + '" fill="' + P.ink + '" fill-opacity=".04" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2.5 * k) + '"/>');
    for (let N = 1; N <= NMAX; N++) { const v = Ib[N] / Imax; if (v < 0.004) continue; const tt = twoT(N); if (tt > TWOMAX) continue; body.push('<circle cx="' + r1(rc[0]) + '" cy="' + r1(rc[1]) + '" r="' + r1((R0 * tt) / TWOMAX) + '" fill="none" stroke="' + P.main + '" stroke-opacity="' + r1((0.18 + 0.82 * Math.sqrt(v)) * 100) / 100 + '" stroke-width="' + r1((2 + 7 * Math.sqrt(v)) * k) + '"/>'); }
    body.push('<circle cx="' + r1(rc[0]) + '" cy="' + r1(rc[1]) + '" r="' + r1(5 * k) + '" fill="' + P.ink + '" fill-opacity=".6"/>');
    // sticks against 2 theta
    const pl = plot(P, o, { x: 1230 * k, y: 370 * k, w: 540 * k, h: 330 * k, xlim: [0, TWOMAX], ylim: [0, 1.12], k, xlabel: T.ang, ylabel: T.inten, ticks: { x: [[30, '30'], [60, '60'], [90, '90'], [120, '120']] } });
    body.push(pl.axes);
    const lines = [...SHELLS[type].values()].filter((q) => q.I / Math.max(...[...SHELLS[type].values()].map((z) => z.I)) > 0.004 && twoT(q.N) <= TWOMAX);
    for (let N = 1; N <= NMAX; N++) { const v = Ib[N] / Imax, tt = twoT(N); if (v < 0.004 || tt > TWOMAX) continue; const [px, py] = pl.tf([tt, v]), [, py0] = pl.tf([tt, 0]); body.push('<path d="M' + r1(px) + ' ' + r1(py0) + ' V' + r1(py) + '" stroke="' + P.main + '" stroke-width="' + r1(7 * k) + '" stroke-linecap="round"/>'); }
    let lastX = -1e9;
    lines.slice(0, 7).forEach((q, j) => { const v = Ib[q.N] / Imax, [px, py] = pl.tf([twoT(q.N), v]); if (v > 0.12 && px - lastX > 34 * k) { lastX = px; body.push(txt(px / k - 22, py / k - 12, q.hkl.join(''), 26, P.ink).replace('<text', '<text fill-opacity="' + r1(Math.max(0, e) * 100) / 100 + '"')); } });
    if (o.text) {
      body.push(txt(110, 330 + 0, T[type], 34, P.accent), txt(640, 300, T.rings, 34, P.ink));
      body.push(txt(1230, 865, T['r' + type], 34, P.extra), txt(1230, 920, T.lines + ' ' + lines.slice(0, 7).map((q) => q.N).join(' '), 30, P.ink));
    }
    counts.type = type; counts.lines = lines.map((q) => q.N); counts.e = e; counts.rings = Ib.filter((v) => v / Imax > 0.004).length;
  }
}
