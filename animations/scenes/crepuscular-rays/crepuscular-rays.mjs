import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
// crepuscular-rays: sunbeams through cloud gaps, why they fan out from the Sun and meet again opposite it, and why haze makes them visible.
//   sky       18 s. The whole sky, from horizon to horizon (azimuth from the Sun, elevation): beams through cloud gaps are great circles through the Sun and the antisolar point (below the horizon):
//             crepuscular rays fan out from the Sun, anticrepuscular rays converge on the antisolar point on the far side. The Sun sinks from 21 to 5 degrees and back; the beams brighten where the haze column is long and the scattering strong.
//   parallel  16 s. Plan view: the beams are really parallel strips. Their angular separation seen from the observer falls as 2 atan(w/2d) with distance d: parallel lines meet at a vanishing point, as railway tracks do.
//   phase     16 s. Why the beams are visible: the scattering phase function of haze against the angle from the Sun (strong forward lobe, weak back lobe, minimum near 100 degrees), and the beam brightness along a beam
//             for a high and a low Sun: bright near the Sun, dim at the side, faint again near the antisolar point.
// frame(opts) -> { svg, counts, box, dur }; deterministic; loops. Physics: engine/physics/optics/crepuscular.mjs.
// Options: es (Sun elevation, degrees, fixed if given), w (strip spacing, km, for `parallel`), lang, text, titleFont.
import { r1, palette, svgDoc, words, label } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { beamDir, azEl, gaps, phase, beamBrightness, apparentSeparation, angleBetween, sunVec } from '../../engine/physics/optics/crepuscular.mjs';

export const DEFAULTS = { clip: 'sky', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'cr', es: null, w: 1.0 };
const DURS = { sky: 18, parallel: 16, phase: 16 }, TAU = 2 * Math.PI;
const TXT = {
  en: {
    sky: () => ['Sunbeams fan out, and meet again opposite', 'Parallel beams look like great circles through the Sun and the antisolar point'],
    parallel: () => ['Parallel beams, converging in perspective', 'Like railway tracks: the angle between two beams shrinks as 2 atan(w / 2d)'],
    phase: () => ['Why the beams show: haze scatters forward', 'Haze scatters strongly forward, weakly backward, least at the side (about 100°)'],
    sun: 'Sun', anti: 'antisolar point (below the horizon)', hor: 'horizon', crep: 'crepuscular rays', acrep: 'anticrepuscular rays', az: 'azimuth from the Sun, °', el: 'elevation', elev: 'Sun elevation', quiet: 'dim at the side',
    obs: 'observer', beam: 'beam', dist: 'distance d', ang: 'angle between the beams seen from here', tosun: 'to the Sun', vp: 'the beams meet at the Sun',
    psi: 'angle from the Sun, °', ph: 'scattering phase function', fw: 'forward', bk: 'backward', lg: 'brightness along a beam (log)', hi: 'Sun 30° up', lo: 'Sun 6° up', tf: 'ratio forward / backward',
  },
  fi: {
    sky: () => ['Auringonsäteet leviävät ja kohtaavat vastakkaisella puolella', 'Yhdensuuntaiset säteet näkyvät isoympyröinä Auringon ja vastapisteen kautta'],
    parallel: () => ['Yhdensuuntaiset säteet yhtyvät perspektiivissä', 'Kuten junan kiskot: säteiden välinen kulma pienenee kaavalla 2 atan(w / 2d)'],
    phase: () => ['Miksi säteet näkyvät: sumu sirottaa eteenpäin', 'Sumu sirottaa voimakkaasti eteen, heikosti taakse, vähiten sivulle (noin 100°)'],
    sun: 'Aurinko', anti: 'Auringon vastapiste (horisontin alla)', hor: 'horisontti', crep: 'hämäräsäteet', acrep: 'vastahämäräsäteet', az: 'atsimuutti Auringosta, °', el: 'korkeus', elev: 'Auringon korkeus', quiet: 'himmeä sivulla',
    obs: 'havaitsija', beam: 'säde', dist: 'etäisyys d', ang: 'säteiden välinen kulma täältä nähtynä', tosun: 'Aurinkoon', vp: 'säteet yhtyvät Auringossa',
    psi: 'kulma Auringosta, °', ph: 'sirontafaasifunktio', fw: 'eteen', bk: 'taakse', lg: 'kirkkaus säteen varrella (log)', hi: 'Aurinko 30° ylhäällä', lo: 'Aurinko 6° ylhäällä', tf: 'suhde eteen / taakse',
  },
};
export const CLIPS = { sky: { clip: 'sky' }, parallel: { clip: 'parallel' }, phase: { clip: 'phase' } };
export const duration = (o = {}) => DURS[(o && o.clip) || 'sky'];
export const sunElevation = (s) => 13 + 8 * Math.cos(TAU * s);
import { fmtNum as fmt } from '../../engine/scene-kit.mjs';

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const clip = DURS[o.clip] ? o.clip : 'sky', dur = DURS[clip], t = ((o.t % dur) + dur) % dur, s = t / dur;
  const txt = (x, y, str, size, c) => (o.text ? label(P, o, x * k, y * k, str, size, c) : '');
  const A = (v) => r1(v * k), line = (x0, y0, x1, y1, c, w, op = 1, dash = '') => '<path d="M' + A(x0) + ' ' + A(y0) + 'L' + A(x1) + ' ' + A(y1) + '" stroke="' + c + '" stroke-width="' + A(w) + '" stroke-opacity="' + op + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>';
  const poly = (pts, fill, op = 1) => '<path d="' + pts.map((p, i) => (i ? 'L' : 'M') + A(p[0]) + ' ' + A(p[1])).join('') + 'Z" fill="' + fill + '" fill-opacity="' + op + '"/>';
  const circ = (x, y, r, fill, op = 1, stroke = 'none', w = 0) => '<circle cx="' + A(x) + '" cy="' + A(y) + '" r="' + A(r) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + A(w) + '"/>';

  if (clip === 'sky') {
    const es = o.es != null ? o.es : sunElevation(s), X0 = 120, Y0 = 290, PW = 1680, PH = 640, ELMAX = 60;
    const px = (az) => X0 + ((az + 180) / 360) * PW, py = (el) => Y0 + PH - (el / ELMAX) * PH;   // equirectangular: azimuth from the Sun, elevation
    body.push('<defs><linearGradient id="' + o.uid + 'sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F4E86"/><stop offset=".7" stop-color="#7FB0DD"/><stop offset="1" stop-color="#F4D9B0"/></linearGradient><clipPath id="' + o.uid + 'cl"><rect x="' + A(X0) + '" y="' + A(Y0) + '" width="' + A(PW) + '" height="' + A(PH) + '"/></clipPath></defs>');
    body.push('<rect x="' + A(X0) + '" y="' + A(Y0) + '" width="' + A(PW) + '" height="' + A(PH) + '" fill="url(#' + o.uid + 'sk)"/>');
    const g = [], gs = gaps(9);
    // beams: strips between great circles phi - half and phi + half, brightness along the beam from the phase function and the haze column
    for (const gp of gs) {
      const N = 90, left = [], right = [];
      for (let i = 0; i <= N; i++) { const psi = (180 * i) / N; left.push({ psi, d: beamDir(gp.phi - gp.half, psi, es) }); right.push({ psi, d: beamDir(gp.phi + gp.half, psi, es) }); }
      for (let i = 0; i < N; i++) {
        const a = azEl(left[i].d), b = azEl(left[i + 1].d), c = azEl(right[i + 1].d), d = azEl(right[i].d), el = (a[1] + c[1]) / 2;
        if (el < -0.5 && b[1] < 0 && d[1] < 0) continue;
        const pts = [a, b, c, d]; if (pts.some((p, j) => Math.abs(p[0] - pts[(j + 1) % 4][0]) > 90)) continue;   // wrap-around
        const br = Math.min(1, (beamBrightness((left[i].psi + left[i + 1].psi) / 2, Math.max(el, 0)) / beamBrightness(3, 12)) ** 0.4 * 1.1);
        g.push(poly(pts.map((p) => [px(p[0]), py(Math.max(p[1], -2))]), '#FFFBE8', Math.min(0.75, br)));
      }
    }
    body.push('<g clip-path="url(#' + o.uid + 'cl)">' + g.join('') + '</g>');
    body.push('<rect x="' + A(X0) + '" y="' + A(py(0)) + '" width="' + A(PW) + '" height="' + A(Y0 + PH - py(0)) + '" fill="' + P.ink + '" fill-opacity=".0"/>');
    body.push(line(X0, py(0), X0 + PW, py(0), P.ink, 3), '<rect x="' + A(X0) + '" y="' + A(Y0) + '" width="' + A(PW) + '" height="' + A(PH) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + A(2.5) + '"/>');
    // Sun and the antisolar point
    body.push(circ(px(0), py(es), 26, '#FFF3B0', 1, '#E58A00', 3), circ(px(180), py(0) - 2, 9, 'none', 1, '#FFFFFF', 3), circ(px(-180), py(0) - 2, 9, 'none', 1, '#FFFFFF', 3));
    body.push(txt(px(0) + 36, py(es) + 8, T.sun, 28, '#FFFFFF'), txt(X0 + PW - 560, py(0) - 14, T.anti, 24, P.ink), txt(X0 + 12, py(0) - 14, T.hor, 22, P.ink), txt(X0 + 12, Y0 + PH + 40, T.az + ' (−180 … +180)', 22, P.ink));
    body.push(txt(px(0) + 60, Y0 + 40, T.crep, 28, '#FFFFFF'), txt(px(105), Y0 + 40, T.acrep, 28, '#FFFFFF'), txt(px(45), Y0 + 90, T.quiet, 22, '#FFFFFF'));
    body.push(txt(120, 1010, T.elev + ': ' + fmt(o, es, 0) + '°', 30, P.ink));
    counts.es = es;
  } else if (clip === 'parallel') {
    const ox = 220, oy = 620, kmpx = 62, ys = [-2, -1, 0, 1, 2].map((v) => v * o.w);   // plan view: beams run to the right (toward the Sun); 1 km = 62 px along x, stretched across by 2
    const d = 1 + 17 * (0.5 - 0.5 * Math.cos(TAU * s)), ky = 62;
    body.push(poly([[ox - 60, oy - 330], [1130, oy - 330], [1130, oy + 330], [ox - 60, oy + 330]], '#F4F7FA'));
    for (const y of ys) body.push(poly([[ox, oy + y * ky - 10], [1130, oy + y * ky - 10], [1130, oy + y * ky + 10], [ox, oy + y * ky + 10]], '#FFE9A0', 0.9), line(ox, oy + y * ky, 1130, oy + y * ky, '#E58A00', 2, 0.9, '12 8'));
    body.push(circ(ox, oy, 12, P.ink));
    for (const y of ys) { const xx = Math.min(1130, ox + d * kmpx); body.push(line(ox, oy, xx, oy + y * ky, P.accent, 2.5, 0.8)); body.push(circ(xx, oy + y * ky, 6, P.main)); }
    body.push(txt(ox - 40, oy + 360, T.obs, 24, P.ink), txt(900, oy - 350, T.tosun + ' →', 26, '#E58A00'), txt(ox - 40, oy - 345, '1 km', 20, P.ink), line(ox + 100, oy - 330, ox + 100 + kmpx, oy - 330, P.ink, 4));
    const pl = plot(P, o, { x: 1240, y: 330, w: 600, h: 400, xlim: [0, 20], ylim: [0, 60], xlabel: T.dist + ' (km)', ylabel: '', k, ticks: { x: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], y: [[0, '0'], [20, '20°'], [40, '40°'], [60, '60°']] } });
    body.push(pl.axes); const cv = []; for (let i = 1; i <= 100; i++) { const dd = (20 * i) / 100; cv.push([dd, Math.min(60, apparentSeparation(o.w, dd))]); }
    body.push(curve(cv, pl.tf, P.main, 5, k)); const qm = pl.tf([d, Math.min(60, apparentSeparation(o.w, d))]); body.push(circ(qm[0] / k, qm[1] / k, 10, P.ink));
    body.push(txt(1240, 300, T.ang + ' (w = ' + fmt(o, o.w, 0) + ' km)', 22, P.ink), txt(1240, 900, T.dist + ' = ' + fmt(o, d, 1) + ' km → ' + fmt(o, apparentSeparation(o.w, d), 1) + '°', 32, P.main), txt(1240, 950, T.vp, 24, '#E58A00'));
    counts.d = d; counts.sep = apparentSeparation(o.w, d);
  } else {
    const psi = 180 * (0.5 - 0.5 * Math.cos(TAU * s));
    const p1 = plot(P, o, { x: 160, y: 300, w: 760, h: 520, xlim: [0, 180], ylim: [-2.2, 0.2], xlabel: T.psi, ylabel: '', k, ticks: { x: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], y: [[-2, '0,01'], [-1, '0,1'], [0, '1']].map(([a, b]) => [a, o.lang === 'fi' ? b : b.replace(',', '.')]) } });
    const ph0 = phase(0.01), nph = (x) => Math.log10(phase(x) / ph0 * 1);
    body.push(p1.axes); const c1 = []; for (let i = 0; i <= 180; i++) c1.push([i, Math.max(-2.2, nph(i))]); body.push(curve(c1, p1.tf, P.main, 5, k));
    const m1 = p1.tf([psi, Math.max(-2.2, nph(psi))]); body.push(circ(m1[0] / k, m1[1] / k, 10, P.ink), txt(160, 270, T.ph + ' (' + T.tf + ' ' + fmt(o, phase(0) / phase(180), 0) + ')', 22, P.ink));
    const p2 = plot(P, o, { x: 1020, y: 300, w: 760, h: 520, xlim: [0, 180], ylim: [-2.5, 0.2], xlabel: T.psi, ylabel: '', k, ticks: { x: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], y: [[-2, '0,01'], [-1, '0,1'], [0, '1']].map(([a, b]) => [a, o.lang === 'fi' ? b : b.replace(',', '.')]) } });
    body.push(p2.axes);
    const sunEl = [30, 6], cols = [P.accent, P.extra], names = [T.hi, T.lo], b0 = beamBrightness(0.5, 25);
    const elAt = (ps, es) => azEl(beamDir(0, ps, es))[1];   // along the beam straight up from the Sun
    sunEl.forEach((es, j) => {
      const cc = []; for (let i = 0; i <= 180; i++) { const el = Math.max(elAt(i, es), 0.5); cc.push([i, Math.max(-2.5, Math.log10(beamBrightness(i, el) / b0))]); }
      body.push(curve(cc, p2.tf, cols[j], 5, k)); const el = Math.max(elAt(psi, es), 0.5), mm = p2.tf([psi, Math.max(-2.5, Math.log10(beamBrightness(psi, el) / b0))]); body.push(circ(mm[0] / k, mm[1] / k, 9, cols[j]));
      body.push(txt(1040, 960 + 44 * j, names[j], 24, cols[j]));
    });
    body.push(txt(1020, 270, T.lg, 22, P.ink));
    body.push(txt(160, 960, T.fw + ' ← 0° … 180° → ' + T.bk, 24, P.ink), txt(160, 1010, T.crep + ': 0°–60° · ' + T.acrep + ': 120°–180°', 24, P.ink));
    counts.psi = psi;
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || T[clip]()), clip), counts, box: [0, 0, W, H], dur };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'sky': [0.0, 2.0, 4.0, 8.0],
  'parallel': [0.0, 2.0, 4.0, 8.0],
  'phase': [0.0, 2.0, 4.0, 8.0],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
