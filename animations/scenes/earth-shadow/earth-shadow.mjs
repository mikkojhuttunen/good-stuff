import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// earth-shadow: the Earth's shadow and the Belt of Venus in the twilight sky opposite the sun, bench look, three clips (14 s each). Titles in Kolumbus.
//   panorama  The half sky opposite the sun (azimuth 90 to 270 degrees from the sun, elevation 0 to 45 degrees) while the sun sets from +2 to -7 degrees and rises again. A dark blue-grey band rises from the horizon (the shadow
//             of the Earth cast on the air), with a brighter pink band above it (the Belt of Venus). Labels follow the two features.
//   profile   The same sky along the vertical line opposite the sun: the colour strip, the brightness (log scale) and the red-to-blue ratio against elevation. The edge is where the brightness jumps, the belt where
//             the light is both bright and red.
//   height    Why the edge rises: the altitude at which a line of sight leaves the Earth's shadow, against elevation, for several sun elevations (current one bold), with the sky colour strip below on the same elevation axis.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/skycolour.mjs (single scattering in a spherical atmosphere; a faint floor of multiply scattered light, 5 % of the zenith light,
// is added so the shadow is not pure black).  Options: h (sun elevation, degrees), aerosol, lang, text, style, palette, labels, transparent, font, titleFont.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { skySpectrum3, shadowHeight, linearRGB, luminance, displayColour } from '../../engine/physics/optics/skycolour.mjs';

export const DEFAULTS = { clip: 'panorama', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'es', h: null, aerosol: 0.05 };
const DURS = { panorama: 14, profile: 14, height: 14 }, FLOOR = 0.05, EMAX = 45;
const TXT = {
  en: {
    panorama: () => ['The Earth’s shadow and the Belt of Venus', 'After sunset the sky opposite the sun has a dark band rising from the horizon, and a pink band above it'],
    profile: () => ['A slice through the twilight sky', 'Opposite the sun: the brightness jumps at the edge of the shadow, the pink light peaks just above it'],
    height: () => ['Why the shadow edge rises', 'The lower the sun, the higher the line of sight has to go before it leaves the Earth’s shadow'],
    shadow: 'Earth’s shadow', belt: 'Belt of Venus', azim: 'azimuth from the sun (°)', anti: 'opposite the sun', hel: 'sun elevation', elev: 'elevation (°)', logy: 'brightness (log, relative to the sun)', rb: 'red / blue', edge: 'edge', alt: 'altitude where the line of sight leaves the shadow (km)',
    none: 'the sun is above the horizon: no shadow yet', note: 'single scattering plus a faint floor of multiply scattered light (5 % of the zenith light); no refraction, no clouds', hor: 'horizon', day: 'daytime sky', strip: 'sky colour opposite the sun', edgeAt: 'edge at', beltAt: 'belt at',
  },
  fi: {
    panorama: () => ['Maan varjo ja Venuksen vyö', 'Auringonlaskun jälkeen vastakkaisella taivaalla on horisontista nouseva tumma kaista ja sen yläpuolella vaaleanpunainen kaista'],
    profile: () => ['Leikkaus hämärän taivaan läpi', 'Auringon vastapuolella: kirkkaus hyppää varjon reunalla, vaaleanpunainen valo huipentuu juuri sen yläpuolella'],
    height: () => ['Miksi varjon reuna nousee', 'Mitä matalammalla aurinko on, sitä korkeammalle katseen on noustava ennen kuin se jättää Maan varjon'],
    shadow: 'Maan varjo', belt: 'Venuksen vyö', azim: 'atsimuutti auringosta (°)', anti: 'auringon vastapuoli', hel: 'auringon korkeus', elev: 'korkeus (°)', logy: 'kirkkaus (log, suhteessa aurinkoon)', rb: 'punainen / sininen', edge: 'reuna', alt: 'korkeus, jossa katse jättää varjon (km)',
    none: 'aurinko on horisontin yläpuolella: ei vielä varjoa', note: 'yksittäissironta ja himmeä pohja monisironneesta valosta (5 % zeniitin valosta); ei refraktiota, ei pilviä', hor: 'horisontti', day: 'päivätaivas', strip: 'taivaan väri auringon vastapuolella', edgeAt: 'reuna', beltAt: 'vyö',
  },
};
export const CLIPS = { panorama: { clip: 'panorama' }, profile: { clip: 'profile' }, height: { clip: 'height' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'panorama'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const sunH = (s) => -2.5 + 4.5 * Math.cos(2 * Math.PI * s);

// the antisolar sky at (e, phi) with the floor of multiply scattered light; returns { spec, single } (single: without the floor)
export function skyAt(e, phi, h, aerosol = 0.05, zen = null) {
  const single = skySpectrum3(e, phi, h, { aerosol }), z = zen || skySpectrum3(90, 0, h, { aerosol });
  return { single, spec: single.map((v, i) => v + FLOOR * z[i]) };
}
// edge and belt elevations along the vertical line opposite the sun: the first elevation where the single-scattered brightness exceeds 5 % of its maximum, and the elevation of the maximum of brightness x redness above it
export function features(h, aerosol = 0.05) {
  const es = [], Y = [], red = []; for (let e = 0.5; e <= EMAX; e += 0.5) { const sp = skySpectrum3(e, 180, h, { aerosol }), [r, , b] = linearRGB(sp); es.push(e); Y.push(luminance(sp)); red.push(r / Math.max(r + b, 1e-30)); }
  const mx = Math.max(...Y); if (!(mx > 0)) return { edge: null, belt: null, es, Y, red };
  const ie = Y.findIndex((v) => v > 0.05 * mx); let ib = ie, best = -1; for (let i = ie; i < es.length && es[i] <= es[ie] + 10; i++) { const sc = Y[i] * red[i] ** 3; if (sc > best) { best = sc; ib = i; } }
  return { edge: es[ie], belt: es[ib], es, Y, red };
}

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'panorama', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, h = o.h != null ? o.h : sunH(s);
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const zen = skySpectrum3(90, 0, h, { aerosol: o.aerosol }), ref = luminance(skyAt(40, 180, h, o.aerosol, zen).spec), colour = (sp, Y) => displayColour(sp, 60 * (0.013 / Math.max(ref * 0.6 + Y * 0.4, 1e-12)) ** 0.92);   // nearly adapted to the brightness of the antisolar sky
  if (clip === 'panorama') panorama(); else if (clip === 'profile') profile(); else height();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  function panorama() {
    const X0 = 160, Y0 = 300, PW = 1600, PH = 520, rows = 45, rh = PH / rows, phis = []; for (let p = 90; p <= 270; p += 22.5) phis.push(p);
    for (let r = 0; r < rows; r++) {
      const e = EMAX * (r + 0.5) / rows, stops = phis.map((ph, i) => { const a = skyAt(e, ph, h, o.aerosol, zen); return '<stop offset="' + r1(100 * i / (phis.length - 1)) / 100 + '" stop-color="' + colour(a.spec, luminance(a.spec)) + '"/>'; }).join(''), id = o.uid + 'g' + r;
      body.push('<linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0">' + stops + '</linearGradient><rect x="' + r1(X0 * k) + '" y="' + r1((Y0 + PH - (r + 1) * rh) * k) + '" width="' + r1(PW * k) + '" height="' + r1(rh * k + 2) + '" fill="url(#' + id + ')"/>');
    }
    body.push('<rect x="' + r1(X0 * k) + '" y="' + r1((Y0 + PH) * k) + '" width="' + r1(PW * k) + '" height="' + r1(46 * k) + '" fill="' + P.ink + '" fill-opacity=".8"/>');
    const f = features(h, o.aerosol), ypx = (e) => Y0 + PH - (e / EMAX) * PH;
    for (const [v, lab] of [[90, '90'], [180, '180 ' + T.anti], [270, '270']]) { const x = X0 + PW * (v - 90) / 180; body.push('<path d="M' + r1(x * k) + ' ' + r1((Y0 + PH + 46) * k) + ' v' + r1(10 * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(2.5 * k) + '"/>', txt(x - (v === 180 ? 120 : 14), Y0 + PH + 90, lab, 26, P.ink)); }
    body.push(txt(X0 + PW / 2 - 130, Y0 + PH + 130, T.azim, 26, P.ink), txt(X0, Y0 - 20, T.elev + ': 0 – ' + EMAX, 24, P.ink));
    if (f.edge != null && h < 0.3) {
      const labelAt = (e, str, c) => { const y = ypx(e); body.push('<path d="M' + r1((X0 + 40) * k) + ' ' + r1(y * k) + ' H' + r1((X0 + PW - 40) * k) + '" stroke="' + c + '" stroke-opacity=".55" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(8 * k) + '"/>', txt(X0 + PW - 380, Math.round(y) - 10, str + ' ' + fmt(o, e, 0) + '°', 28, c)); };
      labelAt(f.edge, T.shadow, P.accent); labelAt(Math.max(f.belt, f.edge + 2), T.belt, P.main);
    } else body.push(txt(X0 + 40, Y0 + 60, T.none, 30, P.ink));
    body.push(txt(120, 1000, T.hel + ' ' + fmt(o, h, 1) + '°', 32, P.main), txt(120, 1050, T.note, 22, P.ink));
    counts.h = h; counts.edge = f.edge; counts.belt = f.belt; counts.rows = rows;
  }

  function profile() {
    const f = features(h, o.aerosol), X0 = 160, Y0 = 300, SW = 230, PH = 520, rows = 45;
    for (let r = 0; r < rows; r++) { const e = EMAX * (r + 0.5) / rows, a = skyAt(e, 180, h, o.aerosol, zen); body.push('<rect x="' + r1(X0 * k) + '" y="' + r1((Y0 + PH - (r + 1) * PH / rows) * k) + '" width="' + r1(SW * k) + '" height="' + r1(PH / rows * k + 0.6) + '" fill="' + colour(a.spec, luminance(a.spec)) + '"/>'); }
    body.push('<rect x="' + r1(X0 * k) + '" y="' + r1((Y0 + PH) * k) + '" width="' + r1(SW * k) + '" height="' + r1(30 * k) + '" fill="' + P.ink + '" fill-opacity=".8"/>', txt(X0, Y0 - 20, T.strip, 24, P.ink));
    // brightness (log) against elevation, and red / blue
    const pl = plot(P, o, { x: 560 * k, y: 360 * k, w: 1180 * k, h: 190 * k, xlim: [0, EMAX], ylim: [-8, -1], k, xlabel: '', ylabel: T.logy, ticks: { x: [0, 15, 30, 45].map((v) => [v, '']), y: [-8, -5, -2].map((v) => [v, String(v)]) } });
    const pr = plot(P, o, { x: 560 * k, y: 660 * k, w: 1180 * k, h: 160 * k, xlim: [0, EMAX], ylim: [0, 8], k, xlabel: T.elev, ylabel: T.rb, ticks: { x: [0, 15, 30, 45].map((v) => [v, String(v)]), y: [0, 4, 8].map((v) => [v, String(v)]) } });
    body.push(pl.axes, pr.axes); const cy = [], cb = []; f.es.forEach((e, i) => { const [r, , b] = linearRGB(skySpectrum3(e, 180, h, { aerosol: o.aerosol })); cy.push([e, Math.max(-8, Math.log10(Math.max(f.Y[i], 1e-12)))]); cb.push([e, Math.min(8, r / Math.max(b, 1e-9))]); });
    body.push(curve(cy, pl.tf, P.ink, 5, k), curve(cb, pr.tf, P.main, 5, k));
    if (f.edge != null && h < 0.3) for (const [e, c, str] of [[f.edge, P.accent, T.shadow], [f.belt, P.main, T.belt]]) { const x = pl.tf([e, 0])[0]; body.push('<path d="M' + r1(x) + ' ' + r1(330 * k) + ' V' + r1(820 * k) + '" stroke="' + c + '" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(8 * k) + '"/>', txt(Math.round(x / k) + 10, e === f.edge ? 592 : 622, str + ' ' + fmt(o, e, 0) + '°', 26, c)); }
    else body.push(txt(600, 400, T.none, 30, P.ink));
    body.push(txt(120, 1000, T.hel + ' ' + fmt(o, h, 1) + '°', 32, P.main), txt(120, 1050, T.note, 22, P.ink));
    counts.h = h; counts.edge = f.edge; counts.belt = f.belt;
  }

  function height() {
    const X0 = 200, PW = 1500, pl = plot(P, o, { x: X0 * k, y: 330 * k, w: PW * k, h: 380 * k, xlim: [0, EMAX], ylim: [0, 100], k, xlabel: '', ylabel: T.alt, ticks: { x: [0, 15, 30, 45].map((v) => [v, '']), y: [0, 50, 100].map((v) => [v, String(v)]) } });
    body.push(pl.axes); const hs = [-1, -3, -5, -7], cols = [P.extra, P.accent, P.main, P.ink];
    hs.forEach((hh, i) => { const c = []; for (let e = 0; e <= EMAX; e += 1) c.push([e, SHEIGHT(e, hh)]); body.push('<g stroke-opacity=".45">' + curve(c, pl.tf, cols[i], 3.5, k) + '</g>', txt(X0 + PW - 120, Math.round(pl.tf([EMAX, SHEIGHT(EMAX, hh)])[1] / k) - 10, fmt(o, hh, 0) + '°', 24, cols[i])); });
    const cur = []; for (let e = 0; e <= EMAX; e += 0.5) cur.push([e, shadowHeight(e, 180, h)]); body.push(curve(cur, pl.tf, P.ink, 6, k));
    // colour strip below on the same elevation axis
    const cols2 = 90; for (let c = 0; c < cols2; c++) { const e = EMAX * (c + 0.5) / cols2, a = skyAt(Math.max(e, 0.3), 180, h, o.aerosol, zen), x = pl.tf([EMAX * c / cols2, 0])[0]; body.push('<rect x="' + r1(x) + '" y="' + r1(760 * k) + '" width="' + r1(PW / cols2 * k + 0.6) + '" height="' + r1(70 * k) + '" fill="' + colour(a.spec, luminance(a.spec)) + '"/>'); }
    for (const v of [0, 15, 30, 45]) { const x = pl.tf([v, 0])[0]; body.push(txt(Math.round(x / k) - 12, 870, String(v), 26, P.ink)); }
    body.push(txt(X0 + PW / 2 - 60, 910, T.elev, 28, P.ink), txt(X0, 750, T.strip, 24, P.ink));
    const f = features(h, o.aerosol); if (f.edge != null && h < 0.3) { const x = pl.tf([f.edge, 0])[0]; body.push('<path d="M' + r1(x) + ' ' + r1(330 * k) + ' V' + r1(830 * k) + '" stroke="' + P.accent + '" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(8 * k) + ' ' + r1(8 * k) + '"/>', txt(Math.round(x / k) + 10, 360, T.edgeAt + ' ' + fmt(o, f.edge, 0) + '°', 26, P.accent)); }
    body.push(txt(120, 1000, T.hel + ' ' + fmt(o, h, 1) + '°', 32, P.main), txt(120, 1050, T.note, 22, P.ink));
    counts.h = h; counts.edge = f.edge; counts.z30 = shadowHeight(30, 180, h);
  }
}
const _sh = new Map(); function SHEIGHT(e, h) { const key = e + '/' + h; if (!_sh.has(key)) _sh.set(key, shadowHeight(e, 180, h)); return _sh.get(key); }

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'panorama': [0.0, 2.0, 4.0, 7.0],
  'profile': [0.0, 2.0, 4.0, 7.0],
  'height': [0.0, 2.0, 4.0, 7.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
