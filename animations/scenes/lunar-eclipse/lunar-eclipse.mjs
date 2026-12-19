import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// lunar-eclipse: the Earth's shadow on the Moon and why the eclipsed Moon is red, bench look, three clips. Titles in Kolumbus.
//   geometry  16 s. Plan view along the Sun-Earth-Moon line (the Moon's distance true to scale along the axis, the sideways scale exaggerated 6.4 times): the penumbra and umbra cones of the Earth, and the Moon crossing them
//             on a central track. Angular radii at the Moon: umbra 41', penumbra 73', Moon 15.5'. The Moon takes the colour computed from the light that reaches its position.
//   limb      16 s. Zoom on the Earth's edge: sunlight that grazes the atmosphere at height h is bent towards the shadow (1.1 degrees at the ground: the angular radius of the Earth as seen from the Moon is 0.95 degrees,
//             so it is bent into the umbra) and reddened. The sweeping ray shows h, the bend (drawn 8 times larger) and where it lands. Right: the bend against height, and the transmission at 650, 550 and 450 nm.
//   moon      18 s. The shadow plane at the Moon's distance: penumbra and umbra circles and the Moon moving along its track (offset gamma from the axis, option `gamma`), each point of the Moon in the colour of the light that
//             reaches it. Right: the colour of the light against distance from the axis, and its brightness (log scale): the umbra is 10^-4 to 10^-5 of full sunlight, coppery red, paler at its edge.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/eclipse.mjs (refraction + skycolour.mjs).
// Options: gamma (km, track offset), aerosol (stratospheric haze, optical depth at 550 nm; default 0.03), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { RE, D_MOON, R_MOON, umbraRadius, penumbraRadius, angularRadius, DANJON, deflection, transmission, solveHeight, brightness, moonColour, umbralMagnitude, displayLevel, scaleHex } from '../../engine/physics/optics/eclipse.mjs';
import { LAMBDAS, SUN0, chroma } from '../../engine/physics/optics/skycolour.mjs';

export const DEFAULTS = { clip: 'geometry', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'le', gamma: 1000, aerosol: 0.03 };
const DURS = { geometry: 16, limb: 16, moon: 18 }, TAU = 2 * Math.PI, SPEED = 3420;   // km/h, the Moon's speed relative to the shadow
const TXT = {
  en: {
    geometry: () => ['The Moon enters the Earth’s shadow', 'Penumbra, umbra and the Moon on a central pass; the sideways scale is stretched 6.4 times'],
    limb: () => ['Why the eclipsed Moon is red', 'Light that grazes the Earth’s atmosphere is bent into the shadow, and the blue is scattered away'],
    moon: () => ['What the Moon sees of the shadow', 'The umbra is dark and coppery, paler towards its edge; the penumbra only dims the Moon'],
    sun: 'to the Sun', earth: 'Earth', moonw: 'Moon', umbra: 'umbra', pen: 'penumbra', stretch: 'sideways scale ×6.4', ang: 'angular radius at the Moon', pass: 'central pass',
    ph0: 'before the eclipse', ph1: 'penumbral', ph2: 'partial', ph3: 'total', um: 'umbral magnitude', hr: 'h', km: 'km', bend: 'bend', drawn: 'drawn 8 times larger', lands: 'lands at', fromAxis: 'from the axis',
    height: 'height of the ray above the ground (km)', defl: 'bend (°)', trans: 'transmission', ground: 'ground', atm: 'atmosphere', centre: 'the light for the centre of the umbra grazes the air at', earthAng: 'Earth seen from the Moon: radius 0.95°; bend at the ground 1.1°',
    col: 'colour of the light', rho: 'distance from the shadow axis (km)', bri: 'brightness (log, full sunlight = 1)', edgeU: 'umbra edge', edgeP: 'penumbra edge', pos: 'Moon’s centre', rel: 'brightness in the umbra centre', full: 'of full sunlight', track: 'the Moon’s track',
  },
  fi: {
    geometry: () => ['Kuu tulee Maan varjoon', 'Hajavarjo, kokovarjo ja Kuu keskeisellä kululla; sivusuunnan mittakaava on venytetty 6,4-kertaiseksi'],
    limb: () => ['Miksi pimennyksessä Kuu on punainen', 'Maan ilmakehää hipova valo taittuu varjoon ja sininen siroaa pois'],
    moon: () => ['Mitä Kuu näkee varjosta', 'Kokovarjo on tumma ja kuparinpunainen, reunaa kohti vaaleampi; hajavarjo vain himmentää Kuuta'],
    sun: 'Auringon suuntaan', earth: 'Maa', moonw: 'Kuu', umbra: 'kokovarjo', pen: 'hajavarjo', stretch: 'sivusuunnan mittakaava ×6,4', ang: 'kulmasäde Kuun kohdalla', pass: 'keskeinen kulku',
    ph0: 'ennen pimennystä', ph1: 'hajavarjopimennys', ph2: 'osittainen', ph3: 'täysi', um: 'kokovarjomagnitudi', hr: 'h', km: 'km', bend: 'taittuma', drawn: 'piirretty 8-kertaisena', lands: 'osuu', fromAxis: 'akselista',
    height: 'säteen korkeus maanpinnasta (km)', defl: 'taittuma (°)', trans: 'läpäisy', ground: 'maa', atm: 'ilmakehä', centre: 'kokovarjon keskelle tuleva valo hipoo ilmaa korkeudella', earthAng: 'Maa Kuusta nähtynä: säde 0,95°; taittuma maanpinnalla 1,1°',
    col: 'valon väri', rho: 'etäisyys varjon akselista (km)', bri: 'kirkkaus (log, täysi auringonvalo = 1)', edgeU: 'kokovarjon reuna', edgeP: 'hajavarjon reuna', pos: 'Kuun keskipiste', rel: 'kirkkaus kokovarjon keskellä', full: 'täydestä auringonvalosta', track: 'Kuun rata',
  },
};
export const CLIPS = { geometry: { clip: 'geometry' }, limb: { clip: 'limb' }, moon: { clip: 'moon' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'geometry'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
export const phase = (rho) => { const m = umbralMagnitude(rho), pen = penumbraRadius() + R_MOON; return rho >= pen ? 0 : m <= 0 ? 1 : m < 1 ? 2 : 3; };
// albedo of the Moon's face (1 = bright): a few dark maria as soft blobs, and Tycho bright
const MARIA = [[-0.25, -0.45, 0.28, 0.45], [0.18, -0.38, 0.2, 0.45], [0.38, -0.05, 0.22, 0.5], [0.7, -0.25, 0.1, 0.5], [-0.65, -0.05, 0.35, 0.4], [-0.2, 0.45, 0.2, 0.35], [-0.25, 0.75, 0.05, -0.4]];
const albedo = (x, y) => { let a = 0.92; for (const [cx, cy, sg, d] of MARIA) a -= d * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (sg * sg)); return Math.max(0.35, Math.min(1.05, a)); };

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'geometry', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur, sky = { aerosol: o.aerosol };
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const poly = (pts, fill, op = 1, stroke = 'none', w = 0) => '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('') + 'Z" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';
  const circ = (x, y, r, fill, op = 1, stroke = 'none', w = 0) => '<circle cx="' + A(x) + '" cy="' + A(y) + '" r="' + A(r) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';
  const U = umbraRadius(), PEN = penumbraRadius(), UD = U * DANJON;
  const track = (s_, g) => { const u = -10000 * Math.cos(TAU * s_); return [u, g]; };

  if (clip === 'geometry') {
    const ex = 170, xm = 1620, cy = 640, sx = (xm - ex) / D_MOON, sy = 0.025, xend = 1860, kmEnd = (xend - ex) / sx;
    const rU = (km) => U + (RE - U) * (1 - km / D_MOON), rUa = (km) => RE - km * Math.tan(Math.atan((RE - U) / D_MOON)), rP = (km) => RE + km * Math.tan(Math.atan((PEN - RE) / D_MOON));
    const px = (km) => ex + km * sx, py = (r) => cy - r * sy;
    body.push(poly([[px(0), py(RE)], [px(kmEnd), py(rP(kmEnd))], [px(kmEnd), cy + rP(kmEnd) * sy], [px(0), cy + RE * sy]], '#DDE5EE', 1));
    body.push(poly([[px(0), py(RE)], [px(kmEnd), py(rUa(kmEnd))], [px(kmEnd), cy + rUa(kmEnd) * sy], [px(0), cy + RE * sy]], '#9FB0C2', 1));
    // sun rays
    for (const yy of [-RE * 0.6, 0, RE * 0.6]) body.push(line(40, cy + yy * sy, ex - 40, cy + yy * sy, P.extra, 3, 0.9));
    body.push('<path d="M' + A(ex - 44) + ' ' + A(cy) + 'l' + A(-14) + ' ' + A(-9) + 'v' + A(18) + 'z" fill="' + P.extra + '"/>');
    // Earth (ellipse: true horizontal scale, stretched sideways) and the Moon's orbit line
    body.push('<ellipse cx="' + A(ex) + '" cy="' + A(cy) + '" rx="' + A(RE * sx) + '" ry="' + A(RE * sy) + '" fill="#CFE0EE" stroke="' + P.ink + '" stroke-width="' + A(3) + '"/>');
    body.push(line(xm, 240, xm, 1040, P.ink, 1.5, 0.25, '8 8'));
    // Moon on a central pass: y from -9300 to 9300 and back
    const y = -9300 * Math.cos(TAU * s) * -1, rho = Math.abs(y), col = moonColour(rho, sky), ph = phase(rho);
    body.push('<ellipse cx="' + A(xm) + '" cy="' + A(cy - y * sy) + '" rx="' + A(Math.max(R_MOON * sx, 7)) + '" ry="' + A(R_MOON * sy) + '" fill="' + col + '" stroke="' + P.ink + '" stroke-width="' + A(2.5) + '"/>');
    // labels
    body.push(txt(60, 270, T.sun, 24, P.extra), txt(ex - 30, py(RE) - 14, T.earth, 26, P.ink), txt(xm + 40, cy + 8, T.moonw, 26, P.ink), txt(1000, py(rP(1.0e6 * 0 + 330000)) - 14, T.pen, 26, P.ink), txt(1000, py(rUa(330000)) + 36, T.umbra, 26, P.ink));
    body.push(txt(60, 1000, T.stretch, 22, P.ink));
    body.push(txt(60, 940, T.ang + ': ' + T.umbra + ' ' + fmt(o, angularRadius(U), 0) + '′ · ' + T.pen + ' ' + fmt(o, angularRadius(PEN), 0) + '′ · ' + T.moonw + ' ' + fmt(o, angularRadius(R_MOON), 1) + '′', 26, P.ink));
    const phn = [T.ph0, T.ph1, T.ph2, T.ph3][ph], um = Math.max(0, umbralMagnitude(rho));
    body.push(txt(1180, 940, phn + (ph >= 2 ? ' · ' + T.um + ' ' + fmt(o, um, 2) : ''), 30, ph === 3 ? P.main : P.ink), txt(1180, 985, (o.lang === 'fi' ? 'Kuun nopeus varjossa ' : 'Moon’s speed through the shadow ') + fmt(o, SPEED / 3600, 2) + ' ' + T.km + '/s', 22, P.ink));
    counts.rho = rho; counts.phase = ph;
  } else if (clip === 'limb') {
    const x0 = 120, x1 = 900, gy = 980, kh = 9.2, tx = 510, SL = 8;   // ground level y, px per km, tangent point x
    // atmosphere shading
    for (let h = 0; h < 60; h += 1.5) body.push('<rect x="' + A(x0) + '" y="' + A(gy - (h + 1.5) * kh) + '" width="' + A(x1 - x0) + '" height="' + A(1.5 * kh + 0.6) + '" fill="#7FB2E0" fill-opacity="' + (0.5 * Math.exp(-h / 8.4)).toFixed(3) + '"/>');
    body.push('<rect x="' + A(x0) + '" y="' + A(gy) + '" width="' + A(x1 - x0) + '" height="' + A(50) + '" fill="' + P.ink + '" fill-opacity=".85"/>', txt(x0 + 10, gy + 36, T.ground, 22, '#FFFFFF'));
    const nmRef = 550, rayPath = (h) => { const dd = deflection(h, nmRef) * SL, xs = []; for (let i = 0; i <= 60; i++) { const x = x0 + ((x1 - x0) * i) / 60, u = (x - tx) / 160, ang = dd * (0.5 + 0.5 * Math.tanh(u)), yy = gy - h * kh + (x - x0 - 0) * 0 + (() => { let acc = 0; return 0; })(); xs.push([x, yy]); } return xs; };
    const pathFor = (h) => { const dd = deflection(h, nmRef) * SL, pts = []; let yy = gy - h * kh; const steps = 80; for (let i = 0; i <= steps; i++) { const x = x0 + ((x1 - x0) * i) / steps; const u = (x - tx) / 90, slope = dd * (0.5 + 0.5 * Math.tanh(u)); pts.push([x, yy]); yy += slope * ((x1 - x0) / steps); } return pts; };
    const rayCol = (h) => { const L = SUN0.map((v, i) => v * transmission(h, LAMBDAS[i], sky)), lv = displayLevel(L.reduce((a, b) => a + b, 0) / SUN0.reduce((a, b) => a + b, 0) * 0.35); return [chroma(L), lv]; };
    body.push('<defs><clipPath id="' + o.uid + 'lc"><rect x="' + A(x0) + '" y="' + A(250) + '" width="' + A(x1 - x0) + '" height="' + A(gy - 250) + '"/></clipPath></defs><g clip-path="url(#' + o.uid + 'lc)">');
    for (let h = 0; h <= 54; h += 3) { const [c, lv] = rayCol(h), pts = pathFor(h); body.push('<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('') + '" fill="none" stroke="' + c + '" stroke-width="' + A(2.6) + '" stroke-opacity="' + (0.25 + 0.7 * lv).toFixed(2) + '"/>'); }
    const hs = 1 + 40 * (1 - Math.cos(TAU * s)) / 2, hp = pathFor(hs);   // the swept ray, 1 -> 41 km -> 1
    body.push('<path d="' + hp.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('') + '" fill="none" stroke="' + P.main + '" stroke-width="' + A(5) + '"/></g>');
    const dl = (deflection(hs, nmRef) * 180) / Math.PI, y = RE + hs - D_MOON * deflection(hs, nmRef);
    body.push(txt(x0, 270, T.hr + ' = ' + fmt(o, hs, 1) + ' ' + T.km + ' · ' + T.bend + ' ' + fmt(o, dl, 2) + '° (' + T.drawn + ')', 28, P.main), txt(x0, 312, T.lands + ' ' + fmt(o, Math.abs(y), 0) + ' ' + T.km + ' ' + T.fromAxis + (y < 0 ? ' (' + (o.lang === 'fi' ? 'toisella puolella' : 'on the far side') + ')' : ''), 26, P.ink));
    body.push(txt(x0, 354, T.earthAng, 22, P.ink), txt(x0, 392, T.centre + ' ' + fmt(o, solveHeight(0, 0, 550), 1) + ' ' + T.km, 22, P.ink));
    // plots
    const pl1 = plot(P, o, { x: 1060, y: 300, w: 720, h: 250, xlim: [0, 60], ylim: [0, 1.2], xlabel: '', ylabel: '', k, ticks: { x: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], y: [[0, '0'] , [0.5, '0,5'.replace(',', o.lang === 'fi' ? ',' : '.')], [1, '1']] } });
    body.push(pl1.axes); const c1 = []; for (let h = 0; h <= 60; h += 1) c1.push([h, (deflection(h, 550) * 180) / Math.PI]); body.push(curve(c1, pl1.tf, P.ink, 5, k));
    const q1 = pl1.tf([hs, dl]); body.push(circ(q1[0] / k, q1[1] / k, 10, P.main), txt(1060, 276, T.defl, 24, P.ink));
    const pl2 = plot(P, o, { x: 1060, y: 680, w: 720, h: 250, xlim: [0, 60], ylim: [0, 1], xlabel: T.height, ylabel: '', k, ticks: { x: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], y: [[0, '0'], [0.5, '0,5'.replace(',', o.lang === 'fi' ? ',' : '.')], [1, '1']] } });
    body.push(pl2.axes); for (const [nm, c] of [[450, '#2D5BD9'], [550, '#1FA64A'], [650, '#D62F2F']]) { const cc = []; for (let h = 0; h <= 60; h += 1) cc.push([h, transmission(h, nm, sky)]); body.push(curve(cc, pl2.tf, c, 5, k)); const q = pl2.tf([hs, transmission(hs, nm, sky)]); body.push(circ(q[0] / k, q[1] / k, 8, c)); }
    body.push(txt(1060, 656, T.trans + ' (650 / 550 / 450 nm)', 24, P.ink));
    counts.h = hs; counts.defl = dl;
  } else {
    const cx = 700, cy = 650, sc = 0.048, g = o.gamma, [u, yy] = track(s, g), rho = Math.hypot(u, yy);
    const PX = (xk, yk) => [cx + xk * sc, cy + yk * sc];
    body.push(circ(cx, cy, PEN * sc, '#E1E8EF', 1), circ(cx, cy, UD * sc, '#9FB0C2', 1, P.ink, 2));
    body.push(txt(cx - 60, cy - PEN * sc - 12, T.pen, 24, P.ink), txt(cx - 35, cy + 8, T.umbra, 24, P.ink));
    body.push(line(...PX(-10300, g), ...PX(10300, g), P.ink, 2, 0.35, '10 10'));
    // the Moon, cell by cell
    const mr = R_MOON * sc, cell = 6, [mx, my] = PX(u, g);
    for (let i = -Math.ceil(mr / cell); i <= Math.ceil(mr / cell); i++) for (let j = -Math.ceil(mr / cell); j <= Math.ceil(mr / cell); j++) {
      const dx = i * cell, dy = j * cell, r = Math.hypot(dx, dy); if (r > mr) continue;
      const rr = Math.hypot(u + dx / sc, g + dy / sc), a = albedo(dx / mr, dy / mr), col = scaleHex(moonColour(rr, sky), a);
      body.push('<rect x="' + A(mx + dx - cell / 2) + '" y="' + A(my + dy - cell / 2) + '" width="' + A(cell + 0.6) + '" height="' + A(cell + 0.6) + '" fill="' + col + '"/>');
    }
    body.push('<circle cx="' + A(mx) + '" cy="' + A(my) + '" r="' + A(mr) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + A(1.5) + '" stroke-opacity=".5"/>');
    // right: colour strip and brightness curve
    const sx0 = 1220, sw = 600, rmax = 8800, xr = (r) => sx0 + (r / rmax) * sw;
    for (let r = 0; r < rmax; r += 40) body.push('<rect x="' + A(xr(r)) + '" y="' + A(300) + '" width="' + A((40 / rmax) * sw + 0.8) + '" height="' + A(70) + '" fill="' + moonColour(r + 20, sky) + '"/>');
    body.push(txt(sx0, 282, T.col, 24, P.ink), line(xr(rho), 290, xr(rho), 382, P.ink, 4), line(xr(UD), 372, xr(UD), 392, P.ink, 3), line(xr(PEN), 372, xr(PEN), 392, P.ink, 3), txt(xr(UD) - 60, 418, T.edgeU, 20, P.ink), txt(xr(PEN) - 110, 418, T.edgeP, 20, P.ink));
    const pl = plot(P, o, { x: sx0, y: 520, w: sw, h: 300, xlim: [0, rmax], ylim: [-6, 0.2], xlabel: T.rho, ylabel: '', k, ticks: { x: [[0, '0'], [2000, '2000'], [4000, '4000'], [6000, '6000'], [8000, '8000']], y: [[-5, '10⁻⁵'], [-3, '10⁻³'], [-1, '10⁻¹']] } });
    body.push(pl.axes); const cc = []; for (let r = 0; r <= rmax; r += 50) cc.push([r, Math.log10(Math.max(brightness(r, sky), 1e-9))]); body.push(curve(cc, pl.tf, P.main, 5, k));
    const qb = pl.tf([Math.min(rho, rmax), Math.log10(Math.max(brightness(rho, sky), 1e-9))]); body.push(circ(qb[0] / k, qb[1] / k, 10, P.ink), txt(sx0, 500, T.bri, 24, P.ink));
    const um = umbralMagnitude(rho), ph = phase(rho), Y0 = brightness(0, sky);
    body.push(txt(60, 1030, [T.ph0, T.ph1, T.ph2, T.ph3][ph] + (ph >= 2 ? ' · ' + T.um + ' ' + fmt(o, um, 2) : ''), 30, ph === 3 ? P.main : P.ink), txt(1220, 990, T.rel + ': ' + Y0.toExponential(1).replace('e-', '·10⁻').replace('.', o.lang === 'fi' ? ',' : '.') + ' ' + T.full, 22, P.ink), txt(1220, 1030, T.track + ': ' + (o.lang === 'fi' ? 'etäisyys akselista' : 'closest to the axis') + ' ' + Math.round(g) + ' ' + T.km, 22, P.ink));
    counts.rho = rho; counts.um = um; counts.Y0 = Y0;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'geometry': [0.0, 2.5, 4.0, 6.0],
  'moon': [0.0, 2.5, 4.0, 6.0],
  'limb': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
