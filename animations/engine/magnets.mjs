// magnets: magnets, fields, coils and machines. The physics is in physics/magnetics.mjs; this module only draws.
// Same rules as circuit.mjs: materials instead of colours, fixed line weights, pure functions, words through the kit font.
//   barMagnet, poleShoe, compass, page (field into or out of the page), fieldLines, currentWire
//   coil -> { back, front, ends }     draw back, then whatever is inside the coil, then front
//   galvanometer, loop3d (turning loop), slipRings, transformer, eddyPlate
// Every function takes (P, o, { x, y, k, ... }) in page pixels; angles in degrees, counter-clockwise, 0 = to the right.
// North is always marked N and south S, so the poles never differ by colour alone.
import { r1, poly, anchoredLabel } from './core.mjs';
import { mix } from './atoms.mjs';
import { materials, brush, arrow } from './circuit.mjs';

const RAD = Math.PI / 180, put = (x, y, body, turn = 0) => '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')' + (turn ? ' rotate(' + r1(-turn) + ')' : '') + '">' + body + '</g>';
const kit = (P, o, k) => { const M = materials(P, o.materials); return { M: { north: M.plus, south: M.minus, ...M, ...(o.materials || {}) }, G: brush(M, k) }; };
const word = (P, o, x, y, s, size, k, color, anchor = 'middle') => anchoredLabel(P, o, x, y, s, (size * k * 1920) / o.width, color || P.ink, anchor);

// Bar magnet with its north end in the direction `turn`.
export function barMagnet(P, o, { x, y, k = 1, length = 320, width = 80, turn = 0 }) {
  const { M, G } = kit(P, o, k), h = length / 2, w = width / 2, c = Math.cos(turn * RAD), s = Math.sin(turn * RAD), at = d => [x + d * c * k, y - d * s * k + 14 * k], ink = '#FFFFFF';
  return put(x, y, G.rect(-h, -w, h, width, { fill: M.south, rx: 4 }) + G.rect(0, -w, h, width, { fill: M.north, rx: 4 }) + G.line([[-h + 10, -w + 10], [h - 10, -w + 10]], { stroke: '#FFFFFF', w: 3 }), turn)
    + word(P, o, ...at(h * 0.62), 'N', Math.min(44, width * 0.6), k, ink) + word(P, o, ...at(-h * 0.62), 'S', Math.min(44, width * 0.6), k, ink);
}
// One pole of a machine: a block whose face looks along `side` (1: to the right, -1: to the left).
export function poleShoe(P, o, { x, y, k = 1, w = 120, h = 260, depth = [70, -46], pole = 'N', side = 1 }) {
  const { M, G } = kit(P, o, k), col = pole === 'N' ? M.north : M.south, [dx, dy] = depth, a = -w / 2, b = w / 2, t = -h / 2, u = h / 2;
  return put(x, y, G.line([[a, t], [a + dx, t + dy], [b + dx, t + dy], [b, t], [a, t]], { fill: mix(col, '#FFFFFF', 0.72) }) + G.line([[b, t], [b + dx, t + dy], [b + dx, u + dy], [b, u], [b, t]], { fill: mix(col, '#000000', 0.76) }) + G.rect(a, t, w, h, { fill: col }))
    + word(P, o, x, y + 20 * k, pole, 60, k, '#FFFFFF');
}
export function compass(P, o, { x, y, k = 1, r = 34, turn = 90 }) {
  const { M, G } = kit(P, o, k), l = r * 0.74, w = r * 0.2;
  return put(x, y, G.circle(0, 0, r, { fill: M.paper }) + [0, 90, 180, 270].map(a => G.line([[r * 0.86 * Math.cos(a * RAD), r * 0.86 * Math.sin(a * RAD)], [r * 0.98 * Math.cos(a * RAD), r * 0.98 * Math.sin(a * RAD)]], { w: 2 })).join(''))
    + put(x, y, G.line([[0, -w], [l, 0], [0, w], [0, -w]], { fill: M.north, w: 2 }) + G.line([[0, -w], [-l, 0], [0, w], [0, -w]], { fill: M.paper, w: 2 }) + G.circle(0, 0, 3.5, { fill: M.line, stroke: false }), turn);
}
// Field into (dir -1) or out of (dir 1) the page at the points pts.
export function page(P, o, { pts, k = 1, dir = 1, r = 13 }) {
  const { M, G } = kit(P, o, k), d = r * 0.68;
  return pts.map(([x, y]) => put(x, y, G.circle(0, 0, r, { fill: M.paper, w: 3, stroke: P.accent }) + (dir > 0 ? G.circle(0, 0, r * 0.28, { fill: P.accent, stroke: false }) : G.line([[-d, -d], [d, d]], { w: 3, stroke: P.accent }) + G.line([[-d, d], [d, -d]], { w: 3, stroke: P.accent })))).join('');
}
// lines: [[ [u, v], ... ], ...] in any units, tf maps to pixels. keep(p) drops parts outside the picture. One arrowhead a line, at `mark`.
export function fieldLines(P, o, { lines, tf, k = 1, op = 0.75, width = 3, keep = () => true, mark = 0.5, color, minLength = 0 }) {
  const col = color || P.accent, out = [];
  for (const pts of lines) {
    const runs = []; let run = []; for (const q of pts.map(tf)) { if (keep(q)) run.push(q); else if (run.length) { runs.push(run); run = []; } } if (run.length) runs.push(run);
    for (const r of runs) if (r.length > 2 && (!minLength || r.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - r[i - 1][0], q[1] - r[i - 1][1]) : 0), 0) > minLength * k)) {
      const m = Math.max(1, Math.min(r.length - 1, Math.round(r.length * mark))), a = r[m - 1], b = r[m], t = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 15 * k, w = g => [b[0] - s * Math.cos(t + g), b[1] - s * Math.sin(t + g)];
      out.push('<path d="' + poly(r) + '" fill="none" stroke-linejoin="round"/>' + (r.length > 8 ? '<path d="' + poly([w(0.45), b, w(-0.45)]) + 'Z" fill="' + col + '"/>' : ''));
    }
  }
  return '<g stroke="' + col + '" stroke-width="' + r1(width * k) + '" stroke-opacity="' + op + '" fill-opacity="' + op + '">' + out.join('') + '</g>';
}
// Cross-section of a straight wire. dir 1: current out of the page, -1: into it, 0: none.
export function currentWire(P, o, { x, y, k = 1, r = 30, dir = 1 }) {
  const { M, G } = kit(P, o, k), d = r * 0.5; return put(x, y, G.circle(0, 0, r, { fill: M.copper }) + (dir > 0 ? G.circle(0, 0, r * 0.24, { fill: M.line, stroke: false }) : dir < 0 ? G.line([[-d, -d], [d, d]], { w: 5 }) + G.line([[-d, d], [d, -d]], { w: 5 }) : ''));
}

// Coil with a horizontal axis, seen a little from the side: `e` is how wide its rings look. The winding is a true helix, so the
// near half can be painted over a magnet that is inside. flow (-1..1) adds arrowheads with the sense of the current; moved: px along the wire,
// positive when the current runs round the axis by the right-hand rule (thumb to the right).
export function coil(P, o, { x, y, k = 1, length = 260, radius = 120, turns = 8, e = 26, moved = null, gap = 150, lead = 60, flow = 0 }) {
  const { M } = kit(P, o, k), n = 40 * turns, at = u => { const f = u * turns * 2 * Math.PI - Math.PI / 2; return { p: [x + ((u - 0.5) * length + e * Math.cos(f)) * k, y - radius * Math.sin(f) * k], near: Math.cos(f) >= 0 }; };
  const all = Array.from({ length: n + 1 }, (_, i) => at(i / n)), halves = { near: [], far: [] }; let run = [all[0].p], side = all[1].near;
  for (let i = 1; i <= n; i++) { run.push(all[i].p); if (i === n || at((i + 1.5) / n).near !== side) { halves[side ? 'near' : 'far'].push(run); run = [all[i].p]; side = !side; } }
  const wire = (runs, col) => runs.map(r => '<path d="' + poly(r) + '" fill="none" stroke="' + M.line + '" stroke-width="' + r1(11 * k) + '" stroke-linecap="round"/><path d="' + poly(r) + '" fill="none" stroke="' + col + '" stroke-width="' + r1(6 * k) + '" stroke-linecap="round"/>').join('');
  const A = all[0].p, B = all[n].p, ends = [[A[0], A[1] + lead * k], [B[0], B[1] + lead * k]], marks = { near: '', far: '' };
  if (moved !== null) { const total = turns * 2 * Math.PI * radius, m = Math.round(total / gap), s = -moved / total; for (let i = 0; i < m; i++) { const q = at((((i / m + s) % 1) + 1) % 1); marks[q.near ? 'near' : 'far'] += '<circle cx="' + r1(q.p[0]) + '" cy="' + r1(q.p[1]) + '" r="' + r1((q.near ? 8 : 6) * k) + '" fill="' + M.mark + '" stroke="' + M.paper + '" stroke-width="' + r1(2 * k) + '"/>'; } }
  // Arrowheads on the near half show the sense of the current in a still picture (none when |flow| < 0.1).
  let heads = ''; if (Math.abs(flow) >= 0.1) for (let i = 0; i < turns; i++) { const u = (0.25 - 0.092 + i) / turns, d = 0.004 / turns, q = at(u).p, h = at(u - Math.sign(flow) * d).p, a = Math.atan2(h[1] - q[1], h[0] - q[0]), s = 13 * k, w = g => [q[0] - s * Math.cos(a + g), q[1] - s * Math.sin(a + g)]; heads += '<path d="' + poly([[q[0] + s * Math.cos(a), q[1] + s * Math.sin(a)], w(0.75), w(-0.75)]) + 'Z" fill="' + M.mark + '" stroke="' + M.line + '" stroke-width="' + r1(2 * k) + '" stroke-linejoin="round"/>'; }
  return { back: wire([...halves.far], mix(M.copper, M.line, 0.62)) + marks.far, front: wire([...halves.near, [A, ends[0]], [B, ends[1]]], M.copper) + marks.near + heads, ends, turns };
}

// Meter with zero in the middle; value -1..1 is the full scale.
export function galvanometer(P, o, { x, y, k = 1, value = 0, letter = 'mV', size = 150 }) {
  const { M, G } = kit(P, o, k), h = size / 2, v = Math.max(-1.08, Math.min(1.08, value)) * 50 * RAD, L = size * 0.52, py = h * 0.36, tip = (a, l) => [l * Math.sin(a), py - l * Math.cos(a)], w = h * 0.9;
  return put(x, y, G.rect(-h * 1.15, -h, size * 1.15, size, { rx: 14, fill: M.dark }) + G.rect(-w * 1.08, -h * 0.86, w * 2.16, size * 0.68, { rx: 6, fill: M.paper, w: 2 }) + [-2, -1, 0, 1, 2].map(i => G.line([tip(i * 25 * RAD, L * 0.88), tip(i * 25 * RAD, L)], { w: i ? 2.5 : 4 })).join('')
    + G.line([[0, py], tip(v, L * 0.84)], { w: 4, stroke: M.plus }) + G.circle(0, py, 6, { fill: M.line, stroke: false }) + [-1, 1].map(s => G.circle(s * h * 0.62, h * 0.72, 7, { fill: M.metal, w: 2 })).join('')) + word(P, o, x, y + h * 0.84 * k, letter, 24, k, M.paper);
}

// Loop turning about an axis that runs into the page (depth). flow (-1..1) adds arrowheads. angle: turn of the loop's normal from the field (which points right).
export function loop3d(P, o, { x, y, k = 1, half = 105, depth = [92, -60], angle = 0, moved = null, gap = 56, flow = 0 }) {
  const { M } = kit(P, o, k), a = (angle + 90) * RAD, u = [half * Math.cos(a), -half * Math.sin(a)], [dx, dy] = depth, q = (s, d) => [x + (s * u[0] + d * dx) * k, y + (s * u[1] + d * dy) * k];
  const P4 = [q(1, -1), q(1, 1), q(-1, 1), q(-1, -1)], line = (p, col, w) => '<path d="' + poly(p) + '" fill="none" stroke="' + col + '" stroke-width="' + r1(w * k) + '" stroke-linejoin="round" stroke-linecap="round"/>', cut = [q(-0.14, -1), P4[3], P4[2], P4[1], P4[0], q(0.14, -1)];
  let out = '<path d="' + poly(P4) + 'Z" fill="' + M.glass + '" fill-opacity=".38"/>' + line(cut, M.line, 12) + line(cut, M.copper, 7) + line([P4[0], P4[1]], M.mark, 7);
  if (moved !== null) {
    const L = cut.slice(1).map((p, i) => Math.hypot(p[0] - cut[i][0], p[1] - cut[i][1])), T = L.reduce((s, l) => s + l, 0), n = Math.round(T / (gap * k));
    for (let i = 0; i < n; i++) { let s = (((i / n) * T + moved * k) % T + T) % T, j = 0; while (s > L[j] && j < L.length - 1) s -= L[j++]; const t = s / L[j]; out += '<circle cx="' + r1(cut[j][0] + (cut[j + 1][0] - cut[j][0]) * t) + '" cy="' + r1(cut[j][1] + (cut[j + 1][1] - cut[j][1]) * t) + '" r="' + r1(6 * k) + '" fill="' + M.mark + '" stroke="' + M.paper + '" stroke-width="' + r1(2 * k) + '"/>'; }
  }
  // Arrowheads on the two long sides: the sense of the current in a still picture (flow > 0: the way the marks move when `moved` grows).
  if (Math.abs(flow) >= 0.08) for (const [a, b] of [[P4[3], P4[2]], [P4[1], P4[0]]]) { const [p, r] = flow > 0 ? [a, b] : [b, a], g = Math.atan2(r[1] - p[1], r[0] - p[0]), m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], s = 17 * k, w = h => [m[0] - s * Math.cos(g + h), m[1] - s * Math.sin(g + h)]; out += '<path d="' + poly([[m[0] + s * Math.cos(g), m[1] + s * Math.sin(g)], w(0.75), w(-0.75)]) + 'Z" fill="' + M.mark + '" stroke="' + M.line + '" stroke-width="' + r1(2.5 * k) + '" stroke-linejoin="round"/>'; }
  return { svg: out, ends: [cut[0], cut.at(-1)], corners: P4 };
}

// Two slip rings on the axis of a loop3d (same x, y, k, depth): the loop's ends turn with it, the brushes stay still.
export function slipRings(P, o, { x, y, k = 1, depth = [92, -60], ends, r = 13 }) {
  const { M } = kit(P, o, k), l = Math.hypot(...depth), at = d => [x - depth[0] * (1 + d / l) * k, y - depth[1] * (1 + d / l) * k], c = [at(30), at(62)], w = 'stroke="' + M.line + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"';
  const ring = p => '<ellipse cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" rx="' + r1(r * 0.7 * k) + '" ry="' + r1(r * k) + '" fill="' + M.metal + '" stroke="' + M.line + '" stroke-width="' + r1(3 * k) + '"/>';
  return { svg: ends.map((e, i) => '<path d="' + poly([e, c[i]]) + '" ' + w + '/>').join('') + ring(c[0]) + ring(c[1]), brushes: c.map(p => [p[0], p[1] + r * k]) };
}

// Iron core with two windings. The drawn turns are counted, so N1 : N2 can be read from the picture.
export function transformer(P, o, { x, y, k = 1, n1 = 8, n2 = 4, w = 280, h = 230, bar = 52 }) {
  const { M, G } = kit(P, o, k), a = w / 2, b = h / 2, turn = (cx, n, s) => { const span = Math.min(h - 2 * bar - 14, n * 17), out = []; for (let i = 0; i < n; i++) { const yy = n > 1 ? -span / 2 + (span * i) / (n - 1) : 0, L = [[cx - bar / 2 - 5, yy + 3 * s], [cx + bar / 2 + 5, yy - 3 * s]]; out.push(G.line(L, { w: 10 }) + G.line(L, { w: 5.5, stroke: M.copper })); } const X = cx - s * (bar / 2 + 5), y0 = -span / 2 - 3 + (s > 0 ? 6 : 6), y1 = span / 2 + 3; return [y0, y1].map(v => G.line([[X, v], [X - s * 48, v]], { w: 4 })).join('') + out.join(''); };
  const plate = 'M' + -a + ' ' + -b + 'L' + a + ' ' + -b + 'L' + a + ' ' + b + 'L' + -a + ' ' + b + 'ZM' + (-a + bar) + ' ' + (-b + bar) + 'L' + (-a + bar) + ' ' + (b - bar) + 'L' + (a - bar) + ' ' + (b - bar) + 'L' + (a - bar) + ' ' + (-b + bar) + 'Z';
  return { svg: put(x, y, G.path(plate, { fill: M.metal }) + turn(-a + bar / 2, n1, 1) + turn(a - bar / 2, n2, -1)), counts: { primary: n1, secondary: n2 } };
}
// Conducting plate seen from the side with eddy-current rings. strength 0..1, sense 1: counter-clockwise seen from above.
export function eddyPlate(P, o, { x, y, k = 1, r = 150, flat = 0.34, thick = 16, strength = 1, sense = 1, rings = 3 }) {
  const { M, G } = kit(P, o, k), b = r * flat; let out = G.path('M' + -r + ' 0L' + -r + ' ' + thick + 'A' + r + ' ' + r1(b) + ' 0 0 0 ' + r + ' ' + thick + 'L' + r + ' 0Z', { fill: mix(M.metal, M.line, 0.75) }) + G.ellipse(0, 0, r, b, { fill: M.metal }), heads = '';
  for (let i = 1; i <= rings && strength > 0.02; i++) { const q = (r * i) / (rings + 0.7), w = 1.5 + 4 * strength; out += G.ellipse(0, 0, q, q * flat, { stroke: M.mark, w }) ; const f = (90 + (i - (rings + 1) / 2) * 50) * RAD, h = 0.06 * sense, e = g => [q * Math.cos(g), q * flat * Math.sin(g)]; heads += arrow(G, ...e(f + h), ...e(f - h), { stroke: M.mark, w }); }
  return put(x, y, out + heads);
}
