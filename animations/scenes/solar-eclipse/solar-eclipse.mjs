import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// solar-eclipse: the Moon's shadow, Baily's beads, the diamond ring and the corona, bench look, three clips. Titles in Kolumbus.
//   geometry  16 s. Plan view along the Sun-Moon-Earth line (true scale along the axis, the sideways scale stretched 8 times): the Moon's umbra and penumbra, the Moon's distance swinging between 357 000 km (perigee) and
//             406 000 km (apogee) so that the tip of the umbra comes up to the Earth and falls short of it: total, then annular. The size ratio Moon/Sun, the path width and the longest duration follow.
//   contacts  20 s. The Sun and the Moon as seen from the ground (a filtered view; Moon's angular size 1.065 Sun's, option `ratio`; track offset `b` in solar radii), with the time stretched near totality so it can be seen.
//             The Moon's limb is irregular, so just before second contact (and after third) the last of the Sun breaks into Baily's beads (magnified inset), the last bead with the bloom is the diamond ring, in totality
//             the corona and the pink chromosphere and prominences appear. Right: the light level (log scale) against real time: it falls to about a millionth in totality.
//   path      16 s. The Earth seen from the Sun: the penumbra (partial eclipse) and the dark path of totality swept by the umbra as the Moon's shadow crosses the Earth at about 0.56 km/s (the Moon's 1.02 km/s
//             minus the Earth's rotation). The path is about 200 km wide, so totality lasts at most about 6 to 7 minutes.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/solar-eclipse.mjs.
// Options: ratio (angular size Moon/Sun), b (track offset, solar radii), dist (Moon distance in km, for `path`), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { RE, R_MOON, R_SUN, D_SUN } from '../../engine/physics/optics/eclipse.mjs';
import { umbraLength, umbraRadiusAt, penumbraRadiusAt, nearDistance, sizeRatio, isTotal, pathWidth, groundSpeed, maxDuration, fluxFraction, limbPolygon, streamers, ortho, REL_RATE, SUN_RADIUS_ARCMIN } from '../../engine/physics/optics/solar-eclipse.mjs';

export const DEFAULTS = { clip: 'geometry', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'se', ratio: 1.065, b: 0.02, dist: null };
const DURS = { geometry: 16, contacts: 20, path: 16 }, TAU = 2 * Math.PI;
const TXT = {
  en: {
    geometry: () => ['The Moon’s shadow reaches the Earth', 'Plan view, sideways scale ×8: at perigee the umbra reaches the Earth, at apogee it falls short'],
    contacts: () => ['Total eclipse: from beads to corona', 'The Moon’s edge is rough, so the last sunlight breaks into beads; then the corona appears'],
    path: () => ['The path of totality', 'The Moon’s shadow sweeps over the Earth: total in the thin dark path, partial in the grey disc'],
    sun: 'to the Sun', moonw: 'Moon', earth: 'Earth', umbra: 'umbra', pen: 'penumbra', stretch: 'sideways scale ×8', dist: 'Moon distance', ratio: 'Moon / Sun angular size', total: 'total eclipse', annular: 'annular eclipse', width: 'path width', dur: 'longest', km: 'km', min: 'min', s: 's',
    ph0: 'partial eclipse', ph1: 'Baily’s beads and the diamond ring', ph2: 'totality: the corona', ph3: 'annular: a ring of the Sun', ph4: 'before the eclipse', clock: 'time from mid-eclipse (real time)', zoom: 'magnified 40×: the Moon’s limb', stretchT: 'time stretched near totality',
    level: 'light level (log, full sunlight = 1)', tmin: 'minutes from mid-eclipse', filt: 'seen through a solar filter', pathw: 'path of totality', partial: 'partial', speed: 'shadow speed over the ground', eq: 'at the equator', trail: 'dark: path of totality',
  },
  fi: {
    geometry: () => ['Kuun varjo yltää Maahan', 'Sivukuva, sivusuunta ×8: perigeumissa kokovarjo yltää Maahan, apogeumissa ei'],
    contacts: () => ['Täysi auringonpimennys: helmistä koronaan', 'Kuun reuna on kuoppainen, joten viimeinen auringonvalo hajoaa helmiksi; sitten korona ilmestyy'],
    path: () => ['Täydellisyyden vyöhyke', 'Kuun varjo pyyhkäisee Maan yli; täysi vain tummassa vyöhykkeessä, osittainen harmaassa'],
    sun: 'Auringon suuntaan', moonw: 'Kuu', earth: 'Maa', umbra: 'kokovarjo', pen: 'hajavarjo', stretch: 'sivusuunnan mittakaava ×8', dist: 'Kuun etäisyys', ratio: 'Kuun ja Auringon kulmakoon suhde', total: 'täysi pimennys', annular: 'rengaspimennys', width: 'vyöhykkeen leveys', dur: 'pisin kesto', km: 'km', min: 'min', s: 's',
    ph0: 'osittainen pimennys', ph1: 'Bailyn helmet ja timanttisormus', ph2: 'täydellisyys: korona', ph3: 'rengaspimennys: Auringon rengas', ph4: 'ennen pimennystä', clock: 'aika pimennyksen keskikohdasta (todellinen aika)', zoom: 'suurennos 40×: Kuun reuna', stretchT: 'aikaa venytetty täydellisyyden lähellä',
    level: 'valon taso (log, täysi auringonvalo = 1)', tmin: 'minuuttia pimennyksen keskikohdasta', filt: 'katsottuna aurinkosuotimen läpi', pathw: 'täydellisyyden vyöhyke', partial: 'osittainen', speed: 'varjon nopeus maanpinnalla', eq: 'päiväntasaajalla', trail: 'tumma: täydellisyyden vyöhyke',
  },
};
export const CLIPS = { geometry: { clip: 'geometry' }, contacts: { clip: 'contacts' }, path: { clip: 'path' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'geometry'];
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';
const sm = (a, b, x) => { const c = Math.max(0, Math.min(1, (x - a) / (b - a))); return c * c * (3 - 2 * c); };
// separation of the centres (solar radii) at the stretched time x = cos(2 pi s): runs -(1 + m) -> +(1 + m) -> -(1 + m)
export const separation = (s, m) => { const c = Math.cos(TAU * s), a = (1 + m) * Math.sign(c) * Math.abs(c) ** 3; return -a; };
export const realMinutes = (u) => (u * SUN_RADIUS_ARCMIN / REL_RATE) * 60;
export const phaseOf = (d, m) => { const F = fluxFraction(d, m, 0.6, 60); return d >= 1 + m ? 4 : m > 1 && d <= m - 1 ? 2 : m <= 1 && d <= 1 - m ? 3 : F < 0.02 ? 1 : 0; };
const FLOOR = 1.5e-6;   // the corona and the sky in totality: about as bright as a full Moon

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'geometry', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const poly = (pts, fill, op = 1, stroke = 'none', w = 0) => '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('') + 'Z" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';
  const circ = (x, y, r, fill, op = 1, stroke = 'none', w = 0) => '<circle cx="' + A(x) + '" cy="' + A(y) + '" r="' + A(r) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';
  const SKY = '#0B1530', MOONC = '#03050A';

  if (clip === 'geometry') {
    const dist = o.dist != null ? o.dist : 381500 - 24500 * Math.cos(TAU * s), ex = 1500, cy = 640, sx = 0.0025, sy = 0.02, mx = ex - dist * sx, px = (km) => mx + km * sx, kmEnd = (1800 - mx) / sx;
    const x0 = nearDistance(dist), Lu = umbraLength(dist), tip = Math.min(Lu, kmEnd);
    body.push(poly([[px(0), cy - R_MOON * sy], [px(kmEnd), cy - penumbraRadiusAt(kmEnd, dist) * sy], [px(kmEnd), cy + penumbraRadiusAt(kmEnd, dist) * sy], [px(0), cy + R_MOON * sy]], '#DDE5EE'));
    body.push(poly([[px(0), cy - R_MOON * sy], [px(tip), cy - umbraRadiusAt(tip, dist) * sy], [px(tip), cy + umbraRadiusAt(tip, dist) * sy], [px(0), cy + R_MOON * sy]], '#6F829A'));
    if (Lu < kmEnd) { const rr = umbraRadiusAt(kmEnd, dist); body.push(poly([[px(Lu), cy], [px(kmEnd), cy - Math.abs(rr) * sy], [px(kmEnd), cy + Math.abs(rr) * sy]], '#9FB0C2', 0.6)); }   // the antumbra
    for (const yy of [-R_MOON * 0.7, 0, R_MOON * 0.7]) body.push(line(40, cy + yy * sy, mx - 60, cy + yy * sy, P.extra, 3, 0.9));
    body.push('<path d="M' + A(mx - 64) + ' ' + A(cy) + 'l' + A(-14) + ' ' + A(-9) + 'v' + A(18) + 'z" fill="' + P.extra + '"/>', txt(50, 580, T.sun, 24, P.extra));
    body.push('<ellipse cx="' + A(mx) + '" cy="' + A(cy) + '" rx="' + A(Math.max(R_MOON * sx, 5)) + '" ry="' + A(R_MOON * sy) + '" fill="#9AA6B2" stroke="' + P.ink + '" stroke-width="' + A(2.5) + '"/>');
    body.push('<ellipse cx="' + A(ex) + '" cy="' + A(cy) + '" rx="' + A(RE * sx) + '" ry="' + A(RE * sy) + '" fill="#CFE0EE" stroke="' + P.ink + '" stroke-width="' + A(3) + '"/>');
    body.push(txt(mx - 30, cy - R_MOON * sy - 14, T.moonw, 26, P.ink), txt(ex - 30, cy - RE * sy - 14, T.earth, 26, P.ink), txt(px(120000), cy - penumbraRadiusAt(120000, dist) * sy - 14, T.pen, 24, P.ink), txt(px(130000), cy + 6, T.umbra, 24, P.ink));
    const ratio = sizeRatio(dist), tot = isTotal(dist), wd = pathWidth(dist), du = maxDuration(dist);
    body.push(txt(60, 900, T.dist + ' ' + Math.round(dist / 1000) + ' 000 ' + T.km + ' · ' + T.ratio + ' ' + fmt(o, ratio, 3), 28, P.ink), txt(60, 945, (tot ? T.total : T.annular) + ' · ' + T.width + ' ' + Math.round(wd) + ' ' + T.km + ' · ' + T.dur + ' ' + fmt(o, du / 60, 1) + ' ' + T.min, 30, tot ? P.main : P.accent), txt(60, 1000, T.stretch, 22, P.ink));
    counts.dist = dist; counts.ratio = ratio; counts.total = tot;
  } else if (clip === 'contacts') {
    const cx = 560, cy = 640, R = 200, m = o.ratio, b = o.b, u = separation(s, m), d = Math.hypot(u, b), F = fluxFraction(d, m), ph = phaseOf(d, m), ztot = m > 1 && d < m - 1;
    const level = Math.max(F, ztot ? FLOOR : FLOOR * 0 + F);
    body.push('<defs><clipPath id="' + o.uid + 'pc"><rect x="' + A(120) + '" y="' + A(250) + '" width="' + A(880) + '" height="' + A(700) + '"/></clipPath></defs><rect x="' + A(120) + '" y="' + A(250) + '" width="' + A(880) + '" height="' + A(700) + '" fill="' + SKY + '"/>');
    const uid = o.uid, strm = streamers(16), moonPoly = limbPolygon(u, b, m);
    // the drawing in solar-radius units, wrapped in a transform (used for the main view and the inset)
    const scene = (id, glowOn) => {
      const g = [];
      g.push('<defs><radialGradient id="' + uid + 'sg' + id + '"><stop offset="0" stop-color="#FFF6D6"/><stop offset=".8" stop-color="#FFE08A"/><stop offset="1" stop-color="#FFB347"/></radialGradient><radialGradient id="' + uid + 'cg' + id + '"><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".85"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>' +
        '<mask id="' + uid + 'mk' + id + '" maskUnits="userSpaceOnUse" x="-6" y="-6" width="12" height="12"><rect x="-6" y="-6" width="12" height="12" fill="#FFF"/><path d="' + moonPoly.map((p, i) => (i ? 'L' : 'M') + r1(p[0] * 1000) / 1000 + ' ' + r1(p[1] * 1000) / 1000).join('') + 'Z" fill="#000"/></mask>' +
        '<filter id="' + uid + 'bl' + id + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".07"/></filter><filter id="' + uid + 'bc' + id + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".03"/></filter></defs>');
      // corona (only when the photosphere is hidden): streamers and a halo, behind the Moon
      const cop = glowOn ? 1 - sm(0.0001, 0.01, F) : 0, cwhite = '#F4F6FF';
      if (cop > 0.01) {
        g.push('<g opacity="' + cop.toFixed(3) + '"><circle r="2.2" fill="url(#' + uid + 'cg' + id + ')" opacity=".55"/><circle r="1.35" fill="url(#' + uid + 'cg' + id + ')" opacity=".9"/><g filter="url(#' + uid + 'bc' + id + ')">');
        for (const st of strm) { const a = st.ang, l = st.len, w = st.wid; g.push('<path d="M' + r1(Math.cos(a - w) * 1.0 * 1000) / 1000 + ' ' + r1(Math.sin(a - w) * 1000) / 1000 + 'L' + r1(Math.cos(a) * (1 + l) * 1000) / 1000 + ' ' + r1(Math.sin(a) * (1 + l) * 1000) / 1000 + 'L' + r1(Math.cos(a + w) * 1000) / 1000 + ' ' + r1(Math.sin(a + w) * 1000) / 1000 + 'Z" fill="' + cwhite + '" fill-opacity=".5"/>'); }
        g.push('</g></g>');
      }
      // chromosphere ring and prominences (pink), behind the Moon
      g.push('<circle r="1.004" fill="none" stroke="#FF5A8A" stroke-width=".004" stroke-opacity=".9"/>');
      for (const [a, sz] of [[0.9, 0.09], [2.4, 0.06], [-1.2, 0.07], [4.0, 0.05]]) g.push('<path d="M' + r1(Math.cos(a - 0.05) * 1000) / 1000 + ' ' + r1(Math.sin(a - 0.05) * 1000) / 1000 + 'Q' + r1(Math.cos(a) * (1 + sz * 2.2) * 1000) / 1000 + ' ' + r1(Math.sin(a) * (1 + sz * 2.2) * 1000) / 1000 + ' ' + r1(Math.cos(a + 0.05) * 1000) / 1000 + ' ' + r1(Math.sin(a + 0.05) * 1000) / 1000 + 'Z" fill="#FF5A8A" fill-opacity=".9"/>');
      g.push('<circle r="1" fill="url(#' + uid + 'sg' + id + ')"/>');
      g.push('<path d="' + moonPoly.map((p, i) => (i ? 'L' : 'M') + r1(p[0] * 1000) / 1000 + ' ' + r1(p[1] * 1000) / 1000).join('') + 'Z" fill="' + MOONC + '" stroke="#26324A" stroke-width=".0015"/>');
      if (glowOn) { const gl = Math.min(1, 0.28 + 0.9 * Math.max(0, 1 - F * 6)) * (F > 1e-5 ? 1 : 0); g.push('<g mask="url(#' + uid + 'mk' + id + ')" filter="url(#' + uid + 'bl' + id + ')" opacity="' + (F < 0.08 ? gl : 0.0).toFixed(2) + '"><circle r="1" fill="#FFFFFF"/></g>'); }
      return g.join('');
    };
    body.push('<g clip-path="url(#' + o.uid + 'pc)"><g transform="translate(' + A(cx) + ' ' + A(600) + ') scale(' + A(R) + ')">' + scene('a', true) + '</g></g>');
    body.push(txt(120, 236, T.filt, 22, P.ink));
    // inset: magnified limb at the contact point (the Sun's limb point nearest the track direction)
    const ix = 1090, iy = 270, iw = 740, ih = 290, Z = 40, dirx = -Math.sign(u || 1) * 1;   // the contact side: the limb point the Moon's edge is passing
    const pxs = Math.max(-1, Math.min(1, -Math.sign(u) * 1)) , cpx = pxs, cpy = b > 0 ? b * 0.0 : 0;
    body.push('<defs><clipPath id="' + uid + 'ic"><rect x="' + A(ix) + '" y="' + A(iy) + '" width="' + A(iw) + '" height="' + A(ih) + '"/></clipPath></defs>');
    body.push('<rect x="' + A(ix) + '" y="' + A(iy) + '" width="' + A(iw) + '" height="' + A(ih) + '" fill="' + SKY + '"/><g clip-path="url(#' + uid + 'ic)"><g transform="translate(' + A(ix + iw / 2) + ' ' + A(iy + ih / 2) + ') scale(' + A(R * Z) + ') translate(' + r1(-cpx * 1000) / 1000 + ' 0)">' + scene('b', false) + '</g></g>');
    body.push('<rect x="' + A(ix) + '" y="' + A(iy) + '" width="' + A(iw) + '" height="' + A(ih) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + A(2) + '"/>', txt(ix, iy - 14, T.zoom, 22, P.ink));
    // light curve
    const pl = plot(P, o, { x: 1090, y: 640, w: 740, h: 220, xlim: [-70, 70], ylim: [-6.5, 0.3], xlabel: T.tmin, ylabel: '', k, ticks: { x: [[-60, '−60'], [-30, '−30'], [0, '0'], [30, '30'], [60, '60']], y: [[-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '10⁻²'], [0, '1']] } });
    body.push(pl.axes); const cc = []; for (let i = -100; i <= 100; i++) { const uu = (1 + m) * Math.sign(i) * Math.abs(i / 100) ** 3 * 1; const dd = Math.hypot(uu, b), f = fluxFraction(dd, m); cc.push([realMinutes(uu), Math.log10(Math.max(f, m > 1 && dd < m - 1 ? FLOOR : 1e-9))]); }
    body.push(curve(cc, pl.tf, P.main, 5, k));
    const qm = pl.tf([realMinutes(u), Math.log10(Math.max(level, 1e-6))]); body.push(circ(qm[0] / k, qm[1] / k, 10, P.ink), txt(1090, 626, T.level, 22, P.ink));
    // text
    const rm = realMinutes(u), sgn = rm < 0 ? '−' : '+', ab = Math.abs(rm), hh = Math.floor(ab / 60), mn = Math.floor(ab % 60), ss = Math.floor((ab * 60) % 60);
    body.push(txt(1090, 985, T.clock + ': ' + sgn + hh + ':' + String(mn).padStart(2, '0') + ':' + String(ss).padStart(2, '0'), 24, P.ink), txt(1090, 1025, T.stretchT, 20, P.ink));
    body.push(txt(120, 1000, [T.ph0, T.ph1, T.ph2, T.ph3, T.ph4][ph], 30, ph === 2 ? P.main : ph === 1 ? P.extra : P.ink));
    counts.u = u; counts.F = F; counts.phase = ph; counts.d = d;
  } else {
    const dist = o.dist != null ? o.dist : 357000, gcx = 700, gcy = 650, GR = 330, lat = 20, lon = -72 + 144 * (1 - Math.cos(TAU * s)) / 2;
    const sc = GR / RE, rp = penumbraRadiusAt(nearDistance(dist), dist), ru = umbraRadiusAt(nearDistance(dist), dist);
    body.push('<defs><clipPath id="' + o.uid + 'gc"><circle cx="' + A(gcx) + '" cy="' + A(gcy) + '" r="' + A(GR) + '"/></clipPath></defs>');
    body.push(circ(gcx, gcy, GR, '#CFE0EE', 1, P.ink, 3));
    // graticule
    const gr = [];
    for (const la of [-60, -30, 0, 30, 60]) { let seg = []; for (let lo = -90; lo <= 90.1; lo += 6) { const [x, y] = ortho(la, lo); seg.push([gcx + x * GR, gcy - y * GR]); } gr.push(seg); }
    for (const lo of [-60, -30, 0, 30, 60]) { let seg = []; for (let la = -90; la <= 90.1; la += 6) { const [x, y] = ortho(la, lo); seg.push([gcx + x * GR, gcy - y * GR]); } gr.push(seg); }
    for (const seg of gr) body.push('<path d="' + seg.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('') + '" fill="none" stroke="#7FA0BE" stroke-width="' + A(1.5) + '" stroke-opacity=".6"/>');
    // path swept so far (the dark swath), the penumbra and the umbra
    const trail = []; for (let l = -72; l <= lon + 1e-9; l += 2) { const [x, y] = ortho(lat, l); trail.push([gcx + x * GR, gcy - y * GR]); }
    const [sx, sy] = ortho(lat, lon), px = gcx + sx * GR, py = gcy - sy * GR, wpx = Math.max(Math.abs(ru) * 2 * sc, 3);
    body.push('<g clip-path="url(#' + o.uid + 'gc)">' + circ(px, py, rp * sc, '#6F829A', 0.38) + (trail.length > 1 ? '<path d="' + trail.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('') + '" fill="none" stroke="' + (ru > 0 ? P.ink : P.accent) + '" stroke-width="' + A(wpx) + '" stroke-opacity=".9"/>' : '') + circ(px, py, Math.max(Math.abs(ru) * sc, 2.2), ru > 0 ? P.ink : P.accent, 1) + '</g>');
    body.push(txt(gcx - GR, gcy - GR - 14, T.earth, 24, P.ink));
    const v = groundSpeed(0), tot = ru > 0;
    body.push(txt(1180, 340, (tot ? T.total : T.annular), 34, tot ? P.main : P.accent), txt(1180, 400, T.pathw + ': ' + Math.round(Math.abs(ru) * 2) + ' ' + T.km, 28, P.ink), txt(1180, 446, T.pen + ': ' + Math.round(rp * 2) + ' ' + T.km + ' (' + T.partial + ')', 28, P.ink), txt(1180, 492, T.dist + ' ' + Math.round(dist / 1000) + ' 000 ' + T.km, 26, P.ink));
    body.push(txt(1180, 570, T.speed + ' (' + T.eq + '):', 26, P.ink), txt(1180, 612, fmt(o, v, 2) + ' ' + T.km + '/s ≈ ' + Math.round(v * 3600 / 100) * 100 + ' ' + T.km + '/h', 28, P.ink), txt(1180, 650, (o.lang === 'fi' ? 'Kuu 1,02 − Maan pyöriminen 0,47 ' : 'Moon 1.02 − Earth’s rotation 0.47 ') + T.km + '/s', 22, P.ink));
    body.push(txt(1180, 730, T.dur + ': ' + fmt(o, Math.abs(maxDuration(dist)) / 60, 1) + ' ' + T.min, 30, P.ink), txt(1180, 800, T.trail, 22, P.ink));
    counts.lon = lon; counts.width = Math.abs(ru) * 2;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'geometry': [0.0, 2.0, 4.0, 8.0],
  'contacts': [0.0, 2.0, 5.0, 8.0, 10.0],
  'path': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
