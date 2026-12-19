import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// multiple-scattering: why the real sky is less polarised than single scattering says, and where the neutral points come from. Bench look, three clips (16 s each).
//   orders  A sunlit layer of air (optical depth tau) over the ground, with the paths of twelve photons: sunlight, first, second and third scattering are coloured differently. Right: the share of the light at the zenith that
//           has scattered once, twice, three or more times, or via the ground, against tau (marker: the current tau). More air, more multiple scattering.
//   plane   The polarisation along the plane through the sun and the zenith (signed: positive = across the plane, as in single scattering), for sun elevations from 5 to 60 degrees. Dashed: single scattering (the Rayleigh formula),
//           solid: the Monte Carlo of the full atmosphere. The solid curve stays below the dashed one and dips below zero near the sun and the antisolar point: the neutral points of Arago, Babinet and Brewster.
//   sky     The whole sky (sun elevation 15 degrees) as bars for direction and degree of polarisation while tau grows from 0.02 to 1.2: the single-scattering rings around the sun weaken and the reversed regions (accent colour) appear.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Data: multiple-scattering.data.json (made by gen-data.mjs with engine/physics/optics/multiscatter.mjs); the drawn photon paths are computed on the spot.
// Options: tau (orders, sky), h (plane), lang, text, style, palette, labels, transparent, font.

import { readFileSync } from 'node:fs';
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { tracePath } from '../../engine/physics/optics/multiscatter.mjs';
import { rayleighDegree, viewDir, sunVec, scatterAngle } from '../../engine/physics/optics/rayleigh.mjs';

const DATA = JSON.parse(readFileSync(new URL('./multiple-scattering.data.json', import.meta.url), 'utf8'));
export const DEFAULTS = { clip: 'orders', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'ms', tau: null, h: null };
const DURS = { orders: 16, plane: 16, sky: 16 }, D2R = Math.PI / 180, ZERO = DATA.zs.indexOf(0);   // ZERO = index of the zenith in the principal-plane table
const TXT = {
  en: {
    orders: () => ['Light that scatters more than once', 'Every extra scattering and the light reflected by the ground make the sky light less polarised'],
    plane: () => ['The polarisation along the sun–zenith plane', 'Multiple scattering lowers the polarisation and creates the neutral points where it passes through zero'],
    sky: () => ['The polarisation pattern of a hazier sky', 'As the air column grows, the rings around the sun weaken and regions of reversed polarisation appear'],
    sunl: 'sunlight', ground: 'ground', air: 'air layer', once: 'scattered once', twice: 'twice', thrice: 'three or more times', viaG: 'via the ground', share: 'share of the zenith light', tau: 'optical depth τ',
    s0: 'sunlight', s1: '1st scattering', s2: '2nd', s3: '3rd and later', taul: 'τ', zp: 'polarisation at the zenith', single: 'single scattering (dashed)', multi: 'full atmosphere (solid)',
    along: 'elevation along the sun–zenith plane (degrees)', pol: 'polarisation (+ across the plane)', sun: 'sun', arago: 'Arago', babinet: 'Babinet', brew: 'Brewster', antis: 'away from the sun', tosun: 'towards the sun',
    hel: 'sun elevation', maxp: 'maximum polarisation', neg: 'reversed polarisation', pos: 'normal polarisation', sunp: 'sun', anti: 'antisolar point', zen: 'zenith', neutral: 'neutral points (circles)',
    ptau: 'maximum polarisation of the sky', ptz: 'at the zenith', note: 'ground albedo 0.2, pure molecular (Rayleigh) air',
  },
  fi: {
    orders: () => ['Valo, joka sirovaa useammin kuin kerran', 'Jokainen lisäsironta ja maasta heijastunut valo heikentävät taivaan valon polarisaatiota'],
    plane: () => ['Polarisaatio auringon ja zeniitin tasossa', 'Moninkertainen sironta pienentää polarisaatiota ja synnyttää neutraalipisteet, joissa se kulkee nollan kautta'],
    sky: () => ['Utuisemman taivaan polarisaatiokuvio', 'Ilmapatsaan kasvaessa renkaat auringon ympärillä heikkenevät ja syntyy käänteisen polarisaation alueita'],
    sunl: 'auringonvalo', ground: 'maa', air: 'ilmakerros', once: 'siroaa kerran', twice: 'kaksi kertaa', thrice: 'kolme kertaa tai useammin', viaG: 'maan kautta', share: 'zeniitin valon osuus', tau: 'optinen paksuus τ',
    s0: 'auringonvalo', s1: '1. sironta', s2: '2.', s3: '3. ja myöhemmät', taul: 'τ', zp: 'polarisaatio zeniitissä', single: 'yksittäissironta (katkoviiva)', multi: 'koko ilmakehä (yhtenäinen)',
    along: 'korkeus auringon ja zeniitin tasossa (astetta)', pol: 'polarisaatio (+ tasoa vastaan kohtisuoraan)', sun: 'aurinko', arago: 'Arago', babinet: 'Babinet', brew: 'Brewster', antis: 'poispäin auringosta', tosun: 'kohti aurinkoa',
    hel: 'auringon korkeus', maxp: 'suurin polarisaatio', neg: 'käänteinen polarisaatio', pos: 'tavallinen polarisaatio', sunp: 'aurinko', anti: 'vastapiste', zen: 'zeniitti', neutral: 'neutraalipisteet (ympyrät)',
    ptau: 'taivaan suurin polarisaatio', ptz: 'zeniitissä', note: 'maan albedo 0,2, puhdas molekyyli-ilma (Rayleigh)',
  },
};
export const CLIPS = { orders: { clip: 'orders' }, plane: { clip: 'plane' }, sky: { clip: 'sky' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'orders'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';

// linear interpolation of the tabulated runs (sorted by `key`) at `v`: returns { plane, disc } with the numbers blended
export function blend(runs, key, v) {
  let i = 0; while (i < runs.length - 2 && v > runs[i + 1][key]) i++;
  const a = runs[i], b = runs[Math.min(i + 1, runs.length - 1)], x = b === a ? 0 : Math.max(0, Math.min(1, (v - a[key]) / (b[key] - a[key]))), mix = (p, q) => p.map((r, j) => (Array.isArray(r) ? mix(r, q[j]) : r + (q[j] - r) * x));
  return { plane: mix(a.plane, b.plane), disc: a.disc ? mix(a.disc, b.disc) : null };
}
export const classSums = (row) => { let I = 0, Q = 0; for (let c = 0; c < 4; c++) { I += row[2 * c]; Q += row[2 * c + 1]; } return { I, Q, P: Q / I }; };
// zero crossings of the signed polarisation along the principal plane (signed zenith angle, positive towards the sun)
export function neutralPoints(plane) {
  const P = plane.map((r) => classSums(r).P), out = []; for (let i = 1; i < P.length; i++) if (P[i - 1] * P[i] < 0 && Math.abs(DATA.zs[i]) < 89) out.push(DATA.zs[i - 1] + (DATA.zs[i] - DATA.zs[i - 1]) * P[i - 1] / (P[i - 1] - P[i]));
  return out;
}

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'orders', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, swing = (1 - Math.cos(2 * Math.PI * s)) / 2;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  if (clip === 'orders') orders(); else if (clip === 'plane') plane(); else sky();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  function orders() {
    const tau = o.tau != null ? o.tau : 0.02 + 1.18 * swing, h = 15, X0 = 120, X1 = 1040, Y0 = 330, Y1 = 640, L = Y1 - Y0, sc = L;
    // air layer (denser with tau), ground
    body.push('<rect x="' + r1(X0 * k) + '" y="' + r1(Y0 * k) + '" width="' + r1((X1 - X0) * k) + '" height="' + r1(L * k) + '" fill="' + P.accent + '" fill-opacity="' + r1((0.04 + 0.2 * Math.min(1, tau / 1.2)) * 1000) / 1000 + '"/>');
    body.push('<rect x="' + r1(X0 * k) + '" y="' + r1(Y1 * k) + '" width="' + r1((X1 - X0) * k) + '" height="' + r1(60 * k) + '" fill="' + P.ink + '" fill-opacity=".18"/><path d="M' + r1(X0 * k) + ' ' + r1(Y0 * k) + ' H' + r1(X1 * k) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/>');
    const cid = o.uid + 'cl'; body.push('<clipPath id="' + cid + '"><rect x="' + r1((X0 - 10) * k) + '" y="' + r1((Y0 - 120) * k) + '" width="' + r1((X1 - X0 + 20) * k) + '" height="' + r1((L + 120 + 60) * k) + '"/></clipPath><g clip-path="url(#' + cid + ')">');
    const cols = [P.extra, P.accent, P.main, P.ink]; let nsc = 0; const orderCount = [0, 0, 0, 0];
    for (let i = 0; i < 12; i++) {
      const path = tracePath({ tau, albedo: DATA.albedo, h, seed: 7 + i }), x0 = X0 + 130 + i * 60, pt = (v) => [(x0 - (v.y / tau) * sc * 0.9) * k, (Y0 + (v.t / tau) * sc) * k];
      // the sun is on the left: sunward distance is negative x; the layer top is the optical depth 0; the first vertex is at the top
      const segs = []; let sx = h; void sx;
      for (let j = 1; j < path.length; j++) { const a = pt(path[j - 1]), b = pt(path[j]); segs.push({ a, b, c: cols[Math.min(path[j - 1].order, 3)] }); }
      // the incoming sunlight above the layer
      const st = pt(path[0]), ray = [st[0] - Math.cos(h * D2R) * 160 * k, st[1] - Math.sin(h * D2R) * 160 * k];
      body.push('<path d="M' + r1(ray[0]) + ' ' + r1(ray[1]) + ' L' + r1(st[0]) + ' ' + r1(st[1]) + '" stroke="' + P.extra + '" stroke-opacity=".35" stroke-width="' + r1(3 * k) + '"/>');
      for (const g of segs) body.push('<path d="M' + r1(g.a[0]) + ' ' + r1(g.a[1]) + ' L' + r1(g.b[0]) + ' ' + r1(g.b[1]) + '" stroke="' + g.c + '" stroke-width="' + r1(3.5 * k) + '" stroke-linecap="round"/>');
      for (const v of path) if (v.kind === 'scatter') { const q = pt(v); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(6.5 * k) + '" fill="' + cols[Math.min(v.order, 3)] + '"/>'); nsc++; orderCount[Math.min(v.order, 3)]++; }
      for (const v of path) if (v.kind === 'ground') { const q = pt(v); body.push('<rect x="' + r1(q[0] - 6 * k) + '" y="' + r1(q[1] - 6 * k) + '" width="' + r1(12 * k) + '" height="' + r1(12 * k) + '" fill="' + P.ink + '"/>'); }
      // a pulse running along the path
      const len = segs.map((g) => Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1])), tot = len.reduce((p, q) => p + q, 0) || 1; let u = (((s * 4 + i / 12) % 1) * tot);
      for (let j = 0; j < segs.length; j++) { if (u <= len[j] || j === segs.length - 1) { const f = len[j] ? Math.min(1, u / len[j]) : 0; body.push('<circle cx="' + r1(segs[j].a[0] + (segs[j].b[0] - segs[j].a[0]) * f) + '" cy="' + r1(segs[j].a[1] + (segs[j].b[1] - segs[j].a[1]) * f) + '" r="' + r1(8 * k) + '" fill="' + P.ink + '" fill-opacity=".85"/>'); break; } u -= len[j]; }
    }
    body.push('</g>');
    body.push(txt(X0 + 8, Y0 - 20, T.air + '   ' + T.taul + ' = ' + fmt(o, tau, 2), 30, P.accent), txt(X0 + 8, Y1 + 46, T.ground, 28, P.ink));
    body.push(txt(120, 790, '●  ' + T.s0, 26, cols[0]), txt(120, 830, '●  ' + T.s1, 26, cols[1]), txt(440, 790, '●  ' + T.s2, 26, cols[2]), txt(440, 830, '●  ' + T.s3, 26, cols[3]), txt(700, 790, '■  ' + T.ground, 26, P.ink));
    // right: shares of the zenith light by class against tau
    const pl = plot(P, o, { x: 1230 * k, y: 440 * k, w: 560 * k, h: 320 * k, xlim: [0, 1.2], ylim: [0, 1.0], k, xlabel: T.tau, ylabel: T.share, ticks: { x: [0, 0.4, 0.8, 1.2].map((v) => [v, fmt(o, v, 1)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); const lines = [[], [], [], []]; for (let tt = 0.02; tt <= 1.2001; tt += 0.02) { const r = blend(DATA.TS, 'tau', tt).plane[ZERO], tot = classSums(r).I; for (let c = 0; c < 4; c++) lines[c].push([tt, r[2 * c] / tot]); }
    const lc = [P.accent, P.main, P.extra, P.ink]; lines.forEach((l, c) => body.push('<g' + (c === 3 ? ' stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"' : '') + '>' + curve(l, pl.tf, lc[c], 5, k) + '</g>'));
    const cur = blend(DATA.TS, 'tau', tau).plane[ZERO], curTot = classSums(cur).I, x = pl.tf([tau, 0])[0]; body.push('<path d="M' + r1(x) + ' ' + r1(pl.tf([0, 0])[1]) + ' V' + r1(pl.tf([0, 1])[1]) + '" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + r1(3 * k) + '"/>');
    for (let c = 0; c < 4; c++) { const q = pl.tf([tau, cur[2 * c] / curTot]); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(9 * k) + '" fill="' + lc[c] + '"/>'); }
    body.push(txt(1230, 250, T.once + ' (—)', 26, lc[0]), txt(1230, 285, T.twice + ' (—)', 26, lc[1]), txt(1230, 320, T.thrice + ' (—)', 26, lc[2]), txt(1230, 355, T.viaG + ' (- - -)', 26, lc[3]));
    const zp = classSums(cur).P; body.push(txt(120, 1000, T.taul + ' = ' + fmt(o, tau, 2) + '  –  ' + T.zp + ' ' + fmt(o, 100 * zp, 0) + ' %  –  ' + fmt(o, 100 * cur[0] / curTot, 0) + ' % ' + T.once, 30, P.main), txt(120, 1040, T.note, 22, P.ink));
    counts.tau = tau; counts.scatterings = nsc; counts.zenithP = zp; counts.single = cur[0] / curTot;
  }

  function plane() {
    const h = o.h != null ? o.h : 5 + 55 * swing, b = blend(DATA.HS, 'h', h), sunX = 90 - h;
    const pl = plot(P, o, { x: 170 * k, y: 390 * k, w: 1560 * k, h: 460 * k, xlim: [-90, 90], ylim: [-0.15, 1.0], k, xlabel: T.along, ylabel: T.pol, ticks: { x: [-90, -60, -30, 0, 30, 60, 90].map((v) => [v, String(90 - Math.abs(v))]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes);
    const [zx, zy] = pl.tf([0, 0]); body.push('<path d="M' + r1(pl.box[0]) + ' ' + r1(zy) + ' H' + r1(pl.box[0] + pl.box[2]) + '" stroke="' + P.ink + '" stroke-opacity=".4" stroke-width="' + r1(2.5 * k) + '"/>');
    const sing = [], multi = []; DATA.zs.forEach((z, i) => { const n = viewDir(Math.abs(z), z < 0 ? 180 : 0), g = scatterAngle(n, sunVec(h)); sing.push([z, rayleighDegree(g)]); multi.push([z, classSums(b.plane[i]).P]); });
    // the reversed region (below zero) filled
    let neg = ''; for (let i = 1; i < multi.length; i++) if (multi[i][1] < 0 || multi[i - 1][1] < 0) { const a = pl.tf([multi[i - 1][0], Math.min(0, multi[i - 1][1])]), c = pl.tf([multi[i][0], Math.min(0, multi[i][1])]); neg += 'M' + r1(a[0]) + ' ' + r1(zy) + ' L' + r1(a[0]) + ' ' + r1(a[1]) + ' L' + r1(c[0]) + ' ' + r1(c[1]) + ' L' + r1(c[0]) + ' ' + r1(zy) + 'Z'; }
    body.push('<path d="' + neg + '" fill="' + P.accent + '" fill-opacity=".4"/>');
    body.push('<g stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '">' + curve(sing, pl.tf, P.accent, 4, k) + '</g>', curve(multi, pl.tf, P.main, 5.5, k));
    // sun
    const sx = pl.tf([sunX, 0])[0]; body.push('<path d="M' + r1(sx) + ' ' + r1(pl.box[1] - 4 * k) + ' V' + r1(pl.box[1] + pl.box[3]) + '" stroke="' + P.extra + '" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(6 * k) + ' ' + r1(6 * k) + '"/><circle cx="' + r1(sx) + '" cy="' + r1(pl.box[1] - 4 * k) + '" r="' + r1(13 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(Math.round(sx / k) + 20, Math.round(pl.box[1] / k) + 10, T.sun, 28, P.extra));
    const np = neutralPoints(b.plane), names = []; for (const z of np) {
      const name = z < 0 ? T.arago : z < sunX ? T.babinet : T.brew, q = pl.tf([z, 0]); names.push([name, z]);
      body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(13 * k) + '" fill="' + P.ground + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>', txt(Math.round(q[0] / k) - 40, Math.round(q[1] / k) + 62, name, 28, P.ink));
    }
    body.push(txt(170, 935, '← ' + T.antis, 26, P.ink), txt(1500, 935, T.tosun + ' →', 26, P.ink));
    const mx = Math.max(...multi.map((m) => m[1])); body.push(txt(170, 245, T.single, 26, P.accent), txt(170, 282, T.multi, 26, P.main), txt(120, 1020, T.hel + ' ' + fmt(o, h, 0) + '°  –  ' + T.maxp + ' ' + fmt(o, 100 * mx, 0) + ' %  (' + fmt(o, 100 * Math.max(...sing.map((m) => m[1])), 0) + ' %)', 30, P.main), txt(120, 1058, T.note + ', τ = 0,3'.replace(',', o.lang === 'fi' ? ',' : '.'), 22, P.ink));
    counts.h = h; counts.neutral = np.length; counts.maxP = mx; counts.points = names; counts.minP = Math.min(...multi.map((m) => m[1]));
  }

  function sky() {
    const tau = o.tau != null ? o.tau : 0.02 * Math.pow(60, swing), b = blend(DATA.TS, 'tau', tau), h = 15, C = [560 * k, 620 * k], S = 3.9 * k, sunV = sunVec(h);
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(90 * S) + '" fill="' + P.accent + '" fill-opacity=".08" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/>');
    const img = (zeta, phi) => [C[0] + zeta * Math.sin(phi * D2R) * S, C[1] - zeta * Math.cos(phi * D2R) * S];
    let nb = 0, nneg = 0, maxP = 0; const bar = (zeta, phi, I, Q, U) => {
      // sign of the polarisation relative to the single-scattering direction e = n x sun (negative: reversed): Qs = Q cos 2eps + U sin 2eps, eps = angle of e from b towards a
      const zr = zeta * D2R, pr = phi * D2R, nv = viewDir(zeta, phi), ev = [nv[1] * sunV[2] - nv[2] * sunV[1], nv[2] * sunV[0] - nv[0] * sunV[2], nv[0] * sunV[1] - nv[1] * sunV[0]], av = [Math.cos(zr) * Math.sin(pr), Math.cos(zr) * Math.cos(pr), -Math.sin(zr)], bv = [Math.cos(pr), -Math.sin(pr), 0];
      const eps = Math.atan2(ev[0] * av[0] + ev[1] * av[1] + ev[2] * av[2], ev[0] * bv[0] + ev[1] * bv[1] + ev[2] * bv[2]), Qs = Q * Math.cos(2 * eps) + U * Math.sin(2 * eps);
      const Pd = Math.hypot(Q, U) / I, th = 0.5 * Math.atan2(U, Q), q = img(zeta, phi), rx = Math.sin(phi * D2R), ry = Math.cos(phi * D2R), tx = Math.cos(phi * D2R), ty = -Math.sin(phi * D2R);
      const ex = Math.cos(th) * tx + Math.sin(th) * rx, ey = Math.cos(th) * ty + Math.sin(th) * ry, L = 15 * Pd * k * 1.25, c = Qs < 0 ? P.accent : P.main; if (Pd < 0.02) return; nb++; if (Qs < 0) nneg++; maxP = Math.max(maxP, Pd);
      if (Qs < 0 && Pd >= 0.02) body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(5 * S) + '" fill="' + P.accent + '" fill-opacity=".28"/>');
      body.push('<path d="M' + r1(q[0] - ex * L) + ' ' + r1(q[1] + ey * L) + ' L' + r1(q[0] + ex * L) + ' ' + r1(q[1] - ey * L) + '" stroke="' + c + '" stroke-opacity="' + r1((0.3 + 0.7 * Math.min(1, Pd)) * 100) / 100 + '" stroke-width="' + r1(4.5 * k) + '" stroke-linecap="round"/>');
    };
    DATA.discViews.forEach(([zeta, phi], i) => { const [I, Q, U] = b.disc[i]; bar(zeta, phi, I, Q, U); if (zeta > 0 && phi > 0 && phi < 180) bar(zeta, 360 - phi, I, Q, -U); });
    const sp = img(90 - h, 0); body.push('<circle cx="' + r1(sp[0]) + '" cy="' + r1(sp[1]) + '" r="' + r1(14 * k) + '" fill="' + P.extra + '"/>');
    const np = neutralPoints(b.plane); for (const z of np) { const q = z < 0 ? img(-z, 180) : img(z, 0); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(11 * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '"/>'); }
    body.push(txt(Math.round(sp[0] / k) + 22, Math.round(sp[1] / k) + 8, T.sunp, 26, P.extra), txt(560 + 12, 620 + 30, T.zen, 22, P.ink));
    // right: maximum and zenith polarisation against tau
    const pl = plot(P, o, { x: 1230 * k, y: 420 * k, w: 560 * k, h: 320 * k, xlim: [0, 1.2], ylim: [0, 1.0], k, xlabel: T.tau, ylabel: T.maxp, ticks: { x: [0, 0.4, 0.8, 1.2].map((v) => [v, fmt(o, v, 1)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); const cm = [], cz = []; for (let tt = 0.02; tt <= 1.2001; tt += 0.02) { const bb = blend(DATA.TS, 'tau', tt); cm.push([tt, Math.max(...bb.plane.map((r) => classSums(r).P))]); cz.push([tt, classSums(bb.plane[ZERO]).P]); }
    body.push(curve(cm, pl.tf, P.main, 5, k), '<g stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '">' + curve(cz, pl.tf, P.accent, 4, k) + '</g>');
    const pm = Math.max(...b.plane.map((r) => classSums(r).P)), zp = classSums(b.plane[ZERO]).P; for (const [v, c] of [[pm, P.main], [zp, P.accent]]) { const q = pl.tf([tau, v]); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(10 * k) + '" fill="' + c + '"/>'); }
    body.push(txt(1230, 245, T.maxp + ' (—)', 26, P.main), txt(1230, 280, T.ptz + ' (- - -)', 26, P.accent), txt(1230, 315, '○ ' + T.neutral, 24, P.ink), txt(1230, 900, '—  ' + T.pos, 26, P.main), txt(1230, 940, '●  ' + T.neg, 26, P.accent));
    body.push(txt(120, 1035, T.hel + ' ' + 15 + '°  –  ' + T.taul + ' = ' + fmt(o, tau, 2) + '  –  ' + T.maxp + ' ' + fmt(o, 100 * pm, 0) + ' %', 30, P.main));
    counts.tau = tau; counts.bars = nb; counts.reversed = nneg; counts.maxP = pm; counts.zenithP = zp; counts.neutral = np.length;
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'orders': [0.0, 2.0, 4.0, 8.0],
  'plane': [0.0, 2.0, 4.0, 8.0],
  'sky': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
