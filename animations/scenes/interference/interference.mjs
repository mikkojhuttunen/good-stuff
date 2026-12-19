import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// interference: clips that use the phase accumulation of the ray tracer (optics/raytrace.mjs + coherence.mjs).
// michelson: one mirror moves a quarter wavelength and the output turns from bright to dark; the curve on the right is
// computed by tracing the interferometer at each mirror position, not from a formula.
// fringes: two plane waves cross at an angle; the screen shows fringes with spacing wl / (2 sin(angle)).
// frame(opts) -> { svg, counts, box, dur }; deterministic. Options: style, palette, text, lang en/fi, labels, transparent, font.
// The wavelength is exaggerated (0.5 units in michelson, 0.05 in fringes) so the effect fits on the screen; say so on slides.
// Idealised beamsplitter: no extra phase shift between its two sides (see phiR in optics/parts.mjs).

import { r1, seg, lerp, eio, eo, palette, style, poly, svgDoc, words, label, glowDot, opticsStyle } from '../../engine/core.mjs';
import { lAxis } from '../../engine/plot.mjs';
import { trace } from '../../engine/physics/optics/raytrace.mjs';
import { plateBeamSplitter, flatMirror, surfacesOf } from '../../engine/physics/optics/parts.mjs';
import { parallel } from '../../engine/physics/optics/rays2d.mjs';
import { fieldAt, intensityLine, fringeSpacing } from '../../engine/physics/optics/coherence.mjs';

export const DEFAULTS = {
  clip: 'michelson', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'if',
  wl: 0.5, speed: 2.4,
  alpha: null,           // fringes: crossing half-angle in radians (null = animated)
};

const TXT = {
  en: {
    michelson: () => ['Interference in a Michelson interferometer', 'Move one mirror by a quarter wavelength and bright turns dark'],
    fringes: () => ['Two beams crossing make fringes', 'Spacing = λ / (2 sin α): a larger angle gives finer fringes'],
  },
  fi: {
    michelson: () => ['Interferenssi Michelsonin interferometrissä', 'Siirrä yhtä peiliä neljänneksen aallonpituudesta, niin kirkas muuttuu tummaksi'],
    fringes: () => ['Kaksi risteävää keilaa tekee interferenssijuovia', 'Väli = λ / (2 sin α): suurempi kulma antaa tiheämmät juovat'],
  },
};
export const CLIPS = { michelson: { clip: 'michelson' }, fringes: { clip: 'fringes' } };
export function duration(o) { o = { ...DEFAULTS, ...o }; return { michelson: 9, fringes: 8 }[o.clip] || 8; }

// ---- physics (exported for tests) ----------------------------------------------------------------

// The interferometer: source from the left, plate beamsplitter at the origin, mirror 1 at x = 3 + d, mirror 2 at y = 3.
export function michelsonParts(d) {
  const bs = plateBeamSplitter({ centre: [0, 0], angle: Math.PI / 4, length: 1.3 }), m1 = flatMirror({ p0: [3 + d, -0.6], p1: [3 + d, 0.6] }), m2 = flatMirror({ p0: [0.6, 3], p1: [-0.6, 3] });
  return { bs, m1, m2 };
}
export function michelsonPaths(d, ys = [0]) {
  const { bs, m1, m2 } = michelsonParts(d);
  return trace(ys.map((y) => ({ o: [-3, y], d: [1, 0] })), surfacesOf([bs, m1, m2]), { extent: 6 });
}
// Intensity at the detector (0, -2.6) when mirror 1 has moved by d: traced and summed coherently. 1 = both arms in phase.
export function michelsonIntensity(d, wl) { return fieldAt(michelsonPaths(d), [0, -2.6], { wl, width: 0.3 }).I; }

// Two plane waves at +-alpha (rays with the right starting phase), the intensity along the screen line x = xs.
export function crossingBeams(alpha, { n = 61, half = 3 } = {}) {
  const plane = (a) => parallel(n, { x0: 0, y0: -half, y1: half, angle: a }).map((r) => ({ ...r, opl0: r.d[0] * r.o[0] + r.d[1] * r.o[1] }));
  return trace([...plane(alpha), ...plane(-alpha)], [], { extent: 9 });
}
export const fringeLine = (paths, wl, xs, y0, y1, n) => intensityLine(paths, [xs, y0], [xs, y1], n, { wl, width: 0.15 });
export { fringeSpacing };

// ---- frame ---------------------------------------------------------------------------------------

const curveCache = new Map();
function michelsonCurve(wl) {
  const key = String(wl); if (curveCache.has(key)) return curveCache.get(key);
  const pts = Array.from({ length: 81 }, (_, i) => [i / 80, michelsonIntensity((wl * i) / 80, wl)]); curveCache.set(key, pts); return pts;
}

function cut(pts, len) {   // polyline cut at arc length len from its start
  const out = [pts[0]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + l <= len) { out.push(b); acc += l; continue; }
    const u = Math.max(0, (len - acc) / l); if (u > 0) out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); break;
  }
  return out;
}
function drawRay(st, P, pts, tf, front, born, k, color, I = 1) {
  const c = cut(pts, front - born); if (c.length < 2 || front <= born) return '';
  const d = poly(c.map(tf)), a = r1((0.3 + 0.7 * Math.min(1, I)) * 100) / 100;
  return (st.glow ? '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-opacity=".12" stroke-width="' + r1(16 * k) + '" stroke-linecap="round"/>' : '') +
    '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-opacity="' + a + '" stroke-width="' + r1(3.5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>';
}

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, t = o.t, T = TXT[o.lang] || TXT.en, body = [];
  let lines = null;
  const counts = { paths: 0 }, front = Math.max(0, o.speed * (t - 0.4));
  if (o.clip === 'michelson') {
    const S = 100 * k, tf = ([x, y]) => [560 * k + S * x, 600 * k - S * y], d = o.wl * eio(seg(t, 2.5, 8));   // mirror 1 moves one wavelength: two fringes
    const { bs, m1, m2 } = michelsonParts(d), paths = michelsonPaths(d, [-0.12, 0, 0.12]);
    const sty = opticsStyle(P, k);
    body.push(bs.draw(tf, sty), m1.draw(tf, { ...sty, stroke: P.ink }), m2.draw(tf, { ...sty, stroke: P.ink }));
    paths.forEach((p) => body.push(drawRay(st, P, p.pts, tf, front, p.born || 0, k, P.main, p.I)));
    counts.paths = paths.length;
    const I = michelsonIntensity(d, o.wl), reach = eo(seg(front, 11, 13)), det = tf([0, -2.6]);
    body.push('<g opacity="' + r1(reach * 100) / 100 + '">' + glowDot(st, P, det[0], det[1], (10 + 24 * I) * k, P.main, 0.25 + 0.75 * I) + '<path d="M' + r1(det[0] - 70 * k) + ' ' + r1(det[1] + 40 * k) + ' h' + r1(140 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/></g>');
    // intensity against mirror position, traced point by point
    const gx = 1180 * k, gy = 330 * k, gw = 560 * k, gh = 380 * k, curve = michelsonCurve(o.wl), g = ([u, v]) => [gx + gw * u, gy + gh * (1 - v)];
    body.push(lAxis(P, o, { x: gx, y: gy, w: gw, h: gh, k, seed: 'mich' }));
    body.push('<path d="' + poly(curve.map(g)) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(5 * k) + '" stroke-linejoin="round"/>');
    const u = d / o.wl, mk = g([u, I]); body.push(glowDot(st, P, mk[0], mk[1], 11 * k, P.main));
    body.push('<path d="M' + r1(mk[0]) + ' ' + r1(mk[1]) + ' V' + r1(gy + gh) + '" stroke="' + P.main + '" stroke-opacity=".4" stroke-width="' + r1(2.5 * k) + '" ' + 'stroke-dasharray="' + r1(8 * k) + ' ' + r1(8 * k) + '"/>');
    if (o.text) body.push(label(P, o, gx - 10 * k, gy - 36 * k, o.lang === 'fi' ? 'kirkkaus' : 'brightness', 32, P.ink), label(P, o, gx + gw / 2 - 150 * k, gy + gh + 54 * k, o.lang === 'fi' ? 'peilin siirtymä (0 … λ)' : 'mirror shift (0 … λ)', 32, P.ink));
    lines = o.labels || T.michelson();
  } else {   // fringes
    const alpha = o.alpha === null ? lerp(0.04, 0.1, eio(seg(t, 1.2, 6.5))) : o.alpha, wl = 0.05, S = 130 * k, tf = ([x, y]) => [120 * k + S * x, 600 * k - S * y];
    const XS = 6.2, paths = crossingBeams(alpha), line = fringeLine(paths, wl, XS, -1.4, 1.4, 180);
    [alpha, -alpha].forEach((a, i) => { for (const y of [-2, -1, 0, 1, 2]) { const p = [[0, y], [XS, y + XS * Math.tan(a)]]; body.push(drawRay(st, P, p, tf, front, 0, k * 0.85, i ? P.extra : P.main)); } });
    const reach = eo(seg(front, XS - 0.6, XS + 0.6)), sx = tf([XS, 0])[0];
    body.push('<g opacity="' + r1(reach * 100) / 100 + '">');
    const mx = Math.max(...line.I, 4);
    line.pts.forEach((q, i) => { const y = tf(q)[1], v = line.I[i] / mx; body.push('<rect x="' + r1(sx + 14 * k) + '" y="' + r1(y - 4 * k) + '" width="' + r1(70 * k) + '" height="' + r1(8.6 * k) + '" fill="' + P.main + '" fill-opacity="' + r1(v * 100) / 100 + '"/>'); });
    body.push('<path d="' + poly(line.pts.map((q, i) => [sx + 120 * k + 150 * k * (line.I[i] / mx), tf(q)[1]])) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/></g>');
    counts.paths = paths.length;
    if (o.text) body.push('<g opacity="' + r1(reach * 100) / 100 + '">' + label(P, o, sx + 14 * k, tf([XS, -1.4])[1] + 56 * k, 'Λ = ' + (Math.round((wl / (2 * Math.sin(alpha))) * 1000) / 1000).toString().replace('.', o.lang === 'fi' ? ',' : '.'), 36, P.accent) + '</g>');
    lines = o.labels || T.fringes();
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, lines), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'michelson': [2.0, 4.445, 5.25, 6.055, 8.0],
  'fringes': [1.5, 3.2, 4.5, 6.6],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
