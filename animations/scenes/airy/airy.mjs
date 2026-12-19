import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// airy: far-field diffraction by a circular aperture (Airy pattern) and the Rayleigh resolution limit, bench look.
//   I(s) / I(0) = [2 J1(v) / v]^2,  v = pi D s / lambda,  s = sin(theta); first dark ring at sin(theta) = 1.22 lambda / D.
// Clips: aperture (D swings between 2 and 10 wavelengths: a wider opening gives a smaller pattern; dotted circles are the dark rings),
// resolution (D = 6; two equally bright, mutually incoherent point sources whose separation shrinks from 2.0 to 0.5 times 1.22 lambda / D and back:
// the sum of their two Airy patterns, the dip between the peaks, and the Rayleigh limit where the peak of one lies on the first dark ring of the other).
// Left: the aperture to scale (20 px per wavelength). Middle: the pattern as an image (brightness ~ I^0.4 so the weak rings show). Below: a cut through the centre.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/diffraction.mjs (airy, besselJ1); image: engine/png.mjs.
// Options: D, sep (override the animated values), style, palette, text, lang, labels, transparent, font.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, poly } from '../../engine/plot.mjs';
import { airyV, J1_ZEROS, RAYLEIGH } from '../../engine/physics/diffraction.mjs';
import { pngDataUri, hexRgb } from '../../engine/png.mjs';

export const DEFAULTS = {
  clip: 'aperture', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'ai', D: null, sep: null,
};
const DUR = 12, PXL = 20, SMAX = 0.5, NPIX = 224, GAMMA = 0.4, IX = 700, IY = 250, IS = 560, DRES = 6;
const TXT = {
  en: { aperture: () => ['Circular aperture: the Airy pattern', 'A wider opening gives a smaller bright disc, ringed by weak rings'], resolution: () => ['Resolving two point sources', 'Rayleigh: the peak of one image falls on the first dark ring of the other'],
    D: 'diameter D', ap: 'aperture', pat: 'far field', cut: 'cut through the centre', ring: 'first dark ring 1.22 λ / D', sep: 'separation', unit: 'of 1.22 λ / D', dip: 'dip between peaks', res: 'resolved', lim: 'at the Rayleigh limit', below: 'inside the Rayleigh limit', unres: 'merged: not resolved', note: ['brightness is compressed', 'to show the weak rings'], s1: 'source 1', s2: 'source 2', sum: 'sum' },
  fi: { aperture: () => ['Ympyräaukko: Airyn kuvio', 'Leveämpi aukko antaa pienemmän kirkkaan kiekon ja heikot renkaat'], resolution: () => ['Kahden pistelähteen erottaminen', 'Rayleigh: toisen kuvan huippu osuu toisen ensimmäiselle tummalle renkaalle'],
    D: 'halkaisija D', ap: 'aukko', pat: 'kaukokenttä', cut: 'leikkaus keskipisteen kautta', ring: 'ensimmäinen tumma rengas 1,22 λ / D', sep: 'etäisyys', unit: 'lukuarvosta 1,22 λ / D', dip: 'notko huippujen välissä', res: 'erottuvat', lim: 'Rayleighin rajalla', below: 'Rayleighin rajan sisällä', unres: 'sulautuneet: eivät erotu', note: ['kirkkautta on tasattu,', 'jotta heikot renkaat näkyvät'], s1: 'lähde 1', s2: 'lähde 2', sum: 'summa' },
};
export const CLIPS = { aperture: { clip: 'aperture' }, resolution: { clip: 'resolution' } };
export const duration = () => DUR;
// separation in units of 1.22 lambda / D: 2.0 at u = 1, 0.5 at u = -1, lingering at the Rayleigh value 1.0 (u = 0)
const sepAt = (u) => 1 + (u > 0 ? 1 : 0.5) * Math.sign(u) * u * u;

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const t = ((o.t % DUR) + DUR) % DUR, ph = 2 * Math.PI * (t / DUR), res = o.clip === 'resolution';
  const D = o.D != null ? o.D : res ? DRES : 6 - 4 * Math.cos(ph), sepR = o.sep != null ? o.sep : sepAt(Math.cos(ph));   // separation in units of 1.22 lambda / D
  const s0 = RAYLEIGH / D, half = res ? (sepR * s0) / 2 : 0;   // each source sits at +-half on the sx axis (lambda = 1)
  // lookup table for the radial Airy function at this D (linear interpolation, step 0.01 in v)
  const vmax = Math.PI * D * Math.SQRT2 * (SMAX + half) + 1, dv = 0.01, lut = Float64Array.from({ length: Math.ceil(vmax / dv) + 2 }, (_, i) => airyV(i * dv));
  const f = (s) => { const v = Math.PI * D * Math.abs(s) / dv, i = Math.floor(v), q = v - i; return lut[i] * (1 - q) + lut[i + 1] * q; };
  const field = res ? (sx, sy) => { const a = f(Math.hypot(sx - half, sy)), b = f(Math.hypot(sx + half, sy)); return a + b; } : (sx, sy) => f(Math.hypot(sx, sy));
  // aperture to scale
  const acx = 330 * k, acy = 620 * k, bh = 130 * k, rpx = (D * PXL * k) / 2;
  body.push('<rect x="' + r1(acx - bh) + '" y="' + r1(acy - bh) + '" width="' + r1(2 * bh) + '" height="' + r1(2 * bh) + '" fill="' + P.ink + '" fill-opacity=".85" rx="' + r1(6 * k) + '"/>');
  body.push('<circle cx="' + r1(acx) + '" cy="' + r1(acy) + '" r="' + r1(rpx) + '" fill="' + P.ground + '" stroke="' + P.accent + '" stroke-width="' + r1(3 * k) + '"/>');
  body.push('<path d="M' + r1(acx - rpx) + ' ' + r1(acy + bh + 22 * k) + ' H' + r1(acx + rpx) + '" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>');
  // pattern as an image
  const [r, g, bl] = hexRgb(P.main), rgba = new Uint8Array(NPIX * NPIX * 4);
  for (let j = 0; j < NPIX; j++) for (let i = 0; i < NPIX; i++) {
    const sx = -SMAX + (2 * SMAX * (i + 0.5)) / NPIX, sy = SMAX - (2 * SMAX * (j + 0.5)) / NPIX, v = Math.pow(Math.min(1, field(sx, sy)), GAMMA), q = (j * NPIX + i) * 4;
    rgba[q] = r; rgba[q + 1] = g; rgba[q + 2] = bl; rgba[q + 3] = Math.round(255 * v);
  }
  const sc = IS * k, toX = (s) => IX * k + (sc * (s + SMAX)) / (2 * SMAX), toY = (s) => IY * k + (sc * (SMAX - s)) / (2 * SMAX);
  body.push('<image x="' + r1(IX * k) + '" y="' + r1(IY * k) + '" width="' + r1(sc) + '" height="' + r1(sc) + '" preserveAspectRatio="none" href="' + pngDataUri(NPIX, NPIX, rgba) + '"/>');
  body.push('<rect x="' + r1(IX * k) + '" y="' + r1(IY * k) + '" width="' + r1(sc) + '" height="' + r1(sc) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(3 * k) + '"/>');
  const ringPx = (s) => (sc * s) / (2 * SMAX), dashR = 'stroke-dasharray="' + r1(2 * k) + ' ' + r1(7 * k) + '" stroke-linecap="round"';
  if (!res) for (const j of J1_ZEROS) { const s = (j) / (Math.PI * D); if (s < SMAX) body.push('<circle cx="' + r1(toX(0)) + '" cy="' + r1(toY(0)) + '" r="' + r1(ringPx(s)) + '" fill="none" stroke="' + P.accent + '" stroke-opacity=".6" stroke-width="' + r1(2 * k) + '" ' + dashR + '/>'); }
  else for (const sg of [-1, 1]) body.push('<circle cx="' + r1(toX(sg * half)) + '" cy="' + r1(toY(0)) + '" r="' + r1(ringPx(s0)) + '" fill="none" stroke="' + (sg < 0 ? P.accent : P.extra) + '" stroke-opacity=".65" stroke-width="' + r1(2 * k) + '" ' + dashR + '/>', '<circle cx="' + r1(toX(sg * half)) + '" cy="' + r1(toY(0)) + '" r="' + r1(5 * k) + '" fill="' + (sg < 0 ? P.accent : P.extra) + '"/>');
  // cut along sx through the centre
  const S = Array.from({ length: 281 }, (_, i) => -SMAX + (2 * SMAX * i) / 280), cy0 = (IY + IS + 30) * k, chh = 150 * k, ymax = res ? 1.9 : 1.08;
  const pl = plot(P, o, { x: IX * k, y: cy0, w: sc, h: chh, xlim: [-SMAX, SMAX], ylim: [0, ymax], k });
  body.push(pl.axes);
  let dip = 0, status = '';
  if (res) {
    const one = (c) => (s) => f(s - c), sum = (s) => one(half)(s) + one(-half)(s);
    body.push('<path d="' + poly(S.map((s) => pl.tf([s, one(-half)(s)]))) + '" fill="none" stroke="' + P.accent + '" stroke-opacity=".75" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(7 * k) + '"/>');
    body.push('<path d="' + poly(S.map((s) => pl.tf([s, one(half)(s)]))) + '" fill="none" stroke="' + P.extra + '" stroke-opacity=".85" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(7 * k) + '"/>');
    body.push('<path d="' + poly(S.map((s) => pl.tf([s, sum(s)]))) + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(4.5 * k) + '" stroke-linejoin="round"/>');
    const pk = Math.max(...S.map(sum)), mid = sum(0); dip = Math.max(0, 1 - mid / pk);
    status = dip < 0.005 ? T.unres : Math.abs(sepR - 1) <= 0.04 ? T.lim : sepR > 1 ? T.res : T.below;
  } else {
    body.push('<path d="' + poly(S.map((s) => pl.tf([s, f(s)]))) + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(4.5 * k) + '" stroke-linejoin="round"/>');
    for (const sg of [-1, 1]) { const [px] = pl.tf([sg * s0, 0]); body.push('<path d="M' + r1(px) + ' ' + r1(cy0) + ' V' + r1(cy0 + chh) + '" stroke="' + P.ink + '" stroke-opacity=".3" stroke-width="' + r1(2 * k) + '" ' + dashR + '/>'); }
  }
  const fmt = (x, n = 1) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n));
  if (o.text) {
    body.push(label(P, o, acx - bh, acy - bh - 20 * k, T.ap, 34, P.ink), label(P, o, IX * k, (IY - 12) * k, T.pat, 34, P.ink));
    body.push(label(P, o, acx - bh - 60 * k, acy + bh + 80 * k, T.D + ' = ' + fmt(D) + ' λ', 38, P.accent));
    body.push(label(P, o, IX * k + sc + 40 * k, (IY + IS + 50) * k, T.cut, 26, P.ink));
    if (!res) { body.push(label(P, o, 1360 * k, 440 * k, T.ring, 32, P.accent)); body.push(label(P, o, 1360 * k, 490 * k, '= ' + fmt(RAYLEIGH * 1 / D, 3) + ' (sin θ)', 32, P.accent)); }
    else {
      body.push(label(P, o, 1360 * k, 380 * k, T.s1, 34, P.accent), label(P, o, 1360 * k, 430 * k, T.s2, 34, P.extra));
      body.push(label(P, o, 1360 * k, 520 * k, T.sep + ' = ' + fmt(sepR, 2), 38, P.ink), label(P, o, 1360 * k, 565 * k, T.unit, 28, P.ink));
      body.push(label(P, o, 1360 * k, 650 * k, T.dip + ': ' + Math.round(dip * 100) + ' %', 34, P.main));
      body.push(label(P, o, 1360 * k, 710 * k, status, 44, P.main));
    }
    T.note.forEach((ln, i) => body.push(label(P, o, 1360 * k, (940 + 30 * i) * k, ln, 26, P.ink)));
  }
  counts.D = D; counts.sep = sepR; counts.dip = dip; counts.rings = J1_ZEROS.filter((j) => j / (Math.PI * D) < SMAX).length;
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[o.clip]()), o.clip), counts, box: [0, 0, W, H], dur: DUR };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'aperture': [0.0, 2.0, 3.0, 6.0],
  'resolution': [0.0, 2.0, 3.0, 6.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
