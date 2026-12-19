import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// bow-polarisation: why the rainbow is polarised, and what a polarising filter does to it. Bench look. Three clips (16 s each).
//   fresnel   One drop and one ray (impact parameter b sweeping 0.05 -> 0.98 -> 0.05). The back reflection at about 40 degrees inside the drop is close to the internal Brewster angle (36.9 degrees):
//             the component polarised parallel to the plane of incidence (p, double arrow) is hardly reflected, the perpendicular one (s, circle with a dot) is. Right: Fresnel reflectance of both against the
//             angle of incidence, Brewster angle 53.1 degrees; the marker is where this ray strikes. The state before and after the drop is drawn with the brightness not to scale.
//   degree    Exact Mie intensities of the two polarisations near the bows (tangential = S1, radial = S2) for a drop radius sweeping 100 -> 15 -> 100 micrometres, and the degree of polarisation: about 90 to 95 per cent
//             at the primary bow, still high for small drops, low between the bows.
//   polariser The bow seen through a rotating polarising filter. The light is polarised along the tangent of the arc, so the filter extinguishes the top of the bow when it is vertical and the sides
//             when it is horizontal: a dark patch that sweeps round the arc. Right: transmitted brightness against the filter angle at the top and at the left foot of the bow.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/raindrop.mjs (Fresnel, Brewster, ray trace) and mie.mjs.
// Options: b (impact parameter, fresnel), a (drop radius in micrometres, degree clip), alpha (filter angle in degrees, polariser clip), disc (sun disc width in degrees, degree clip), style, palette, text, lang, labels, transparent, font.

import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { waterIndex, trace, fresnelSP, polarisedWeight, brewster, rainbowAngle, minDeviationB, WL } from '../../engine/physics/optics/raindrop.mjs';
import { mieCoefficients, polarised } from '../../engine/physics/optics/mie.mjs';
import { spectrumHex } from '../rainbow/rainbow.mjs';

export const DEFAULTS = { clip: 'fresnel', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'bp', b: null, a: null, alpha: null, disc: 0.53 };
const DURS = { fresnel: 16, degree: 16, polariser: 16 }, D2R = Math.PI / 180, NG = waterIndex(WL.green), WLG = 0.55;
const TXT = {
  en: {
    fresnel: () => ['Why the rainbow is polarised', 'The back reflection is close to the Brewster angle: only the perpendicular (s) component is reflected'],
    degree: () => ['How polarised is the rainbow?', 'Exact scattering: the light is polarised along the bow, around 90 % at the primary bow'],
    polariser: () => ['A polarising filter and the rainbow', 'Turn the filter: the bow vanishes where its polarisation is crossed with the filter'],
    sunl: 'sunlight →', state: 'polarisation state (brightness not to scale)', unp: 'unpolarised', after: 'after the drop', sp: 's: perpendicular to the plane of incidence', pp: 'p: in the plane of incidence',
    ang: 'angle of incidence (degrees)', refl: 'reflectance', brew: 'Brewster angle', rs: 'reflectance s', rpp: 'reflectance p', inc: 'this ray strikes at', deg: 'degree of polarisation',
    angs: 'angle from the antisolar point (degrees)', rel: 'brightness (relative)', tang: 'tangential (S1)', radl: 'radial (S2)', rad: 'drop radius', mic: 'µm', prim: 'primary bow', sec: 'secondary bow', peak: 'at the bow peak',
    alpha: 'filter angle α', trans: 'transmitted brightness', top: 'top of the bow', foot: 'left foot of the bow', model: 'ray model (Fresnel): primary', hor: 'horizon',
  },
  fi: {
    fresnel: () => ['Miksi sateenkaari on polarisoitunut', 'Takaheijastus on lähellä Brewsterin kulmaa: vain kohtisuora (s) komponentti heijastuu'],
    degree: () => ['Kuinka polarisoitunut sateenkaari on?', 'Tarkka sironta: valo on polarisoitunut kaaren suuntaisesti, noin 90 % ensisijaisella kaarella'],
    polariser: () => ['Polarisaatiosuodatin ja sateenkaari', 'Käännä suodatinta: kaari häviää siellä, missä sen polarisaatio on suodattimeen nähden ristikkäinen'],
    sunl: 'auringonvalo →', state: 'polarisaatiotila (kirkkaus ei mittakaavassa)', unp: 'polarisoimaton', after: 'pisaran jälkeen', sp: 's: kohtisuoraan tulotasoon', pp: 'p: tulotasossa',
    ang: 'tulokulma (astetta)', refl: 'heijastuskerroin', brew: 'Brewsterin kulma', rs: 'heijastuskerroin s', rpp: 'heijastuskerroin p', inc: 'tämä säde osuu kulmassa', deg: 'polarisaatioaste',
    angs: 'kulma vastapisteestä (astetta)', rel: 'kirkkaus (suhteellinen)', tang: 'tangentiaalinen (S1)', radl: 'säteittäinen (S2)', rad: 'pisaran säde', mic: 'µm', prim: 'ensisijainen kaari', sec: 'toissijainen kaari', peak: 'kaaren huipulla',
    alpha: 'suodattimen kulma α', trans: 'läpäissyt kirkkaus', top: 'kaaren huippu', foot: 'kaaren vasen jalka', model: 'sädemalli (Fresnel): ensisijainen', hor: 'horisontti',
  },
};
export const CLIPS = { fresnel: { clip: 'fresnel' }, degree: { clip: 'degree' }, polariser: { clip: 'polariser' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'fresnel'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
// Mie intensities of the two polarisations at the bow angle theta, smoothed over the sun disc; returns arrays of [theta, i1, i2]
export function bowPolarisation(aUm, lo, hi, step, discDeg = 0) {
  const co = mieCoefficients(NG, 2 * Math.PI * aUm / WLG), th = [], i1 = [], i2 = [];
  for (let t = lo; t <= hi + 1e-9; t += step) { const [a, b] = polarised(co, 180 - t); th.push(t); i1.push(a); i2.push(b); }
  const h = Math.round(discDeg / step / 2), sm = (arr) => arr.map((_, i) => { let s = 0, c = 0; for (let q = -h; q <= h; q++) if (arr[i + q] !== undefined) { s += arr[i + q]; c++; } return s / c; });
  const s1 = h ? sm(i1) : i1, s2 = h ? sm(i2) : i2; return th.map((t, i) => [t, s1[i], s2[i]]);
}
// Transmitted fraction of light of degree of polarisation P, polarised along the angle tau (degrees), through a filter at angle alpha
export const transmitted = (P, tau, alpha) => { const d = (alpha - tau) * D2R; return (1 + P) / 2 * Math.cos(d) ** 2 + (1 - P) / 2 * Math.sin(d) ** 2; };

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'fresnel', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, col = [P.main, P.accent];
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  if (clip === 'fresnel') fresnel(); else if (clip === 'degree') degree(); else polariser();
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };

  // polarisation symbols at the point (x, y): s = circle with a dot (radius ~ sqrt of the share), p = double arrow in the plane (length ~ sqrt of the share)
  function symbol(x, y, shareS, shareP, c) {
    const rs = 6 + 22 * Math.sqrt(shareS), lp = 4 + 40 * Math.sqrt(shareP), x0 = x * k, y0 = y * k;
    body.push('<circle cx="' + r1(x0) + '" cy="' + r1(y0) + '" r="' + r1(rs * k) + '" fill="none" stroke="' + c + '" stroke-width="' + r1(3 * k) + '"/><circle cx="' + r1(x0) + '" cy="' + r1(y0) + '" r="' + r1(3.5 * k) + '" fill="' + c + '"/>');
    body.push('<path d="M' + r1(x0) + ' ' + r1(y0 - lp * k) + ' V' + r1(y0 + lp * k) + ' M' + r1(x0 - 7 * k) + ' ' + r1(y0 - lp * k + 9 * k) + ' L' + r1(x0) + ' ' + r1(y0 - lp * k) + ' L' + r1(x0 + 7 * k) + ' ' + r1(y0 - lp * k + 9 * k) + ' M' + r1(x0 - 7 * k) + ' ' + r1(y0 + lp * k - 9 * k) + ' L' + r1(x0) + ' ' + r1(y0 + lp * k) + ' L' + r1(x0 + 7 * k) + ' ' + r1(y0 + lp * k - 9 * k) + '" fill="none" stroke="' + c + '" stroke-width="' + r1(3 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
  }

  function fresnel() {
    const C = [620 * k, 560 * k], R = 250 * k, px = (p) => [C[0] + p[0] * R, C[1] - p[1] * R], bm = minDeviationB(NG, 1);
    const bb = o.b != null ? o.b : 0.05 + 0.93 * (0.5 - 0.5 * Math.cos(2 * Math.PI * s)), tr = trace(bb, NG, 1), E = px(tr.pts[0]), Bp = px(tr.pts[1]), X = px(tr.pts[2]);
    body.push('<circle cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(R) + '" fill="' + P.accent + '" fill-opacity=".10" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '"/>');
    let d = 'M' + r1(120 * k) + ' ' + r1(E[1]) + ' L' + r1(E[0]) + ' ' + r1(E[1]) + ' L' + r1(Bp[0]) + ' ' + r1(Bp[1]) + ' L' + r1(X[0]) + ' ' + r1(X[1]);
    if (tr.dOut) d += ' L' + r1(X[0] + tr.dOut[0] * 300 * k) + ' ' + r1(X[1] - tr.dOut[1] * 300 * k);
    body.push('<path d="' + d + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(4.5 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
    const w = polarisedWeight(bb, NG, 1), tot = w.s + w.p, [sx, sy] = [px(tr.pts[0])[0] / k, px(tr.pts[0])[1] / k];
    symbol(980, 300, 0.5, 0.5, P.ink);
    symbol(980, 770, w.s / tot, w.p / tot, P.main);
    body.push(txt(900, 245, T.unp, 26, P.ink), txt(720, 850, T.after + ': ' + fmt(o, 100 * w.degree, 0) + ' % s', 28, P.main), txt(120, 905, T.state, 24, P.ink));
    const pl = plot(P, o, { x: 1190 * k, y: 400 * k, w: 560 * k, h: 340 * k, xlim: [0, 90], ylim: [0, 1], k, xlabel: T.ang, ylabel: T.refl, ticks: { x: [0, 30, 60, 90].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes);
    const cs = [], cp = []; for (let i = 0; i <= 89.5; i += 0.5) { const f = fresnelSP(i * D2R, NG); cs.push([i, f.rs]); cp.push([i, f.rp]); }
    body.push(curve(cs, pl.tf, col[1], 5, k), curve(cp, pl.tf, col[0], 5, k));
    const bw = brewster(NG), [bx0, by0] = pl.tf([bw, 0]), [, by1] = pl.tf([bw, 1]); body.push('<path d="M' + r1(bx0) + ' ' + r1(by0) + ' V' + r1(by1) + '" stroke="' + P.extra + '" stroke-width="' + r1(2.5 * k) + '" stroke-dasharray="' + r1(9 * k) + ' ' + r1(8 * k) + '"/>');
    const ia = Math.asin(bb) / D2R; for (const [v, c] of [[w.rs, col[1]], [w.rp, col[0]]]) { const [mx, my] = pl.tf([ia, v]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(9 * k) + '" fill="' + c + '"/>'); }
    body.push(txt(1200, 300, T.rs + ' (s)', 26, col[1]), txt(1500, 300, T.rpp + ' (p)', 26, col[0]), txt(1200, 260, T.brew + ' ' + fmt(o, bw) + '°', 26, P.extra));
    body.push(txt(120, 945, T.sunl, 30, P.extra), txt(120, 995, T.inc + ' ' + fmt(o, ia) + '°', 30, P.ink));
    counts.b = bb; counts.i = ia; counts.rs = w.rs; counts.rp = w.rp; counts.degree = w.degree; counts.brewster = bw; counts.degreeBow = polarisedWeight(bm, NG, 1).degree;
  }

  function degree() {
    const a = o.a != null ? o.a : Math.pow(10, 1.6 + 0.4 * Math.cos(2 * Math.PI * s)), lo = 30, hi = 60, step = 0.05, d = bowPolarisation(a, lo, hi, step, o.disc), mx = Math.max(...d.filter((p) => p[0] < 46).map((p) => p[1] + p[2]));
    const pl = plot(P, o, { x: 110 * k, y: 400 * k, w: 760 * k, h: 340 * k, xlim: [lo, hi], ylim: [0, 1.15], k, xlabel: T.angs, ylabel: T.rel, ticks: { x: [30, 36, 42, 48, 54, 60].map((v) => [v, String(v)]) } });
    body.push(pl.axes, curve(d.map(([th, i1, i2]) => [th, Math.min(1.1, i1 / mx)]), pl.tf, col[1], 3.5, k), curve(d.map(([th, i1, i2]) => [th, Math.min(1.1, i2 / mx)]), pl.tf, col[0], 3.5, k));
    const pd = plot(P, o, { x: 1010 * k, y: 400 * k, w: 760 * k, h: 340 * k, xlim: [lo, hi], ylim: [0, 1.05], k, xlabel: T.angs, ylabel: T.deg, ticks: { x: [30, 36, 42, 48, 54, 60].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pd.axes); let run = []; const flush = () => { if (run.length > 1) body.push(curve(run, pd.tf, P.main, 3.5, k)); run = []; }; for (const [th, i1, i2] of d) { if (i1 + i2 > 0.04 * mx) run.push([th, Math.max(0, (i1 - i2) / (i1 + i2))]); else flush(); } flush();
    const peak = d.filter((p) => p[0] < 46).reduce((m, p) => (p[1] + p[2] > m[1] + m[2] ? p : m), [0, 0, 0]), Pk = (peak[1] - peak[2]) / (peak[1] + peak[2]);
    const [mx0, my0] = pd.tf([peak[0], Pk]); body.push('<circle cx="' + r1(mx0) + '" cy="' + r1(my0) + '" r="' + r1(9 * k) + '" fill="' + P.extra + '"/>');
    body.push(txt(110, 330, T.tang + ' (blue) – ' + T.radl + ' (red)', 26, P.ink), txt(1010, 300, T.peak + ': ' + fmt(o, 100 * Pk, 0) + ' %', 28, P.extra));
    body.push(txt(110, 900, T.rad + ' ' + fmt(o, a, a < 10 ? 1 : 0) + ' ' + T.mic, 36, P.main), txt(110, 955, T.model + ' ' + fmt(o, 100 * polarisedWeight(minDeviationB(NG, 1), NG, 1).degree, 0) + ' %', 28, P.ink));
    counts.a = a; counts.peak = peak[0]; counts.degreePeak = Pk; counts.degreeBetween = (() => { const b = d.filter((p) => p[0] > 43 && p[0] < 49); return b.length ? Math.max(...b.map((p) => (p[1] - p[2]) / (p[1] + p[2]))) : 0; })();
  }

  function polariser() {
    const alpha = o.alpha != null ? o.alpha : 180 * s, C = [560 * k, 860 * k], RS = 8.2 * k, PX = [60 * k, 330 * k, 1000 * k, 560 * k], lo = 38, hi = 56, nsec = 36;
    const PP = polarisedWeight(minDeviationB(NG, 1), NG, 1).degree, PS = polarisedWeight(minDeviationB(NG, 2), NG, 2).degree;
    body.push('<rect x="' + r1(PX[0]) + '" y="' + r1(PX[1]) + '" width="' + r1(PX[2]) + '" height="' + r1(PX[3]) + '" rx="' + r1(10 * k) + '" fill="' + P.ink + '" fill-opacity=".92"/>');
    const grad = (id, kk) => {
      const wls = Array.from({ length: 13 }, (_, i) => 400 + 25 * i), stops = [];
      const pts = wls.map((w) => [rainbowAngle(waterIndex(w / 1000), kk), w]).sort((a, b) => a[0] - b[0]);
      stops.push([pts[0][0] - 0.4, '#000000', 0]); for (const [th, w] of pts) stops.push([th, spectrumHex(w), 1]); stops.push([pts[pts.length - 1][0] + 0.4, '#000000', 0]);
      return '<radialGradient id="' + o.uid + id + '" gradientUnits="userSpaceOnUse" cx="' + r1(C[0]) + '" cy="' + r1(C[1]) + '" r="' + r1(hi * RS) + '">' + stops.map(([th, c, op]) => '<stop offset="' + r1(th / hi * 10000) / 10000 + '" stop-color="' + c + '" stop-opacity="' + op + '"/>').join('') + '</radialGradient>';
    };
    body.push('<defs>' + grad('gp', 1) + grad('gs', 2) + '<clipPath id="' + o.uid + 'pc"><rect x="' + r1(PX[0]) + '" y="' + r1(PX[1]) + '" width="' + r1(PX[2]) + '" height="' + r1(PX[3]) + '" rx="' + r1(10 * k) + '"/></clipPath></defs><g clip-path="url(#' + o.uid + 'pc)">');
    const sector = (phi0, phi1, fill, op) => {
      const a0 = phi0 * D2R, a1 = phi1 * D2R, r0 = lo * RS, r1_ = hi * RS, p = (r, a) => r1(C[0] + r * Math.cos(a)) + ' ' + r1(C[1] - r * Math.sin(a));
      return '<path d="M' + p(r0, a0) + ' L' + p(r1_, a0) + ' A' + r1(r1_) + ' ' + r1(r1_) + ' 0 0 0 ' + p(r1_, a1) + ' L' + p(r0, a1) + ' A' + r1(r0) + ' ' + r1(r0) + ' 0 0 1 ' + p(r0, a0) + 'Z" fill="url(#' + o.uid + fill + ')" fill-opacity="' + r1(op * 1000) / 1000 + '" stroke="none"/>';
    };
    for (let i = 0; i < nsec; i++) {
      const p0 = 180 * i / nsec, p1 = 180 * (i + 1) / nsec, tau = (p0 + p1) / 2 + 90;   // tangent direction of the arc at this azimuth
      body.push(sector(p0, p1 + 0.3, 'gp', 0.95 * transmitted(PP, tau, alpha)), sector(p0, p1 + 0.3, 'gs', 0.6 * transmitted(PS, tau, alpha)));
    }
    body.push('</g>');
    // the filter: a circle with a line at the angle alpha
    const fx = 150 * k, fy = 420 * k, fr = 40 * k, ax = Math.cos(alpha * D2R), ay = -Math.sin(alpha * D2R);
    body.push('<circle cx="' + r1(fx) + '" cy="' + r1(fy) + '" r="' + r1(fr) + '" fill="none" stroke="#FFFFFF" stroke-width="' + r1(3 * k) + '"/><path d="M' + r1(fx - ax * fr) + ' ' + r1(fy - ay * fr) + ' L' + r1(fx + ax * fr) + ' ' + r1(fy + ay * fr) + '" stroke="#FFFFFF" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>');
    body.push(txt(210, 418, T.alpha + ' = ' + fmt(o, alpha, 0) + '°', 30, '#FFFFFF'), txt(110, 372, T.prim + ' ' + fmt(o, 100 * PP, 0) + ' %  –  ' + T.sec + ' ' + fmt(o, 100 * PS, 0) + ' %', 24, '#FFFFFF'));
    // right: transmitted brightness against alpha at the top and the left foot of the primary bow
    const pl = plot(P, o, { x: 1180 * k, y: 400 * k, w: 560 * k, h: 340 * k, xlim: [0, 180], ylim: [0, 1.05], k, xlabel: T.alpha + ' (°)', ylabel: T.trans, ticks: { x: [0, 45, 90, 135, 180].map((v) => [v, String(v)]), y: [0, 0.5, 1].map((v) => [v, fmt(o, v, 1)]) } });
    body.push(pl.axes);
    for (const [phi, c] of [[90, col[1]], [0, col[0]]]) { const pts = []; for (let al = 0; al <= 180; al += 2) pts.push([al, transmitted(PP, phi + 90, al)]); body.push(curve(pts, pl.tf, c, 5, k)); const [mx, my] = pl.tf([alpha, transmitted(PP, phi + 90, alpha)]); body.push('<circle cx="' + r1(mx) + '" cy="' + r1(my) + '" r="' + r1(9 * k) + '" fill="' + P.extra + '"/>'); }
    body.push(txt(1200, 300, T.top, 26, col[1]), txt(1470, 300, T.foot, 26, col[0]));
    counts.alpha = alpha; counts.PP = PP; counts.PS = PS; counts.top = transmitted(PP, 180, alpha); counts.foot = transmitted(PP, 90, alpha); counts.sectors = nsec;
  }
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'fresnel': [0.0, 4.0, 6.0, 8.0],
  'degree': [0.0, 2.0, 4.0, 8.0],
  'polariser': [0.0, 2.0, 4.0, 6.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
