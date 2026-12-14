// ramp: high-school series, video 6 and a follow-up. Energy on a ramp.
//   blocks: three identical blocks slide without friction down paths with the same drop but different shapes. Same speed at the bottom,
//           different arrival times; energy bars show potential turning into kinetic energy.
//   liquid: two identical cans roll down the same slope, one with a thin liquid inside, one with a thick liquid. The thick one is dragged
//           round with the can, so its weight sits off-centre and the can surges; the thin liquid stays at the bottom and slides.
// Look: bench palette, course ball style is not used here (no atoms); blocks, cans and bars use palette colours, graph from engine/plot.mjs.
// Physics: engine/physics/mechanics.mjs (slideAlong) and engine/physics/rolling.mjs (rollingCan, a reduced model: the liquid is one
// lump with drag on the wall, see that file). Both are shown in slow motion; the factor is printed on the picture.
import { r1, clamp01, palette, style, svgDoc, words, label, glowDot } from '../../engine/core.mjs';
import { plot, curve } from '../../engine/plot.mjs';
import { mix } from '../../engine/atoms.mjs';
import { slideAlong } from '../../engine/physics/mechanics.mjs';
import { rollingCan } from '../../engine/physics/rolling.mjs';

export const G = 9.81;
export const DEFAULTS = {
  clip: 'blocks', t: 0, style: 'plain', palette: 'bench', font: 'Kolumbus', text: true, lang: 'en', labels: null,
  transparent: false, width: 1920, height: 1080, uid: 'ramp',
};
export const CLIPS = { blocks: { clip: 'blocks' }, liquid: { clip: 'liquid' } };
// dur: clip length (s); t0: video time of release; slow: simulated seconds per video second.
export const SPEC = { blocks: { dur: 12, t0: 0.8, slow: 0.3 }, liquid: { dur: 10, t0: 1.0, slow: 0.25 } };
export function duration(o = {}) { return SPEC[o.clip || DEFAULTS.clip].dur; }

// Blocks: vertical drop H and horizontal run W in metres. u = x / W runs from 0 to 1, the path height is H f(u).
export const H_DROP = 0.8, W_RUN = 1.7, Q_FLAT = 0.2;
export const PATHS = {
  straight: u => 1 - u,
  steep: u => (1 - u) ** 2,                                  // steep first, flat at the bottom
  flat: u => 1 - (1 - Q_FLAT) * u * u - Q_FLAT * u,          // gentle first, steep at the bottom (not exactly flat: a body at the top of a hill never leaves)
};
const NAMES = ['straight', 'steep', 'flat'];
const memo = new Map();
const cached = (key, make) => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key); };
const slides = () => cached('slides', () => Object.fromEntries(NAMES.map(n => [n, slideAlong(Array.from({ length: 301 }, (_, i) => [(W_RUN * i) / 300, H_DROP * PATHS[n](i / 300)]), G)])));

// Cans: slope angle, can radius, ramp length (distance travelled along the slope), thin and thick drag.
export const THETA = (20 * Math.PI) / 180, R_CAN = 0.12, L_RAMP = 1.6, C_THIN = 0.002, C_THICK = 3, M_SHELL = 0.5, M_LIQUID = 1.5;
const can = c => cached('can' + c, () => {
  const sim = rollingCan({ theta: THETA, R: R_CAN, M: M_SHELL, m: M_LIQUID, c, tEnd: 2.6 });
  let t = 0; while (sim.state(t).x < L_RAMP && t < 2.5) t += 0.001;
  return { sim, arrive: t };
});

const TXT = {
  en: {
    blocks: ['Energy on a ramp', 'Same drop, three paths. Which is fastest at the bottom?'],
    liquid: ['A rolling can with a liquid inside', 'Same slope, same can. Does the liquid matter?'],
    names: ['Straight', 'Steep first', 'Flat first'], speed: (n, v) => n + ': ' + v + ' m/s', arrived: t => ', at the bottom after ' + t + ' s',
    pot: 'Potential', kin: 'Kinetic', total: 'Total',
    clock: s => 't = ' + s + ' s', slow: f => 'Slow motion, ' + f + ' × real time',
    thin: 'Thin liquid (like water)', thick: 'Thick liquid (like syrup)', thinShort: 'Thin', thickShort: 'Thick', arrivesAfter: t => ': bottom after ' + t + ' s',
    vAxis: 'speed v (m/s)', tAxis: 't (s)', where: 'Energy given up by gravity', wall: 'Can wall moving', liq: 'Liquid moving', heat: 'Heat',
  },
  fi: {
    blocks: ['Energia rinteessä', 'Sama pudotus, kolme rataa. Mikä on nopein alhaalla?'],
    liquid: ['Vierivä purkki, sisällä nestettä', 'Sama kaltevuus, sama purkki. Onko nesteellä väliä?'],
    names: ['Suora', 'Jyrkkä ensin', 'Loiva ensin'], speed: (n, v) => n + ': ' + v + ' m/s', arrived: t => ', alhaalla ajassa ' + t + ' s',
    pot: 'Potentiaali', kin: 'Liike', total: 'Yhteensä',
    clock: s => 't = ' + s + ' s', slow: f => 'Hidastettu, ' + f + ' × oikea nopeus',
    thin: 'Ohut neste (kuin vesi)', thick: 'Paksu neste (kuin siirappi)', thinShort: 'Ohut', thickShort: 'Paksu', arrivesAfter: t => ': alhaalla ajassa ' + t + ' s',
    vAxis: 'nopeus v (m/s)', tAxis: 't (s)', where: 'Painovoiman luovuttama energia', wall: 'Purkin seinä liikkuu', liq: 'Neste liikkuu', heat: 'Lämpö',
  },
};

const fmt = (o, x, n = 1) => { const s = (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n); return o.lang === 'fi' ? s.replace('.', ',') : s; };
const dark = c => mix(c, '#000000', 0.75);
const dotted = (x1, y1, x2, y2, P, k, op = 0.4) => '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + P.ink + '" stroke-opacity="' + op + '" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(2 * k) + ' ' + r1(5 * k) + '" stroke-linecap="round"/>';
const line = (x1, y1, x2, y2, P, k, op = 0.5, w = 3) => '<path d="M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + P.ink + '" stroke-opacity="' + op + '" stroke-width="' + r1(w * k) + '" stroke-linecap="round"/>';
const rect = (x, y, w, h, fill, k, op = 1, edge = '') => h > 0.2 ? '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="' + fill + '" fill-opacity="' + op + '"' + (edge ? ' stroke="' + edge + '" stroke-width="' + r1(2.5 * k) + '"' : '') + '/>' : '';

function blocks(e) {
  const { o, P, st, k, T, s, add, W } = e, sl = slides(), sc = 500, x0 = 160, yTop = 330, yFloor = yTop + H_DROP * sc, cols = [P.main, P.accent, P.extra];
  const unit = 340 / (G * H_DROP), yBar = 600, potFill = P.lens || mix(P.accent, '#FFFFFF', 0.35), potEdge = P.lensEdge || P.accent, kinFill = mix(P.ink, '#FFFFFF', 0.5);
  add(line(x0 * k, yFloor * k, 1900 * k, yFloor * k, P, k));
  NAMES.forEach(n => add('<path d="M' + Array.from({ length: 101 }, (_, i) => { const u = i / 100; return r1((x0 + sc * W_RUN * u) * k) + ' ' + r1((yFloor - sc * H_DROP * PATHS[n](u)) * k); }).join('L') + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>'));
  const xEnd = x0 + sc * W_RUN;
  add(dotted(xEnd * k, (yFloor - 110) * k, xEnd * k, (yFloor + 20) * k, P, k, 0.5));
  const info = NAMES.map((n, i) => {
    const p = sl[n], v0 = p.at(p.duration).v, done = s >= p.duration, q = done ? { x: W_RUN + v0 * (s - p.duration), y: 0, v: v0, angle: 0, height: 0 } : p.at(Math.max(0, s));
    return { name: n, T: p.duration, v: q.v, x: q.x, height: q.height, angle: q.angle, done, pe: G * q.height, ke: 0.5 * q.v * q.v, col: cols[i] };
  });
  // later arrival drawn first so the leader stays on top where the blocks overlap at the start
  [...info].reverse().forEach(b => add('<g transform="translate(' + r1((x0 + sc * b.x) * k) + ' ' + r1((yFloor - sc * b.height) * k) + ') rotate(' + r1((b.angle * 180) / Math.PI) + ') scale(' + k + ')"><rect x="-23" y="-46" width="46" height="46" rx="4" fill="' + b.col + '" fill-opacity=".35" stroke="' + b.col + '" stroke-width="4"/></g>'));
  // energy bars: kinetic at the bottom, potential on top, the total never changes
  info.forEach((b, i) => {
    const x = 1100 + i * 180, ke = b.ke * unit, pe = b.pe * unit;
    add(rect(x * k, (yBar - ke) * k, 90 * k, ke * k, kinFill, k, 0.9, P.ink), rect(x * k, (yBar - ke - pe) * k, 90 * k, pe * k, potFill, k, 0.95, potEdge));
    W(x + 45 - 6.5 * T.names[i].length, yBar + 40, T.names[i], 28, dark(b.col));
  });
  add(line(1080 * k, yBar * k, 1590 * k, yBar * k, P, k), dotted(1080 * k, (yBar - G * H_DROP * unit) * k, 1640 * k, (yBar - G * H_DROP * unit) * k, P, k, 0.55));
  W(1660, yBar - G * H_DROP * unit + 10, T.total + ' ' + fmt(o, G * H_DROP) + ' J', 28, P.ink);
  W(1660, 330, T.pot, 32, dark(potEdge)); W(1660, 375, T.kin, 32, P.ink);
  W(160, 790, T.clock(fmt(o, Math.max(0, s), 2)), 36, P.ink);
  info.forEach((b, i) => W(160, 850 + i * 50, T.speed(T.names[i], fmt(o, b.v, 2)) + (b.done ? T.arrived(fmt(o, b.T, 2)) : ''), 36, dark(b.col)));
  return { s, v: info.map(b => b.v), pe: info.map(b => b.pe), ke: info.map(b => b.ke), x: info.map(b => b.x), arrive: info.map(b => b.T), done: info.map(b => b.done), vEnd: Math.sqrt(2 * G * H_DROP) };
}

function liquid(e) {
  const { o, P, st, k, T, s, add, W } = e, sc = 450, ex = [Math.cos(THETA), Math.sin(THETA)], ey = [Math.sin(THETA), -Math.cos(THETA)], x0 = 160, ys = [330, 660];
  const fills = [[P.lens || mix(P.accent, '#FFFFFF', 0.35), P.lensEdge || P.accent], [mix(P.extra, '#FFFFFF', 0.5), dark(P.extra)]];
  const cs = [C_THIN, C_THICK].map(can), sw = 0.5 * Math.PI;
  const dir = (a) => [Math.sin(a) * ex[0] + Math.cos(a) * ey[0], Math.sin(a) * ex[1] + Math.cos(a) * ey[1]];   // angle a clockwise from the slope's normal, as screen vector
  const infos = cs.map((c, i) => {
    const u = clampTo(s, 0, c.arrive), q = c.sim.state(u), en = c.sim.energies(u);
    const px = x0 + sc * q.x * ex[0] + sc * R_CAN * ey[0], py = ys[i] + sc * q.x * ex[1] + sc * R_CAN * ey[1];
    return { c, u, q, en, px, py, done: s >= c.arrive };
  });
  infos.forEach((b, i) => {
    const y0 = ys[i], Lr = L_RAMP + 0.35, [fill, edge] = fills[i], r = sc * R_CAN;
    add(line(x0 * k, y0 * k, (x0 + sc * Lr * ex[0]) * k, (y0 + sc * Lr * ex[1]) * k, P, k, 0.55, 5));
    // stopper: a post standing on the ramp just beyond the finish, touching the can there
    const sx = x0 + sc * (L_RAMP + R_CAN) * ex[0], sy = y0 + sc * (L_RAMP + R_CAN) * ex[1];
    add('<path d="M' + r1(sx * k) + ' ' + r1(sy * k) + ' l' + r1(sc * 0.09 * ey[0] * k) + ' ' + r1(sc * 0.09 * ey[1] * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(10 * k) + '" stroke-linecap="round"/>');
    // pool: the half disc on the side of the pool direction psi, edge through the axis
    const a0 = b.q.psi - sw, a1 = b.q.psi + sw, pts = Array.from({ length: 41 }, (_, j) => { const d = dir(a0 + ((a1 - a0) * j) / 40); return [b.px + r * d[0], b.py + r * d[1]]; });
    add('<path d="M' + pts.map(p => r1(p[0] * k) + ' ' + r1(p[1] * k)).join('L') + 'Z" fill="' + fill + '" fill-opacity=".9" stroke="' + edge + '" stroke-width="' + r1(3 * k) + '" stroke-linejoin="round"/>');
    add('<circle cx="' + r1(b.px * k) + '" cy="' + r1(b.py * k) + '" r="' + r1(r * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(6 * k) + '"/>');
    const d = dir(b.q.phi), d2 = dir(b.q.phi + Math.PI);   // a marked spot on the can wall and the opposite point, so the turning shows
    add('<path d="M' + r1((b.px + 0.78 * r * d[0]) * k) + ' ' + r1((b.py + 0.78 * r * d[1]) * k) + ' L' + r1((b.px + r * d[0]) * k) + ' ' + r1((b.py + r * d[1]) * k) + '" stroke="' + P.main + '" stroke-width="' + r1(9 * k) + '" stroke-linecap="round"/>',
      '<path d="M' + r1((b.px + 0.78 * r * d2[0]) * k) + ' ' + r1((b.py + 0.78 * r * d2[1]) * k) + ' L' + r1((b.px + r * d2[0]) * k) + ' ' + r1((b.py + r * d2[1]) * k) + '" stroke="' + P.ink + '" stroke-opacity=".6" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>');
    W(160, y0 + (i ? 190 : 185), i ? T.thick : T.thin, 36, dark(edge));
  });
  // speed against time
  const pl = plot(P, o, { x: 1100 * k, y: 290 * k, w: 600 * k, h: 210 * k, xlim: [0, 1.4], ylim: [0, 6], xlabel: T.tAxis, ylabel: T.vAxis, k, ticks: { x: [[0, '0'], [0.5, fmt(o, 0.5)], [1, '1']], y: [[0, '0'], [3, '3'], [6, '6']] } });
  add(pl.axes);
  infos.forEach((b, i) => {
    const n = Math.max(2, Math.round(b.u / 0.01));
    if (s > 0) add(curve(Array.from({ length: n + 1 }, (_, j) => [(b.u * j) / n, b.c.sim.state((b.u * j) / n).v]), pl.tf, fills[i][1], 5, k));
    if (s > 0) add(glowDot(st, P, ...pl.tf([b.u, b.q.v]), 10 * k, fills[i][1]));
  });
  W(1450, 260, T.clock(fmt(o, clampTo(s, 0, 9), 2)), 34, P.ink);
  // energy given up by gravity: where it went
  const unit = 200 / 12, yb = 940;
  W(1100, 745, T.where, 34, P.ink);
  infos.forEach((b, i) => { if (b.done) W(1100, 630 + i * 40, (i ? T.thickShort : T.thinShort) + T.arrivesAfter(fmt(o, b.c.arrive, 2)), 34, dark(fills[i][1])); });
  infos.forEach((b, i) => {
    const x = 1100 + i * 190, ws = b.en.shell * unit, wl = b.en.liquid * unit, wh = b.en.heat * unit;
    add(rect(x * k, (yb - ws) * k, 110 * k, ws * k, P.accent, k, 0.85), rect(x * k, (yb - ws - wl) * k, 110 * k, wl * k, P.main, k, 0.85), rect(x * k, (yb - ws - wl - wh) * k, 110 * k, wh * k, P.ink, k, 0.55));
    W(x + 55 - 8 * (i ? T.thickShort : T.thinShort).length, yb + 42, i ? T.thickShort : T.thinShort, 32, dark(fills[i][1]));
  });
  add(line(1080 * k, yb * k, 1460 * k, yb * k, P, k));
  W(1500, 790, T.wall, 30, P.accent); W(1500, 835, T.liq, 30, P.main); W(1500, 880, T.heat, 30, P.ink);
  return { s, v: infos.map(b => b.q.v), x: infos.map(b => b.q.x), arrive: cs.map(c => c.arrive), energies: infos.map(b => b.en), psi: infos.map(b => b.q.psi), phi: infos.map(b => b.q.phi) };
}
const clampTo = (x, a, b) => Math.max(a, Math.min(b, x));

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), st = style(o), k = o.width / 1920, T = TXT[o.lang] || TXT.en;
  const c = CLIPS[o.clip] || CLIPS.blocks, S = SPEC[c.clip], D = S.dur, t = ((o.t % D) + D) % D, s = (t - S.t0) * S.slow;
  const inner = [], e = { o, P, st, k, T, s, add: (...a) => inner.push(...a), W: (x, y, str, size, color) => inner.push(label(P, o, x * k, y * k, str, size, color)) };
  const counts = c.clip === 'blocks' ? blocks(e) : liquid(e);
  e.W(120, 1040, T.slow(fmt(o, S.slow, 2)), 28, P.ink);
  const body = ['<g opacity="' + r1(clamp01(Math.min((t - 0.1) * 2, (D - 0.1 - t) * 2))) + '">', ...inner, '</g>', words(P, o, o.labels || T[c.clip])];
  return { svg: svgDoc(P, o, body.join(''), c.clip), counts, box: [0, 0, o.width, o.height], dur: D };
}
