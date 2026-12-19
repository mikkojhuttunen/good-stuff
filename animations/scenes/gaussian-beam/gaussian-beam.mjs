import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// gaussian-beam: a Gaussian beam as a teaching figure: how it spreads, how a lens focuses it, when a cavity can hold it.
// Clips: propagation (envelope, Rayleigh range, moving wavefronts with the Gouy phase, intensity profiles),
// focus (a lens does not put the waist at f: the waist moves as the input waist moves), cavity (a two-mirror resonator
// stretched to its stability limit; a traced ray shows the same limit in geometric optics).
// frame(opts) -> { svg, counts, box, dur }; deterministic. Options: style, palette, text, lang en/fi, labels, transparent, font.
// Wavelength is exaggerated (0.4 units) so wavefronts are visible; say so on slides. Formulas: optics/gaussian.mjs.

import { r1, seg, lerp, eio, eo, palette, style, poly, svgDoc, words, label, glowDot, opticsStyle } from '../../engine/core.mjs';
import { beam, through, resonatorMode, stability } from '../../engine/physics/optics/gaussian.mjs';
import { thinLens, system, free, mirror } from '../../engine/physics/optics/rays1d.mjs';
import { sphericalLens, sphericalMirror, surfacesOf } from '../../engine/physics/optics/parts.mjs';
import { trace } from '../../engine/physics/optics/raytrace.mjs';

export const DEFAULTS = {
  clip: 'propagation', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'gb',
  w0: 0.55, wl: 0.4,    // waist radius and wavelength (optical units; wavelength exaggerated)
  c: 2,                 // wavefront speed, units per second (about 330 px/s)
  R: 3,                 // cavity mirror radius
};
const LENS = { x: 0, R1: 3.05, R2: -3.05, d: 0.65, ap: 1.2, n: 1.5 };

const TXT = {
  en: {
    propagation: () => ['A Gaussian beam spreads, and its wavefronts bend', 'Flat at the waist, widest curvature at the Rayleigh range zR, then straight again'],
    focus: () => ['A lens does not put the waist at f', 'The new waist sits near f only when the beam arrives wide; a small input waist moves it'],
    cavity: (o) => o.unstable ? ['Past L = 2R no beam fits between the mirrors', 'The ray walks out of the cavity: unstable'] : ['A stable cavity traps a Gaussian mode', 'Stable when 0 ≤ g1 g2 ≤ 1, with g = 1 − L / R; the mode swells at the mirrors near the limit'],
  },
  fi: {
    propagation: () => ['Gaussin keila leviää ja aaltorintamat kaareutuvat', 'Vyöhykkeellä tasainen, Rayleigh-etäisyydellä zR kaarevin, kaukana taas suora'],
    focus: () => ['Linssi ei aseta vyötä polttopisteeseen f', 'Uusi vyö on lähellä pistettä f vain, kun keila saapuu leveänä; pieni vyö siirtää sitä'],
    cavity: (o) => o.unstable ? ['Kun L > 2R, peilien väliin ei mahdu keilaa', 'Säde kulkee ulos resonaattorista: epästabiili'] : ['Stabiili resonaattori pitää Gaussin modin', 'Stabiili kun 0 ≤ g1 g2 ≤ 1, missä g = 1 − L / R; modi levenee peileillä lähellä rajaa'],
  },
};
export const CLIPS = { propagation: { clip: 'propagation' }, focus: { clip: 'focus' }, cavity: { clip: 'cavity' } };
export function duration(o) {
  o = { ...DEFAULTS, ...o };
  return { propagation: 20 * o.wl / o.c, focus: 9, cavity: 9 }[o.clip] || 8;    // propagation loops: 20 wavelengths of motion
}

// z of the wavefront with phase 2 pi n + wt at radius r (bisection); phase = k z + k r^2 / (2 R(z)) - gouy.
function wavefrontZ(b, r, Phi) {
  const k = (2 * Math.PI) / b.wl, g = (z) => { const u = z - b.z0; return k * z + (k * r * r * u) / (2 * (u * u + b.zR * b.zR)) - Math.atan(u / b.zR) - Phi; };
  let lo = (Phi - 2) / k - 1.5, hi = (Phi + 2) / k + 1.5;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
const dashed = (k, a = 12, g = 10) => 'stroke-dasharray="' + r1(a * k) + ' ' + r1(g * k) + '"';

function envelopePaths(P, b, tf, xa, xb, k, color, op = 1) {
  const up = [], dn = [];
  for (let i = 0; i <= 120; i++) { const z = xa + ((xb - xa) * i) / 120, w = b.w(z); up.push(tf([z, w])); dn.push(tf([z, -w])); }
  const d = (pts) => '<path d="' + poly(pts) + '" fill="none" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>';
  return d(up) + d(dn);
}
function fillPath(P, b, tf, xa, xb, color, op) {
  const up = [], dn = [];
  for (let i = 0; i <= 120; i++) { const z = xa + ((xb - xa) * i) / 120, w = b.w(z); up.push(tf([z, w])); dn.push(tf([z, -w])); }
  return '<path d="' + poly([...up, ...dn.reverse()]) + 'Z" fill="' + color + '" fill-opacity="' + op + '"/>';
}
function profile(P, b, tf, z, amp, k, color) {
  const w = b.w(z), pts = [];
  for (let i = -40; i <= 40; i++) { const r = (1.7 * w * i) / 40; pts.push(tf([z + amp * b.intensity(r, z) / b.intensity(0, b.z0) * 1, r])); }
  return '<path d="' + poly(pts) + '" fill="none" stroke="' + color + '" stroke-width="' + r1(3.5 * k) + '" stroke-linecap="round"/>';
}

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, t = o.t;
  const T = TXT[o.lang] || TXT.en, body = [], counts = { beams: 1, wavefronts: 0 };
  let lines = null;
  const fmt = (v) => (o.lang === 'fi' ? String(v).replace('.', ',') : String(v));

  if (o.clip === 'propagation') {
    const S = 150 * k, tf = ([x, y]) => [W / 2 + S * x, H / 2 + (o.text ? 70 : 20) * k - S * y], b = beam({ w0: o.w0, wl: o.wl }), xa = -5, xb = 5;
    body.push(fillPath(P, b, tf, xa, xb, P.accent, 0.08));
    const Phi = (2 * Math.PI * o.c * t) / o.wl;                     // phase advance; the clip lasts a whole number of cycles
    let n = 0;
    const kk = (2 * Math.PI) / o.wl;
    for (let m = Math.floor((kk * (xa - 1) - Phi) / (2 * Math.PI)); m <= Math.ceil((kk * (xb + 1) - Phi) / (2 * Math.PI)); m++) {   // wavefronts that can be in view
      const pts = [];
      for (let i = -24; i <= 24; i++) { const r = (1.35 * i) / 24 * b.w(0) * 2.2; const z = wavefrontZ(b, r, 2 * Math.PI * m + Phi); if (z < xa || z > xb || Math.abs(r) > 1.25 * b.w(z)) continue; pts.push(tf([z, r])); }
      if (pts.length > 2) { body.push('<path d="' + poly(pts) + '" fill="none" stroke="' + P.main + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '" stroke-linecap="round"/>'); n++; }
    }
    counts.wavefronts = n;
    const th = b.divergence, a0 = tf([xa, -th * (xa - b.z0)]), a1 = tf([xb, th * (xb - b.z0)]), c0 = tf([xa, th * (xa - b.z0)]), c1 = tf([xb, -th * (xb - b.z0)]);
    body.push('<path d="M' + r1(a0[0]) + ' ' + r1(a0[1]) + ' L' + r1(a1[0]) + ' ' + r1(a1[1]) + ' M' + r1(c0[0]) + ' ' + r1(c0[1]) + ' L' + r1(c1[0]) + ' ' + r1(c1[1]) + '" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + r1(2.5 * k) + '" ' + dashed(k) + '/>');
    body.push(envelopePaths(P, b, tf, xa, xb, k, P.ink, 0.9));
    for (const z of [-b.zR * 1.9, 0, b.zR * 1.9].map((v) => Math.round(v * 10) / 10)) body.push(profile(P, b, tf, z, 0.75, k, P.accent));
    for (const z of [-b.zR, b.zR]) { const q = tf([z, b.w(z)]), q2 = tf([z, -b.w(z)]); body.push(glowDot(st, P, q[0], q[1], 8 * k, P.accent), glowDot(st, P, q2[0], q2[1], 8 * k, P.accent)); }
    const w0p = tf([0, b.w0]), w0m = tf([0, -b.w0]);
    body.push(glowDot(st, P, w0p[0], w0p[1], 8 * k, P.extra), glowDot(st, P, w0m[0], w0m[1], 8 * k, P.extra));
    if (o.text) {
      const zr = tf([b.zR, b.w(b.zR)]);
      body.push(label(P, o, w0p[0] + 14 * k, w0p[1] - 20 * k, 'w0', 32, P.extra), label(P, o, zr[0] + 12 * k, zr[1] - 20 * k, o.lang === 'fi' ? 'zR  (√2 w0)' : 'zR  (√2 w0)', 32, P.accent));
      const th0 = tf([xb - 0.5, th * (xb - 0.5) + 0.12]); body.push(label(P, o, th0[0] - 150 * k, th0[1] - 8 * k, 'θ = λ / (π w0)', 30, P.ink));
    }
    lines = o.labels || T.propagation();
  } else if (o.clip === 'focus') {
    const lens = sphericalLens(LENS), f = lens.f, S = 140 * k, tf = ([x, y]) => [780 * k + S * x, H / 2 + (o.text ? 70 : 20) * k - S * y];
    const s = lerp(4, 0.6, eio(seg(t, 1, 6.5))), b1 = beam({ w0: 0.5, wl: o.wl, z0: -s }), out = through(b1, thinLens(f), 0), b2 = beam({ w0: out.w0, wl: o.wl, z0: out.zToWaist });
    body.push(fillPath(P, b1, tf, -5.2, 0, P.main, 0.1), fillPath(P, b2, tf, 0, 6.5, P.main, 0.1));
    body.push('<path d="M' + r1(tf([-5.2, 0])[0]) + ' ' + r1(tf([0, 0])[1]) + ' H' + r1(tf([6.5, 0])[0]) + '" stroke="' + P.ink + '" stroke-opacity=".25" stroke-width="' + r1(2 * k) + '" ' + dashed(k, 14, 12) + '/>');
    body.push(envelopePaths(P, b1, tf, -5.2, 0, k, P.main), envelopePaths(P, b2, tf, 0, 6.5, k, P.main));
    body.push(lens.draw(tf, opticsStyle(P, k)));
    const fp = tf([f, 0]); body.push('<path d="M' + r1(fp[0]) + ' ' + r1(fp[1] - 34 * k) + ' v' + r1(68 * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '"/>');
    const wi = tf([-s, 0]), wo = tf([out.zToWaist, 0]);
    body.push(glowDot(st, P, wi[0], wi[1], 9 * k, P.extra), glowDot(st, P, wo[0], wo[1], 9 * k, P.accent));
    if (o.text) body.push(label(P, o, fp[0] - 8 * k, fp[1] + 72 * k, 'f', 36, P.ink), label(P, o, wi[0] - 60 * k, wi[1] + 66 * k, o.lang === 'fi' ? 'tulovyö' : 'input waist', 30, P.extra), label(P, o, wo[0] - 40 * k, wo[1] - 70 * k, o.lang === 'fi' ? 'uusi vyö' : 'new waist', 30, P.accent));
    counts.beams = 2; lines = o.labels || T.focus();
  } else {   // cavity
    const R = o.R, ap = 1.5, S = 195 * k, tf = ([x, y]) => [W / 2 + S * x, H / 2 + (o.text ? 90 : 30) * k - S * y];
    const L = lerp(0.8, 6.3, eio(seg(t, 0.8, 7))), g = 1 - L / R, unstable = L >= 2 * R - 1e-9, stab = stability(R, R, L);
    const left = sphericalMirror({ x: -L / 2, R, ap, light: 'right' }), right = sphericalMirror({ x: L / 2, R, ap, light: 'left' });
    const M = system(free(L / 2), mirror(R), free(L), mirror(R), free(L / 2)), mode = resonatorMode(M, o.wl);
    if (mode) {
      const b = beam({ w0: Math.sqrt((mode.q.im * o.wl) / Math.PI), wl: o.wl, z0: 0 }), over = b.w(L / 2) > 0.92 * ap, col = over ? P.extra : P.main;
      body.push(fillPath(P, b, tf, -L / 2, L / 2, col, 0.1), envelopePaths(P, b, tf, -L / 2, L / 2, k, col));
      const q = tf([0, b.w0]), q2 = tf([0, -b.w0]); body.push(glowDot(st, P, q[0], q[1], 8 * k, P.accent), glowDot(st, P, q2[0], q2[1], 8 * k, P.accent));
    }
    body.push(left.draw(tf, opticsStyle(P, k)), right.draw(tf, opticsStyle(P, k)));
    const paths = trace([{ o: [-L / 2 + 0.3, 0.12], d: [Math.cos(0.01), Math.sin(0.01)] }], surfacesOf([left, right]), { maxHits: 8, extent: 1.2 });
    body.push('<path d="' + poly(paths[0].pts.map(tf)) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(2.5 * k) + '" stroke-linejoin="round"/>');
    if (o.text) body.push(label(P, o, W / 2 - 230 * k, H - 90 * k, 'g1 g2 = ' + fmt(Math.round(stab.g1 * stab.g2 * 100) / 100) + (unstable ? (o.lang === 'fi' ? '   epästabiili' : '   unstable') : ''), 38, unstable ? P.extra : P.accent));
    counts.beams = mode ? 1 : 0; lines = o.labels || T.cavity({ unstable });
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, lines), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'propagation': [0.0, 0.25, 0.5, 0.75],
  'focus': [1.0, 3.0, 4.5, 6.6],
  'cavity': [0.8, 3.4, 5.7, 7.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
