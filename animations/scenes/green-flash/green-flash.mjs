import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// green-flash: atmospheric refraction, the flattened setting sun and the green flash, bench look, three clips. Titles in Kolumbus.
//   refraction  The sun's disc (true altitude of the centre sweeping +1.2 -> -0.8 -> +1.2 degrees, 14 s) as it really is (dashed circle) and as it appears after refraction: lifted by about 36 arcmin at the horizon and flattened
//               (the lower limb is lifted more than the upper one). Right: the refraction against the apparent altitude (standard air).
//   dispersion  The same sun with the three wavelength groups drawn as separate discs: air refracts blue more than red, so the blue and green images sit higher than the red one. The offset is exaggerated 15 times so it can be seen
//               on a whole disc. The colour of each strip of the disc is the light of the wavelengths that cover it (sunlight after its long path through the air has lost its blue). Right: the refraction at the horizon against
//               wavelength, relative to red. The top rim of the sun is the colour of the shortest wavelengths that survive: green.
//   timeline    The last seconds of sunset at true scale (zoom on the top of the disc, 60 px per arcmin; no exaggeration): the visible cap of the sun, then the sliver that is left after the red image has set. Right: the visible fraction
//               of the disc at 640, 540 and 460 nm against time, and the colour of the light that is left. The clip plays the last 9 seconds (and 3 after) forwards and then backwards (a flash at sunrise). The green flash lasts about a second.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/refraction.mjs, sky/sun colour from skycolour.mjs.
// Options: h (true altitude of the sun's centre, degrees: refraction), ac (apparent altitude of the centre, arcmin: dispersion), t (timeline: seconds before the green top limb sets), E (dispersion exaggeration, default 15), aerosol, lat, lang, text, style, palette, labels, font, titleFont.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { LAMBDAS, sunSpectrum, linearRGB, luminance, toHex, wavelengthColour } from '../../engine/physics/optics/skycolour.mjs';
import { refraction, refractionDeg, trueAlt, apparentAlt, limb, span, areaAbove } from '../../engine/physics/optics/refraction.mjs';

export const DEFAULTS = { clip: 'refraction', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'gf', h: null, ac: null, tt: null, E: 15, aerosol: 0.03, lat: 45 };
const DURS = { refraction: 14, dispersion: 14, timeline: 20 }, RAD = 16;
const TXT = {
  en: {
    refraction: () => ['The sun is not where it seems', 'Refraction lifts the setting sun by its own diameter and squeezes its disc flat'],
    dispersion: () => ['Air refracts blue more than red', 'The blue and green images of the sun sit higher than the red one: the top rim is green'],
    timeline: () => ['The green flash', 'When the red images have set, the last sliver of the sun is green for about a second'],
    real: 'where the sun really is', app: 'where it appears', alt: 'apparent altitude (°)', ref: 'refraction (arcmin)', horizon: 'horizon', h: 'true altitude of the centre', ht: 'height of the disc', exag: 'colour offset exaggerated ×', wl: 'wavelength (nm)', dr: 'refraction minus that of red (arcsec)',
    time: 'time before the last green light sets (s)', frac: 'visible fraction of the disc', hue: 'colour of the light that is left', red: '640 nm', green: '540 nm', blue: '460 nm', flash: 'green flash', zoom: 'true scale: 1 arcmin = 60 px; the sun’s whole disc is 32 arcmin across', note: 'standard air; haze 0.03; no mirage', dur: 'lasts about', sec: 's', more: 'sunrise: the same in reverse',
  },
  fi: {
    refraction: () => ['Aurinko ei ole siellä, missä se näyttää olevan', 'Taittuminen nostaa laskevaa aurinkoa sen oman halkaisijan verran ja litistää kiekon'],
    dispersion: () => ['Ilma taittaa sinistä enemmän kuin punaista', 'Auringon sininen ja vihreä kuva ovat punaista korkeammalla: yläreuna on vihreä'],
    timeline: () => ['Vihreä välähdys', 'Kun punaiset kuvat ovat laskeneet, auringon viimeinen siivu on vihreä noin sekunnin ajan'],
    real: 'missä aurinko oikeasti on', app: 'missä se näkyy', alt: 'näennäinen korkeus (°)', ref: 'taittuminen (kaarimin)', horizon: 'horisontti', h: 'keskipisteen todellinen korkeus', ht: 'kiekon korkeus', exag: 'värien siirto liioiteltu ×', wl: 'aallonpituus (nm)', dr: 'taittuminen miinus punaisen (kaarisek)',
    time: 'aika viimeisen vihreän valon laskuun (s)', frac: 'kiekon näkyvä osuus', hue: 'jäljelle jäävän valon väri', red: '640 nm', green: '540 nm', blue: '460 nm', flash: 'vihreä välähdys', zoom: 'oikeassa mittakaavassa: 1 kaarimin = 60 px; auringon koko kiekko on 32 kaarimin', note: 'standardi-ilma; utu 0,03; ei huomiota', dur: 'kestää noin', sec: 's', more: 'auringonnousu: sama käänteisessä järjestyksessä',
  },
};
export const CLIPS = { refraction: { clip: 'refraction' }, dispersion: { clip: 'dispersion' }, timeline: { clip: 'timeline' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'refraction'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';

// light of the visible parts: colour of a strip covered by the wavelengths in `mask`, brightness (a boosted fraction of the full disc's) in the hue
export function rimColour(weights, mask, Yfull) {
  const spec = weights.map((w, i) => (mask[i] ? w : 0)), rgb = linearRGB(spec), m = Math.max(...rgb); if (!(m > 0)) return null;
  const ratio = luminance(spec) / Yfull; if (ratio < 3e-3) return null; const f = 0.35 + 0.65 * Math.min(1, ratio ** 0.3); return toHex(rgb.map((v) => Math.min(1, v / m * f)));
}
// solve for the true altitude of the sun's centre (degrees) at which the top limb of the disc at wavelength nm is at the apparent horizon
export function centreAtTopLimbSet(nm = 540) { let lo = -2, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, top = Math.max(...limb(m, nm, RAD, 180).map((p) => p[1])); if (top > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
const timelineCache = new Map();
function timelineData(aerosol, lat) {
  const key = aerosol + '/' + lat; if (timelineCache.has(key)) return timelineCache.get(key);
  const hc0 = centreAtTopLimbSet(540), rate = 15 * Math.cos(lat * Math.PI / 180) / 60 / 60;   // degrees per second (15 arcmin per minute x cos lat)
  const rows = []; for (let t = -9; t <= 3.0001; t += 0.1) {
    const hc = hc0 - rate * t, polys = LAMBDAS.map((nm) => limb(hc, nm, RAD, 360)), A = polys.map((p) => areaAbove(p, 0));
    rows.push({ t, hc, A });
  }
  const A0 = rows[0].A, d = { hc0, rate, rows, A0 }; timelineCache.set(key, d); return d;
}
const bandOf = { 640: LAMBDAS.indexOf(640), 540: LAMBDAS.indexOf(540), 460: LAMBDAS.indexOf(460) };

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'refraction', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, swing = (1 - Math.cos(2 * Math.PI * s)) / 2;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  if (clip === 'refraction') refractionClip(); else if (clip === 'dispersion') dispersionClip(); else timelineClip();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  // the sun as spectral discs, drawn as horizontal strips. hc: true altitude of the centre (deg), E: exaggeration of the offsets between wavelengths, S: px per arcmin, (cx, cy): the horizon point of the picture, rows: strip height in px
  function sunPicture({ hc, E, S, cx, cy, x0, x1, ytop, rowpx = 3 }) {
    const w = sunSpectrum(Math.max(0.05, apparentAlt(hc, 550)), { aerosol: o.aerosol }), Yfull = luminance(w), polys = LAMBDAS.map((nm) => limb(hc, nm, RAD, 360)), ref = polys[LAMBDAS.length - 1];
    const sh = polys.map((p) => p.map((q, j) => [q[0], ref[j][1] + E * (q[1] - ref[j][1])]));
    let top = 0; for (const p of sh) for (const q of p) top = Math.max(top, q[1]);
    const dy = rowpx / S; let topHex = null, rows = 0, vis = 0; const out = [];
    for (let y = dy / 2; y < top && cy - y * S > ytop; y += dy) {
      const sp = sh.map((p) => span(p, y)), cuts = new Set(); for (const q of sp) if (q) { cuts.add(q[0]); cuts.add(q[1]); }
      const xs = [...cuts].sort((a, b) => a - b); for (let j = 0; j + 1 < xs.length; j++) {
        const xm = (xs[j] + xs[j + 1]) / 2, mask = sp.map((q) => q && xm >= q[0] && xm <= q[1]); if (!mask.some(Boolean)) continue;
        const hex = rimColour(w, mask, Yfull); if (!hex) continue; const a = cx + xs[j] * S, b = cx + xs[j + 1] * S; if (b < x0 || a > x1) continue;
        out.push('<rect x="' + r1(Math.max(a, x0) * k) + '" y="' + r1((cy - (y + dy / 2) * S) * k) + '" width="' + r1((Math.min(b, x1) - Math.max(a, x0)) * k + 0.6) + '" height="' + r1(rowpx * k + 0.6) + '" fill="' + hex + '"/>'); topHex = hex; rows++;
      }
      vis = y;
    }
    return { svg: out.join(''), topHex, visibleHeight: vis, w, Yfull };
  }
  function ground(x0, x1, cy, bottom) { return '<rect x="' + r1(x0 * k) + '" y="' + r1(cy * k) + '" width="' + r1((x1 - x0) * k) + '" height="' + r1((bottom - cy) * k) + '" fill="' + P.ink + '" fill-opacity=".85"/>'; }

  function refractionClip() {
    const hc = o.h != null ? o.h : 0.2 + 1.0 * Math.cos(2 * Math.PI * s), S = 4.4, cx = 520, cy = 760, x0 = 160, x1 = 880;
    const pic = sunPicture({ hc, E: 1, S, cx, cy, x0, x1, ytop: 250 }); body.push(pic.svg, ground(x0, x1, cy, 860));
    const gy = cy - hc * 60 * S; body.push('<circle cx="' + r1(cx * k) + '" cy="' + r1(gy * k) + '" r="' + r1(RAD * S * k) + '" fill="none" stroke="' + P.accent + '" stroke-width="' + r1(3.5 * k) + '" stroke-dasharray="' + r1(10 * k) + ' ' + r1(8 * k) + '"/>');
    body.push('<path d="M' + r1(x0 * k) + ' ' + r1(cy * k) + ' H' + r1(x1 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '"/>', txt(x0 + 8, 900, T.horizon, 26, P.ink));
    const ac = apparentAlt(hc, 550) * 60, hts = limb(hc, 550, RAD, 360), h0 = Math.max(...hts.map((p) => p[1])) - Math.min(...hts.map((p) => p[1]));
    // right: refraction against apparent altitude
    const pl = plot(P, o, { x: 1100 * k, y: 330 * k, w: 640 * k, h: 360 * k, xlim: [0, 10], ylim: [0, 40], k, xlabel: T.alt, ylabel: T.ref, ticks: { x: [0, 5, 10].map((v) => [v, String(v)]), y: [0, 20, 40].map((v) => [v, String(v)]) } });
    body.push(pl.axes); const c = []; for (let a = 0; a <= 10.001; a += 0.1) c.push([a, refractionDeg(a, 550) * 60]); body.push(curve(c, pl.tf, P.main, 5.5, k));
    const am = Math.max(0, ac / 60), q = pl.tf([am, refractionDeg(am, 550) * 60]); body.push('<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1(10 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(1100, 930, '- - -  ' + T.real, 28, P.accent), txt(1100, 970, '■  ' + T.app, 28, P.extra), txt(1100, 830, T.h + ' ' + fmt(o, hc * 60, 0) + '′  –  ' + T.ht + ' ' + fmt(o, h0, 1) + '′ (32′)', 28, P.main), txt(1100, 875, T.ref + ' ' + fmt(o, refractionDeg(Math.max(0, am), 550) * 60, 1) + '′', 28, P.ink), txt(160, 1050, T.note, 22, P.ink));
    counts.h = hc; counts.apparentCentre = ac; counts.height = h0; counts.R0 = refractionDeg(0, 550) * 60;
  }

  function dispersionClip() {
    const ac = o.ac != null ? o.ac : 3 + 27 * Math.cos(2 * Math.PI * s) - 6 * (1 - Math.cos(2 * Math.PI * s)) / 2 * 0, hc = trueAlt(ac / 60, 550), S = 9, cx = 520, cy = 790, x0 = 160, x1 = 880;
    const pic = sunPicture({ hc, E: o.E, S, cx, cy, x0, x1, ytop: 270 }); body.push(pic.svg, ground(x0, x1, cy, 880));
    body.push('<path d="M' + r1(x0 * k) + ' ' + r1(cy * k) + ' H' + r1(x1 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '"/>', txt(x0 + 8, 920, T.horizon, 26, P.ink));
    const pl = plot(P, o, { x: 1100 * k, y: 330 * k, w: 640 * k, h: 360 * k, xlim: [400, 700], ylim: [0, 70], k, xlabel: T.wl, ylabel: T.dr, ticks: { x: [400, 500, 600, 700].map((v) => [v, String(v)]), y: [0, 30, 60].map((v) => [v, String(v)]) } });
    body.push(pl.axes); const r700 = refractionDeg(0, 700); for (let nm = 400; nm < 700; nm += 4) { const y = (refractionDeg(0, nm + 2) - r700) * 3600, a = pl.tf([nm, y]), b = pl.tf([nm + 4, 0]); body.push('<rect x="' + r1(a[0]) + '" y="' + r1(a[1]) + '" width="' + r1(b[0] - a[0] + 0.6) + '" height="' + r1(b[1] - a[1]) + '" fill="' + wavelengthColour(nm + 2) + '" fill-opacity=".85"/>'); }
    const cc = []; for (let nm = 400; nm <= 700; nm += 10) cc.push([nm, (refractionDeg(0, nm) - r700) * 3600]); body.push(curve(cc, pl.tf, P.ink, 4.5, k));
    body.push(txt(160, 255, T.exag + o.E, 28, P.main), txt(1100, 840, T.ref + ' (0°): 400 nm ' + fmt(o, refractionDeg(0, 400) * 60, 2) + '′ – 700 nm ' + fmt(o, r700 * 60, 2) + '′', 26, P.ink), txt(160, 1050, T.note, 22, P.ink));
    counts.ac = ac; counts.topHex = pic.topHex; counts.visibleHeight = pic.visibleHeight; counts.offset400 = (refractionDeg(0, 400) - r700) * 3600;
  }

  function timelineClip() {
    const D = timelineData(o.aerosol, o.lat), u = 1 - Math.abs(2 * s - 1), tt = o.tt != null ? o.tt : -9 + 12 * u, hc = D.hc0 - D.rate * tt, S = 60, cx = 560, cy = 700, x0 = 60, x1 = 1060;
    const pic = sunPicture({ hc, E: 1, S, cx, cy, x0, x1, ytop: 270, rowpx: 3 }); body.push(pic.svg, ground(x0, x1, cy, 790));
    body.push('<path d="M' + r1(x0 * k) + ' ' + r1(cy * k) + ' H' + r1(x1 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '"/>', txt(x0 + 8, 835, T.horizon, 26, P.ink), txt(x0, 255, T.zoom, 24, P.ink));
    // right plot: visible fraction of three wavelengths against time
    const pl = plot(P, o, { x: 1180 * k, y: 360 * k, w: 580 * k, h: 280 * k, xlim: [-9, 3], ylim: [0, 1], k, xlabel: '', ylabel: T.frac, ticks: { x: [-9, -6, -3, 0].map((v) => [v, '']), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes); const cols = { 640: P.main, 540: '#2E8B3A', 460: P.accent }, ends = {};
    for (const nm of [640, 540, 460]) { const i = bandOf[nm], c = D.rows.map((r) => [r.t, Math.min(1, r.A[i] / D.A0[i])]); body.push(curve(c, pl.tf, cols[nm], 5, k)); ends[nm] = (D.rows.find((r) => r.A[i] <= 1e-6) || { t: 3 }).t; }
    // the flash window: after the red image has set, before the green one has
    const wa = pl.tf([ends[640], 0]), wb = pl.tf([ends[540], 0]); body.push('<rect x="' + r1(wa[0]) + '" y="' + r1(360 * k) + '" width="' + r1(Math.max(0, wb[0] - wa[0])) + '" height="' + r1(280 * k) + '" fill="#2E8B3A" fill-opacity=".18"/>');
    // colour bar of the light that is left, same time axis
    D.rows.forEach((r, j) => { const w = sunSpectrum(0.05, { aerosol: o.aerosol }), tot = r.A.reduce((p, q) => p + q, 0); const spec = w.map((v, i) => v * r.A[i] / D.A0[i]), rgb = linearRGB(spec), m = Math.max(...rgb); const hex = m > 0 && luminance(spec) / luminance(w) > 3e-3 ? toHex(rgb.map((v) => v / m)) : null; void tot; if (!hex) return; const a = pl.tf([r.t - 0.05, 0])[0], b = pl.tf([r.t + 0.05, 0])[0]; body.push('<rect x="' + r1(a) + '" y="' + r1(690 * k) + '" width="' + r1(b - a + 0.6) + '" height="' + r1(46 * k) + '" fill="' + hex + '"/>'); });
    for (const v of [-9, -6, -3, 0]) body.push(txt(Math.round(pl.tf([v, 0])[0] / k) - 14, 770, String(v), 26, P.ink));
    const mx = pl.tf([tt, 0])[0]; body.push('<path d="M' + r1(mx) + ' ' + r1(340 * k) + ' V' + r1(740 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '"/>', txt(1180, 810, T.time, 26, P.ink), txt(1180, 235, T.red + ' (—)', 24, cols[640]), txt(1180, 265, T.green + ' (—)', 24, cols[540]), txt(1180, 295, T.blue + ' (—)', 24, cols[460]), txt(1180, 855, T.hue, 24, P.ink), txt(1180, 905, T.flash + ' ' + T.dur + ' ' + fmt(o, ends[540] - ends[640], 1) + ' ' + T.sec, 30, '#2E8B3A'), txt(1180, 950, T.more, 24, P.ink));
    counts.tt = tt; counts.topHex = pic.topHex; counts.redEnds = ends[640]; counts.greenEnds = ends[540]; counts.blueEnds = ends[460]; counts.flashSeconds = ends[540] - ends[640]; counts.visibleHeight = pic.visibleHeight;
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'refraction': [0.0, 2.5, 3.8, 5.0],
  'dispersion': [0.0, 2.5, 3.8, 5.0],
  'timeline': [0.0, 6.0, 7.5, 8.5],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
