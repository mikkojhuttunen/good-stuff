import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// twilight-sky: the colours of the whole sky in twilight, bench look, three clips. Titles in Kolumbus.
//   dome      18 s. The whole sky (azimuth from the sun -180..180 across, elevation 0..90 up) while the sun sinks from +6 to -9 degrees and rises again: the yellow-orange glow around the sun's azimuth sinks to the
//             horizon, the zenith goes blue, then violet-blue, the opposite horizon turns dark (the Earth's shadow) with a pink band above it. The picture is adapted to the brightness of the sky (the readout gives the real fall).
//   fall      16 s. How fast it gets dark: the brightness of the zenith, of the sky 10 degrees up towards the sun and of the sky 10 degrees up opposite it against the sun's elevation (log scale), with the civil and nautical
//             twilight ranges; three colour swatches at the same exposure for the current elevation.
//   latitude  16 s. Why Finland has white nights: the lowest elevation of the sun at midnight at midsummer against latitude (52 to 70 degrees) with the twilight ranges, cities marked, and the sky at that elevation. Also the
//             length of civil twilight at the equinox.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/twilight.mjs (table of sky radiance from skycolour.mjs, twilight geometry).
// Options: h (dome, fall: fixed sun elevation), lat (latitude: fixed), aerosol (default 0.04), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { skyAt, meanLum, lum, phaseOf, midnightElevation, sinkMinutes, SUNSET, HMAX, HMIN } from '../../engine/physics/optics/twilight.mjs';

export const DEFAULTS = { clip: 'dome', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'tw', h: null, lat: null, aerosol: 0.04 };
const DURS = { dome: 18, fall: 16, latitude: 16 }, TAU = 2 * Math.PI;
const TXT = {
  en: {
    dome: () => ['The colours of the twilight sky', 'The glow sinks towards the horizon, the zenith turns blue, the far sky falls into shadow'],
    fall: () => ['How fast it gets dark', 'Bright longest towards the sun; elsewhere ten times darker every few degrees'],
    latitude: () => ['White nights', 'At midsummer the sun stays near the horizon: how dark is the sky at midnight?'],
    sunel: 'sun elevation', day: 'day', civil: 'civil twilight', nautical: 'nautical twilight', astronomical: 'astronomical twilight', night: 'night', towards: 'towards the sun', opposite: 'opposite the sun', azim: 'azimuth from the sun (°)', hor: 'horizon',
    below: 'the sun is below the horizon', zen: 'zenith', darker: 'darker than at +6°', logy: 'sky brightness (log, relative)', t10: 'towards the sun, 10° up', o10: 'opposite the sun, 10° up', zz: 'zenith', same: 'colours, adapted to the sky',
    note: 'single scattering plus a faint multiple-scattering floor; no clouds; good to about −9°', mid: 'sun at midnight', lat: 'latitude (°)', eq: 'civil twilight at the equinox', min: 'min', allnight: 'all night', dark: 'sun deeper than −9°: dark sky', nm: 'sun’s lowest elevation (°)',
    helsinki: 'Helsinki', oulu: 'Oulu', rov: 'Rovaniemi', berlin: 'Berlin', polar: 'midnight sun', ad: 'adapted to the sky', real: 'the real brightness falls by',
  },
  fi: {
    dome: () => ['Hämärän taivaan värit', 'Hehku painuu kohti horisonttia, zeniitti sinistyy ja vastakkainen taivas jää varjoon'],
    fall: () => ['Kuinka nopeasti pimenee', 'Kirkkaana pisimpään kohti aurinkoa; muualla kymmenesosaan joka muutaman asteen välein'],
    latitude: () => ['Valkeat yöt', 'Keskikesällä aurinko pysyy lähellä horisonttia: kuinka pimeä taivas on keskiyöllä?'],
    sunel: 'auringon korkeus', day: 'päivä', civil: 'porvarillinen hämärä', nautical: 'merenkulun hämärä', astronomical: 'tähtitieteellinen hämärä', night: 'yö', towards: 'kohti aurinkoa', opposite: 'auringon vastapuoli', azim: 'atsimuutti auringosta (°)', hor: 'horisontti',
    below: 'aurinko on horisontin alla', zen: 'zeniitti', darker: 'tummempi kuin +6° korkeudella', logy: 'taivaan kirkkaus (log, suhteellinen)', t10: 'kohti aurinkoa, 10° ylhäällä', o10: 'auringon vastapuolella, 10° ylhäällä', zz: 'zeniitti', same: 'värit, sovitettuna taivaaseen',
    note: 'yksittäissironta ja himmeä monisironnan pohja; ei pilviä; kelpaa noin −9° asti', mid: 'aurinko keskiyöllä', lat: 'leveysaste (°)', eq: 'porvarillinen hämärä päiväntasauksena', min: 'min', allnight: 'koko yön', dark: 'aurinko alle −9°: pimeä taivas', nm: 'auringon matalin korkeus (°)',
    helsinki: 'Helsinki', oulu: 'Oulu', rov: 'Rovaniemi', berlin: 'Berliini', polar: 'yötön yö', ad: 'sovitettu taivaan kirkkauteen', real: 'todellinen kirkkaus laskee',
  },
};
export const CLIPS = { dome: { clip: 'dome' }, fall: { clip: 'fall' }, latitude: { clip: 'latitude' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'dome'];
const fmt = (o, x, n = 1) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n)).replace('-', '−');
const srgb = (v) => { const c = Math.max(0, Math.min(1, v)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); };
const hex = (c) => '#' + c.map((v) => srgb(v).toString(16).padStart(2, '0')).join('');
// white-balanced linear rgb as in skycolour.mjs (already balanced); compress the luminance with x / (1 + x), keep the hue
export function shade(rgb, e) { const Y = lum(rgb), x = Y * e, f = Y > 0 ? (x / (1 + x)) / Y : 0; let c = rgb.map((v) => v * f); const m = Math.max(...c); if (m > 1) c = c.map((v) => v / m); return hex(c); }
export const exposure = (h, aerosol = 0.04) => 60 * (0.013 / Math.max(meanLum(h, aerosol), 1e-12)) ** 0.8;
export const sunH = (s) => -1.5 + 7.5 * Math.cos(TAU * s);   // +6 -> -9 -> +6
export const latOf = (s) => 52 + 18 * (0.5 - 0.5 * Math.cos(TAU * s));

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'dome', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const rect = (x, y, w, h, fill, op = 1) => '<rect x="' + A(x) + '" y="' + A(y) + '" width="' + A(w) + '" height="' + A(h) + '" fill="' + fill + '" fill-opacity="' + op + '"/>';
  const back = (p) => [p[0] / k, p[1] / k];
  const phaseName = (h) => T[phaseOf(h)];
  // the sky as a panorama: azimuth -180..180 across (x0..x0+w), elevation 0..90 up (y0+hgt at the horizon), cells of da x de degrees
  function dome(x0, y0, w, hgt, h, da, de) {
    const e = exposure(h, o.aerosol), out = [], cw = (w * da) / 360, ch = (hgt * de) / 90;
    for (let az = -180; az < 180; az += da) for (let el = 0; el < 90; el += de) {
      const c = skyAt(h, Math.abs(az + da / 2), el + de / 2, o.aerosol); out.push('<rect x="' + A(x0 + ((az + 180) * w) / 360) + '" y="' + A(y0 + hgt - ((el + de) * hgt) / 90) + '" width="' + A(cw + 1.8) + '" height="' + A(ch + 1.8) + '" fill="' + shade(c, e) + '"/>');
    }
    return out.join('');
  }
  if (clip === 'dome') {
    const h = o.h != null ? o.h : sunH(s), X0 = 120, Y0 = 270, PW = 1680, PH = 420;
    body.push(dome(X0, Y0, PW, PH, h, 3, 2.5), rect(X0, Y0 + PH, PW, 34, '#050B1B'), line(X0, Y0 + PH, X0 + PW, Y0 + PH, P.accent, 2, 0.6));
    [[-180, T.opposite], [-90, '−90°'], [0, T.towards], [90, '90°'], [180, T.opposite]].forEach(([az, lab]) => { const x = X0 + ((az + 180) * PW) / 360; body.push(line(x, Y0 + PH + 34, x, Y0 + PH + 46, P.ink, 2)); body.push(txt(az === -180 ? x : az === 180 ? x - 150 : x - 60, Y0 + PH + 82, lab, 30, P.ink)); });
    if (h > 0) { const sx = X0 + PW / 2, sy = Y0 + PH - (h * PH) / 90; body.push('<circle cx="' + A(sx) + '" cy="' + A(sy) + '" r="' + A(18) + '" fill="#FFF3C4"/>'); }
    const zen = lum(skyAt(h, 0, 90, o.aerosol)), z6 = lum(skyAt(HMAX, 0, 90, o.aerosol));
    body.push(txt(120, 880, T.sunel + ': ' + fmt(o, h, 1) + '°   ' + (h > 0 ? T[phaseOf(h)] : phaseName(h)), 44, P.ink));
    body.push(txt(120, 940, T.zen + ': ' + fmt(o, z6 / zen, 0) + ' × ' + T.darker, 34, P.ink), txt(120, 985, T.ad, 28, P.ink), txt(120, 1030, T.note, 28, P.ink));
    counts.h = h; counts.zen = zen;
  } else if (clip === 'fall') {
    const h = o.h != null ? o.h : sunH(s), pl = plot(P, o, { x: 160, y: 290, w: 1000, h: 520, xlim: [HMAX, HMIN], ylim: [-9, 0], xlabel: T.sunel + ' (°)', ylabel: T.logy, k, ticks: { x: [[6, '6'], [3, '3'], [0, '0'], [-3, '−3'], [-6, '−6'], [-9, '−9']], y: [[0, '0'], [-3, '−3'], [-6, '−6'], [-9, '−9']] } });
    const b = (a, c) => { const p = back(pl.tf([a, 0])), q = back(pl.tf([c, -9])); return [p[0], p[1], q[0] - p[0], q[1] - p[1]]; };
    const civ = b(0, -6), nau = b(-6, -9); body.push(rect(civ[0], civ[1], civ[2], civ[3], P.accent, 0.1), rect(nau[0], nau[1], nau[2], nau[3], P.accent, 0.2), pl.axes);
    body.push(txt(civ[0] + 14, civ[1] + 40, T.civil, 28, P.ink), txt(nau[0] + 10, nau[1] + 40, T.nautical, 22, P.ink));
    const dirs = [[90, 0, P.accent, T.zz], [10, 0, P.main, T.t10], [10, 180, '#7A5C99', T.o10]];
    for (const [e, phi, c] of dirs) { const pts = []; for (let x = HMAX; x >= HMIN - 1e-9; x -= 0.25) pts.push([x, Math.log10(Math.max(1e-12, lum(skyAt(x, phi, e, o.aerosol))))]); body.push(curve(pts, pl.tf, c, 5, k)); const p = back(pl.tf([h, Math.log10(Math.max(1e-12, lum(skyAt(h, phi, e, o.aerosol))))])); body.push('<circle cx="' + A(p[0]) + '" cy="' + A(p[1]) + '" r="' + A(11) + '" fill="' + c + '" stroke="' + P.ink + '" stroke-width="' + A(2) + '"/>'); }
    const q = back(pl.tf([h, 0])), q2 = back(pl.tf([h, -9])); body.push(line(q[0], q[1], q2[0], q2[1], P.ink, 1.5, 0.4, '6 8'));
    const lx = 1260; dirs.forEach(([e, phi, c, lab], j) => { const col = skyAt(h, phi, e, o.aerosol); body.push(line(lx, 340 + j * 70, lx + 50, 340 + j * 70, c, 7), txt(lx + 66, 352 + j * 70, lab, 30, P.ink), rect(lx + 520, 316 + j * 70, 90, 50, shade(col, exposure(h, o.aerosol)))); });
    body.push(txt(lx, 580, T.same, 28, P.ink), txt(lx, 660, T.sunel + ': ' + fmt(o, h, 1) + '°', 44, P.ink), txt(lx, 716, h > 0 ? T.day : phaseName(h), 38, P.ink));
    const z0 = lum(skyAt(HMAX, 0, 90, o.aerosol)), z = lum(skyAt(h, 0, 90, o.aerosol)); body.push(txt(lx, 770, T.zen + ': ' + fmt(o, z0 / z, 0) + ' × ' + T.darker, 30, P.ink), txt(120, 1010, T.note, 28, P.ink));
    counts.h = h; counts.z = z;
  } else {
    const lat = o.lat != null ? o.lat : latOf(s), hm = midnightElevation(lat), LX = [52, 70], LY = [-16, 6];
    const pl = plot(P, o, { x: 160, y: 290, w: 900, h: 520, xlim: LX, ylim: LY, xlabel: T.lat, ylabel: T.nm, k, ticks: { x: [[52, '52'], [56, '56'], [60, '60'], [64, '64'], [68, '68']], y: [[-12, '−12'], [-6, '−6'], [0, '0'], [6, '6']] } });
    const b = (a, c) => { const p = back(pl.tf([LX[0], a])), q = back(pl.tf([LX[1], c])); return [p[0], p[1], q[0] - p[0], q[1] - p[1]]; };
    const civ = b(0, -6), nau = b(-6, -12), ast = b(-12, -16); body.push(rect(civ[0], civ[1], civ[2], civ[3], P.accent, 0.1), rect(nau[0], nau[1], nau[2], nau[3], P.accent, 0.2), rect(ast[0], ast[1], ast[2], ast[3], P.accent, 0.3), pl.axes);
    body.push(txt(civ[0] + 14, civ[1] + 40, T.civil, 26, P.ink), txt(nau[0] + 14, nau[1] + 40, T.nautical, 26, P.ink), txt(ast[0] + ast[2] - 330, ast[1] + 36, T.astronomical, 26, P.ink));
    const pts = []; for (let a = LX[0]; a <= LX[1] + 1e-9; a += 0.5) pts.push([a, midnightElevation(a)]); body.push(curve(pts, pl.tf, P.main, 6, k));
    [[52.5, T.berlin, 1], [60.17, T.helsinki, 0], [65.0, T.oulu, 0], [66.5, T.rov, 1]].forEach(([a, name, up]) => { const p = back(pl.tf([a, midnightElevation(a)])), q = back(pl.tf([a, LY[0]])); body.push(line(q[0], q[1], p[0], p[1], P.ink, 1.5, 0.35, '5 8'), '<circle cx="' + A(p[0]) + '" cy="' + A(p[1]) + '" r="' + A(8) + '" fill="' + P.ink + '"/>', txt(p[0] + 14, p[1] + (up ? -14 : 40), name, 26, P.ink)); });
    const m = back(pl.tf([lat, hm])); body.push('<circle cx="' + A(m[0]) + '" cy="' + A(m[1]) + '" r="' + A(15) + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + A(3) + '"/>');
    const X0 = 1130, Y0 = 300, PW = 690, PH = 345;
    if (hm >= HMIN) body.push(dome(X0, Y0, PW, PH, Math.min(hm, HMAX), 3, 2.5)); else body.push(rect(X0, Y0, PW, PH, '#050B1B'), txt(X0 + 24, Y0 + PH / 2, T.dark, 28, '#DDE6F0'));
    body.push(rect(X0, Y0 + PH, PW, 24, '#050B1B'), txt(X0, Y0 - 18, T.mid + ': ' + fmt(o, hm, 1) + '°', 34, P.ink));
    const eq = sinkMinutes(lat, 0, SUNSET, -6);
    body.push(txt(X0, 760, T.lat + ': ' + fmt(o, lat, 1), 36, P.ink), txt(X0, 810, hm > 0 ? T.polar : phaseName(hm) + ' — ' + T.allnight, 32, P.ink), txt(X0, 862, T.eq + ': ' + (eq === null ? '—' : fmt(o, eq, 0) + ' ' + T.min), 30, P.ink), txt(120, 1010, T.note, 28, P.ink));
    counts.lat = lat; counts.hm = hm; counts.eq = eq;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'dome': [0.0, 3.0, 5.0, 8.0],
  'fall': [0.0, 3.0, 5.0, 8.0],
  'latitude': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
