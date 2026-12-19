import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// mirage: ray-traced mirages, bench look, three clips. Titles in Kolumbus.
//   road   16 s. Inferior mirage: a hot layer at the ground (T rises by dT within about 0.4 m). Rays from the eye (1.7 m) down at small angles turn upward before they reach the road: the sky is seen on the ground,
//          like water. The vertical scale is stretched about 60 times. Rays steeper than the critical angle hit the road. dT swings 0 -> 40 K -> 0.
//   duct   18 s. Superior mirage and ducting: a temperature inversion (dT within a layer 60 m up) bends light down more strongly than the Earth curves away: rays from the observer at 10 m are trapped in the duct and
//          follow the curve of the Earth for hundreds of kilometres; rays leave above it. Height stretched strongly; the inversion strength swings 0 -> 24 K -> 0, the temperature anomaly profile on the left.
//   sunl   16 s. The Novaya Zemlya effect: the Sun sinks from +0.6 to -1.6 degrees (true altitude of its centre) and is seen through the traced ray map (true against apparent altitude, on the right): the disc is squeezed
//          flat in strips and stays above the horizon after it has geometrically set; at the point where no ray arrives it vanishes.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/mirage.mjs (ray tracing in a spherical atmosphere, Bouguer invariant).
// Options: dT (inversion strength in K for `sunl`, default 16), dTmax (max for the swings), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { ray, nOf, altitudeMap, apparentFor, SUN_RADIUS_DEG, temperature } from '../../engine/physics/optics/mirage.mjs';

export const DEFAULTS = { clip: 'road', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'mg', dT: 16, dTmax: null };
const DURS = { road: 16, duct: 18, sunl: 16 }, TAU = 2 * Math.PI;
const TXT = {
  en: {
    road: () => ['The road mirage: sky on the ground', 'A hot road bends rays upward: shallow rays turn before they touch it, and the eye sees the sky'],
    duct: () => ['A duct: light that follows the Earth', 'In a strong inversion rays curve down faster than the Earth falls away and are trapped'],
    sunl: () => ['The Novaya Zemlya effect', 'Ducted light lifts and flattens the Sun: it is seen above the horizon after it has geometrically set'],
    eye: 'eye 1.7 m', ground: 'road', sky: 'rays that go on to the sky: seen as sky on the road', hit: 'rays that hit the road', crit: 'critical angle', dT: 'road hotter than air by', apart: 'mirage starts beyond', m: 'm', km: 'km', ver: 'height scale stretched about 60 times', deg: '°',
    obs: 'observer 10 m', inv: 'inversion layer', anom: 'temperature anomaly (K)', h: 'height (m)', d: 'distance (km)', trap: 'trapped in the duct', esc: 'leave the duct', hs: 'height scale stretched',
    app: 'apparent altitude (°)', tru: 'true altitude (°)', std: 'no refraction', hor: 'horizon', al: 'true altitude of the Sun', ap: 'seen at', none: 'no image', sunt: 'the Sun is below the horizon, seen above it',
  },
  fi: {
    road: () => ['Tiemirage: taivas maassa', 'Kuuma tie taivuttaa säteitä ylös: loivat säteet kääntyvät ennen tietä ja silmä näkee taivaan'],
    duct: () => ['Aaltoputki: valo seuraa Maan pintaa', 'Voimakkaassa inversiossa säteet kaareutuvat alas nopeammin kuin Maa kaareutuu pois ja jäävät loukkuun'],
    sunl: () => ['Novaja Zemljan ilmiö', 'Loukkuun jäänyt valo nostaa ja litistää Auringon: se näkyy horisontin yläpuolella laskettuaan geometrisesti'],
    eye: 'silmä 1,7 m', ground: 'tie', sky: 'säteet, jotka jatkavat taivaalle: näkyvät taivaana tiellä', hit: 'säteet, jotka osuvat tiehen', crit: 'kriittinen kulma', dT: 'tie ilmaa kuumempi', apart: 'mirage alkaa etäisyydeltä', m: 'm', km: 'km', ver: 'korkeusasteikko venytetty noin 60-kertaiseksi', deg: '°',
    obs: 'havaitsija 10 m', inv: 'inversiokerros', anom: 'lämpötilapoikkeama (K)', h: 'korkeus (m)', d: 'etäisyys (km)', trap: 'jäävät aaltoputkeen', esc: 'poistuvat putkesta', hs: 'korkeusasteikko venytetty',
    app: 'näennäinen korkeus (°)', tru: 'todellinen korkeus (°)', std: 'ei taittumista', hor: 'horisontti', al: 'Auringon todellinen korkeus', ap: 'näkyy korkeudella', none: 'ei kuvaa', sunt: 'Aurinko on horisontin alla, mutta näkyy sen yläpuolella',
  },
};
export const CLIPS = { road: { clip: 'road' }, duct: { clip: 'duct' }, sunl: { clip: 'sunl' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'road'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
// the critical angle of a road mirage: the ray that just touches the road: n(0) = n(h0) cos(alpha)
export const criticalAngle = (dT, h0 = 1.7) => (Math.acos(Math.min(1, nOf(0, dT, 'road') / nOf(h0, dT, 'road'))) * 180) / Math.PI;
export const roadDT = (s, max = 40) => (max / 2) * (1 - Math.cos(TAU * s));
export const ductDT = (s, max = 24) => (max / 2) * (1 - Math.cos(TAU * s));
export const sunAltitude = (s) => -0.5 + 1.1 * Math.cos(TAU * s) - 0.0;   // 0.6 -> -1.6 -> 0.6

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'road', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const circ = (x, y, r, fill, op = 1, stroke = 'none', w = 0) => '<circle cx="' + A(x) + '" cy="' + A(y) + '" r="' + A(r) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';
  const rect = (x, y, w, h, fill, op = 1) => '<rect x="' + A(x) + '" y="' + A(y) + '" width="' + A(w) + '" height="' + A(h) + '" fill="' + fill + '" fill-opacity="' + op + '"/>';
  const back = (p) => [p[0] / k, p[1] / k];

  if (clip === 'road') {
    const dT = roadDT(s, o.dTmax || 40), pl = plot(P, o, { x: 120, y: 300, w: 1680, h: 420, xlim: [0, 800], ylim: [0, 3.5], xlabel: T.d.replace('km', 'm'), ylabel: '', k, ticks: { x: [[0, '0'], [200, '200'], [400, '400'], [600, '600'], [800, '800']], y: [[0, '0'], [1, '1'], [2, '2'], [3, '3 m']] } });
    const g0 = back(pl.tf([0, 0])), g1 = back(pl.tf([800, 0.4])), top = back(pl.tf([800, 3.5]));
    body.push(rect(g0[0], top[1], g1[0] - g0[0], g0[1] - top[1], '#EAF3FB'), rect(g0[0], g1[1], g1[0] - g0[0], g0[1] - g1[1], '#F4B66A', Math.min(0.75, dT / 40 * 0.75)), pl.axes);
    const fan = []; for (let i = 0; i < 14; i++) fan.push(-0.08 - i * 0.04);
    let nTurn = 0; for (const a of fan) {
      const r = ray(1.7, a, { dT, mode: 'road', ds: 1, xmax: 800, hmax: 3.7, stay: 800, record: true }), lo = Math.min(...r.pts.map((q) => q[1])), up = !r.hit && r.pts[r.pts.length - 1][1] > lo + 0.02, c = up ? P.accent : P.main; if (up) nTurn++;
      body.push(curve(r.pts.filter((p) => p[1] <= 3.5), pl.tf, c, 3.2, k, 'stroke-opacity=".9"'));
      if (up) { const xv = 1.7 / Math.tan((-a * Math.PI) / 180); if (xv < 800) { const q = back(pl.tf([xv, 0])), e = back(pl.tf([0, 1.7])); body.push(line(e[0], e[1], q[0], q[1], P.accent, 1.6, 0.5, '6 8')); } }
    }
    const e = back(pl.tf([0, 1.7])); body.push(circ(e[0], e[1], 9, P.ink));
    const ca = criticalAngle(dT);
    body.push(txt(e[0] + 20, e[1] - 22, T.eye, 22, P.ink), txt(1000, 880, T.hit, 22, P.main), txt(1000, 925, T.sky, 22, P.accent), txt(120, 880, T.dT + ' ' + fmt(o, dT, 0) + ' K', 30, P.ink), txt(120, 932, T.crit + ': ' + fmt(o, ca, 2) + T.deg + (dT > 0.5 ? ' · ' + T.apart + ' ' + Math.round(1.7 / Math.tan((ca * Math.PI) / 180)) + ' ' + T.m : ''), 28, P.ink), txt(120, 985, T.ver, 22, P.ink));
    counts.dT = dT; counts.turn = nTurn; counts.crit = ca;
  } else if (clip === 'duct') {
    const dT = ductDT(s, o.dTmax || 24);
    const p1 = plot(P, o, { x: 120, y: 300, w: 330, h: 500, xlim: [0, 26], ylim: [0, 300], xlabel: T.anom, ylabel: '', k, ticks: { x: [[0, '0'], [10, '10'], [20, '20']], y: [[0, '0'], [100, '100'], [200, '200'], [300, '300']] } });
    const pc = []; for (let h = 0; h <= 300; h += 5) pc.push([temperature(h, dT, 'inversion') - temperature(h, 0, 'inversion'), h]);
    body.push(p1.axes, curve(pc, p1.tf, P.main, 5, k), txt(120, 270, T.inv, 22, P.ink));
    const p2 = plot(P, o, { x: 560, y: 300, w: 1240, h: 500, xlim: [0, 300], ylim: [0, 300], xlabel: T.d, ylabel: '', k, ticks: { x: [[0, '0'], [100, '100'], [200, '200'], [300, '300']], y: [[0, '0'], [100, '100'], [200, '200'], [300, '300 m']] } });
    body.push(p2.axes);
    const lay0 = back(p2.tf([0, 45])), lay1 = back(p2.tf([300, 75])); body.push(rect(lay0[0], lay1[1], lay1[0] - lay0[0], lay0[1] - lay1[1], '#F4B66A', 0.25 * (dT / 24)));
    let nTrap = 0; for (let i = 0; i < 13; i++) {
      const a = -0.06 + i * 0.02, r = ray(10, a, { dT, ds: 200, hmax: 400, stay: 300000, record: true }), trapped = r.outcome === 'trapped';
      if (trapped) nTrap++; body.push(curve(r.pts.filter((p) => p[0] <= 300000).map((p) => [p[0] / 1000, p[1]]).filter((p) => p[1] <= 300), p2.tf, trapped ? P.accent : P.main, 3, k, 'stroke-opacity=".85"'));
    }
    const e = back(p2.tf([0, 10])); body.push(circ(e[0], e[1], 8, P.ink), txt(e[0] + 16, e[1] - 18, T.obs, 20, P.ink));
    body.push(txt(120, 925, T.inv + ': ' + fmt(o, dT, 0) + ' K', 30, P.ink), txt(120, 970, T.trap + ' = ' + nTrap, 26, P.accent), txt(120, 1010, T.esc, 22, P.main), txt(120, 1050, T.hs + ' ×400', 20, P.ink));
    counts.dT = dT; counts.trapped = nTrap;
  } else {
    const dT = o.dT, rows = altitudeMap(dT), htrue = sunAltitude(s), ppd = 300, cx = 520, hy = 740, X0 = 120, Y0 = 300, PW = 820, PH = 660;
    const ay = (a) => hy - a * ppd;
    body.push('<defs><linearGradient id="' + o.uid + 'sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F4E86"/><stop offset="1" stop-color="#F0B87A"/></linearGradient><clipPath id="' + o.uid + 'pc"><rect x="' + A(X0) + '" y="' + A(Y0) + '" width="' + A(PW) + '" height="' + A(PH) + '"/></clipPath></defs>');
    const strips = []; const NS = 60, apps = apparentFor(rows, htrue);
    for (let i = 0; i < NS; i++) {
      const yt = htrue - SUN_RADIUS_DEG + (2 * SUN_RADIUS_DEG * (i + 0.5)) / NS, w = Math.sqrt(Math.max(0, SUN_RADIUS_DEG ** 2 - (yt - htrue) ** 2)), ap = apparentFor(rows, yt), a1 = apparentFor(rows, yt - SUN_RADIUS_DEG / NS), a2 = apparentFor(rows, yt + SUN_RADIUS_DEG / NS);
      if (!ap.length || !a1.length || !a2.length) continue;
      const ya = ay(a1[0]), yb = ay(a2[0]), top = Math.min(ya, yb), hgt = Math.max(Math.abs(ya - yb), 0.6) + 1.5;
      strips.push(rect(cx - w * ppd, top, 2 * w * ppd, hgt, '#FFC94D'));
    }
    body.push('<g clip-path="url(#' + o.uid + 'pc)"><rect x="' + A(X0) + '" y="' + A(Y0) + '" width="' + A(PW) + '" height="' + A(hy - Y0) + '" fill="url(#' + o.uid + 'sk)"/>' + rect(X0, hy, PW, Y0 + PH - hy, '#1C2B3A') + strips.join('') + '</g>', line(X0, hy, X0 + PW, hy, P.ink, 3), '<rect x="' + A(X0) + '" y="' + A(Y0) + '" width="' + A(PW) + '" height="' + A(PH) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + A(2.5) + '"/>');
    body.push(txt(X0 + 14, hy - 12, T.hor, 22, '#FFFFFF'));
    const p = plot(P, o, { x: 1080, y: 330, w: 700, h: 470, xlim: [-0.5, 1.5], ylim: [-2.5, 1.5], xlabel: T.app, ylabel: '', k, ticks: { x: [[0, '0'], [0.5, '0,5'], [1, '1'], [1.5, '1,5']].map(([a, b]) => [a, o.lang === 'fi' ? b : b.replace(',', '.')]), y: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1']] } });
    body.push(p.axes, curve([[-0.5, -0.5], [1.5, 1.5]], p.tf, P.ink, 2, k, 'stroke-opacity=".35" stroke-dasharray="10 8"'), curve(rows.map(([a, b]) => [a, b]), p.tf, P.main, 5, k));
    body.push(txt(1080, 305, T.tru + ' — ' + T.std + ' (dashed)', 22, P.ink));
    if (apps.length) { const m = back(p.tf([apps[0], htrue])); body.push(circ(m[0], m[1], 10, P.ink)); }
    body.push(txt(1080, 940, T.al + ': ' + fmt(o, htrue, 2) + '°', 28, P.ink), txt(1080, 985, apps.length ? T.ap + ' ' + fmt(o, apps[0], 2) + '°' + (htrue < 0 && apps[0] > 0 ? ' · ' + T.sunt : '') : T.none, 26, apps.length ? P.accent : P.main), txt(1080, 1030, T.inv + ': ' + fmt(o, dT, 0) + ' K', 22, P.ink));
    counts.htrue = htrue; counts.apparent = apps.length ? apps[0] : null; counts.nstrips = strips.length;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'road': [0.0, 2.0, 4.0, 8.0],
  'duct': [0.0, 2.0, 4.0, 8.0],
  'sunl': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
