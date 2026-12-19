import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// rect-aperture: far-field (Fraunhofer) diffraction by a rectangular aperture a x b, bench look.
//   I(sx, sy) / I(0) = sinc^2(pi a sx / lambda) * sinc^2(pi b sy / lambda)      (the two directions separate)
// sx = sin(theta_x), sy = sin(theta_y). Left: the aperture to scale (20 px per wavelength). Middle: the pattern as an image (red, brightness ~ I^0.45 so
// the weak side lobes show), dotted lines where one factor is zero (blue: sx = m lambda / a, orange: sy = m lambda / b). Below and right: the two
// factors as cuts through the centre. A wide direction in the aperture gives a narrow direction in the pattern.
// Clips: width (b = 4 fixed, a swings between 2 and 8 wavelengths), both (a and b swing independently; b twice as fast), square (a = b, both swing
// together: the cross shrinks evenly).
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: sinc from engine/physics/diffraction.mjs; image: engine/png.mjs.
// Options: a, b (override the animated values), style, palette, text, lang, labels, transparent, font.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, poly } from '../../engine/plot.mjs';
import { sinc } from '../../engine/physics/diffraction.mjs';
import { pngDataUri, hexRgb } from '../../engine/png.mjs';

export const DEFAULTS = {
  clip: 'width', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'ra', a: null, b: null,
};
const DUR = 12, PXL = 20, SMAX = 0.5, NPIX = 224, GAMMA = 0.45, IX = 700, IY = 250, IS = 560;   // wavelength in px, half range of sin(theta), image pixels, brightness exponent, image box
const TXT = {
  en: { width: () => ['Rectangular aperture: width a', 'A wider opening gives a narrower pattern in that direction'], both: () => ['Rectangular aperture: a and b vary', 'Each direction of the pattern follows its own side of the opening'], square: () => ['Square aperture, growing and shrinking', 'The cross of the pattern shrinks evenly'],
    a: 'width a', b: 'height b', f: ['I = sinc²(π a sx / λ)', '  × sinc²(π b sy / λ)'], note: ['brightness is compressed', 'to show the weak lobes'], ap: 'aperture', pat: 'far field', cx: 'cut along sx', cy: 'cut along sy' },
  fi: { width: () => ['Suorakulmainen aukko: leveys a', 'Leveämpi aukko antaa kapeamman kuvion samassa suunnassa'], both: () => ['Suorakulmainen aukko: a ja b muuttuvat', 'Kuvion kumpikin suunta seuraa aukon omaa sivua'], square: () => ['Neliöaukko kasvaa ja kutistuu', 'Kuvion risti kutistuu tasaisesti'],
    a: 'leveys a', b: 'korkeus b', f: ['I = sinc²(π a sx / λ)', '  × sinc²(π b sy / λ)'], note: ['kirkkautta on tasattu,', 'jotta heikot huiput näkyvät'], ap: 'aukko', pat: 'kaukokenttä', cx: 'leikkaus sx-suunnassa', cy: 'leikkaus sy-suunnassa' },
};
export const CLIPS = { width: { clip: 'width' }, both: { clip: 'both' }, square: { clip: 'square' } };
export const duration = () => DUR;

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const t = ((o.t % DUR) + DUR) % DUR, ph = 2 * Math.PI * (t / DUR);
  let a = 5 - 3 * Math.cos(ph), b = o.clip === 'width' ? 4 : o.clip === 'both' ? 5 - 3 * Math.cos(2 * ph + 1) : a;
  if (o.a != null) a = o.a; if (o.b != null) b = o.b;
  const fx = (s) => sinc(Math.PI * a * s) ** 2, fy = (s) => sinc(Math.PI * b * s) ** 2;   // lambda = 1
  // aperture to scale
  const acx = 330 * k, acy = 620 * k, half = 130 * k, wpx = a * PXL * k, hpx = b * PXL * k;
  body.push('<rect x="' + r1(acx - half) + '" y="' + r1(acy - half) + '" width="' + r1(2 * half) + '" height="' + r1(2 * half) + '" fill="' + P.ink + '" fill-opacity=".85" rx="' + r1(6 * k) + '"/>');
  body.push('<rect x="' + r1(acx - wpx / 2) + '" y="' + r1(acy - hpx / 2) + '" width="' + r1(wpx) + '" height="' + r1(hpx) + '" fill="' + P.ground + '" stroke="' + P.accent + '" stroke-width="' + r1(3 * k) + '"/>');
  // dimension marks: a below the opening (blue), b to its left (orange)
  body.push('<path d="M' + r1(acx - wpx / 2) + ' ' + r1(acy + half + 22 * k) + ' H' + r1(acx + wpx / 2) + '" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>');
  body.push('<path d="M' + r1(acx - half - 24 * k) + ' ' + r1(acy - hpx / 2) + ' V' + r1(acy + hpx / 2) + '" stroke="' + P.extra + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>');
  // pattern as an image
  const [r, g, bl] = hexRgb(P.main), rgba = new Uint8Array(NPIX * NPIX * 4), X = new Float64Array(NPIX), Y = new Float64Array(NPIX);
  for (let i = 0; i < NPIX; i++) { const s = -SMAX + (2 * SMAX * (i + 0.5)) / NPIX; X[i] = fx(s); Y[i] = fy(-s); }
  for (let j = 0; j < NPIX; j++) for (let i = 0; i < NPIX; i++) { const v = Math.pow(X[i] * Y[j], GAMMA), q = (j * NPIX + i) * 4; rgba[q] = r; rgba[q + 1] = g; rgba[q + 2] = bl; rgba[q + 3] = Math.round(255 * Math.min(1, v)); }
  const sc = IS * k;
  body.push('<image x="' + r1(IX * k) + '" y="' + r1(IY * k) + '" width="' + r1(sc) + '" height="' + r1(sc) + '" preserveAspectRatio="none" href="' + pngDataUri(NPIX, NPIX, rgba) + '"/>');
  body.push('<rect x="' + r1(IX * k) + '" y="' + r1(IY * k) + '" width="' + r1(sc) + '" height="' + r1(sc) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '"/>');
  const toX = (s) => IX * k + (sc * (s + SMAX)) / (2 * SMAX), toY = (s) => IY * k + (sc * (SMAX - s)) / (2 * SMAX);
  // zero lines of each factor
  for (let m = 1; m * (1 / a) < SMAX; m++) for (const sg of [-1, 1]) { const x = toX(sg * m / a); body.push('<path d="M' + r1(x) + ' ' + r1(IY * k) + ' v' + r1(sc) + '" stroke="' + P.accent + '" stroke-opacity=".55" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(7 * k) + '" stroke-linecap="round"/>'); }
  for (let m = 1; m * (1 / b) < SMAX; m++) for (const sg of [-1, 1]) { const y = toY(sg * m / b); body.push('<path d="M' + r1(IX * k) + ' ' + r1(y) + ' h' + r1(sc) + '" stroke="' + P.extra + '" stroke-opacity=".6" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(7 * k) + '" stroke-linecap="round"/>'); }
  // cuts: along sx under the image (blue), along sy right of it (orange)
  const S = Array.from({ length: 281 }, (_, i) => -SMAX + (2 * SMAX * i) / 280), cy0 = (IY + IS + 30) * k, chh = 110 * k;
  const ph1 = plot(P, o, { x: IX * k, y: cy0, w: sc, h: chh, xlim: [-SMAX, SMAX], ylim: [0, 1.08], k });
  body.push(ph1.axes, '<path d="' + poly(S.map((s) => ph1.tf([s, fx(s)]))) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
  const vx0 = (IX + IS + 34) * k, vw = 170 * k;
  body.push('<path d="M' + r1(vx0) + ' ' + r1(IY * k) + ' V' + r1((IY + IS) * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '" stroke-linecap="round"/>');
  body.push('<path d="' + poly(S.map((s) => [vx0 + 4 * k + vw * fy(s), toY(s)])) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>');
  const fmt = (x) => (o.lang === 'fi' ? x.toFixed(1).replace('.', ',') : x.toFixed(1));
  if (o.text) {
    body.push(label(P, o, acx - half, (acy - half - 20 * k) / k * k, T.ap, 34, P.ink));
    body.push(label(P, o, acx - half - 60 * k, acy + half + 80 * k, T.a + ' = ' + fmt(a) + ' λ', 38, P.accent));
    body.push(label(P, o, acx - half - 60 * k, acy + half + 130 * k, T.b + ' = ' + fmt(b) + ' λ', 38, P.extra));
    body.push(label(P, o, IX * k, (IY - 12) * k, T.pat, 34, P.ink));
    body.push(label(P, o, (IX + IS + 34) * k, (IY - 12) * k, T.cy, 24, P.extra));
    body.push(label(P, o, IX * k + sc + 70 * k, (IY + IS + 50) * k, T.cx, 24, P.accent));
    T.f.forEach((ln, i) => body.push(label(P, o, 1500 * k, (520 + 50 * i) * k, ln, 36, P.ink)));
    T.note.forEach((ln, i) => body.push(label(P, o, 1500 * k, (900 + 30 * i) * k, ln, 26, P.ink)));
  }
  counts.a = a; counts.b = b; counts.zerosX = Math.floor((SMAX - 1e-9) * a) * 2; counts.zerosY = Math.floor((SMAX - 1e-9) * b) * 2;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: DUR };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'width': [0.0, 1.5, 3.0, 6.0],
  'both': [0.0, 1.5, 3.0, 6.0],
  'square': [0.0, 1.5, 3.0, 6.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
