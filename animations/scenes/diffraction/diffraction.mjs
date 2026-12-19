import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// diffraction: far-field (Fraunhofer) diffraction of a plane wave by slits, bench look.
// Clips: single (slit width a swings between 3 and 10 wavelengths: narrower slit, wider pattern), double (slit separation d swings between 6 and 12
// wavelengths, slit width fixed at 2.5: fringes under the single-slit envelope). frame(opts) -> { svg, counts, box, dur }; deterministic; loops.
// Picture: plane wave fronts arrive from the left, a barrier with the slit(s), circular wavelets leaving each slit, a screen at distance L with the
// intensity as a bright strip and as a curve, dotted lines to the minima. Screen position y = L tan(theta); intensity from engine/physics/diffraction.mjs.
// Scale: one wavelength is LAMBDA px on the picture, so the slit really is a / lambda wavelengths wide.
// Options: a, d (override the animated values), style, palette, text, lang, labels, transparent, font.

import { r1, palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { singleSlit, doubleSlit, slitMinima } from '../../engine/physics/diffraction.mjs';

export const DEFAULTS = {
  clip: 'single', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'df', a: null, d: null,
};
const DUR = 12, LAMBDA = 20, SPEED = 100, BARX = 520, SCRX = 1200, YC = 620, HALF = 370;   // px (at 1920): wavelength, wave speed (px/s), barrier x, screen x, axis y, half height of the pattern
const TXT = {
  en: { single: () => ['Diffraction by a single slit', 'A narrower slit spreads the light into a wider pattern'], double: () => ['Diffraction by two slits', 'Fringes of spacing λ/d under the single-slit envelope'], a: 'slit width a', d: 'separation d', env: 'envelope' },
  fi: { single: () => ['Diffraktio yhdessä raossa', 'Kapeampi rako levittää valon leveämpään kuvioon'], double: () => ['Diffraktio kahdessa raossa', 'Vyöhykkeet välillä λ/d yhden raon verhokäyrän alla'], a: 'raon leveys a', d: 'rakojen väli d', env: 'verhokäyrä' },
};
export const CLIPS = { single: { clip: 'single' }, double: { clip: 'double' } };
export const duration = () => DUR;

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const ph = 2 * Math.PI * (o.t / DUR), two = o.clip === 'double';
  const a = o.a != null ? o.a : two ? 2.5 : 6.5 - 3.5 * Math.cos(ph), d = o.d != null ? o.d : two ? 9 - 3 * Math.cos(ph) : 0, lam = 1;
  const lpx = LAMBDA * k, L = (SCRX - BARX) * k, yc = YC * k, half = HALF * k, bx = BARX * k, sx = SCRX * k, ex = Math.floor(0);
  const I = (y) => { const s = Math.sin(Math.atan2(yc - y, L)); return two ? doubleSlit(s, { a, d, lambda: lam }) : singleSlit(s, { a, lambda: lam }); };
  const env = (y) => singleSlit(Math.sin(Math.atan2(yc - y, L)), { a, lambda: lam });
  const slits = two ? [yc - (d * lpx) / 2, yc + (d * lpx) / 2] : [yc], wpx = a * lpx, top = 250 * k, bot = 990 * k;
  const off = (SPEED * k * o.t) % lpx;
  // incoming plane fronts (vertical dashed lines moving right) and outgoing circular wavelets
  const dash = 'stroke-dasharray="' + r1(9 * k) + ' ' + r1(7 * k) + '" stroke-linecap="round"';
  for (let x = bx - off - lpx; x > 150 * k; x -= lpx) body.push('<path d="M' + r1(x) + ' ' + r1(top) + ' V' + r1(bot) + '" stroke="' + P.accent + '" stroke-opacity=".3" stroke-width="' + r1(2 * k) + '" ' + dash + '/>');
  for (const y0 of slits) for (let r = off; r < L; r += lpx) {   // arc of radius r around the slit centre, clipped to the picture and drawn only to the right of the barrier
    const pts = []; for (let q = -80; q <= 80; q += 2) { const th = (q * Math.PI) / 180, px = bx + r * Math.cos(th), py = y0 - r * Math.sin(th); if (py > top && py < bot) pts.push([px, py]); }
    if (pts.length > 1) body.push('<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('') + '" fill="none" stroke="' + P.accent + '" stroke-opacity="' + r1(0.32 * (1 - r / L * 0.5)) + '" stroke-width="' + r1(2 * k) + '"/>');
  }
  // barrier with the slit(s)
  const gaps = slits.map((y0) => [y0 - wpx / 2, y0 + wpx / 2]); let yy = top;
  for (const [g0, g1] of [...gaps, [bot, bot]]) { if (g0 > yy) body.push('<rect x="' + r1(bx - 7 * k) + '" y="' + r1(yy) + '" width="' + r1(14 * k) + '" height="' + r1(g0 - yy) + '" fill="' + P.ink + '" fill-opacity=".85"/>'); yy = g1; }
  // minima of the envelope as dotted guide lines from the slit centre
  for (const s of slitMinima({ a, lambda: lam })) for (const sg of [1, -1]) { const ty = yc - sg * L * Math.tan(Math.asin(s)); if (ty > yc - half && ty < yc + half) body.push('<path d="M' + r1(bx) + ' ' + r1(yc) + ' L' + r1(sx) + ' ' + r1(ty) + '" stroke="' + P.ink + '" stroke-opacity=".22" stroke-width="' + r1(1.8 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(6 * k) + '" stroke-linecap="round"/>'); }
  // screen: bright strip, intensity curve (and the envelope for two slits)
  const ys = Array.from({ length: 2 * half / (3 * k) + 1 }, (_, i) => yc - half + i * 3 * k);
  for (const y of ys) { const v = I(y); if (v > 0.004) body.push('<rect x="' + r1(sx - 16 * k) + '" y="' + r1(y - 1.6 * k) + '" width="' + r1(16 * k) + '" height="' + r1(3.2 * k) + '" fill="' + P.main + '" fill-opacity="' + r1(Math.min(1, v) * 100) / 100 + '"/>'); }
  body.push('<path d="M' + r1(sx) + ' ' + r1(yc - half - 14 * k) + ' V' + r1(yc + half + 14 * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>');
  const Wd = 300 * k, curvePts = ys.map((y) => [sx + 6 * k + Wd * I(y), y]);
  body.push('<path d="M' + r1(sx + 6 * k) + ' ' + r1(ys[0]) + ' ' + curvePts.map((p) => 'L' + r1(p[0]) + ' ' + r1(p[1])).join('') + ' L' + r1(sx + 6 * k) + ' ' + r1(ys[ys.length - 1]) + ' Z" fill="' + P.main + '" fill-opacity=".12" stroke="none"/>');
  body.push('<path d="' + curvePts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('') + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
  if (two) body.push('<path d="' + ys.map((y, i) => (i ? 'L' : 'M') + r1(sx + 6 * k + Wd * env(y)) + ' ' + r1(y)).join('') + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
  const num = (x) => (o.lang === 'fi' ? x.toFixed(1).replace('.', ',') : x.toFixed(1));
  if (o.text) {
    body.push(label(P, o, 1380 * k, 800 * k, T.a + ' = ' + num(a) + ' λ', 40, P.accent));
    if (two) { body.push(label(P, o, 1380 * k, 860 * k, T.d + ' = ' + num(d) + ' λ', 40, P.extra)); body.push(label(P, o, sx + 40 * k, yc - half + 40 * k, T.env, 30, P.ink)); }
  }
  counts.a = a; counts.d = d; counts.zeros = slitMinima({ a, lambda: lam }).length;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: DUR };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'single': [0.0, 2.0, 3.0, 6.0],
  'double': [0.0, 2.0, 3.0, 6.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
