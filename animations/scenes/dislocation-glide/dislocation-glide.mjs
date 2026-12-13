// dislocation-glide: how a crystal starts to deform plastically, and why defects make it easier (FYS-310 SSP, Mechanical properties:
// "Estimate of the Yield Stress", "Point Defects and Dislocations", "The Role of Defects in Plastic Deformation").
// A real molecular-dynamics run (engine/physics/md2d.mjs, Lennard-Jones atoms on a close-packed 2D lattice) is sheared by pushing the top layers;
// the picture shows the atoms, the slip plane, the dislocation core, and the shear stress against the slip imposed.
// Clips: yield (perfect crystal: elastic, then all bonds slip at once), glide (edge dislocation moves one column at a time; options
//   vacancy=1, impurity=1, kind=perfect|dislocation), release (load, release: elastic strain returns, plastic slip stays), points (vacancy,
//   interstitial and substitutional atom with thermal motion), compare-softening and compare-pinning (four crystals under the same shear).
// frame(opts) -> { svg, counts, box, dur }; deterministic (seeded MD, run once per option set and cached). Options: style, palette, text, lang en/fi,
//   labels, transparent, font; kind, vacancy, impurity (0/1), cols, rows. Drawing: engine/atoms.mjs balls, engine/plot.mjs graph, core.mjs text.

import { r1, palette, style, svgDoc, words, label, glowDot, esc, fontFamily } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { ballDefs, ball, ghost, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { createCrystal, step, coordination, coreX, G_MODEL } from '../../engine/physics/md2d.mjs';

export const DEFAULTS = {
  clip: 'glide', t: 0, style: 'glow', palette: 'nightlab', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'dg',
  kind: 'dislocation', vacancy: 0, impurity: 0, cols: 20, rows: 12, plan: 'glide', panels: '', seed: 3,
};
export const CLIPS = {
  'yield': { clip: 'yield', kind: 'perfect', plan: 'yield' },
  'glide': { clip: 'glide', kind: 'dislocation', plan: 'glide' },
  'glide-vacancy': { clip: 'glide', kind: 'dislocation', vacancy: 1, plan: 'glide' },
  'glide-impurity': { clip: 'glide', kind: 'dislocation', impurity: 1, plan: 'glide' },
  'release': { clip: 'release', kind: 'dislocation', impurity: 1, plan: 'release' },
  'points': { clip: 'points', plan: 'points' },
  'compare-softening': { clip: 'compare', plan: 'compare', cols: 16, rows: 10, panels: 'perfect,perfect-vacancy,perfect-impurity,dislocation' },
  'compare-pinning': { clip: 'compare', plan: 'compare', cols: 16, rows: 10, panels: 'dislocation,dislocation-vacancy,dislocation-impurity,dislocation-both' },
};

const FPS = 25, SUB = 24, DT = 0.008, VB = 0.04, GAMMA = 0.3, TEMP = 0.004, EMA = 0.3, IMP = 1.3;   // IMP: impurity size, like the course's big blue atom
// Load plans (slip x in units of b). hold: seconds still; to: target slip, v: speed (1 = 0.19 b per second); release: unload until the stress is zero.
const PLANS = {
  yield: [{ hold: 1 }, { to: 0.45, v: 1 }, { hold: 0.8 }, { to: 0, v: 1.6 }, { hold: 1 }, { to: 1.8, v: 1 }, { hold: 1.5 }],
  glide: [{ hold: 1 }, { to: 1.6, v: 1 }, { hold: 1.5 }],
  release: [{ hold: 1 }, { to: 0.5, v: 1 }, { hold: 0.8 }, { release: 1, v: 1.5, min: 48 }, { hold: 2.2 }],
  compare: [{ hold: 1 }, { to: 1.6, v: 1 }, { hold: 1.5 }],
};
const CASES = {
  'perfect': { kind: 'perfect', en: 'perfect', fi: 'täydellinen' },
  'perfect-vacancy': { kind: 'perfect', vacancy: 1, en: 'perfect + vacancy', fi: 'täydellinen + vakanssi' },
  'perfect-impurity': { kind: 'perfect', impurity: 1, en: 'perfect + impurity', fi: 'täydellinen + epäpuhtaus' },
  'dislocation': { kind: 'dislocation', en: 'dislocation', fi: 'dislokaatio' },
  'dislocation-vacancy': { kind: 'dislocation', vacancy: 1, en: 'dislocation + vacancy', fi: 'dislokaatio + vakanssi' },
  'dislocation-impurity': { kind: 'dislocation', impurity: 1, en: 'dislocation + impurity', fi: 'dislokaatio + epäpuhtaus' },
  'dislocation-both': { kind: 'dislocation', vacancy: 1, impurity: 1, en: 'dislocation + both', fi: 'dislokaatio + molemmat' },
};
const POINTS = [   // the point-defect clip: one patch of perfect crystal per defect, 5 s each
  { key: 'vacancy', crystal: { vacancy: true, obstacleX: 0.5 }, en: 'vacancy: an atom is missing', fi: 'vakanssi: atomi puuttuu' },
  { key: 'interstitial', crystal: { interstitial: 0.6, obstacleX: 0.5 }, en: 'interstitial atom in a hole', fi: 'välisijaisatomi aukossa' },
  { key: 'substitutional', crystal: { impurity: true, impuritySize: IMP, obstacleX: 0.5 }, en: 'substitutional atom of another kind', fi: 'korvausatomi, toista lajia' },
];
const POINT_FRAMES = 5 * FPS;

const caseOf = (o) => ({ kind: o.kind, vacancy: !!o.vacancy, impurity: !!o.impurity });
const planOf = (o) => PLANS[o.plan] || PLANS.glide;

// ---- simulation (run once per option set, cached; frame(t) only reads it) -------------------------------------------------------------------
const cache = new Map();
function simulate(c, plan, o) {
  const key = JSON.stringify([c, plan, o.cols, o.rows, o.seed]);
  if (cache.has(key)) return cache.get(key);
  const sys = createCrystal({ cols: o.cols, rows: o.rows, kind: c.kind, vacancy: c.vacancy, impurity: c.impurity, impuritySize: IMP, seed: o.seed });
  const frames = []; let tauS = 0, si = 0;
  const record = () => frames.push({ x: Float32Array.from(sys.x), y: Float32Array.from(sys.y), d: sys.disp, tau: tauS / G_MODEL, seg: si, coord: coordination(sys), core: sys.kind === 'dislocation' ? coreX(sys) : null });
  const advance = (v) => { let a = 0; for (let j = 0; j < SUB; j++) { step(sys, { dt: DT, gamma: GAMMA, T: TEMP, v }); a += sys.tau; } tauS += EMA * (a / SUB - tauS); record(); };
  record();
  plan.forEach((sg, idx) => {
    si = idx;
    if (sg.hold) for (let n = Math.round(sg.hold * FPS); n > 0; n--) advance(0);
    else if (sg.to !== undefined) { const inc = sg.v * VB * SUB * DT; for (;;) { const rem = sg.to - sys.disp; if (Math.abs(rem) < 1e-9) break; const dd = Math.sign(rem) * Math.min(Math.abs(rem), inc); advance(dd / (SUB * DT)); } }
    else if (sg.release) { let g = 0; for (; ((tauS > 0 && sys.disp > 0) || g < sg.min) && g < 600; g++) advance(sys.disp > 0 && (tauS > 0) ? -sg.v * VB : 0); }
  });
  const mk = [0.25, 0.75].map((f) => { const r = []; for (let row = 0; row < sys.rows; row++) { let b = -1, bd = 1e9; for (let i = 0; i < sys.n; i++) if (sys.row[i] === row && sys.alive[i]) { const d = Math.abs(frames[0].x[i] - f * sys.L); if (d < bd) { bd = d; b = i; } } r.push(b); } return r; });
  const res = { sys, frames, markers: mk };
  cache.set(key, res); return res;
}
function simulatePoints(item, o) {
  const key = JSON.stringify(['pt', item.key, o.seed]);
  if (cache.has(key)) return cache.get(key);
  const sys = createCrystal({ cols: 14, rows: 8, kind: 'perfect', seed: o.seed, ...item.crystal }), frames = [];
  for (let j = 0; j < 400; j++) step(sys, { dt: DT, gamma: 0.5, T: 0.003, v: 0 });   // let the heat motion start
  for (let f = 0; f < POINT_FRAMES; f++) {
    for (let j = 0; j < SUB; j++) step(sys, { dt: DT, gamma: 0.5, T: 0.003, v: 0 });
    frames.push({ x: Float32Array.from(sys.x), y: Float32Array.from(sys.y), d: 0, tau: 0, seg: 0, coord: coordination(sys), core: null });
  }
  const res = { sys, frames, markers: [] }; cache.set(key, res); return res;
}
function runs(o) {
  const O = { ...DEFAULTS, ...o };
  if (O.clip === 'points') return POINTS.map((p) => simulatePoints(p, O));
  if (O.clip === 'compare') return O.panels.split(',').map((n) => simulate(CASES[n], planOf(O), O));
  return [simulate(caseOf(O), planOf(O), O)];
}
export function duration(o) { const O = { ...DEFAULTS, ...o }; const r = runs(O); return O.clip === 'points' ? (POINTS.length * POINT_FRAMES) / FPS : r[0].frames.length / FPS; }

// ---- text -----------------------------------------------------------------------------------------------------------------------------------
const TXT = {
  en: {
    yield: ['A perfect crystal: all bonds slip at the same time', 'Small shear is elastic and reverses; the whole plane gives way only at a high stress'],
    glide: ['An edge dislocation slips one column at a time', 'Only the atoms at the core change neighbours, so slip starts at a tiny stress'],
    'glide-vacancy': ['A vacancy in the way of the dislocation', 'The core has to squeeze past the empty site: more stress is needed'],
    'glide-impurity': ['An impurity atom pins the dislocation', 'The large blue atom blocks the slip plane: the stress must rise before slip goes on'],
    'glide-both': ['A vacancy and an impurity in the way', 'Two point defects on the slip plane make the dislocation harder to move'],
    'glide-perfect-vacancy': ['A vacancy in a perfect crystal', 'The same shear: slip begins at a lower stress than without the vacancy'],
    'glide-perfect-impurity': ['An impurity atom in a perfect crystal', 'The same shear: slip begins at a lower stress than without the impurity'],
    release: ['Elastic strain returns, plastic slip stays', 'Release the load: the lattice springs back, the slipped rows stay put'],
    points: ['Point defects in a close-packed crystal', 'Atoms jiggle with the heat; the neighbours of a defect are pushed out of place'],
    'compare-softening': ['Defects make slip start earlier', 'Four crystals, the same shear: how much stress before slip?'],
    'compare-pinning': ['Point defects slow a dislocation down', 'The dislocation is the same; an empty or foreign atom in its path raises the stress'],
    slip: 'slip x', tau: 'stress', fixed: 'fixed', plane: 'slip plane', pushed: 'shear', xl: 'slip x (units of b)', yl: 'stress  τ / G', best: 'highest so far', kRef: 'perfect crystal', kThis: 'this crystal',
    seg: { yield: ['', 'elastic: springs back', '', 'released: back to start', '', 'all bonds slip at once', 'slipped by one b'], release: ['', 'loading', '', 'release', 'plastic slip stays'] },
  },
  fi: {
    yield: ['Täydellinen kide: kaikki sidokset liukuvat yhtä aikaa', 'Pieni leikkaus on kimmoista ja palautuu; koko taso antaa periksi vasta suurella jännityksellä'],
    glide: ['Reunadislokaatio liukuu yksi sarake kerrallaan', 'Vain ytimen atomit vaihtavat naapuria, joten liukuminen alkaa pienellä jännityksellä'],
    'glide-vacancy': ['Vakanssi dislokaation tiellä', 'Ytimen täytyy puristautua tyhjän paikan ohi: tarvitaan suurempi jännitys'],
    'glide-impurity': ['Epäpuhtausatomi pysäyttää dislokaation', 'Suuri sininen atomi tukkii liukutason: jännityksen täytyy nousta ennen kuin liuku jatkuu'],
    'glide-both': ['Vakanssi ja epäpuhtaus tiellä', 'Kaksi pistevirhettä liukutasolla vaikeuttavat dislokaation liikettä'],
    'glide-perfect-vacancy': ['Vakanssi täydellisessä kiteessä', 'Sama leikkaus: liukuminen alkaa pienemmällä jännityksellä kuin ilman vakanssia'],
    'glide-perfect-impurity': ['Epäpuhtausatomi täydellisessä kiteessä', 'Sama leikkaus: liukuminen alkaa pienemmällä jännityksellä kuin ilman epäpuhtautta'],
    release: ['Kimmoinen venymä palautuu, plastinen liuku jää', 'Kuorma pois: hila jousta takaisin, liuenneet rivit eivät palaa'],
    points: ['Pistevirheet tiiviissä kiteessä', 'Atomit värähtelevät lämmöstä; virheen naapurit työntyvät pois paikoiltaan'],
    'compare-softening': ['Virheet saavat liukumisen alkamaan aiemmin', 'Neljä kidettä, sama leikkaus: kuinka suuri jännitys tarvitaan?'],
    'compare-pinning': ['Pistevirheet hidastavat dislokaatiota', 'Dislokaatio on sama; sen tiellä oleva tyhjä tai vieras atomi nostaa jännitystä'],
    slip: 'liuku x', tau: 'jännitys', fixed: 'kiinni', plane: 'liukutaso', pushed: 'leikkaus', xl: 'liuku x (yksikkö b)', yl: 'jännitys  τ / G', best: 'suurin tähän asti', kRef: 'täydellinen kide', kThis: 'tämä kide',
    seg: { yield: ['', 'kimmoinen: palautuu', '', 'vapautettu: takaisin alkuun', '', 'kaikki sidokset liukuvat kerralla', 'liukunut yhden b:n', 'kuormitus uudelleen'], release: ['', 'kuormitus', '', 'vapautus', 'plastinen liuku jää'] },
  },
};
const titleKey = (o) => (o.clip === 'glide' ? (o.kind === 'perfect' ? (o.vacancy ? 'glide-perfect-vacancy' : o.impurity ? 'glide-perfect-impurity' : 'yield') : o.vacancy && o.impurity ? 'glide-both' : o.vacancy ? 'glide-vacancy' : o.impurity ? 'glide-impurity' : 'glide') : o.clip === 'compare' ? (o.panels.startsWith('perfect') ? 'compare-softening' : 'compare-pinning') : o.clip);
const lo = (v) => Math.max(-0.006, v);
const num = (v, d, o) => v.toFixed(d).replace('.', o.lang === 'fi' ? ',' : '.');

// ---- drawing ---------------------------------------------------------------------------------------------------------------------------------
// Crystal at box {x, y (centre of the top row), w}; sp = pixels per lattice constant. Returns svg.
function drawCrystal(P, o, st, run, rec, box, k, { rings = true, marks = true, bars = true, arrow = true, plane = true, uidn = '' } = {}) {
  const s = run.sys, sp = box.w / s.L, rr = 0.4 * sp, Y = (y) => box.y + (s.H - y) * sp, cid = 'clip' + o.uid + uidn;
  const xw = (x) => ((x % s.L) + s.L) % s.L, out = [];
  out.push('<clipPath id="' + cid + '"><rect x="' + r1(box.x) + '" y="' + r1(box.y - 2 * sp) + '" width="' + r1(box.w) + '" height="' + r1(s.H * sp + 4 * sp) + '"/></clipPath><g clip-path="url(#' + cid + ')">');
  const ys = Y(s.slipY);
  if (s.vacancyAt !== undefined) out.push(ghost(box.x + xw(s.vacancyHome[0]) * sp, Y(s.vacancyHome[1]), rr, ATOM_RED));
  for (let i = 0; i < s.n; i++) {
    if (!s.alive[i]) continue;
    const px = box.x + xw(rec.x[i]) * sp, py = Y(rec.y[i]), sz = s.sz[i], base = sz === 1 ? ATOM_RED : ATOM_BLUE;
    for (const dx of [0, -box.w, box.w]) if (px + dx > box.x - rr && px + dx < box.x + box.w + rr) out.push(ball(px + dx, py, rr * sz, base));
  }
  if (rings) for (let i = 0; i < s.n; i++) {
    if (!s.alive[i] || s.type[i] !== 0 || rec.coord[i] === 6) continue;
    if (s.kind === 'dislocation' && !(Math.abs(rec.y[i] - s.slipY) < 3 * s.hy) && s.vacancyAt === undefined && s.impurityAt === undefined) continue;
    const px = box.x + xw(rec.x[i]) * sp, py = Y(rec.y[i]);
    for (const dx of [0, -box.w, box.w]) if (px + dx > box.x - rr && px + dx < box.x + box.w + rr) out.push('<circle cx="' + r1(px + dx) + '" cy="' + r1(py) + '" r="' + r1(rr * s.sz[i] + 4 * k) + '" fill="none" stroke="' + P.extra + '" stroke-width="' + r1(4 * k) + '"/>');
  }
  if (marks) for (const col of run.markers) {   // a vertical line of atoms: it kinks where the slip has happened
    const pts = col.map((i) => [rec.x[i], rec.y[i]]), sh = -Math.floor(pts[0][0] / s.L) * s.L;
    for (const c of [0, -1, 1]) out.push('<path d="' + pts.map((p, j) => (j ? 'L' : 'M') + r1(box.x + (p[0] + sh + c * s.L) * sp) + ' ' + r1(Y(p[1]))).join('') + '" fill="none" stroke="' + P.accent + '" stroke-opacity=".75" stroke-width="' + r1(4 * k) + '" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  if (s.kind === 'dislocation' && rec.core != null) {   // the symbol of an edge dislocation: stem up (the extra half row), bar on the slip plane
    const cx = box.x + rec.core * sp, cy = ys + 0.55 * sp, h = 1.0 * sp, w = 0.8 * sp;
    for (const dx of [0, -box.w, box.w]) for (const [c, wd] of [['#FFFFFF', 11], [P.extra, 6]]) out.push('<path d="M' + r1(cx + dx) + ' ' + r1(cy - h) + ' V' + r1(cy) + ' M' + r1(cx + dx - w / 2) + ' ' + r1(cy) + ' H' + r1(cx + dx + w / 2) + '" fill="none" stroke="' + c + '" stroke-opacity="' + (c === '#FFFFFF' ? '.7' : '1') + '" stroke-width="' + r1(wd * k) + '" stroke-linecap="round"/>');
  }
  out.push('</g>');
  // slip plane (dotted, like the dotted blue line of the course figure) and the held and pushed layers
  if (plane) out.push('<path d="M' + r1(box.x - 10 * k) + ' ' + r1(ys) + ' H' + r1(box.x + box.w + 10 * k) + '" stroke="' + P.accent + '" stroke-width="' + r1(4 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(11 * k) + '" stroke-linecap="round"/>');
  if (bars) {
    const yb = Y(0) + rr + 12 * k, yt = Y(s.H) - rr - 12 * k;
    for (const yy of [yb, yt]) out.push('<path d="M' + r1(box.x) + ' ' + r1(yy) + ' H' + r1(box.x + box.w) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(6 * k) + '" stroke-linecap="round"/>');
    const ax = box.x + box.w * 0.12, ay = yt - 30 * k, al = 150 * k;
    if (arrow) out.push('<path d="M' + r1(ax) + ' ' + r1(ay) + ' H' + r1(ax + al) + '" stroke="' + P.ink + '" stroke-opacity=".85" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/><path d="M' + r1(ax + al + 16 * k) + ' ' + r1(ay) + ' l' + r1(-26 * k) + ' ' + r1(-12 * k) + ' v' + r1(24 * k) + ' z" fill="' + P.ink + '" fill-opacity=".85"/>');
  }
  return out.join('');
}

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, W = o.width, H = o.height, T = TXT[o.lang] || TXT.en, body = [], counts = {};
  const rs = runs(o), idx = (r) => Math.max(0, Math.min(r.frames.length - 1, Math.round(o.t * FPS)));
  body.push(ballDefs([ATOM_RED, ATOM_BLUE]));
  const fi = o.lang === 'fi', xmaxOf = (r) => Math.max(0.5, Math.ceil(2 * Math.max(...r.frames.map((f) => f.d))) / 2);
  let lines = T[titleKey(o)];
  if (o.clip === 'points') {
    const seg = Math.min(POINTS.length - 1, Math.floor(Math.round(o.t * FPS) / POINT_FRAMES)), r = rs[seg], rec = r.frames[Math.min(POINT_FRAMES - 1, Math.round(o.t * FPS) - seg * POINT_FRAMES)];
    const box = { x: 410 * k, y: 330 * k, w: 1100 * k };
    body.push(drawCrystal(P, o, st, r, rec, box, k, { marks: false, bars: false, plane: false, uidn: 'p' + seg }));
    if (o.text) body.push(label(P, o, 410 * k, 930 * k, POINTS[seg][fi ? 'fi' : 'en'], 52, P.extra));
    counts.defect = POINTS[seg].key;
  } else if (o.clip === 'compare') {
    const names = o.panels.split(','), boxes = [[60, 235], [620, 235], [60, 605], [620, 605]], cols = [P.ink, P.main, P.accent, P.extra];
    const dmax = Math.max(...rs.map(xmaxOf)), pl = plot(P, o, { x: 1290 * k, y: 300 * k, w: 520 * k, h: 380 * k, xlim: [0, dmax], ylim: [0, 0.15], xlabel: T.xl, ylabel: T.yl, k, ticks: { x: [[0, '0'], [1, '1']], y: [[0, '0'], [0.05, num(0.05, 2, o)], [0.1, num(0.1, 1, o)]] } });
    body.push(pl.axes);
    rs.forEach((r, j) => {
      const i = idx(r), rec = r.frames[i], box = { x: boxes[j][0] * k, y: (boxes[j][1] + 80) * k, w: 520 * k };
      body.push(drawCrystal(P, o, st, r, rec, box, k, { bars: true, arrow: false, uidn: 'c' + j }));
      if (o.text) body.push(label(P, o, boxes[j][0] * k, (boxes[j][1] + 28) * k, CASES[names[j]][fi ? 'fi' : 'en'], 34, cols[j]));
      body.push(curve(r.frames.slice(0, i + 1).map((f) => [f.d, lo(f.tau)]), pl.tf, cols[j], 4.5, k));
      body.push(glowDot(st, P, ...pl.tf([rec.d, lo(rec.tau)]), 9 * k, cols[j]));
      const pk = Math.max(...r.frames.slice(0, i + 1).map((f) => f.tau)); counts['peak' + j] = pk;
      if (o.text) body.push(label(P, o, 1290 * k, (852 + 42 * j) * k, CASES[names[j]][fi ? 'fi' : 'en'] + ':  ' + num(pk, 3, o) + ' G', 32, cols[j]));
    });
    if (o.text) body.push(label(P, o, 1290 * k, 812 * k, T.best, 30, P.ink));
  } else {
    const r = rs[0], i = idx(r), rec = r.frames[i];
    const box = { x: 200 * k, y: 420 * k, w: 900 * k };
    const ref = (o.clip === 'glide' || o.clip === 'release') && o.kind === 'dislocation' ? simulate({ kind: 'perfect', vacancy: false, impurity: false }, planOf(o), o) : null;   // the perfect crystal under the same shear
    const dmax = xmaxOf(r), pl = plot(P, o, { x: 1290 * k, y: 300 * k, w: 500 * k, h: 380 * k, xlim: [0, dmax], ylim: [0, 0.15], xlabel: T.xl, ylabel: T.yl, k, ticks: { x: [[0, '0'], [1, '1']], y: [[0, '0'], [0.05, num(0.05, 2, o)], [0.1, num(0.1, 1, o)]] } });
    body.push(drawCrystal(P, o, st, r, rec, box, k));
    body.push(pl.axes);
    if (ref) body.push(curve(ref.frames.slice(0, i + 1).map((f) => [f.d, lo(f.tau)]), pl.tf, P.accent, 4, k, 'stroke-dasharray="' + r1(12 * k) + ' ' + r1(9 * k) + '" stroke-opacity=".6"'));
    body.push(curve(r.frames.slice(0, i + 1).map((f) => [f.d, lo(f.tau)]), pl.tf, P.main, 5, k));
    body.push(glowDot(st, P, ...pl.tf([rec.d, lo(rec.tau)]), 11 * k, P.extra));
    if (o.text && ref) { body.push(label(P, o, 1340 * k, 345 * k, T.kThis, 30, P.main)); body.push(label(P, o, 1340 * k, 385 * k, '- - ' + T.kRef, 30, P.accent)); }
    if (o.text) {
      const sgs = (T.seg[o.clip] || [])[o.clip === 'yield' && rec.seg === 5 && rec.d < 1.0 ? 7 : rec.seg] || '';
      if (sgs) body.push(label(P, o, 1290 * k, 830 * k, sgs, 46, P.extra));
      body.push(label(P, o, 1290 * k, 890 * k, T.slip + ' = ' + num(rec.d, 2, o) + ' b', 38, P.ink));
      body.push(label(P, o, 1290 * k, 940 * k, T.tau + ' = ' + num(rec.tau, 3, o) + ' G', 38, P.ink));
      body.push(label(P, o, 24 * k, (box.y + (rs[0].sys.H - rs[0].sys.slipY) * (box.w / rs[0].sys.L)) * 1 - 14 * k, T.plane, 30, P.accent));
      body.push(label(P, o, 24 * k, (box.y + rs[0].sys.H * (box.w / rs[0].sys.L)) + 62 * k, T.fixed, 30, P.ink));
    }
    counts.d = rec.d; counts.tau = rec.tau; counts.core = rec.core; counts.peak = Math.max(...r.frames.slice(0, i + 1).map((f) => f.tau));
  }
  return { svg: svgDoc(P, o, body.join('') + words(P, o, o.labels || lines), o.clip), counts, box: [0, 0, W, H], dur: duration(o) };
}
