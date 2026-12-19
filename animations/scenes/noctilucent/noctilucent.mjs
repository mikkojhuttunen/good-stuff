import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// noctilucent: noctilucent clouds, bench look, three clips. Titles in Kolumbus.
//   geometry  16 s. A cross-section of the Earth (true horizontal scale, vertical stretched 2 times): the observer, the ice layer at 83 km, the sun's rays at depression delta below the horizon (0 -> 18 -> 0 degrees) and the
//             Earth's shadow. The layer stays lit far above the shadow: it can be seen between the horizon and the elevation where the shadow edge crosses the layer, for delta between about 6 degrees (the sky is dark enough)
//             and 18 degrees (the layer falls into the shadow too).
//   sky       18 s. The view towards the sun's azimuth (azimuth -75..75 degrees, elevation 0..30) while delta goes 3 -> 17 -> 3 degrees: the twilight sky (twilight.mjs) with silvery-blue wave patterns on the layer, lit where the
//             sun's depression at the cloud point (delta - theta cos(azimuth)) is below 9.2 degrees; deep inside the lit zone the light is blue (ozone absorbs yellow and red on the long path), near its edge orange.
//   season    16 s. Why only in summer: the temperature profile of the mesopause at 60 N through the year (130 K at 88 km at midsummer, 185 K at 100 km in winter) with the frost point of water vapour (4 ppmv), and the mesopause
//             temperature against the day of the year: ice forms only for about ten weeks around midsummer.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/nlc.mjs (geometry, light colour via skycolour.mjs, frost point), sky colours from twilight.mjs.
// Options: dmax (geometry: maximum depression), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { skyAt, lum, meanLum } from '../../engine/physics/optics/twilight.mjs';
import { R, H, D2R, critical, elevationOf, thetaOf, lit, visibleElevations, cloudLight, frostPoint, temperature, SUMMER, WINTER, mesopauseT, season } from '../../engine/physics/optics/nlc.mjs';

export const DEFAULTS = { clip: 'geometry', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'nl', dmax: 18, d: null };
const DURS = { geometry: 16, sky: 18, season: 16 }, TAU = 2 * Math.PI, VX = 2, SKYC = '#0B1530', SEA = '#050B1B';
const MONTHS = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], fi: ['tammi', 'helmi', 'maalis', 'huhti', 'touko', 'kesä', 'heinä', 'elo', 'syys', 'loka', 'marras', 'joulu'] };
const TXT = {
  en: {
    geometry: () => ['Clouds at the edge of space', 'High ice clouds stay in sunlight long after the sky below is in the Earth’s shadow'],
    sky: () => ['Noctilucent clouds', 'Silvery-blue waves shine in the twilight sky, blue deep in the lit zone and orange at its edge'],
    season: () => ['Why only in summer', 'The summer mesopause is the coldest place on Earth: cold enough for water ice, only for ten weeks'],
    dep: 'sun depression', obs: 'observer', layer: 'ice layer, 83 km', shadow: 'Earth’s shadow', vs: 'vertical scale stretched ×2', bright: 'the sky is still too bright', visible: 'layer seen at elevations', none: 'the layer is in shadow too', all: 'the whole layer is lit up to the zenith', deg: '°', to: 'to', rays: 'sunlight',
    el: 'elevation (°)', az: 'azimuth from the sun (°)', blue: 'deep in the lit zone: blue', edge: 'at the edge of the shadow: orange',
    temp: 'temperature (K)', hgt: 'height (km)', summer: 'summer', winter: 'winter', now: 'this date', frost: 'frost point (4 ppmv)', ice: 'ice forms', day: 'day of the year', tm: 'mesopause temperature (K)', sea: 'noctilucent season', note: 'single scattering sky; ice particles 50 nm; lit test in a flat approximation; mesopause profiles are models',
  },
  fi: {
    geometry: () => ['Pilvet avaruuden reunalla', 'Korkeat jäähileet pysyvät auringonvalossa kauan sen jälkeen kun alla oleva taivas on Maan varjossa'],
    sky: () => ['Yöpilvet', 'Hopeansiniset aallot loistavat hämärässä taivaalla: sinisiä valaistun alueen sisällä, oransseja sen reunalla'],
    season: () => ['Miksi vain kesällä', 'Kesän mesopaussi on Maan kylmin paikka: tarpeeksi kylmä vesijäälle, vain kymmenen viikkoa'],
    dep: 'auringon syvyys', obs: 'havaitsija', layer: 'jääkerros, 83 km', shadow: 'Maan varjo', vs: 'pystyasteikko venytetty ×2', bright: 'taivas on vielä liian kirkas', visible: 'kerros näkyy korkeuskulmilla', none: 'kerroskin on varjossa', all: 'koko kerros on valaistu zeniittiin asti', deg: '°', to: '–', rays: 'auringonvalo',
    el: 'korkeuskulma (°)', az: 'atsimuutti auringosta (°)', blue: 'valaistun alueen sisällä: sininen', edge: 'varjon reunalla: oranssi',
    temp: 'lämpötila (K)', hgt: 'korkeus (km)', summer: 'kesä', winter: 'talvi', now: 'tämä päivä', frost: 'kastepiste (4 ppmv)', ice: 'jäätä syntyy', day: 'vuoden päivä', tm: 'mesopaussin lämpötila (K)', sea: 'yöpilvikausi', note: 'yksittäissirontataivas; jäähiukkaset 50 nm; valaistustesti tasoapproksimaatiolla; mesopaussin profiilit ovat malleja',
  },
};
export const CLIPS = { geometry: { clip: 'geometry' }, sky: { clip: 'sky' }, season: { clip: 'season' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'geometry'];
const fmt = (o, x, n = 1) => (o.lang === 'fi' ? x.toFixed(n).replace('.', ',') : x.toFixed(n)).replace('-', '−');
export const depression = (s, max = 18) => (max / 2) * (1 - Math.cos(TAU * s));      // geometry: 0 -> max -> 0
export const skyDepression = (s) => 10 - 7 * Math.cos(TAU * s);                      // sky: 3 -> 17 -> 3
export const dayOf = (s) => 1 + 364 * s;
export const dateStr = (d, lang = 'en') => { const L = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let m = 0, x = Math.round(d); while (m < 11 && x > L[m]) { x -= L[m]; m++; } return lang === 'fi' ? x + '. ' + MONTHS.fi[m] + 'k.' : MONTHS.en[m] + ' ' + x; };
const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const srgb = (v) => { const c = Math.max(0, Math.min(1, v)); return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; };
const to255 = (c) => '#' + c.map((v) => Math.round(255 * Math.max(0, Math.min(1, v))).toString(16).padStart(2, '0')).join('');
// display of the sky: compress the luminance with x / (1 + x), hue kept; returns sRGB (0..1)
const shadeRGB = (rgb, e) => { const Y = lum(rgb), x = Y * e, f = Y > 0 ? (x / (1 + x)) / Y : 0; let c = rgb.map((v) => v * f); const m = Math.max(...c); if (m > 1) c = c.map((v) => v / m); return c.map(srgb); };
// the cloud pattern: density 0..1 at ground-plane position (X, Y) km on the layer and time (wave bands of 70 km and 35 km, drifting, in patches)
export function density(X, Y, tt) {
  const w1 = Math.sin(TAU * (Y * Math.cos(0.5) + X * Math.sin(0.5)) / 70 + 0.8 + 3 * tt), w2 = Math.sin(TAU * (Y * Math.cos(-0.9) + X * Math.sin(-0.9)) / 35 + 2 * TAU * tt),
    p = 0.5 + 0.5 * Math.sin(TAU * X / 260 + 1.3 + TAU * tt) * Math.sin(TAU * Y / 340 + 0.4);
  return sstep(0.3, 0.75, 0.5 + 0.28 * w1 + 0.12 * w2 + 0.45 * (p - 0.5));
}
const ELT = Array.from({ length: 61 }, (_, i) => thetaOf(i * 0.5));   // theta (degrees) for elevations 0, 0.5, ..., 30

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H_ = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'geometry', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const rect = (x, y, w, h, fill, op = 1) => '<rect x="' + A(x) + '" y="' + A(y) + '" width="' + A(w) + '" height="' + A(h) + '" fill="' + fill + '" fill-opacity="' + op + '"/>';
  const back = (p) => [p[0] / k, p[1] / k];
  if (clip === 'geometry') {
    const d = o.d != null ? o.d : depression(s, o.dmax), X0 = 120, PW = 1680, KM0 = -200, KM1 = 1300, sx = PW / (KM1 - KM0), YO = 560;   // YO: pixel row of the observer's height
    const px = (x, y) => [X0 + (x - KM0) * sx, YO - y * sx * VX], earth = (th) => [R * Math.sin(th * D2R), R * Math.cos(th * D2R) - R], layerPt = (th) => [(R + H) * Math.sin(th * D2R), (R + H) * Math.cos(th * D2R) - R];
    const arc = (f, a, b, n = 140) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(px(...f(a + ((b - a) * i) / n))); return pts; };
    const path = (pts, close) => 'M' + pts.map((p) => A(p[0]) + ' ' + A(p[1])).join('L') + (close ? 'Z' : '');
    const th0 = (KM0 / R) / D2R, th1 = (KM1 / R) / D2R, surf = arc(earth, th0, th1), cid = o.uid + 'g';
    body.push('<defs><clipPath id="' + cid + '"><rect x="' + A(X0) + '" y="' + A(270) + '" width="' + A(PW) + '" height="' + A(620) + '"/></clipPath></defs>');
    body.push('<g clip-path="url(#' + cid + ')">');
    body.push(rect(X0, 270, PW, 620, '#EAF1F8'));
    // shadow: below the grazing ray through the terminator (theta = d), left of it
    const T0 = earth(d), dir = [-Math.cos(d * D2R), Math.sin(d * D2R)], far = [T0[0] + dir[0] * 1900, T0[1] + dir[1] * 1900];
    if (d > 0) body.push('<path d="' + path([px(...T0), px(...far), px(far[0], -400), px(T0[0], -400)], true) + '" fill="' + SKYC + '" fill-opacity=".55"/>');
    body.push('<path d="' + path([...surf, px(KM1, -400), px(KM0, -400)], true) + '" fill="#5A6672"/>');
    // sun's rays (they go left and up); stopped by the Earth
    for (let y0 = -300; y0 <= 420; y0 += 24) {
      let x = KM1 + 200, y = y0 + (KM1 + 200 - KM1) * 0; const stepKm = 3; let pts = [px(x, y)];
      // march until the ray is out of the window or inside the Earth
      for (let i = 0; i < 700; i++) { x += dir[0] * stepKm; y += dir[1] * stepKm; if (x * x + (y + R) * (y + R) < R * R) break; pts.push(px(x, y)); if (x < KM0 - 50) break; }
      if (pts.length > 1) body.push('<path d="' + path(pts) + '" stroke="#E58A00" stroke-width="' + A(2) + '" stroke-opacity=".45" fill="none"/>');
    }
    // the layer: thin everywhere, bright where lit and above the horizon
    const hiTh = critical(H), lay = arc(layerPt, th0, th1); body.push('<path d="' + path(lay) + '" stroke="' + P.accent + '" stroke-width="' + A(3) + '" stroke-opacity=".35" fill="none"/>');
    let lo = null; for (let th = 0; th <= hiTh + 1e-9; th += 0.02) if (lit(th, d)) { lo = th; break; }
    if (lo !== null && d >= 0) body.push('<path d="' + path(arc(layerPt, lo, hiTh, 80)) + '" stroke="#2A7DE1" stroke-width="' + A(9) + '" stroke-linecap="round" fill="none"/>');
    body.push('</g>');
    const O = px(0, 0); body.push('<circle cx="' + A(O[0]) + '" cy="' + A(O[1]) + '" r="' + A(9) + '" fill="' + P.ink + '"/>', line(O[0], O[1], O[0] + 520, O[1], P.ink, 1.5, 0.5, '6 8'));
    if (lo !== null && d >= 0) { for (const th of [lo, hiTh]) { const q = px(...layerPt(th)), e = elevationOf(th); body.push(line(O[0], O[1], q[0], q[1], P.ink, 2, 0.7)); } }
    body.push(txt(O[0] - 20, O[1] + 44, T.obs, 28, P.ink), txt(X0 + 20, 420 - 20 - 100, T.layer, 28, P.accent), txt(X0 + 20, 860, T.shadow, 28, '#22303F'), txt(X0 + PW - 480, 300, T.vs, 26, P.ink));
    // readouts
    const ve = d >= 0 ? visibleElevations(d) : null, crit = critical(H);
    body.push(txt(120, 960, T.dep + ': ' + fmt(o, d, 1) + '°', 44, P.ink));
    const msg = d < 6 ? T.bright : !ve ? T.none : d <= crit ? T.all : T.visible + ' 0° ' + T.to + ' ' + fmt(o, ve[1], 0) + '°';
    body.push(txt(120, 1015, msg, 36, P.ink)); counts.d = d; counts.top = ve ? ve[1] : 0;
  } else if (clip === 'sky') {
    const d = o.d != null ? o.d : skyDepression(s), tt = s, X0 = 120, Y0 = 290, PW = 1680, PH = 336, AZ = 75, EM = 30, hs = -Math.min(d, 9), crit = critical(H);
    const expo = 60 * (0.013 / Math.max(meanLum(hs), 1e-12)) ** 0.45 * Math.min(1, Math.pow(10, -(Math.max(0, d - 9)) / 5)), cw = 1.5, ch = 1, out = [];
    for (let az = -AZ; az < AZ; az += cw) for (let el = 0; el < EM; el += ch) {
      const azc = az + cw / 2, elc = el + ch / 2, sky = shadeRGB(skyAt(hs, Math.abs(azc), elc, 0.04), expo);
      const th = ELT[Math.min(60, Math.round(elc * 2))] , dq = d - th * Math.cos(azc * D2R), litv = sstep(0, 1, (crit - dq) / 0.9);
      let c = sky;
      if (litv > 0) {
        let dn = 0; for (let ia = -1; ia <= 1; ia++) for (let ie = -1; ie <= 1; ie++) { const aa = azc + ia * cw / 3, ee = Math.min(30, Math.max(0, elc + ie * ch / 3)), tq = ELT[Math.min(60, Math.round(ee * 2))]; dn += density(R * tq * D2R * Math.sin(aa * D2R), R * tq * D2R * Math.cos(aa * D2R), tt) / 9; }
        const cl = cloudLight(Math.max(-1, dq)), a = dn * litv * sstep(5.5, 8.5, d);
        if (cl && a > 0.003) { const bri = Math.min(1, 0.25 + 0.75 * Math.sqrt(cl.Y)) * (1 - 0.55 * sstep(0.5, 3, th * 0.3)), nlc = cl.hue.map((v) => srgb(v * bri)); c = c.map((v, i) => v * (1 - 0.88 * a) + nlc[i] * 0.88 * a); }
      }
      out.push('<rect x="' + A(X0 + ((az + AZ) * PW) / (2 * AZ)) + '" y="' + A(Y0 + PH - ((el + ch) * PH) / EM) + '" width="' + A((cw * PW) / (2 * AZ) + 1.4) + '" height="' + A((ch * PH) / EM + 1.4) + '" fill="' + to255(c) + '"/>');
    }
    body.push(out.join(''), rect(X0, Y0 + PH, PW, 30, SEA), line(X0, Y0 + PH, X0 + PW, Y0 + PH, P.accent, 2, 0.6));
    [-60, -30, 0, 30, 60].forEach((az) => { const x = X0 + ((az + AZ) * PW) / (2 * AZ); body.push(line(x, Y0 + PH + 30, x, Y0 + PH + 42, P.ink, 2), txt(x - 22, Y0 + PH + 80, az === 0 ? '0°' : fmt(o, az, 0) + '°', 28, P.ink)); });
    [10, 20, 30].forEach((el) => body.push(txt(X0 - 78, Y0 + PH - (el * PH) / EM + 10, el + '°', 28, P.ink)));
    body.push(txt(X0, Y0 - 16, T.el, 28, P.ink), txt(X0 + PW - 400, Y0 - 16, T.az, 28, P.ink));
    body.push(txt(120, 880, T.dep + ': ' + fmt(o, d, 1) + '°', 44, P.ink), txt(120, 936, d < 6 ? T.bright : d > crit + 9 ? T.none : '', 34, P.ink));
    body.push(txt(120, 990, T.blue + '    ' + T.edge, 30, P.ink), txt(120, 1040, T.note, 26, P.ink));
    counts.d = d;
  } else {
    const day = dayOf(s), tm = mesopauseT(day), w = (190 - tm) / 60, zm = 88 + 12 * (1 - w);
    const pl = plot(P, o, { x: 160, y: 290, w: 700, h: 520, xlim: [110, 280], ylim: [50, 110], xlabel: T.temp, ylabel: T.hgt, k, ticks: { x: [[120, '120'], [160, '160'], [200, '200'], [240, '240'], [280, '280']], y: [[60, '60'], [80, '80'], [100, '100']] } });
    // frost point curve and the temperature profile
    const fz = [], tz = [], sm = []; for (let z = 60; z <= 108; z += 1) { fz.push([frostPoint(z), z]); tz.push([temperature(z, tm, zm), z]); }
    const T83 = temperature(83, tm, zm), tf83 = frostPoint(83), cold = tz.filter((p, i) => p[0] < fz[i][0]);
    body.push(pl.axes, curve(fz, pl.tf, '#2A7DE1', 4, k, 'stroke-dasharray="14 10"'), curve(tz, pl.tf, P.main, 6, k));
    if (cold.length > 1) body.push(curve(cold, pl.tf, '#2A7DE1', 14, k, 'stroke-opacity=".55"'));
    // summer and winter reference profiles (thin)
    body.push(curve(Array.from({ length: 49 }, (_, i) => [temperature(60 + i, SUMMER.tm, SUMMER.zm), 60 + i]), pl.tf, P.ink, 2, k, 'stroke-opacity=".3"'), curve(Array.from({ length: 49 }, (_, i) => [temperature(60 + i, WINTER.tm, WINTER.zm), 60 + i]), pl.tf, P.ink, 2, k, 'stroke-opacity=".3"'));
    body.push(txt(170, 780, T.summer + ' / ' + T.winter, 24, P.ink), txt(pl.tf([166, 62])[0] / k, pl.tf([166, 62])[1] / k, T.frost, 22, '#2A7DE1'));
    if (cold.length > 1) { const q = back(pl.tf([cold[0][0] + 6, cold[cold.length - 1][1] + 2])); body.push(txt(q[0] + 12, q[1], T.ice, 30, '#2A7DE1')); }
    // right plot: mesopause temperature through the year
    const pr = plot(P, o, { x: 1020, y: 290, w: 780, h: 520, xlim: [1, 365], ylim: [120, 200], xlabel: T.day, ylabel: T.tm, k, ticks: { x: [[1, '1'], [91, '91'], [182, '182'], [274, '274'], [365, '365']], y: [[130, '130'], [150, '150'], [170, '170'], [190, '190']] } });
    const se = season(), a = se ? back(pr.tf([se[0], 200])) : null, bb = se ? back(pr.tf([se[1], 120])) : null;
    if (se) body.push(rect(a[0], a[1], bb[0] - a[0], bb[1] - a[1], '#2A7DE1', 0.16));
    body.push(pr.axes, curve(Array.from({ length: 365 }, (_, i) => [i + 1, mesopauseT(i + 1)]), pr.tf, P.main, 5, k));
    const f0 = back(pr.tf([1, tf83])), f1 = back(pr.tf([365, tf83])); body.push(line(f0[0], f0[1], f1[0], f1[1], '#2A7DE1', 3, 0.9, '14 10'));
    if (se) body.push(txt(a[0] + 10, a[1] + 40, T.sea, 26, '#2A7DE1'), txt(bb[0] + 14, a[1] + 80, dateStr(se[0], o.lang) + ' – ' + dateStr(se[1], o.lang), 26, P.ink));
    const mk = back(pr.tf([day, tm])); body.push('<circle cx="' + A(mk[0]) + '" cy="' + A(mk[1]) + '" r="' + A(14) + '" fill="' + P.main + '" stroke="' + P.ink + '" stroke-width="' + A(3) + '"/>');
    const mp = back(pl.tf([T83, 83])); body.push('<circle cx="' + A(mp[0]) + '" cy="' + A(mp[1]) + '" r="' + A(11) + '" fill="' + (T83 < tf83 ? '#2A7DE1' : P.ink) + '" stroke="' + P.ink + '" stroke-width="' + A(2) + '"/>');
    body.push(txt(160, 960, T.now + ': ' + dateStr(day, o.lang) + '   T(83 km) = ' + fmt(o, T83, 0) + ' K   ' + (T83 < tf83 ? T.ice : ''), 38, P.ink), txt(160, 1015, T.note, 26, P.ink));
    counts.day = day; counts.T83 = T83; counts.cold = T83 < tf83 ? 1 : 0;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H_], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'geometry': [0.0, 2.0, 4.0, 8.0],
  'sky': [0.0, 2.0, 4.0, 8.0],
  'season': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
