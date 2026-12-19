import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// fogbow: the exact (Lorenz-Mie) scattering of sunlight by water drops, and what it does to the rainbow. Bench look. Three clips (16 s each).
//   compare  Green light, drop radius sweeping 100 -> 5 micrometres. Mie (solid) against the Airy approximation (dashed) near the primary bow, against the angle from the antisolar point. For large drops they
//            agree: the Airy theory is the rainbow. Below about 20 micrometres the bow moves inwards, broadens and the Airy shape fails.
//   colors   The bow in colour, white sun-disc smeared, for the same radii. 100 micrometres: the rainbow with pure colours; 20 micrometres: a pale, wide bow; 10 and below: the fogbow, nearly white
//            with a red rim outside and a blue-ish one inside, because the colour fringes of the wavelengths overlap.
//   phase    The whole scattering pattern (log scale) against the scattering angle for green light: the strong forward diffraction peak, the primary (138 degrees) and secondary (129 degrees) bows as small bumps,
//            the glory at 180 degrees (looking back at the antisolar point), and the fine ripple structure of the exact solution. Radius sweeps 50 -> 5 micrometres.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/mie.mjs (exact) and raindrop.mjs (Airy, water index).
// Options: a (drop radius in micrometres), disc (sun disc width in degrees, colors clip), style, palette, text, lang, labels, transparent, font.

import { r1, seg, eo, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { waterIndex, airyIntensity, rainbowAngle } from '../../engine/physics/optics/raindrop.mjs';
import { mieCoefficients, intensity, efficiencies } from '../../engine/physics/optics/mie.mjs';
import { spectrumHex } from '../rainbow/rainbow.mjs';

export const DEFAULTS = { clip: 'compare', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'fb', a: null, disc: 0.53 };
const DURS = { compare: 16, colors: 16, phase: 16 }, NG = waterIndex(0.55), WLG = 0.55;
const TXT = {
  en: {
    compare: () => ['Exact scattering against the Airy rainbow', 'For large drops the Airy shape is the rainbow; for small drops the bow moves in and broadens'],
    colors: () => ['From rainbow to fogbow', 'Smaller drops: the bow broadens, the colours overlap and the bow turns white'],
    phase: () => ['The whole scattering pattern of a water drop', 'Forward diffraction peak, the bows and the glory; green light, log scale'],
    rad: 'drop radius', mic: 'µm', xp: 'size parameter x', mie: 'exact (Mie)', airy: 'Airy theory', angs: 'angle from the antisolar point (degrees)', rel: 'brightness (relative)',
    prim: 'primary bow', sec: 'secondary bow', glory: 'glory', fwd: 'forward diffraction', scat: 'scattering angle (degrees)', logi: 'log brightness', sundisc: 'sun disc 0.53° smears the fringes – brightness scaled to the maximum',
    red: 'red', blue: 'blue', fog: 'fogbow', rbw: 'rainbow', edge: 'edge of the primary bow',
  },
  fi: {
    compare: () => ['Tarkka sironta ja Airyn sateenkaari', 'Suurilla pisaroilla Airyn muoto on sateenkaari; pienillä kaari siirtyy sisäänpäin ja leviää'],
    colors: () => ['Sateenkaaresta sumukaareen', 'Pienemmät pisarat: kaari leviää, värit limittyvät ja kaari muuttuu valkoiseksi'],
    phase: () => ['Vesipisaran koko sirontakuvio', 'Etuoikuinen diffraktiohuippu, kaaret ja glory; vihreä valo, logaritminen asteikko'],
    rad: 'pisaran säde', mic: 'µm', xp: 'kokoparametri x', mie: 'tarkka (Mie)', airy: 'Airyn teoria', angs: 'kulma vastapisteestä (astetta)', rel: 'kirkkaus (suhteellinen)',
    prim: 'ensisijainen kaari', sec: 'toissijainen kaari', glory: 'glory', fwd: 'etusironta', scat: 'sirontakulma (astetta)', logi: 'kirkkaus (logaritminen)', sundisc: 'auringon kiekko 0,53° sumentaa juovat – kirkkaus skaalattu maksimiin',
    red: 'punainen', blue: 'sininen', fog: 'sumukaari', rbw: 'sateenkaari', edge: 'ensisijaisen kaaren reuna',
  },
};
export const CLIPS = { compare: { clip: 'compare' }, colors: { clip: 'colors' }, phase: { clip: 'phase' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'compare'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const xOf = (aUm, wlUm) => 2 * Math.PI * aUm / wlUm;
// Mie intensity at the bow angle theta (degrees from the antisolar point), for a coefficient set
const atBow = (co, th) => intensity(co, 180 - th);
export const bowCurve = (aUm, wlUm, lo, hi, step) => { const co = mieCoefficients(waterIndex(wlUm), xOf(aUm, wlUm)), out = []; for (let th = lo; th <= hi + 1e-9; th += step) out.push([th, atBow(co, th)]); return out; };
const rgbOf = (w) => { const h = spectrumHex(w * 1000); return [1, 3, 5].map((j) => Math.pow(parseInt(h.slice(j, j + 2), 16) / 255, 1.25)); };

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'compare', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, col = [P.main, P.accent];
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  if (clip === 'compare') compare(); else if (clip === 'colors') colors(); else phase();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  function compare() {
    const a = o.a != null ? o.a : Math.pow(10, 1.35 + 0.65 * Math.cos(2 * Math.PI * s)), x = xOf(a, WLG), lo = 28, hi = 46;
    const pl = plot(P, o, { x: 110 * k, y: 330 * k, w: 1400 * k, h: 480 * k, xlim: [lo, hi], ylim: [0, 1.15], k, xlabel: T.angs, ylabel: T.rel, ticks: { x: [28, 32, 36, 40, 44].map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    const mie = bowCurve(a, WLG, lo, hi, 0.05), mm = Math.max(...mie.map((p) => p[1])), air = [], ah = []; let am = 0;
    for (let th = lo; th <= hi + 1e-9; th += 0.05) { const A = airyIntensity(th, NG, 1, a * 1e-3, WLG * 1e-3); air.push([th, A]); am = Math.max(am, A); }
    body.push('<g stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '">' + curve(air.map(([th, v]) => [th, v / am]), pl.tf, P.accent, 4, k) + '</g>', curve(mie.map(([th, v]) => [th, v / mm]), pl.tf, P.main, 5, k));
    const geo = rainbowAngle(NG, 1), [gx, gy0] = pl.tf([geo, 0]), [, gy1] = pl.tf([geo, 1.15]);
    body.push('<path d="M' + r1(gx) + ' ' + r1(gy0) + ' V' + r1(gy1) + '" stroke="' + P.extra + '" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(4 * k) + ' ' + r1(8 * k) + '"/>');
    body.push(txt(Math.round(gx / k) + 10, Math.round(gy1 / k) + 30, T.edge + ' ' + fmt(o, geo) + '°', 26, P.extra));
    body.push(txt(1230, 255, T.mie + ' (—)', 28, P.main), txt(1230, 290, T.airy + ' (- - -)', 28, P.accent));
    body.push(txt(110, 900, T.rad + ' ' + fmt(o, a, a < 10 ? 1 : 0) + ' ' + T.mic, 36, P.main), txt(110, 955, T.xp + ' ' + fmt(o, x, 0), 32, P.ink));
    counts.a = a; counts.x = x; counts.peakMie = mie.reduce((m, p) => (p[1] > m[1] ? p : m), [0, -1])[0]; counts.peakAiry = air.reduce((m, p) => (p[1] > m[1] ? p : m), [0, -1])[0];
  }

  function colors() {
    const a = o.a != null ? o.a : Math.pow(10, 1.35 + 0.65 * Math.cos(2 * Math.PI * s)), disc = o.disc, C = [560 * k, 860 * k], RS = 7.6 * k, lo = 24, hi = 64, step = 0.15, GS = 0.1;
    const wls = Array.from({ length: 24 }, (_, i) => 0.40 + 0.013 * i), cols = wls.map(rgbOf), nb = Math.round((hi - lo) / GS) + 1, half = Math.max(1, Math.round(disc / GS / 2));
    const grid = wls.map((w) => { const co = mieCoefficients(waterIndex(w), xOf(a, w)), g = new Float64Array(nb); for (let i = 0; i < nb; i++) g[i] = atBow(co, lo + i * GS); return g; });
    const lum = (th) => { const i0 = Math.round((th - lo) / GS), out = [0, 0, 0]; for (let w = 0; w < wls.length; w++) { let I = 0, c = 0; for (let q = -half; q <= half; q++) { const i = i0 + q; if (i >= 0 && i < nb) { I += grid[w][i]; c++; } } I /= c || 1; for (let j = 0; j < 3; j++) out[j] += I * cols[w][j]; } return out; };
    const rings = []; for (let th = lo + 0.5; th <= hi - 0.5; th += step) rings.push([th, lum(th)]);
    const mx = Math.max(...rings.map((r) => Math.max(...r[1])), 1e-30), PX = [60 * k, 330 * k, 1000 * k, 560 * k];
    body.push('<rect x="' + r1(PX[0]) + '" y="' + r1(PX[1]) + '" width="' + r1(PX[2]) + '" height="' + r1(PX[3]) + '" rx="' + r1(10 * k) + '" fill="' + P.ink + '" fill-opacity=".92"/>');
    body.push('<clipPath id="' + o.uid + 'pc"><rect x="' + r1(PX[0]) + '" y="' + r1(PX[1]) + '" width="' + r1(PX[2]) + '" height="' + r1(PX[3]) + '" rx="' + r1(10 * k) + '"/></clipPath><g clip-path="url(#' + o.uid + 'pc)">');
    for (const [th, c] of rings) {
      const m = Math.max(...c, 1e-30), br = Math.pow(Math.min(1, m / mx), 0.55), hx = '#' + c.map((v) => Math.round(255 * br * v / m).toString(16).padStart(2, '0')).join(''), rr = th * RS;
      body.push('<path d="M' + r1(C[0] - rr) + ' ' + r1(C[1]) + ' A' + r1(rr) + ' ' + r1(rr) + ' 0 0 1 ' + r1(C[0] + rr) + ' ' + r1(C[1]) + '" fill="none" stroke="' + hx + '" stroke-width="' + r1(step * RS + 0.8 * k) + '"/>');
    }
    body.push('</g>');
    // right: red and blue light
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 600 * k, h: 340 * k, xlim: [28, 46], ylim: [0, 1.15], k, xlabel: T.angs, ylabel: T.rel, ticks: { x: [28, 32, 36, 40, 44].map((v) => [v, String(v)]) } });
    body.push(pl.axes);
    const rc = bowCurve(a, 0.65, 28, 46, 0.1), bc = bowCurve(a, 0.47, 28, 46, 0.1), pm = Math.max(...rc.map((p) => p[1]), ...bc.map((p) => p[1]));
    body.push(curve(rc.map(([th, v]) => [th, v / pm]), pl.tf, col[0], 4.5, k), curve(bc.map(([th, v]) => [th, v / pm]), pl.tf, col[1], 4.5, k));
    body.push(txt(1200, 290, T.red + ' / ' + T.blue + ': ' + T.mie, 26, P.ink), txt(110, 940, T.rad + ' ' + fmt(o, a, a < 10 ? 1 : 0) + ' ' + T.mic + (a > 40 ? '  (' + T.rbw + ')' : a < 15 ? '  (' + T.fog + ')' : ''), 34, P.main), txt(110, 990, T.sundisc, 26, P.ink));
    counts.a = a; counts.rings = rings.length;
    counts.peakRed = rc.reduce((m, p) => (p[1] > m[1] ? p : m), [0, -1])[0]; counts.peakBlue = bc.reduce((m, p) => (p[1] > m[1] ? p : m), [0, -1])[0];
    counts.whiteness = (() => { const r = rings.find(([th]) => th >= counts.peakRed - 1 && th >= 30) || rings[0], c = r[1], m = Math.max(...c); return Math.min(...c) / m; })();
  }

  function phase() {
    const a = o.a != null ? o.a : Math.pow(10, 1.15 + 0.55 * Math.cos(2 * Math.PI * s)), x = xOf(a, WLG), co = mieCoefficients(NG, x);
    const ang = Array.from({ length: 901 }, (_, i) => i * 0.2), I = ang.map((th) => intensity(co, th)), lg = I.map((v) => Math.log10(Math.max(v, 1e-12))), mxl = Math.max(...lg);
    const pl = plot(P, o, { x: 110 * k, y: 330 * k, w: 1400 * k, h: 480 * k, xlim: [0, 180], ylim: [-9, 0.3], k, xlabel: T.scat, ylabel: T.logi, ticks: { x: [0, 30, 60, 90, 120, 150, 180].map((v) => [v, String(v)]), y: [-8, -6, -4, -2, 0].map((v) => [v, '10' + (v === 0 ? '⁰' : '⁻' + '⁰¹²³⁴⁵⁶⁷⁸⁹'.replace('⁰¹²³', '⁰\u00b9\u00b2\u00b3')[-v])]) } });
    body.push(pl.axes);
    const pts = ang.map((th, i) => [th, Math.max(-9, lg[i] - mxl)]);
    for (const [deg, lab, c, dy] of [[180 - rainbowAngle(NG, 1), T.prim, P.accent, 0], [180 - rainbowAngle(NG, 2), T.sec, P.ink, 34]]) {
      const [vx, vy0] = pl.tf([deg, -9]), [, vy1] = pl.tf([deg, 0.3]);
      body.push('<path d="M' + r1(vx) + ' ' + r1(vy0) + ' V' + r1(vy1) + '" stroke="' + c + '" stroke-opacity=".5" stroke-width="' + r1(2.2 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(8 * k) + '"/>');
      body.push(txt(Math.round(vx / k) + (dy ? -250 : 12), Math.round(vy1 / k) + 30 + dy, lab + ' ' + fmt(o, deg, 0) + '°', 24, c));
    }
    body.push(curve(pts, pl.tf, P.main, 2.8, k));
    body.push(txt(1330, 420, T.glory + ' 180°', 24, P.extra), txt(150, 380, T.fwd, 24, P.extra));
    body.push(txt(110, 900, T.rad + ' ' + fmt(o, a, a < 10 ? 1 : 0) + ' ' + T.mic, 36, P.main), txt(110, 955, T.xp + ' ' + fmt(o, x, 0), 32, P.ink));
    const q = efficiencies(co, x); counts.a = a; counts.x = x; counts.qsca = q.qsca; counts.qext = q.qext; counts.forward = lg[0] - mxl; counts.back = lg[900] - mxl; counts.nmax = co.nmax;
    counts.bump = Math.max(...pts.filter((p) => p[0] > 134 && p[0] < 142).map((p) => p[1])) - Math.min(...pts.filter((p) => p[0] > 120 && p[0] < 135).map((p) => p[1]));
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'compare': [0.0, 2.0, 4.0, 8.0],
  'colors': [0.0, 2.0, 4.0, 8.0],
  'phase': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
