import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// lens-focusing: ray-optics clips built on engine/physics/optics (real ray tracing, so what you see is what the optics does).
// Clips: focus (parallel rays meet at the focal point), aberration (rays far from the axis focus too early),
// hg0 / hg1 / hg2 (Hermite-Gaussian beams through a lens: higher modes focus to wider spots),
// hg-compare (the three stacked), splitter (cube beamsplitter shares a beam).
// frame(opts) -> { svg, counts, box, dur }; deterministic. Same options as the other topics: style, palette, text,
// lang en/fi, labels, transparent, font.
//
// Teaching simplifications (say so on slides): the wavelength of the HG beams is exaggerated so the focus is visible,
// and rays are drawn as a light front that travels at a calm speed. Optics are exact geometric optics.

import { r1, clamp01, seg, lerp, eio, eo, esc, palette, style, poly, svgDoc, words, label, fontFamily, opticsStyle } from '../../engine/core.mjs';
import { trace, crossing } from '../../engine/physics/optics/raytrace.mjs';
import { sphericalLens, cubeBeamSplitter, screen, surfacesOf } from '../../engine/physics/optics/parts.mjs';
import { parallel } from '../../engine/physics/optics/rays2d.mjs';
import { fieldRays2d, hg1, hgTheory } from '../../engine/physics/optics/beams.mjs';
import { thickLens, backFocalDistance } from '../../engine/physics/optics/rays1d.mjs';

export const DEFAULTS = {
  clip: 'focus', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'lf',
  m: 0,                 // HG order for the hg clips
  w0: 0.3, wl: 0.03,    // HG beam waist and (exaggerated) wavelength, optical units
  speed: 2.4,           // light front speed, optical units per second (about 400 px/s at 1920 px)
};

// The lens used everywhere: biconvex, f about 3 units, aperture 1.2.
const LENS = { x: 0, R1: 3.05, R2: -3.05, d: 0.65, ap: 1.2, n: 1.5 };
const X0 = -4;   // where beams start

const TXT = {
  en: {
    focus: () => ['A lens bends every ray toward one point', 'Parallel rays meet at the focal point, a distance f behind the lens'],
    aberration: () => ['Rays far from the axis focus too early', 'Spherical aberration: a real lens is not perfect'],
    hg: (o) => ['Hermite-Gaussian mode HG' + o.m, o.m === 0 ? 'The Gaussian beam focuses to the smallest spot (M² = 1)' : 'Higher mode, wider spot at the focus (M² = ' + (2 * o.m + 1) + ')'],
    compare: () => ['Higher modes focus to wider spots', 'HG0, HG1, HG2 through the same lens (wavelength exaggerated)'],
    splitter: () => ['A beamsplitter shares the light', 'Half goes straight on, half turns 90°'],
  },
  fi: {
    focus: () => ['Linssi taivuttaa jokaisen säteen samaan pisteeseen', 'Yhdensuuntaiset säteet kohtaavat polttopisteessä, etäisyydellä f linssistä'],
    aberration: () => ['Kauempana akselista säteet fokusoituvat liian aikaisin', 'Pallopoikkeama: oikea linssi ei ole täydellinen'],
    hg: (o) => ['Hermite-Gaussin modi HG' + o.m, o.m === 0 ? 'Gaussin keila fokusoituu pienimpään pisteeseen (M² = 1)' : 'Korkeampi modi, leveämpi piste polttopisteessä (M² = ' + (2 * o.m + 1) + ')'],
    compare: () => ['Korkeammat modit fokusoituvat leveämmiksi pisteiksi', 'HG0, HG1, HG2 saman linssin läpi (aallonpituus liioiteltu)'],
    splitter: () => ['Säteenjakaja jakaa valon', 'Puolet jatkaa suoraan, puolet kääntyy 90°'],
  },
};

export const CLIPS = {
  focus: { clip: 'focus' },
  aberration: { clip: 'aberration' },
  hg0: { clip: 'hg', m: 0 },
  hg1: { clip: 'hg', m: 1 },
  hg2: { clip: 'hg', m: 2 },
  'hg-compare': { clip: 'hg-compare' },
  splitter: { clip: 'splitter' },
};

export function duration(o) {
  o = { ...DEFAULTS, ...o };
  return { focus: 7, aberration: 8, hg: 7, 'hg-compare': 8, splitter: 7 }[o.clip] || 7;
}

// ---- drawing helpers -----------------------------------------------------------------------------

// Polyline cut at arc length len (path starts at length born).
function cut(path, len) {
  const pts = path.pts, out = [pts[0]]; let acc = path.born || 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], seglen = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + seglen <= len) { out.push(b); acc += seglen; continue; }
    const u = Math.max(0, (len - acc) / seglen); if (u > 0) out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
    return { pts: out, head: out.at(-1), done: false };
  }
  return { pts: out, head: out.at(-1), done: true };
}

function rays(st, P, paths, tf, front, k, { color, width = 4, op = 1 } = {}) {
  let s = '';
  for (const p of paths) {
    const c = cut(p, front); if (c.pts.length < 2 || front <= (p.born || 0)) continue;
    const d = poly(c.pts.map(tf)), a = r1(Math.min(1, 0.3 + 0.7 * p.I) * op * 100) / 100, col = color || P.main;
    if (st.glow) s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-opacity="' + r1(0.1 * a * 10) / 10 + '" stroke-width="' + r1(width * 4.5 * k) + '" stroke-linecap="round"/>';
    s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-opacity="' + a + '" stroke-width="' + r1(width * k) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  return s;
}

function dot(P, x, y, r, color, op = 1) {
  return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r * 3) + '" fill="' + color + '" fill-opacity="' + r1(0.14 * op * 100) / 100 + '"/><circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="' + color + '" fill-opacity="' + r1(op * 100) / 100 + '"/>';
}

function axis(P, tf, x0, x1, k) { const a = tf([x0, 0]), b = tf([x1, 0]); return '<path d="M' + r1(a[0]) + ' ' + r1(a[1]) + ' H' + r1(b[0]) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(14 * k) + ' ' + r1(12 * k) + '"/>'; }

const partStyle = opticsStyle;
const focusX = (lens) => LENS.d / 2 + backFocalDistance(thickLens({ R1: LENS.R1, R2: LENS.R2, d: LENS.d, n: LENS.n }));

// Envelope +-2 sigma of an HG beam through the lens (thin-lens approximation), dashed.
function envelope(P, tf, sigma0, sigTh, f, xs, k) {
  const up = [], down = [];
  for (const x of xs) {
    const s = x <= 0 ? Math.hypot(sigma0, sigTh * (x - X0)) : Math.hypot(sigTh * f, (sigma0 / f) * (x - f));
    up.push(tf([x, 2 * s])); down.push(tf([x, -2 * s]));
  }
  const a = (pts) => '<path d="' + poly(pts) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".4" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(12 * k) + ' ' + r1(10 * k) + '" stroke-linecap="round"/>';
  return a(up) + a(down);
}

// One HG panel: rays through the lens, envelope, focal spot marker. Returns svg and the rms focal spot size.
function hgPanel(o, P, st, tf, k, m, front) {
  const lens = sphericalLens(LENS), th = hgTheory(m, o.w0, o.wl), xf = focusX(lens);
  const bundle = fieldRays2d(hg1(m, o.w0), { wl: o.wl, nRays: 36, half: 3, x0: X0 });
  const paths = trace(bundle, surfacesOf([lens]), { extent: 4 });
  const xs = Array.from({ length: 81 }, (_, i) => X0 + (i * (xf + 1.5 - X0)) / 80);
  let s = axis(P, tf, X0, xf + 1.5, k) + envelope(P, tf, th.sigma, th.sigmaTh ?? th.sigmaTheta, lens.f, xs, k).replace(/stroke-opacity="\.4"/g, 'stroke-opacity="' + r1(0.4 * eo(seg(front, 0.5, 3)) * 100) / 100 + '"');
  s += lens.draw(tf, partStyle(P, k)) + rays(st, P, paths, tf, front, k, { width: 2.4, op: 0.7 });
  const reach = eo(seg(front, xf - X0 + 0.5, xf - X0 + 1.2)), size = th.sigmaTheta * lens.f;
  if (reach > 0) { const c = tf([xf, 0]), a = tf([xf, 2 * size]), b = tf([xf, -2 * size]);
    s += '<path d="M' + r1(a[0]) + ' ' + r1(a[1]) + ' V' + r1(b[1]) + '" stroke="' + P.accent + '" stroke-opacity="' + r1(reach * 100) / 100 + '" stroke-width="' + r1(6 * k) + '" stroke-linecap="round"/>' + dot(P, c[0], c[1], 7 * k, P.accent, reach); }
  return { svg: s, size };
}

// ---- frame ---------------------------------------------------------------------------------------

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, t = o.t;
  const T = TXT[o.lang] || TXT.en, S = 165 * k, ox = 730 * k, cy = H / 2 + (o.text ? 70 * k : 0), tf = ([x, y]) => [ox + S * x, cy - S * y];
  const front = Math.max(0, o.speed * (t - 0.4)), counts = { rays: 0, parts: 0 }, body = [];
  let lines = null, wordsOp = 1;

  if (o.clip === 'focus') {
    const lens = sphericalLens(LENS), xf = focusX(lens), r = parallel(9, { x0: X0, y0: -0.95, y1: 0.95 });
    const paths = trace(r, surfacesOf([lens]), { extent: 4.5 });
    body.push(axis(P, tf, X0, xf + 2, k), lens.draw(tf, partStyle(P, k)), rays(st, P, paths, tf, front, k));
    const reach = eo(seg(front, xf - X0 - 0.2, xf - X0 + 0.5)), c = tf([xf, 0]), l0 = tf([0, -1.55]), l1 = tf([xf, -1.55]);
    body.push(dot(P, c[0], c[1], 9 * k, P.accent, reach));
    body.push('<g opacity="' + r1(reach * 100) / 100 + '"><path d="M' + r1(l0[0]) + ' ' + r1(l0[1]) + ' H' + r1(l1[0]) + '" stroke="' + P.accent + '" stroke-width="' + r1(3 * k) + '"/><path d="M' + r1(l0[0]) + ' ' + r1(l0[1] - 12 * k) + ' v' + r1(24 * k) + ' M' + r1(l1[0]) + ' ' + r1(l1[1] - 12 * k) + ' v' + r1(24 * k) + '" stroke="' + P.accent + '" stroke-width="' + r1(3 * k) + '"/></g>');
    if (o.text) body.push('<g opacity="' + r1(reach * 100) / 100 + '">' + label(P, o, (l0[0] + l1[0]) / 2 - 8 * k, l0[1] + 48 * k, 'f', 46) + '</g>');
    counts.rays = paths.length; counts.parts = 1; lines = o.labels || T.focus();
  } else if (o.clip === 'aberration') {
    const lens = sphericalLens(LENS), xf = focusX(lens), hmax = lerp(0.15, 1.15, eio(seg(t, 1.2, 5.2)));
    const ys = [-1, -0.67, -0.33, 0, 0.33, 0.67, 1].map((u) => u * hmax), paths = trace(ys.map((y) => ({ o: [X0, y], d: [1, 0], I: 1 })), surfacesOf([lens]), { extent: 4.5 });
    body.push(axis(P, tf, X0, xf + 2, k), lens.draw(tf, partStyle(P, k)), rays(st, P, paths, tf, 99, k));
    const px = tf([xf, 0]); body.push('<path d="M' + r1(px[0]) + ' ' + r1(px[1] - 34 * k) + ' v' + r1(68 * k) + '" stroke="' + P.ink + '" stroke-opacity=".55" stroke-width="' + r1(3 * k) + '"/>');
    const cx = paths.filter((p) => Math.abs(p.pts[0][1]) > 1e-9).map((p) => crossing(p, 1, 0)).filter(Boolean);
    for (const c of cx) { const q = tf(c); body.push(dot(P, q[0], q[1], 7 * k, P.accent, 0.95)); }
    if (o.text) body.push(label(P, o, px[0] - 60 * k, px[1] + 78 * k, o.lang === 'fi' ? 'paraksiaalinen polttopiste' : 'paraxial focus', 30, P.ink));
    counts.rays = paths.length; counts.parts = 1; lines = o.labels || T.aberration();
  } else if (o.clip === 'hg') {
    const r = hgPanel(o, P, st, tf, k, o.m, front);
    body.push(r.svg); counts.rays = 36; counts.parts = 1; lines = o.labels || T.hg(o);
  } else if (o.clip === 'hg-compare') {
    const S2 = 88 * k;
    [0, 1, 2].forEach((m, i) => {
      const y0 = (410 + 250 * i) * k, tf2 = ([x, y]) => [960 * k + S2 * x, y0 - S2 * y], f = Math.max(0, o.speed * (t - 0.4 - 0.5 * i));
      body.push(hgPanel(o, P, st, tf2, k * 0.7, m, f).svg);
      if (o.text) body.push(label(P, o, 390 * k, y0 + 12 * k, 'HG' + m, 40));
    });
    counts.rays = 108; counts.parts = 3; lines = o.labels || T.compare();
  } else {   // splitter
    const cube = cubeBeamSplitter({ centre: [0, 0], size: 1.3, n: 1.5, R: 0.5, T: 0.5 }), sr = screen({ p0: [3.6, -1.1], p1: [3.6, 1.1] }), su = screen({ p0: [-1.1, 3.0], p1: [1.1, 3.0] });
    const tf3 = ([x, y]) => [ox + 150 * k + S * x * 0.9, H / 2 + 200 * k - S * y * 0.9];
    const r = [-0.3, 0, 0.3].map((y) => ({ o: [-3.4, y], d: [1, 0], I: 1 })), paths = trace(r, surfacesOf([cube, sr, su]), { extent: 1 });
    body.push(cube.draw(tf3, partStyle(P, k)), sr.draw(tf3, { stroke: P.ink, width: 5 * k }), su.draw(tf3, { stroke: P.ink, width: 5 * k }));
    body.push(rays(st, P, paths.filter((p) => p.born === 0), tf3, front, k), rays(st, P, paths.filter((p) => p.born > 0), tf3, front, k, { color: P.extra }));
    for (const p of paths) { const c = cut(p, front); if (c.done && p.end === 'absorbed') { const q = tf3(p.pts.at(-1)); body.push(dot(P, q[0], q[1], 10 * k, p.born > 0 ? P.extra : P.accent, 0.35 + 0.65 * p.I * 1.2)); } }
    counts.rays = paths.length; counts.parts = 3; lines = o.labels || T.splitter();
  }
  const svg = svgDoc(P, o, body.join('') + words(P, o, lines, wordsOp), o.clip + (o.clip === 'hg' ? ' m=' + o.m : ''));
  return { svg, counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'focus': [1.0, 2.3, 3.1, 4.5],
  'aberration': [1.0, 2.6, 3.6, 5.3],
  'hg0': [1.5, 2.4, 3.3, 4.7],
  'hg1': [1.5, 2.4, 3.3, 4.7],
  'hg2': [1.5, 2.4, 3.3, 4.7],
  'hg-compare': [1.8, 2.8, 3.8, 5.4],
  'splitter': [1.0, 1.9, 2.6, 4.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
