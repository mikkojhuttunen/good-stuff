import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// ice-halos: halos and sundogs from hexagonal ice crystals, bench look. Three clips (16 s each).
//   prism    One hexagonal ice crystal seen along its c-axis, turning, in a parallel beam from the left. The ray goes through two side faces: when they are two steps apart they form a 60 degree
//            prism and the ray leaves deviated by D; D has a minimum (22 degrees) and the crystal spends most of its time near it. Right: D against the incidence angle, red and blue light.
//            Adjacent faces (apex 120 degrees) often reflect totally. Dispersion is exaggerated x10 in the drawing.
//   halo     Sun straight ahead, a cloud of randomly oriented crystals: each orientation sends its ray somewhere; the dots are where the observer sees the light. Nothing arrives closer than
//            22 degrees to the sun, and the rays pile up at the minimum deviation: a ring with a dark inside. The 46 degree ring (side face + end face) is fainter.
//            Right: brightness against the angle from the sun (from the same samples), red edge inside, blue outside.
//   sundogs  Flat plates falling with the c-axis vertical (a little wobble): only the roll is random. The light piles up left and right of the sun at about 22 degrees when the sun
//            is low, and farther out as the sun climbs. Right: the sundog's azimuth distance against the sun's elevation (from the same 3D ray tracing).
// frame(opts) -> { svg, counts, box, dur }; deterministic (seeded); loops. Physics: engine/physics/optics/halo.mjs.
// Options: psi (degrees, prism clip), h (sun elevation in degrees, sundogs clip), seed, style, palette, text, lang, labels, transparent, font.

import { r1, seg, lerp, eio, eo, rng, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { iceIndex, WL, minDeviation, deviation2d, refract, through, orient, angleDeg, sunDir, skyAzEl, sundogOffset } from '../../engine/physics/optics/halo.mjs';

export const DEFAULTS = {
  clip: 'prism', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'ih', psi: null, h: null, seed: 5,
};
const DURS = { prism: 16, halo: 16, sundogs: 16 }, D2R = Math.PI / 180, NR = iceIndex(WL.red), NB = iceIndex(WL.blue), NG = iceIndex(WL.green), EXAG = 10;
const TXT = {
  en: {
    prism: () => ['Ice halo: light through a hexagonal crystal', 'Two side faces form a 60° prism; the deviation has a minimum of 22°'],
    halo: () => ['The 22° halo: a cloud of randomly oriented crystals', 'No light arrives inside 22°; the rays pile up at the minimum deviation'],
    sundogs: () => ['Sundogs: plates falling flat', 'The sun low: sundogs at 22°; the higher the sun, the farther out'],
    sun: 'sunlight →', disp: 'dispersion exaggerated ×10', dev: 'deviation D', mind: 'minimum deviation', tir: 'total internal reflection', par: 'faces 60° apart: a 60° prism', adj: 'adjacent faces: 120° apart', inc: 'angle of incidence (degrees)', devD: 'deviation D (degrees)',
    r22: '22° halo', r46: '46° halo', sunl: 'sun', n: 'light rays shown', prof: 'brightness against angle from the sun', angs: 'angle from the sun (degrees)', red: 'red edge inside, blue outside',
    plates: 'plate crystals, c-axis vertical', sd: 'sundog', hz: 'horizon', el: 'sun elevation (degrees)', azd: 'azimuth distance of the sundog (degrees)', elv: 'sun elevation',
  },
  fi: {
    prism: () => ['Jäähalo: valo kuusikulmaisen kiteen läpi', 'Kaksi sivupintaa muodostaa 60° prisman; poikkeamalla on minimi 22°'],
    halo: () => ['22° halo: satunnaisesti suuntautuneiden kiteiden pilvi', 'Valoa ei tule alle 22° kulmaan; säteet kasautuvat minimipoikkeamaan'],
    sundogs: () => ['Sivuauringot: vaakasuoraan putoavat levyt', 'Matalalla auringolla sivuauringot ovat 22° päässä, korkealla kauempana'],
    sun: 'auringonvalo →', disp: 'dispersio liioiteltu ×10', dev: 'poikkeama D', mind: 'minimipoikkeama', tir: 'kokonaisheijastus', par: 'pinnat 60° kulmassa: 60° prisma', adj: 'viereiset pinnat: 120° kulma', inc: 'tulokulma (astetta)', devD: 'poikkeama D (astetta)',
    r22: '22° halo', r46: '46° halo', sunl: 'aurinko', n: 'valonsädettä', prof: 'kirkkaus kulman funktiona auringosta', angs: 'kulma auringosta (astetta)', red: 'punainen reuna sisällä, sininen ulkona',
    plates: 'levykiteet, c-akseli pystysuora', sd: 'sivuaurinko', hz: 'horisontti', el: 'auringon korkeus (astetta)', azd: 'sivuauringon atsimuuttietäisyys (astetta)', elv: 'auringon korkeus',
  },
};
export const CLIPS = { prism: { clip: 'prism' }, halo: { clip: 'halo' }, sundogs: { clip: 'sundogs' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'prism'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';

// ---- random crystal samples (cached) ----
const CACHE = {};
function haloSamples(seed) {   // random c-axis and roll; sun straight ahead (u_s = +z). Keeps passages that arrive within 62 degrees of the sun.
  if (CACHE['h' + seed]) return CACHE['h' + seed];
  const r = rng(seed * 7919), dIn = [0, 0, -1], out = [], N = 30000;
  for (let i = 0; i < N; i++) {
    const z = 2 * r() - 1, f = 2 * Math.PI * r(), s = Math.sqrt(1 - z * z), R = orient([s * Math.cos(f), s * Math.sin(f), z], 2 * Math.PI * r());
    const pr = through(dIn, R, NR, ['60', '90']), pb = through(dIn, R, NB, ['60', '90']), blue = new Map(pb.map((p) => [p.pair.join(), p]));
    for (const p of pr) {
      const a = angleDeg(p.dOut, dIn); if (a > 62) continue;
      out.push({ x: -p.dOut[0], y: -p.dOut[1], c: 0, w: p.w, a, kind: p.kind });
      const q = blue.get(p.pair.join()); if (q) { const b = angleDeg(q.dOut, dIn); if (b <= 62) out.push({ x: -q.dOut[0], y: -q.dOut[1], c: 1, w: q.w, a: b, kind: q.kind }); }
    }
  }
  return (CACHE['h' + seed] = out);
}
function haloProfile(seed) {
  if (CACHE['p' + seed]) return CACHE['p' + seed];
  const S = haloSamples(seed), bins = [Array(62).fill(0), Array(62).fill(0)];
  for (const s of S) { const b = Math.floor(s.a); if (b > 0 && b < 62) bins[s.c][b] += s.w / Math.sin((b + 0.5) * D2R); }
  return (CACHE['p' + seed] = bins);
}
export const haloStats = (seed = 5) => { const S = haloSamples(seed); return { n: S.length, min: S.reduce((m, q) => Math.min(m, q.a), 99), profile: haloProfile(seed) }; };
const SUNDOG = {};
const dogOffsets = () => SUNDOG.o || (SUNDOG.o = Array.from({ length: 33 }, (_, h) => [h, sundogOffset(h * D2R, NG, 0.1) / D2R]));
export const sundogCurve = dogOffsets;
function plateSamples(h, seed, N = 14000) {   // c-axis vertical with a small wobble; roll random
  const r = rng(seed * 104729), dIn = sunDir(h * D2R).map((v) => -v), out = [];
  const g = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
  for (let i = 0; i < N; i++) {
    const tx = 1.5 * D2R * g(), tz = 1.5 * D2R * g(), c = [Math.sin(tx), Math.cos(tx), Math.sin(tz)], roll = 2 * Math.PI * r(), R = orient(c, roll);
    for (const [n, col] of [[NR, 0], [NB, 1]]) for (const p of through(dIn, R, n, ['60'])) { const [az, el] = skyAzEl(p.dOut); out.push({ az, el, c: col, w: p.w }); }
  }
  return out;
}

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'prism', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const col = [P.main, P.accent];
  if (clip === 'prism') prism(); else if (clip === 'halo') halo(); else sundogs();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  function prism() {
    const psi = ((o.psi != null ? o.psi : 60 * s) * D2R), C = [500 * k, 610 * k], R = 150 * k, verts = [...Array(6).keys()].map((j) => [Math.cos(psi + j * Math.PI / 3), Math.sin(psi + j * Math.PI / 3)]);   // unit hexagon, y up
    const px = (p) => [C[0] + p[0] * R, C[1] - p[1] * R];
    const nrmOf = (j) => [Math.cos(psi + j * Math.PI / 3 + Math.PI / 6), Math.sin(psi + j * Math.PI / 3 + Math.PI / 6)];
    const hit = (o2, d, skip) => {   // first crossing of the hexagon edges by a ray (2D)
      let best = null;
      for (let j = 0; j < 6; j++) {
        if (j === skip) continue;
        const a = verts[j], b = verts[(j + 1) % 6], e = [b[0] - a[0], b[1] - a[1]], den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) continue;
        const tt = ((a[0] - o2[0]) * e[1] - (a[1] - o2[1]) * e[0]) / den, uu = ((a[0] - o2[0]) * d[1] - (a[1] - o2[1]) * d[0]) / den;
        if (tt > 1e-9 && uu >= 0 && uu <= 1 && (!best || tt < best.t)) best = { t: tt, j, p: [o2[0] + tt * d[0], o2[1] + tt * d[1]] };
      }
      return best;
    };
    body.push('<path d="' + verts.map((v, i) => (i ? 'L' : 'M') + r1(px(v)[0]) + ' ' + r1(px(v)[1])).join('') + 'Z" fill="' + P.accent + '" fill-opacity=".10" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
    // a parallel beam: seven rays across the crystal, each through its own two faces
    const trace = (y, n) => {
      const e = hit([-3, y], [1, 0], -1); if (!e) return null;
      const na = nrmOf(e.j), t1 = refract([1, 0, 0], [na[0], na[1], 0], 1, n); if (!t1) return null;
      const h2 = hit(e.p, [t1[0], t1[1]], e.j); if (!h2) return null;
      const nb = nrmOf(h2.j), t2 = refract(t1, [-nb[0], -nb[1], 0], n, 1), diff = ((h2.j - e.j) % 6 + 6) % 6;
      return { e, h2, t2, diff, na };
    };
    const YS = [-0.8, -0.55, -0.3, -0.05, 0.2, 0.45, 0.7];
    let info = null, tir = false;
    for (const y of YS) {
      const g = trace(y, NG); if (!g) continue;
      const E = px(g.e.p), X = px(g.h2.p), is60 = g.diff === 2 || g.diff === 4;
      body.push('<path d="M' + r1(110 * k) + ' ' + r1(px([0, y])[1]) + ' H' + r1(E[0]) + '" stroke="' + P.extra + '" stroke-width="' + r1((is60 ? 3.5 : 2.2) * k) + '" stroke-opacity="' + (is60 ? 1 : 0.35) + '" stroke-linecap="round"/>');
      body.push('<path d="M' + r1(E[0]) + ' ' + r1(E[1]) + ' L' + r1(X[0]) + ' ' + r1(X[1]) + '" stroke="' + P.ink + '" stroke-opacity="' + (is60 ? 0.6 : 0.3) + '" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(6 * k) + '"/>');
      if (!is60) {
        if (!g.t2) body.push('<circle cx="' + r1(X[0]) + '" cy="' + r1(X[1]) + '" r="' + r1(5 * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(2 * k) + '"/>');
        else body.push('<path d="M' + r1(X[0]) + ' ' + r1(X[1]) + ' L' + r1(X[0] + g.t2[0] * 300 * k) + ' ' + r1(X[1] - g.t2[1] * 300 * k) + '" stroke="' + P.ink + '" stroke-opacity=".3" stroke-width="' + r1(2.2 * k) + '"/>');
        continue;
      }
      for (const [n, c] of [[NR, 0], [NB, 1]]) {
        const nn = NG + EXAG * (n - NG), q = trace(y, nn); if (!q || !q.t2) { tir = true; continue; }
        const X2 = px(q.h2.p);
        body.push('<path d="M' + r1(X2[0]) + ' ' + r1(X2[1]) + ' L' + r1(X2[0] + q.t2[0] * 330 * k) + ' ' + r1(X2[1] - q.t2[1] * 330 * k) + '" stroke="' + col[c] + '" stroke-width="' + r1(4.5 * k) + '" stroke-linecap="round"/>');
        if (c === 0) counts.devRed = Math.abs(Math.atan2(g.t2 ? g.t2[1] : 0, g.t2 ? g.t2[0] : 1)) / D2R;
      }
      if (!info) { const inc = Math.acos(-g.na[0]) / D2R; info = { inc, apex60: true }; counts.inc = inc; counts.entry = g.e.j; counts.exit = g.h2.j; counts.dev = g.t2 ? Math.abs(Math.atan2(g.t2[1], g.t2[0])) / D2R : null; }
    }
    counts.n60 = YS.filter((y) => { const g = trace(y, NG); return g && (g.diff === 2 || g.diff === 4); }).length;
    counts.nStraight = YS.filter((y) => { const g = trace(y, NG); return g && g.diff === 3; }).length;
    // right: D against the incidence angle for a 60 degree prism (true indices)
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 360 * k, xlim: [20, 90], ylim: [20, 60], k, xlabel: T.inc, ylabel: T.devD, ticks: { x: [30, 45, 60, 75, 90].map((v) => [v, String(v)]), y: [20, 30, 40, 50, 60].map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    for (const [n, c] of [[NR, 0], [NB, 1]]) { const pts = []; for (let i = 25; i <= 90; i += 0.5) { const dv = deviation2d(i * D2R, Math.PI / 3, n) / D2R; if (!Number.isNaN(dv) && dv < 60) pts.push([i, dv]); } body.push(curve(pts, pl.tf, col[c], 5, k)); }
    const dmin = minDeviation(Math.PI / 3, NG) / D2R;
    body.push('<path d="M' + r1(pl.tf([20, dmin])[0]) + ' ' + r1(pl.tf([20, dmin])[1]) + ' H' + r1(pl.tf([90, dmin])[0]) + '" stroke="' + P.extra + '" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
    body.push(txt(1480, Math.round(pl.tf([20, dmin])[1] / k) - 14, T.mind + ' ' + fmt(o, dmin) + '°', 28, P.extra));
    if (info && info.apex60 && !Number.isNaN(info.devR)) { const [mx, my] = pl.tf([info.inc, deviation2d(info.inc * D2R, Math.PI / 3, NG) / D2R]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(10 * k) + '" fill="' + P.extra + '"/>'); counts.marker = true; }
    body.push(txt(110, 330, T.disp, 28, P.ink), txt(110, 930, T.sun, 32, P.extra));
    body.push(txt(110, 985, info ? T.par : T.adj, 34, info ? P.main : P.ink));
    counts.psi = (psi / D2R) % 60; counts.dmin = dmin;
  }

  function halo() {
    const S = haloSamples(o.seed), prof = haloProfile(o.seed), C = [560 * k, 620 * k], RS = 5.4 * k;   // px per degree
    const nv = Math.floor(1800 * eo(seg(t, 0.4, 12))), fade = 1 - seg(t, 14.5, 16);
    for (const [deg, lab, c] of [[22, T.r22, P.accent], [46, T.r46, P.ink]]) {
      body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(deg * RS) + '" fill="none" stroke="' + c + '" stroke-opacity=".35" stroke-width="' + r1(2.2 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(8 * k) + '"/>');
      body.push(txt(560 + deg * 5.4 * 0.7071 + 8, 620 - deg * 5.4 * 0.7071 - 6, lab, 28, c));
    }
    let shown = 0;
    for (let i = 0, q = 0; i < S.length && q < nv; i++) {
      const d = S[(i * 7) % S.length]; if (!d) continue; q++;
      const L = Math.hypot(d.x, d.y) || 1, x = C[0] + (d.a * RS * d.x) / L, y = C[1] - (d.a * RS * d.y) / L;
      body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1((2.2 + 2 * d.w) * k) + '" fill="' + col[d.c] + '" fill-opacity="' + r1(0.5 * fade * 100) / 100 + '"/>'); shown++;
    }
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(16 * k) + '" fill="' + P.extra + '"/>', txt(560 + 24, 620 + 10, T.sunl, 28, P.extra));
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 340 * k, xlim: [0, 60], ylim: [0, 1.1], k, xlabel: T.angs, ylabel: T.prof, ticks: { x: [0, 20, 40, 60].map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    const mx = Math.max(...prof[0].slice(5), ...prof[1].slice(5), 1e-9);
    for (const c of [0, 1]) body.push(curve(prof[c].map((v, i) => [i + 0.5, Math.min(1.05, v / mx)]).filter((p) => p[0] > 1), pl.tf, col[c], 4.5, k));
    body.push(txt(1180, 330, T.red, 28, P.ink), txt(110, 940, T.sun, 32, P.extra), txt(110, 995, shown + ' ' + T.n, 34, P.main));
    counts.shown = shown; counts.min = S.reduce((m, d) => Math.min(m, d.a), 99); counts.nv = nv;
  }

  function sundogs() {
    const hh = o.h != null ? o.h : 3 + 27 * (0.5 - 0.5 * Math.cos(2 * Math.PI * s)), SC = 10 * k, X0 = 110 * k, Y0 = 880 * k;   // sky window: azimuth -40..40, elevation -5..45
    const sx = (az, el) => [X0 + (40 + az / D2R * Math.cos(el)) * SC, Y0 - (5 + el / D2R) * SC];
    body.push('<rect x="' + r1(X0) + '" y="' + r1(Y0 - 50 * SC) + '" width="' + r1(80 * SC) + '" height="' + r1(50 * SC) + '" rx="' + r1(10 * k) + '" fill="' + P.ink + '" fill-opacity=".03" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2.5 * k) + '"/>');
    const hz = sx(0, 0)[1]; body.push('<rect x="' + r1(X0) + '" y="' + r1(hz) + '" width="' + r1(80 * SC) + '" height="' + r1(Y0 - hz) + '" fill="' + P.ink + '" fill-opacity=".10"/><path d="M' + r1(X0) + ' ' + r1(hz) + ' H' + r1(X0 + 80 * SC) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(2.5 * k) + '"/>');
    const sun = sx(0, hh * D2R), cid = o.uid + 'clip';
    body.push('<clipPath id="' + cid + '"><rect x="' + r1(X0) + '" y="' + r1(Y0 - 50 * SC) + '" width="' + r1(80 * SC) + '" height="' + r1(50 * SC) + '"/></clipPath>');
    body.push('<circle clip-path="url(#' + cid + ')" cx="' + r1(sun[0]) + '" cy="' + r1(sun[1]) + '" r="' + r1(22 * SC * 1) + '" fill="none" stroke="' + P.accent + '" stroke-opacity=".35" stroke-width="' + r1(2.2 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(8 * k) + '"/>');
    const S = plateSamples(hh, o.seed); let shown = 0;
    for (const d of S) { const [x, y] = sx(d.az, d.el); if (x < X0 || x > X0 + 80 * SC || y < Y0 - 50 * SC || y > Y0) continue; shown++; body.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(2.6 * k) + '" fill="' + col[d.c] + '" fill-opacity=".45"/>'); }
    body.push('<circle cx="' + r1(sun[0]) + '" cy="' + r1(sun[1]) + '" r="' + r1(14 * k) + '" fill="' + P.extra + '"/>');
    const cur = dogOffsets(), pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 340 * k, xlim: [0, 32], ylim: [20, 31], k, xlabel: T.el, ylabel: T.azd, ticks: { x: [0, 10, 20, 30].map((v) => [v, String(v)]), y: [20, 25, 30].map((v) => [v, String(v)]) } });
    body.push(pl.axes, curve(cur, pl.tf, P.main, 5, k));
    const off = sundogOffset(hh * D2R, NG, 0.1) / D2R, [mx, my] = pl.tf([hh, off]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(10 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(110, 940, T.plates, 32, P.ink), txt(110, 995, T.elv + ' ' + fmt(o, hh, 0) + '°   ' + T.sd + ' ' + fmt(o, off) + '°', 34, P.extra));
    counts.h = hh; counts.offset = off; counts.shown = shown;
    counts.right = S.filter((d) => d.az > 0 && d.c === 0).map((d) => d.az / D2R); counts.left = S.filter((d) => d.az < 0 && d.c === 0).map((d) => -d.az / D2R);
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'prism': [0.0, 2.0, 4.0, 6.0],
  'halo': [0.5, 3.0, 7.0, 12.0],
  'sundogs': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
