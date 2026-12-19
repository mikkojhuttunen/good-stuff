import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// aurora-particles: how charged particles from the sun end up at the poles of the Earth, bench look, three clips. Titles in Kolumbus.
//   solar-wind  16 s. Protons (red) and electrons (blue) stream from the Sun, slow down at the bow shock, flow round the magnetosphere (magnetopause stand-off from pressure balance, which breathes as
//               the wind speed gusts between 400 and 800 km/s); a few follow the field lines from the tail and the cusps to the poles. Schematic scale: the Sun-Earth gap is broken.
//   spiral      16 s. 3D view of the dipole field of shell L = 4: a proton trapped on the line (it gyrates, bounces between its mirror points) and an electron in the loss cone (it spirals down into the
//               atmosphere at 60 degrees latitude). The gyro radius is exaggerated (real values in the text).
//   oval        14 s. Looking down on the north pole: the auroral oval (the footprints of the shells L = 5 .. 10, equatorward as the activity grows), with particles arriving from the night side.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/magnetosphere.mjs.
// Options: kp (oval activity 0..6), v, n (solar wind speed km/s and density cm^-3 for the fixed wind; default: gust), lang, text, titleFont.
import { r1, palette, svgDoc, words, label, rng } from '../../engine/core.mjs';
import { footprint, shellOf, lossCone, mirrorLat, gyro, equatorB, lineB, lineLength, bounce, rgAt, standoff, bowShockStandoff, travelDays, streamY, parabola } from '../../engine/physics/magnetosphere.mjs';

export const DEFAULTS = { clip: 'solar-wind', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'ap', kp: null, v: null, n: 5 };
const DURS = { 'solar-wind': 16, spiral: 16, oval: 14 };
const TXT = {
  en: {
    'solar-wind': () => ['The solar wind meets the magnetosphere', 'Charged particles stream from the sun and flow round the Earth’s magnetic field; some reach the poles'],
    spiral: () => ['Guided by the magnetic field', 'Charged particles spiral along field lines and bounce between the poles, or fall into the atmosphere'],
    oval: () => ['The auroral oval', 'From above the north pole: night-side field lines end on a ring around the magnetic pole'],
    sun: 'to the Sun', brk: '150 million km ≈ ', days: 'days at', proton: 'proton', electron: 'electron', wind: 'solar wind', bow: 'bow shock', mp: 'magnetopause', tail: 'magnetotail', cusp: 'dashed: open field lines, particles reach the poles along them',
    stand: 'magnetopause distance', re: 'Earth radii', notscale: 'schematic, not to scale', trapped: 'trapped proton: bounces between mirror points', precip: 'electron in the loss cone: hits the atmosphere',
    pitch: 'pitch angle at the equator', mirror: 'mirror latitude', lc: 'loss cone', real: 'real gyroradius at the equator of L = 4:', exag: 'drawn much larger', foot: 'foot of the line: latitude', shell: 'shell L',
    kp: 'activity', noon: 'noon', midnight: 'midnight', ring: 'auroral oval', maps: 'maps to the shell', deg: '°', km: 'km/s', m: 'm',
  },
  fi: {
    'solar-wind': () => ['Aurinkotuuli kohtaa magnetosfäärin', 'Varatut hiukkaset virtaavat auringosta Maan magneettikentän ohi; osa pääsee navoille'],
    spiral: () => ['Magneettikentän ohjaamina', 'Varatut hiukkaset kiertävät kenttäviivoja ja pomppivat napojen välillä tai putoavat ilmakehään'],
    oval: () => ['Revontuliovaali', 'Pohjoisnavan yläpuolelta: yöpuolen kenttäviivat päättyvät magneettinavan ympärille renkaaseen'],
    sun: 'Auringon suuntaan', brk: '150 miljoonaa km ≈ ', days: 'vuorokautta nopeudella', proton: 'protoni', electron: 'elektroni', wind: 'aurinkotuuli', bow: 'keulashokki', mp: 'magnetopaussi', tail: 'magneettinen pyrstö', cusp: 'katkoviivat: avoimet kenttäviivat, hiukkaset pääsevät navoille niitä pitkin',
    stand: 'magnetopaussin etäisyys', re: 'Maan sädettä', notscale: 'kaavio, ei mittakaavassa', trapped: 'loukkuun jäänyt protoni: pomppii peilipisteiden välillä', precip: 'häviökartion elektroni: osuu ilmakehään',
    pitch: 'nousukulma päiväntasaajalla', mirror: 'peilipisteen leveysaste', lc: 'häviökartio', real: 'todellinen gyrosäde L = 4 -kuoren päiväntasaajalla:', exag: 'piirretty paljon suuremmaksi', foot: 'viivan jalka: leveysaste', shell: 'kuori L',
    kp: 'aktiivisuus', noon: 'keskipäivä', midnight: 'keskiyö', ring: 'revontuliovaali', maps: 'vastaa kuorta', deg: '°', km: 'km/s', m: 'm',
  },
};
export const CLIPS = { 'solar-wind': { clip: 'solar-wind' }, spiral: { clip: 'spiral' }, oval: { clip: 'oval' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'solar-wind'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const sq = (x) => x * x, D2R = Math.PI / 180, TAU = 2 * Math.PI, sm = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
export const windSpeed = (t) => 600 + 200 * Math.sin((TAU * t) / DURS['solar-wind'] - Math.PI / 2 + 0.8);   // km/s, gusts between 400 and 800

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'solar-wind', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), path = (pts, stroke, w, op = 1, dash = '') => (pts.length < 2 ? '' : '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0] * k) + ' ' + r1(p[1] * k)).join('') + '" fill="none" stroke="' + stroke + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>');
  const dot = (x, y, r, c, op = 1) => '<circle cx="' + A(x) + '" cy="' + A(y) + '" r="' + A(r) + '" fill="' + c + '" fill-opacity="' + op + '"/>';
  const glow = (x, y, r, c) => dot(x, y, r * 2.4, c, 0.18) + dot(x, y, r * 1.5, c, 0.35) + dot(x, y, r * 0.7, c, 0.95);
  const SKY = '#0B1530', EARTH = '#D5E3EF';

  if (clip === 'solar-wind') {
    const S = 26, ex = 1300, ey = 655, X0 = 250, XA = 700, yTop = 250, yBot = 1040;
    const fixed = o.v != null, v = fixed ? o.v : windSpeed(t), r0 = standoff(o.n, v), rbs = bowShockStandoff(r0);
    const px = (xs, y) => [ex - S * xs, ey - S * y];
    body.push('<defs><clipPath id="' + o.uid + 'c"><rect x="0" y="' + A(yTop) + '" width="' + W + '" height="' + A(yBot - yTop) + '"/></clipPath></defs><g clip-path="url(#' + o.uid + 'c)">');
    // the Sun and the broken distance
    body.push(dot(140, ey, 88, P.extra), dot(140, ey, 88, '#FFD27A', 0.35));
    const brk = (x) => path([[x - 14, ey - 90], [x + 14, ey + 90]], P.ink, 3.5) ;
    // magnetopause and bow shock curves
    const curveP = (r, c, w, dash) => { const pts = []; for (let y = -17; y <= 17.01; y += 0.5) pts.push(px(parabola(r, y), y)); return path(pts, c, w, 1, dash); };
    body.push(curveP(rbs, P.accent, 4, A(12) + ' ' + A(8)), curveP(r0, P.ink, 5));
    // stretched / compressed field lines (noon-midnight plane): day side compressed, night side stretched into the tail
    for (const L of [2, 3.2, 4.6, 6.2, 7.6]) {
      const lam = footprint(L), pts = [], cmp = Math.min(1, (0.9 * r0) / L), st = 1 + 0.38 * (L - 2);
      for (let i = 0; i <= 80; i++) { const a = -lam + (2 * lam * i) / 80, rho = L * Math.cos(a) ** 3, z = L * Math.cos(a) ** 2 * Math.sin(a); pts.push([rho * cmp, z]); }
      const day = pts.map(([rho, z]) => px(rho, z)), night = pts.map(([rho, z]) => px(-rho * st, z));
      body.push(path(day, P.accent, 2.6, 0.75), path(night, P.accent, 2.6, 0.75));
    }
    // open field lines (the cusps and the tail), quadratic Bezier from the polar cap
    const bez = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]];
    const opens = [];
    for (const sg of [1, -1]) for (let m = 0; m < 3; m++) {
      opens.push({ sg, m, night: true, p: [[-0.35, 0.98 * sg], [-3 - m, sg * (4 + 2 * m)], [-24, sg * (7 + 3 * m)]] });
      if (m < 2) opens.push({ sg, m, night: false, p: [[0.35, 0.98 * sg], [4 + m, sg * (6 + 3 * m)], [r0 * (0.98 - 0.02 * m) - 1.2 * m, sg * (5 + 3.6 * m)]] });
    }
    for (const ln of opens) { const pts = []; for (let i = 0; i <= 40; i++) pts.push(px(...bez(...ln.p, i / 40))); body.push(path(pts, P.accent, 2.4, 0.5, A(3) + ' ' + A(7))); }
    // Earth
    body.push(dot(ex, ey, S * 1, EARTH), '<circle cx="' + A(ex) + '" cy="' + A(ey) + '" r="' + A(S) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + A(3) + '"/>');
    // stream table in pixels: speed 1 outside the bow shock, 0.35 inside
    const xbs = ex - S * rbs, vsp = (x) => 0.35 + 0.65 * (1 - sm((x - (xbs - 20)) / 70)), XEND = 1960, NT = 420, tab = [0]; for (let i = 1; i <= NT; i++) { const xa = X0 + ((XEND - X0) * (i - 1)) / NT, xb = X0 + ((XEND - X0) * i) / NT; tab.push(tab[i - 1] + (xb - xa) / vsp((xa + xb) / 2)); }
    const Tc = tab[NT], xOf = (T0) => { let lo = 0, hi = NT; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m] <= T0) lo = m; else hi = m; } const f = (T0 - tab[lo]) / (tab[lo + 1] - tab[lo]); return X0 + ((XEND - X0) * (lo + f)) / NT; };
    const ys = [-15, -13, -11, -9, -7.2, -5.5, -3.8, -2.2, -0.8, 0.8, 2.2, 3.8, 5.5, 7.2, 9, 11, 13, 15], NP = 11;
    ys.forEach((y0, li) => {
      for (let j = 0; j < NP; j++) {
        const ph = (s * 1 + j / NP + ((li * 0.618) % 1) / NP * 0.9) % 1, x = xOf(ph * Tc);
        let y;
        if (x < XA) y = ey - S * y0 * ((x - X0) / (XA - X0)); else { const xs = (ex - x) / S; y = ey - S * streamY(r0, y0, xs); }
        const isP = (li + j) % 2 === 0; body.push(dot(x, y, isP ? 5.5 : 3.6, isP ? P.main : P.accent, 0.9));
      }
    });
    // the few that follow the field to the poles
    opens.forEach((ln, i) => { for (let j = 0; j < 2; j++) { const u = ((s * 1 + j / 2 + i * 0.173) % 1), e = u * u * (3 - 2 * u), q = px(...bez(...ln.p, 1 - e)); const isP = (i + j) % 2 === 0; body.push(glow(q[0], q[1], isP ? 5 : 3.4, isP ? P.main : P.accent)); if (u > 0.9) body.push(dot(q[0], q[1], 14 * (u - 0.9) * 10, '#2ECC71', 0.35)); } });
    body.push('</g>');
    // legend and numbers
    body.push(brk(480), brk(520), path([[180, ey], [250, ey]], P.ink, 3, 0.0));
    body.push(txt(60, 770, T.sun, 24, P.ink), txt(60, 810, T.brk + fmt(o, travelDays(v), 1) + ' ' + T.days + ' ' + fmt(o, v, 0) + ' ' + T.km, 26, P.ink));
    body.push(txt(60, 1015, T.notscale, 22, P.ink), txt(60, 960, T.cusp, 22, P.accent), txt(60, 285, T.stand + ' ' + fmt(o, r0, 1) + ' ' + T.re, 28, P.ink), txt(60, 325, T.wind + ': ' + fmt(o, v, 0) + ' ' + T.km + ', n = ' + o.n + ' cm⁻³', 26, P.ink));
    body.push(dot(70, 885, 5.5, P.main), txt(85, 893, T.proton, 26, P.main), dot(70, 925, 3.6, P.accent), txt(85, 933, T.electron, 26, P.accent));
    body.push(txt(px(rbs, 15)[0] - 170, 275, T.bow, 26, P.accent), txt(px(r0, 12)[0] + 30, 305, T.mp, 26, P.ink), txt(1560, 960, T.tail, 26, P.ink));
    counts.standoff = r0; counts.v = v;
  } else if (clip === 'spiral') {
    const L = 4, cx = 960, cy = 590, S = 130, az = 28 * D2R * Math.sin(TAU * s), el = 10 * D2R;
    const proj = ([X, Y, Z]) => { const xr = X * Math.cos(az) - Y * Math.sin(az), yr = X * Math.sin(az) + Y * Math.cos(az); const sx = xr, sy = Z * Math.cos(el) + yr * Math.sin(el), d = yr * Math.cos(el) - Z * Math.sin(el); const rho2 = sx * sx + sy * sy, hid = rho2 < 1 && d > -Math.sqrt(1 - rho2) + 0.03; return [cx + S * sx, cy - S * sy, hid]; };
    const runs = (pts3, stroke, w, op, dash) => { let cur = [], out = ''; for (const q of pts3) { const p = proj(q); if (p[2]) { out += path(cur, stroke, w, op, dash); cur = []; } else cur.push(p); } return out + path(cur, stroke, w, op, dash); };
    const lineAt = (Lv, phi, lam0, lam1, n) => { const pts = []; for (let i = 0; i <= n; i++) { const a = lam0 + ((lam1 - lam0) * i) / n, r = Lv * Math.cos(a) ** 2; pts.push([r * Math.cos(a) * Math.cos(phi), r * Math.cos(a) * Math.sin(phi), r * Math.sin(a)]); } return pts; };
    body.push('<circle cx="' + A(cx) + '" cy="' + A(cy) + '" r="' + A(S) + '" fill="' + EARTH + '"/>');
    // latitude rings (equator, 60 degrees = foot of L = 4), then field lines
    const ring = (lat, stroke, w, op) => { const pts = []; for (let i = 0; i <= 72; i++) { const ph = (TAU * i) / 72; pts.push([Math.cos(lat * D2R) * Math.cos(ph), Math.cos(lat * D2R) * Math.sin(ph), Math.sin(lat * D2R)]); } return runs(pts, stroke, w, op); };
    body.push(ring(0, P.ink, 2, 0.35), ring(30, P.ink, 1.6, 0.2), ring(60, '#2ECC71', 4.5, 0.8));
    const phi0 = 0;
    for (const Lv of [2.5, 4]) for (let j = 0; j < 6; j++) { const ph = (TAU * j) / 6 + phi0, lam = footprint(Lv); body.push(runs(lineAt(Lv, ph, -lam, lam, 70), P.accent, Lv === 4 ? 2.4 : 1.6, Lv === 4 ? 0.5 : 0.22)); }
    body.push('<circle cx="' + A(cx) + '" cy="' + A(cy) + '" r="' + A(S) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + A(3) + '"/>');
    // particles
    const emit = (b, rgEq, sense, color, trailLen, tau) => {
      const pos = (tt) => { const q = b.at(tt), lat = q.lat, r = L * Math.cos(lat) ** 2, ph = 0, ct = Math.cos(lat), st = Math.sin(lat);
        const gx = r * ct * Math.cos(ph), gy = r * ct * Math.sin(ph), gz = r * st;
        // line tangent in the meridian plane (rho, z) and its normal
        const tr = -3 * L * ct * ct * st * 1 , tz = L * (ct ** 3 - 2 * ct * st * st), tl = Math.hypot(tr, tz) || 1, nr = -tz / tl, nz = tr / tl, rg = rgAt(rgEq, lat), c1 = Math.cos(sense * q.psi), c2 = Math.sin(sense * q.psi);
        return [gx + rg * (c1 * nr * Math.cos(ph) - c2 * Math.sin(ph)), gy + rg * (c1 * nr * Math.sin(ph) + c2 * Math.cos(ph)), gz + rg * c1 * nz]; };
      const pts = []; for (let i = 0; i <= 150; i++) { const tt = tau - (trailLen * i) / 150; if (b.precip && tt < 0) break; pts.push(pos(tt)); }
      let g = ''; const segs = 15; for (let sgm = 0; sgm < segs; sgm++) { const sub = pts.slice(Math.floor((sgm * pts.length) / segs), Math.floor(((sgm + 1) * pts.length) / segs) + 1); g += runs(sub, color, 3.6, 0.95 - sgm * (0.9 / segs)); }
      return { g, head: pos(tau) };
    };
    const trapped = bounce(L, 30 * D2R, { turnsEq: 40 }), prec = bounce(L, 3.5 * D2R, { turnsEq: 30 });
    const p1 = emit(trapped, 0.2, 1, P.main, 0.2, s);
    const tp = (s * 2) % 1, u2 = Math.min(1, tp / 0.78), p2 = emit(prec, 0.14, -1, P.accent, 0.3, Math.min(0.999, u2));
    body.push(p1.g, p2.g);
    const h1 = proj(p1.head); if (!h1[2]) body.push(glow(h1[0], h1[1], 7, P.main));
    const h2 = proj(p2.head); if (!h2[2] && tp < 0.78) body.push(glow(h2[0], h2[1], 5.5, P.accent));
    if (tp >= 0.78) { const f = (tp - 0.78) / 0.22, pf = proj([L * Math.cos(footprint(L)) ** 3, 0, L * Math.cos(footprint(L)) ** 2 * Math.sin(footprint(L))].map((v, i) => v)); const q = Math.cos(footprint(L)); const ff = proj([q, 0, Math.sin(footprint(L))]); if (!ff[2]) body.push(dot(ff[0], ff[1], 10 + 60 * f, '#2ECC71', 0.5 * (1 - f)), dot(ff[0], ff[1], 7, '#2ECC71', 0.9 * (1 - f))); }
    // text
    const e1 = gyro('electron', 10, equatorB(L)), pr1 = gyro('proton', 10, equatorB(L));
    body.push(txt(60, 930, T.trapped, 26, P.main), txt(60, 968, T.pitch + ' 30° · ' + T.mirror + ' ' + fmt(o, mirrorLat(30 * D2R, L) / D2R, 0) + '°', 24, P.ink), txt(60, 1006, T.real, 22, P.ink), txt(60, 1038, fmt(o, pr1.rg / 1000, 0) + ' km (10 keV ' + T.proton + '), ' + fmt(o, e1.rg, 0) + ' m (10 keV ' + T.electron + ')', 22, P.ink));
    body.push(txt(1060, 930, T.precip, 26, P.accent), txt(1060, 968, T.pitch + ' ' + fmt(o, 3.5, 1) + '° < ' + T.lc + ' ' + fmt(o, lossCone(L) / D2R, 1) + '°', 24, P.ink), txt(1060, 1006, T.foot + ' ' + fmt(o, footprint(L) / D2R, 0) + '° (' + T.shell + ' = 4)', 22, P.ink), txt(1060, 1038, T.exag, 22, P.ink));
    counts.lossCone = lossCone(L) / D2R; counts.mirror = mirrorLat(30 * D2R, L) / D2R;
  } else {
    const cx = 700, cy = 665, ppd = 7.4, kp = o.kp != null ? o.kp : 1 + 5 * (0.5 - 0.5 * Math.cos(TAU * s)) ;
    const pt = (lat, mlt) => { const th = mlt * 15 * D2R, r = (90 - lat) * ppd; return [cx - r * Math.sin(th), cy + r * Math.cos(th)]; };   // mlt 12 (noon) -> top: x = -r sin(180) = 0, y = cy - r
    body.push('<circle cx="' + A(cx) + '" cy="' + A(cy) + '" r="' + A(50 * ppd) + '" fill="' + SKY + '"/>');
    for (const lat of [80, 70, 60, 50]) { body.push('<circle cx="' + A(cx) + '" cy="' + A(cy) + '" r="' + A((90 - lat) * ppd) + '" fill="none" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="' + A(1.8) + '"/>'); body.push(txt(cx + 6, cy - (90 - lat) * ppd + 20, lat + '°', 20, '#B9C6D8')); }
    for (let h = 0; h < 24; h += 3) { const a = pt(90, h), b = pt(40, h); body.push(path([a, b], '#FFFFFF', 1.2, 0.18)); }
    const lat0 = (mlt) => 70.5 + 5.5 * Math.cos((mlt - 12) * 15 * D2R) - 1.5 * (kp - 2);   // centre of the oval: poleward on the day side, 6 degrees further equatorward at night; shifts equatorward with activity
    const wd = 1.3 + 0.35 * kp;   // width of the oval in degrees
    for (let layer = 0; layer < 3; layer++) {
      const pts = []; for (let i = 0; i <= 96; i++) { const mlt = (24 * i) / 96; pts.push(pt(lat0(mlt), mlt)); }
      body.push(path(pts, '#2ECC71', (wd * ppd) * [1.6, 1.0, 0.35][layer], [0.12, 0.22, 0.55][layer]));
    }
    // brightness bulge on the night side as the activity grows
    for (let i = 0; i < 24; i++) { const mlt = 21 + (i / 24) * 6, a = pt(lat0(mlt), mlt); body.push(dot(a[0], a[1], (wd * ppd) * 0.7, '#7DFFB0', 0.035 * (0.3 + kp / 6))); }
    // arriving particles: seeded sparks that hit the oval, mostly on the night side
    const R = rng('oval'); for (let i = 0; i < 70; i++) { const mlt = 24 * R(), w = R(), ph = (s * 2 + R()) % 1, near = Math.exp(-sq(((mlt + 12) % 24) - 12) / 50), a = pt(lat0(mlt) + (w - 0.5) * wd, mlt); if (R() > 0.35 + 0.65 * near) continue; const f = ph; body.push(dot(a[0], a[1], 4 + 7 * Math.sin(Math.PI * f), '#E8FFF0', 0.8 * Math.sin(Math.PI * f))); }
    body.push(txt(cx - 38, cy - 50 * ppd - 14, T.noon, 24, P.ink), txt(cx - 56, cy + 50 * ppd + 36, T.midnight, 24, P.ink));
    // sun arrow
    body.push('<path d="M' + A(cx) + ' ' + A(cy - 50 * ppd - 70) + 'V' + A(cy - 50 * ppd - 40) + '" stroke="' + P.extra + '" stroke-width="' + A(4) + '"/>', dot(cx, cy - 50 * ppd - 85, 14, P.extra));
    // right side: shell mapping
    const lat = lat0(0), Lm = shellOf(lat), latN = lat0(0), x0 = 1380;
    body.push(txt(x0, 330, T.ring + ': ' + T.kp + ' ' + fmt(o, kp, 1), 30, P.ink), txt(x0, 400, fmt(o, lat, 1) + T.deg + ' (' + T.midnight + ') ' + '→ L = 1/cos²Λ = ' + fmt(o, Lm, 1), 28, P.accent), txt(x0, 450, T.maps + ' L = ' + fmt(o, Lm, 1) + ' (≈ ' + Math.round(Lm * 6.371) + ' 000 km)', 26, P.ink));
    for (const [i, lt] of [60, 65, 70, 75, 80].entries()) body.push(txt(x0, 540 + i * 44, 'Λ = ' + lt + '° → L = ' + fmt(o, shellOf(lt), 1), 26, P.ink));
    body.push(txt(x0, 800, 'L = 1/cos²Λ', 30, P.accent), txt(x0, 850, T.notscale, 22, P.ink));
    counts.kp = kp; counts.lat = lat;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'solar-wind': [0.0, 2.0, 5.0, 9.0],
  'spiral': [0.0, 2.0, 4.0, 8.0],
  'oval': [0.0, 2.0, 4.0, 7.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
