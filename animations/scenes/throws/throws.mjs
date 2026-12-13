// throws: high-school series, videos 2 to 4. A ball thrown straight up, a ball dropped beside one thrown sideways, and launches at
// an angle. Free flight in vacuum (no air resistance), g = 9.81 m/s^2, shown in slow motion (see SPEC.slow).
// Look: course ball style (engine/atoms.mjs), bench palette, velocity arrows in the accent colour, gravity in the extra colour,
// strobe copies of the ball at equal time steps (faded rest-position balls of the FYS-310 style). Graph from engine/plot.mjs.
// Physics: engine/physics/kinematics.mjs (constantAccel, projectile). Every number drawn comes from those functions.
import { r1, clamp01, palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { ballDefs, ball, ghost, mix, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { constantAccel, projectile } from '../../engine/physics/kinematics.mjs';

export const G = 9.81;
export const DEFAULTS = {
  clip: 'up', t: 0, style: 'plain', palette: 'bench', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'throws',
};
export const CLIPS = {
  up: { clip: 'up' },
  sideways: { clip: 'sideways' },
  angle: { clip: 'angle', angles: [30, 60] },
  maxrange: { clip: 'maxrange', angles: [30, 45, 60] },
};
// dur: clip length in s; t0: video time of release; slow: simulated seconds per video second (keeps every speed under about 650 px/s).
export const SPEC = {
  up: { dur: 8, t0: 0.6, slow: 0.5 },
  sideways: { dur: 7, t0: 0.6, slow: 0.4 },
  angle: { dur: 10, t0: 0.8, slow: 0.7 },
  maxrange: { dur: 10, t0: 0.8, slow: 0.7 },
};
export const V_UP = 14, H_SIDE = 5, V_SIDE = 10, V_ANGLE = 20;
export function duration(o = {}) { return SPEC[o.clip || DEFAULTS.clip].dur; }

const TXT = {
  en: {
    up: ['Throw straight up', 'What is the acceleration at the very top?'],
    sideways: ['Dropped or thrown sideways', 'Which ball reaches the ground first?'],
    angle: ['Two launch angles, same range', 'Same speed, 30° and 60°. Where do they land?'],
    maxrange: ['The farthest throw', 'Same speed, 30°, 45° and 60°. Which goes farthest?'],
    vel: (v, up) => 'Velocity: ' + v + ' m/s' + (up === 0 ? '' : up > 0 ? ' up' : ' down'),
    acc: a => 'Acceleration: ' + a + ' m/s² down', velAxis: 'velocity v (m/s)', timeAxis: 't (s)',
    strobe: 'Positions every 0.25 s', slow: f => 'Slow motion, ' + f + ' × real time', clock: s => 't = ' + s + ' s',
    red: 'Red', blue: 'Blue', side: v => ', sideways: ' + v + ' m/s', down: v => ': ' + v + ' m/s down',
    land: 'Both land after', speed: v => 'Launch speed ' + v + ' m/s', range: 'range', flight: 'time',
  },
  fi: {
    up: ['Heitto suoraan ylös', 'Mikä on kiihtyvyys aivan huipulla?'],
    sideways: ['Pudotus ja vaakaheitto', 'Kumpi pallo osuu ensin maahan?'],
    angle: ['Kaksi heittokulmaa, sama kantama', 'Sama nopeus, 30° ja 60°. Mihin ne osuvat?'],
    maxrange: ['Pisin heitto', 'Sama nopeus, 30°, 45° ja 60°. Mikä menee pisimmälle?'],
    vel: (v, up) => 'Nopeus: ' + v + ' m/s' + (up === 0 ? '' : up > 0 ? ' ylös' : ' alas'),
    acc: a => 'Kiihtyvyys: ' + a + ' m/s² alas', velAxis: 'nopeus v (m/s)', timeAxis: 't (s)',
    strobe: 'Paikat 0,25 s välein', slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', clock: s => 't = ' + s + ' s',
    red: 'Punainen', blue: 'Sininen', side: v => ', sivuttain: ' + v + ' m/s', down: v => ': ' + v + ' m/s alas',
    land: 'Molemmat osuvat maahan ajassa', speed: v => 'Lähtönopeus ' + v + ' m/s', range: 'kantama', flight: 'aika',
  },
};

const fmt = (o, x, n = 1) => { const s = (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n); return o.lang === 'fi' ? s.replace('.', ',') : s; };
const dark = c => mix(c, '#000000', 0.75);   // label colour: the ball colour darkened (STYLE-GUIDE section 2)
// Arrow in the scene's own colour; same shape as the Ewald scene. Nothing is drawn for a vector shorter than 8 px.
const arrow = (x1, y1, x2, y2, color, w, k, op = 1) => {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 8 * k) return '';
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, hl = Math.min(16 * k, L * 0.5), hw = 7 * k;
  return '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2 - ux * hl * 0.6) + ' ' + r1(y2 - uy * hl * 0.6) + '" stroke="' + color + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round" fill="none"/>' +
    '<path d="M' + r1(x2) + ' ' + r1(y2) + ' L' + r1(x2 - ux * hl - uy * hw) + ' ' + r1(y2 - uy * hl + ux * hw) + ' L' + r1(x2 - ux * hl + uy * hw) + ' ' + r1(y2 - uy * hl - ux * hw) + ' Z" fill="' + color + '" fill-opacity="' + op + '"/>';
};
const dotted = (x1, y1, x2, y2, P, k, op = 0.4, color) => '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + (color || P.ink) + '" stroke-opacity="' + op + '" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(5 * k) + '" stroke-linecap="round"/>';
const ground = (P, k, y) => '<path d="M' + r1(120 * k) + ' ' + r1(y * k) + 'H' + r1(1800 * k) + '" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '"/>';
const clampTo = (x, a, b) => Math.max(a, Math.min(b, x));

// Video 2: velocity and gravity arrows through the turn, strobe copies, v(t) with its constant slope.
function up(e) {
  const { o, P, st, k, T, s, add, W } = e, m = constantAccel({ v0: V_UP, a: -G }), Tf = (2 * V_UP) / G, sc = 56, gy = 960, r = 26;
  const u = clampTo(s, 0, Tf), h = m.x(u), v = m.v(u), flying = s > 0 && s < Tf;
  const y = hh => (gy - r - sc * hh) * k, bx = 420 * k;
  add(ground(P, k, gy));
  for (let n = 0; n * 0.25 <= u && s > 0; n++) add(ghost(640 * k, y(m.x(n * 0.25)), r * k, ATOM_RED));
  if (flying) {
    add(arrow(330 * k, y(h), 330 * k, y(h) - 12 * v * k, P.accent, 6, k), arrow(510 * k, y(h), 510 * k, y(h) + 10 * G * k, P.extra, 6, k));
    W(292, y(h) / k + 10, 'v', 38, P.accent); W(530, y(h) / k + 10, 'a', 38, P.extra);
  }
  add(ball(bx, y(h), r * k, ATOM_RED));
  W(560, 300, T.strobe, 30, P.ink);
  const pl = plot(P, o, { x: 1000 * k, y: 330 * k, w: 680 * k, h: 400 * k, xlim: [0, 3], ylim: [-16, 16], xlabel: T.timeAxis, ylabel: T.velAxis, k, ticks: { x: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], y: [[V_UP, String(V_UP)], [0, '0'], [-V_UP, '-' + V_UP]] } });
  const z0 = pl.tf([0, 0]), z1 = pl.tf([3, 0]);
  add(pl.axes, dotted(z0[0], z0[1], z1[0], z1[1], P, k, 0.35), curve([[0, V_UP], [Tf, -V_UP]], pl.tf, P.accent, 4, k, 'stroke-opacity=".3"'));
  if (s > 0) add(curve([[0, V_UP], [u, v]], pl.tf, P.accent, 5, k));
  if (flying) add(glowDot(st, P, ...pl.tf([u, v]), 11 * k, P.extra));
  if (flying) { W(1000, 880, T.vel(fmt(o, Math.abs(v)), Math.abs(v) < 0.05 ? 0 : v), 40, P.accent); W(1000, 928, T.acc(fmt(o, G, 2)), 40, P.extra); }
  W(1450, 300, T.clock(fmt(o, u, 2)), 38, P.ink);
  return { u, h, v, a: -G, flying, Tf, apex: m.x(V_UP / G) };
}

// Video 3: one ball dropped, one thrown sideways from the same height. Equal-height connectors at equal times.
function sideways(e) {
  const { o, P, k, T, s, add, W } = e, sc = 90, gy = 960, r = 24, xd = 250, xt = 340;
  const drop = projectile({ y0: H_SIDE, speed: 0, angle: 0, g: G }), thr = projectile({ x0: 0, y0: H_SIDE, speed: V_SIDE, angle: 0, g: G });
  const Tf = thr.tFlight, u = clampTo(s, 0, Tf), flying = s > 0 && s < Tf;
  const Y = p => (gy - r - sc * p[1]) * k, Xt = p => (xt + sc * p[0]) * k, pd = drop.pos(u), pt = thr.pos(u), vd = drop.vel(u), vt = thr.vel(u);
  add(ground(P, k, gy));
  for (let n = 0; n * 0.2 <= u && s > 0; n++) {
    const a = drop.pos(n * 0.2), b = thr.pos(n * 0.2);
    add(dotted((xd + r) * k, Y(a), Xt(b) - r * k, Y(b), P, k), ghost(xd * k, Y(a), r * k, ATOM_BLUE), ghost(Xt(b), Y(b), r * k, ATOM_RED));
  }
  if (flying) {
    add(arrow(xd * k, Y(pd), xd * k, Y(pd) - 10 * vd[1] * k, P.accent, 5, k), arrow(Xt(pt), Y(pt), Xt(pt), Y(pt) - 10 * vt[1] * k, P.accent, 5, k), arrow(Xt(pt), Y(pt), Xt(pt) + 10 * vt[0] * k, Y(pt), P.accent, 5, k));
  }
  add(ball(xd * k, Y(pd), r * k, ATOM_BLUE), ball(Xt(pt), Y(pt), r * k, ATOM_RED));
  W(1400, 330, T.red + T.side(fmt(o, vt[0])), 36, dark(ATOM_RED));
  W(1400, 380, T.red + T.down(fmt(o, -vt[1])), 36, dark(ATOM_RED));
  W(1400, 430, T.blue + T.down(fmt(o, -vd[1])), 36, dark(ATOM_BLUE));
  if (s >= Tf) W(1400, 520, T.land + ' ' + fmt(o, Tf, 2) + ' s', 36, P.ink);
  W(1400, 280, T.clock(fmt(o, u, 2)), 38, P.ink);
  return { u, Tf, drop: pd, thrown: pt, vDrop: vd, vThrown: vt, landDrop: drop.tFlight, range: thr.range };
}

// Video 4 (angle, maxrange): the same launch speed at several angles.
function angles(e, deg) {
  const { o, P, k, T, s, add, W } = e, sc = 36, gy = 960, r = 24, x0 = 180, cols = deg.length === 2 ? [ATOM_RED, ATOM_BLUE] : [ATOM_RED, P.extra, ATOM_BLUE];
  const runs = deg.map(a => projectile({ speed: V_ANGLE, angle: (a * Math.PI) / 180, g: G }));
  const Tmax = Math.max(...runs.map(p => p.tFlight));
  const X = p => (x0 + sc * p[0]) * k, Y = p => (gy - r - sc * p[1]) * k;
  add(ground(P, k, gy));
  runs.forEach((p, i) => {
    const a = (deg[i] * Math.PI) / 180, c = dark(cols[i]);
    add(dotted(x0 * k, (gy - r) * k, (x0 + 150 * Math.cos(a)) * k, (gy - r - 150 * Math.sin(a)) * k, P, k, 0.55, c));
    W(x0 + sc * p.range / 2 - 24, gy - r - sc * p.maxHeight - 22, deg[i] + '°', 34, c);
  });
  runs.forEach((p, i) => {   // trails and balls, the later angle on top
    const u = clampTo(s, 0, p.tFlight), pts = Array.from({ length: 61 }, (_, j) => p.pos((u * j) / 60));
    if (s > 0) add('<path d="M' + pts.map(q => r1(X(q)) + ' ' + r1(Y(q))).join('L') + '" fill="none" stroke="' + dark(cols[i]) + '" stroke-opacity=".8" stroke-width="' + r1(3 * k) + '" stroke-linecap="round"/>');
  });
  // Balls differ slightly in size (the steeper throw is largest, drawn first): the 30 and 60 degree balls land on the same spot and
  // both must stay visible. Size carries no physical meaning.
  for (let i = runs.length - 1; i >= 0; i--) { const q = runs[i].pos(clampTo(s, 0, runs[i].tFlight)); add(ball(X(q), Y(q), r * k * (1 - (0.3 * (runs.length - 1 - i)) / (runs.length - 1)), cols[i])); }
  runs.forEach((p, i) => { if (s >= p.tFlight) add('<path d="M' + r1(X([p.range, 0])) + ' ' + r1(gy * k) + 'v' + r1(22 * k) + '" stroke="' + dark(cols[i]) + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>'); });
  W(1300, 250, T.speed(V_ANGLE), 34, P.ink);
  W(1300, 295, T.clock(fmt(o, clampTo(s, 0, Tmax), 2)), 34, P.ink);
  let yy = 355;
  runs.forEach((p, i) => {
    if (s >= p.tFlight) { W(1300, yy, deg[i] + '°: ' + T.range + ' ' + fmt(o, p.range) + ' m', 34, dark(cols[i])); W(1300, yy + 38, T.flight + ' ' + fmt(o, p.tFlight, 2) + ' s', 34, dark(cols[i])); }
    yy += 90;
  });
  return { s, ranges: runs.map(p => p.range), flights: runs.map(p => p.tFlight), pos: runs.map(p => p.pos(clampTo(s, 0, p.tFlight))) };
}

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, T = TXT[o.lang] || TXT.en;
  const c = CLIPS[o.clip] || CLIPS.up, S = SPEC[c.clip], D = S.dur, t = ((o.t % D) + D) % D, s = (t - S.t0) * S.slow;
  const body = [ballDefs([ATOM_RED, ATOM_BLUE, P.extra])], inner = [];
  const e = { o, P, st, k, T, s, add: (...a) => inner.push(...a), W: (x, y, str, size, color) => inner.push(label(P, o, x * k, y * k, str, size, color)) };
  // Hide only the reset: the picture fades in and out, the title stays.
  const counts = c.clip === 'up' ? up(e) : c.clip === 'sideways' ? sideways(e) : angles(e, c.angles);
  e.W(120, 1020, T.slow(fmt(o, S.slow, 1)), 28, P.ink);
  body.push('<g opacity="' + r1(clamp01(Math.min((t - 0.1) * 2, (D - 0.1 - t) * 2))) + '">', ...inner, '</g>', words(P, o, o.labels || T[c.clip]));
  return { svg: svgDoc(P, o, body.join(''), c.clip), counts, box: [0, 0, o.width, o.height], dur: D };
}
