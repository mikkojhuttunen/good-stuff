import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// laue: the Laue method (a white X-ray beam on a fixed crystal), bench look. Two clips.
//   construction  In a plane. The beam holds every wave number between kmin and kmax, so there is a whole family of Ewald circles, all through the reciprocal origin O. Each reciprocal
//                 lattice point G between the two limiting circles lies on its own circle and reflects its own wavelength k = -|G|^2 / (2 G.beam). Left the crystal in the white beam
//                 with the coloured scattered rays, right the reciprocal plane with the shaded lune. The bandwidth breathes (14 s): a wider band lights more points.
//   film          A cubic crystal (fcc by default) in a white beam along [001], and the transmission Laue pattern on a film behind it (16 s). Every spot has its own wavelength (colour).
//                 Aligned with a 4-fold axis the pattern has 4-fold symmetry; tilted the symmetry is lost and the spots move. Orders (hkl) and (2h 2k 2l) fall on the same spot.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/xray.mjs (laueK, laueSpots). Atoms: engine/atoms.mjs. Cell: engine/crystal.mjs.
// Options: alpha (degrees, construction), tilt (degrees, film), type ('sc' | 'bcc' | 'fcc' | 'zb', film), style, palette, text, lang, labels, transparent, font.

import { r1, seg, lerp, eio, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot } from '../../engine/plot.mjs';
import { ballDefs, ball, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { project, cubeEdges, atomsSvg, arrow, cellSites } from '../../engine/crystal.mjs';
import { CUBIC, laueK, laueSpots, structureFactor3, rotate } from '../../engine/physics/xray.mjs';

export const DEFAULTS = {
  clip: 'construction', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'la', alpha: null, tilt: null, type: null,
};
const DURS = { construction: 14, film: 16 }, UREC = 64, KMIN = 1.4, KMAXMAX = 3.6, ALPHA0 = 6, FKMIN = 3, FKMAX = 9, FHMAX = 14, PS = 170, FR = 310, FF = (N) => Math.exp(-N / 120), TILT = [5, 9];
const TXT = {
  en: {
    construction: () => ['Laue method: a white beam on a fixed crystal', 'Every wavelength has its own Ewald circle: points in the shaded lune reflect'],
    film: () => ['Laue pattern: the symmetry of the crystal', 'A fixed crystal, a white beam: every spot has its own wavelength'],
    real: 'crystal in the white beam', rec: 'reciprocal space', lune: 'shaded: all wavelengths in the beam', beam: 'white beam →', lam: 'wavelengths', lit: 'reflections now', none: 'no reflection now',
    cell: 'cell', film_: 'film behind the crystal', sym4: 'beam along a 4-fold axis: 4-fold pattern', sym0: 'crystal tilted: the symmetry is lost', spots: 'spots', along: 'beam ∥ [001], into the page', tilt: 'tilt', same: 'orders (hkl), (2h 2k 2l) share a spot',
    sc: 'simple cubic', bcc: 'body-centred cubic', fcc: 'face-centred cubic', zb: 'diamond / zinc blende', long: 'long λ', short: 'short λ',
  },
  fi: {
    construction: () => ['Laue-menetelmä: valkoinen säde paikallaan olevaan kiteeseen', 'Jokaisella aallonpituudella on oma Ewaldin ympyränsä: varjostetun alueen pisteet heijastavat'],
    film: () => ['Laue-kuvio: kiteen symmetria', 'Kide paikallaan, valkoinen säde: jokaisella pisteellä on oma aallonpituutensa'],
    real: 'kide valkoisessa säteessä', rec: 'käänteisavaruus', lune: 'varjostettu: kaikki säteen aallonpituudet', beam: 'valkoinen säde →', lam: 'aallonpituudet', lit: 'heijastusta nyt', none: 'ei heijastusta nyt',
    cell: 'solu', film_: 'filmi kiteen takana', sym4: 'säde nelitaitteisen akselin suuntaan: nelitaitteinen kuvio', sym0: 'kide kallistettu: symmetria katoaa', spots: 'pistettä', along: 'säde ∥ [001], paperiin päin', tilt: 'kallistus', same: 'kertaluvut (hkl), (2h 2k 2l) osuvat samaan pisteeseen',
    sc: 'yksinkertainen kuutiohila', bcc: 'tilakeskinen kuutiohila', fcc: 'pintakeskinen kuutiohila', zb: 'timantti / sinkkivälke', long: 'pitkä λ', short: 'lyhyt λ',
  },
};
export const CLIPS = { construction: { clip: 'construction' }, film: { clip: 'film' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'construction'];

const BASIS = { sc: CUBIC.sc, bcc: CUBIC.bcc, fcc: CUBIC.fcc, zb: CUBIC.zincblende(0.6) };
const IMAX = Object.fromEntries(Object.entries(BASIS).map(([n, b]) => [n, Math.max(...[[1, 1, 1], [2, 0, 0], [1, 1, 0], [2, 2, 0], [3, 1, 1]].map(([h, k, l]) => structureFactor3(h, k, l, b) * FF(h * h + k * k + l * l)))]));
const hex = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null; };
const mix = (a, b, x) => { const A = hex(a), B = hex(b); return A && B ? '#' + A.map((v, i) => Math.round(lerp(v, B[i], x)).toString(16).padStart(2, '0')).join('') : a; };
const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const fmt = (o, x, n = 2) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n));

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const dur = DURS[o.clip] || 14, t = ((o.t % dur) + dur) % dur;
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  const txt = (x, y, s, size, c, op) => (o.text ? label(P, o, x * k, y * k, s, size, c) : '');
  const col = (kk, ka, kb) => mix(P.accent, P.main, Math.max(0, Math.min(1, (kk - ka) / (kb - ka))));   // long wavelength navy, short wavelength red
  if (o.clip === 'film') film(); else construction();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur };

  function construction() {
    const alpha = ((o.alpha != null ? o.alpha : ALPHA0) * Math.PI) / 180, bw = o.alpha != null && o.t === 0 && opts.bw != null ? opts.bw : 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / dur);
    const kmin = KMIN, kmax = lerp(KMIN + 0.15, KMAXMAX, bw);
    const O = [1260 * k, 620 * k], u = UREC * k, ctr = (kk) => [O[0] - kk * u, O[1]], pix = (g) => [O[0] + g[0] * u, O[1] - g[1] * u];
    const cmin = ctr(kmin), cmax = ctr(kmax), circ = (c, r) => 'M' + r1(c[0] - r) + ' ' + r1(c[1]) + 'a' + r1(r) + ' ' + r1(r) + ' 0 1 0 ' + r1(2 * r) + ' 0a' + r1(r) + ' ' + r1(r) + ' 0 1 0 ' + r1(-2 * r) + ' 0Z';
    body.push('<path d="' + circ(cmax, kmax * u) + circ(cmin, kmin * u) + '" fill="' + P.main + '" fill-opacity=".10" fill-rule="evenodd"/>');
    body.push('<circle cx="' + r1(cmin[0]) + '" cy="' + r1(cmin[1]) + '" r="' + r1(kmin * u) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(3.5 * k) + '"/>');
    body.push('<circle cx="' + r1(cmax[0]) + '" cy="' + r1(cmax[1]) + '" r="' + r1(kmax * u) + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(3.5 * k) + '"/>');
    const pts = [];
    for (let h = -9; h <= 9; h++) for (let kk = -9; kk <= 9; kk++) {
      if (!h && !kk) continue;
      const G = rotate([h, kk], alpha), kw = laueK(G, [1, 0]), e = kw == null ? 0 : smooth((kw - kmin) / 0.1) * smooth((kmax - kw) / 0.1);
      pts.push({ h, k: kk, G, kw, e });
    }
    const inView = (x, y) => x > 700 * k && x < 1720 * k && y > 345 * k && y < 1010 * k;
    for (const p of pts) {   // each lit point lies on its own Ewald circle
      if (p.e < 0.5) continue; const c = ctr(p.kw);
      body.push('<circle cx="' + r1(c[0]) + '" cy="' + r1(c[1]) + '" r="' + r1(p.kw * u) + '" fill="none" stroke="' + col(p.kw, KMIN, KMAXMAX) + '" stroke-opacity=".16" stroke-width="' + r1(2 * k) + '"/>');
    }
    for (const p of pts) {
      const [x, y] = pix(p.G); if (!inView(x, y)) continue;
      if (p.e > 0.02) body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1((6 + 8 * p.e) * k) + '" fill="' + col(p.kw, KMIN, KMAXMAX) + '" fill-opacity="' + r1((0.25 + 0.75 * p.e) * 100) / 100 + '"/>');
      else body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(4.5 * k) + '" fill="' + P.ink + '" fill-opacity=".35"/>');
    }
    body.push('<circle cx="' + r1(O[0]) + '" cy="' + r1(O[1]) + '" r="' + r1(6 * k) + '" fill="' + P.ink + '"/>');
    // real space
    const cx = 380 * k, cy = 640 * k, a = 40 * k, lit = pts.filter((p) => p.e > 0.05);
    for (let j = -2; j <= 2; j++) { const kk = lerp(kmin, kmax, (j + 2) / 4); body.push('<path d="M' + r1(110 * k) + ' ' + r1(cy + j * 9 * k) + ' H' + r1(cx - 120 * k) + '" stroke="' + col(kk, KMIN, KMAXMAX) + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round" stroke-opacity=".85"/>'); }
    for (const p of lit) { const kp = [p.G[0] + p.kw, p.G[1]], L = Math.hypot(kp[0], kp[1]), dx = kp[0] / L, dy = -kp[1] / L; body.push('<path d="M' + r1(cx + dx * 110 * k) + ' ' + r1(cy + dy * 110 * k) + ' L' + r1(cx + dx * 250 * k) + ' ' + r1(cy + dy * 250 * k) + '" stroke="' + col(p.kw, KMIN, KMAXMAX) + '" stroke-opacity="' + r1((0.2 + 0.8 * p.e) * 100) / 100 + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>'); }
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const v = rotate([i * a, j * a], alpha); body.push(ball(cx + v[0], cy - v[1], 9 * k, ATOM_RED)); }
    body.push(txt(110, 330, T.real, 34, P.ink), txt(110, 880, T.beam, 32, P.accent), txt(760, 290, T.rec, 34, P.ink), txt(760, 335, T.lune, 28, P.main));
    body.push(txt(110, 940, T.lam + ': ' + fmt(o, 1 / kmax) + ' a … ' + fmt(o, 1 / kmin) + ' a', 34, P.ink), txt(110, 990, lit.length ? lit.length + ' ' + T.lit : T.none, 34, P.extra));
    counts.kmin = kmin; counts.kmax = kmax; counts.lit = lit.length; counts.bw = bw;
    counts.all = pts.filter((p) => p.kw != null && p.kw >= kmin && p.kw <= kmax).map((p) => [p.h, p.k, p.kw]);
  }

  function film() {
    const type = o.type || 'fcc', basis = BASIS[type];
    const tl = o.tilt != null ? Math.max(-1, Math.min(1, o.tilt / TILT[1])) : eio(seg(t, 3, 6)) - eio(seg(t, 10, 13));
    const ax = (TILT[0] * tl * Math.PI) / 180, ay = (TILT[1] * tl * Math.PI) / 180;
    const rc = [1290 * k, 650 * k], sp = laueSpots(basis, { kmin: FKMIN, kmax: FKMAX, hmax: FHMAX, ax, ay, ff: FF });
    body.push('<rect x="' + r1(rc[0] - FR * k - 14 * k) + '" y="' + r1(rc[1] - FR * k - 14 * k) + '" width="' + r1(2 * FR * k + 28 * k) + '" height="' + r1(2 * FR * k + 28 * k) + '" rx="' + r1(10 * k) + '" fill="' + P.ink + '" fill-opacity=".04" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2.5 * k) + '"/>');
    const shown = []; const seen = new Set();
    for (const s of sp) {
      if (s.kp[2] < 0.15) continue;   // only forward scattering reaches the film
      const x = rc[0] + (PS * k * s.kp[0]) / s.kp[2], y = rc[1] - (PS * k * s.kp[1]) / s.kp[2];
      if (Math.hypot(x - rc[0], y - rc[1]) > FR * k) continue;
      const e = smooth((s.k - FKMIN) / 0.15) * smooth((FKMAX - s.k) / 0.15), v = Math.sqrt(s.I / IMAX[type]);
      shown.push({ ...s, x, y, e, v }); seen.add(Math.round(x / 3) + ',' + Math.round(y / 3));
    }
    for (const s of shown.sort((p, q) => p.I - q.I)) body.push('<circle cx="' + r1(s.x) + '" cy="' + r1(s.y) + '" r="' + r1((3 + 8 * Math.min(1, s.v)) * k) + '" fill="' + col(s.k, FKMIN, FKMAX) + '" fill-opacity="' + r1((0.3 + 0.7 * s.e) * 100) / 100 + '"/>');
    body.push('<circle cx="' + r1(rc[0]) + '" cy="' + r1(rc[1]) + '" r="' + r1(5 * k) + '" fill="' + P.ink + '" fill-opacity=".6"/>');
    // cell, wavelength band
    const pr = project([160 * k, 740 * k], 190 * k, k); body.push(cubeEdges(P, k, pr), atomsSvg(pr, k, cellSites(basis), 1));
    const nb = 24, bx = 110 * k, bw = 540 * k;
    for (let i = 0; i < nb; i++) body.push('<rect x="' + r1(bx + (bw * i) / nb) + '" y="' + r1(860 * k) + '" width="' + r1(bw / nb + 0.6) + '" height="' + r1(26 * k) + '" fill="' + col(lerp(FKMIN, FKMAX, i / (nb - 1)), FKMIN, FKMAX) + '"/>');
    const sym = Math.abs(tl) < 0.02;
    body.push(txt(110, 330, T[type], 34, P.accent), txt(110, 380, T.along, 28, P.ink), txt(110, 845, T.lam + ': ' + fmt(o, 1 / FKMAX) + ' a … ' + fmt(o, 1 / FKMIN) + ' a', 30, P.ink));
    body.push(txt(110, 925, T.long, 26, P.accent), txt(560, 925, T.short, 26, P.main));
    body.push(txt(960, 290, T.film_, 34, P.ink), txt(110, 990, sym ? T.sym4 : T.sym0, 30, P.extra), txt(110, 1040, seen.size + ' ' + T.spots + '   ' + T.tilt + ' ' + fmt(o, Math.abs(tl) * TILT[1], 1) + '°', 30, P.ink));
    counts.tilt = tl * TILT[1]; counts.n = shown.filter((s) => s.e > 0.05).length; counts.unique = seen.size; counts.spots = shown.map((s) => ({ hkl: s.hkl, k: s.k, kp: s.kp, I: s.I }));
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'construction': [0.0, 2.0, 4.0, 7.0],
  'film': [1.0, 4.0, 5.0, 7.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
