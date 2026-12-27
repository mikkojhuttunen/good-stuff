// circuit: draw a circuit and solve it from one description, so the picture and the numbers cannot disagree.
//   const c = circuit({ parts: [{ id, type, from: [x, y], to: [x, y], ... }], wires: [[[x, y], [x, y], ...], ...] })
//   c.solve(state) / c.transient(opts)     see physics/circuits.mjs; points joined by wires are one node
//   drawCircuit(P, o, c, { at, unit, k, look, sol, q, marks, wires, labels })  -> { svg, counts }
//   drawPart(P, o, type, { x, y, k, look, ...values })                         one component on its own
// Positions are grid squares (x right, y down); `unit` is the size of a square in px (default 100). A part needs 2 squares.
// look 'symbol' (IEC 60617) or 'picture' (how the part looks on the desk). Set it for the whole circuit or for one part.
// Drawing rules (graphics-styles contract): parts ask for materials, never colours; line weights do not grow with a part;
// the drawing is a pure function of its input; counts tell what was drawn; every word goes through the kit font.
import { r1, poly, anchoredLabel } from './core.mjs';
import { mix } from './atoms.mjs';
import { solve, transient, netFlows, resistorBands } from './physics/circuits.mjs';

export const TYPES = ['battery', 'resistor', 'lamp', 'switch', 'fuse', 'capacitor', 'diode', 'led', 'ammeter', 'voltmeter', 'generator', 'motor', 'coil', 'rheostat'];
export const PICTURES = ['battery', 'resistor', 'lamp', 'switch', 'fuse', 'capacitor', 'led', 'ammeter', 'voltmeter'];

// ---- materials: the only place with colours. A look module can replace any of them with o.materials. The palette gives the roles, the rest are the parts' own colours. -------
const BAND = { black: '#1B1B1F', brown: '#7A4A21', red: '#D62F2F', orange: '#F08A24', yellow: '#F2CF3B', green: '#2E8B57', blue: '#2A62B5', violet: '#7B3FA0', grey: '#8A9099', white: '#FFFFFF', gold: '#C9A227', silver: '#C4C9CF' };
export function materials(P, own = {}) {
  return { line: P.ink, paper: P.ground, soft: mix(P.ink, P.ground, 0.12), metal: mix(P.ink, P.ground, 0.32), dark: mix(P.ink, P.ground, 0.85), glass: P.lens || mix(P.accent, P.ground, 0.3), glassEdge: P.lensEdge || P.accent, light: '#FFC928', copper: '#C77B3B', body: '#E9D3A6', plus: P.main, minus: P.accent, mark: P.extra, led: { red: '#E03A3A', green: '#2FA35A', blue: '#3A78E0', yellow: '#F0B92D' }, ...own };
}

// ---- description to nodes -------------------------------------------------------------------------
const key = p => r1(p[0] * 10) + ',' + r1(p[1] * 10), dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const between = (p, a, b) => { const l = dist(a, b), t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l); return t > 1e-6 && t < 1 - 1e-6 && Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l < 1e-6 ? t : null; };

export function circuit({ parts, wires = [] }) {
  const ids = new Set(); for (const p of parts) { if (!TYPES.includes(p.type)) throw new RangeError('unknown part type: ' + p.type); if (ids.has(p.id)) throw new RangeError('two parts have the id ' + p.id); ids.add(p.id); }
  const points = new Map(), add = p => { if (!points.has(key(p))) points.set(key(p), { i: points.size, p }); return points.get(key(p)).i; };
  parts.forEach(p => { add(p.from); add(p.to); }); wires.forEach(w => w.forEach(add));
  // A point that lies on a wire joins it there; wires that only cross do not touch.
  const segs = [], all = [...points.values()], seen = new Set();
  for (const w of wires) for (let i = 0; i + 1 < w.length; i++) {
    const a = w[i], b = w[i + 1], on = all.map(q => [between(q.p, a, b), q.i]).filter(x => x[0] !== null).sort((x, y) => x[0] - y[0]).map(x => x[1]), chain = [add(a), ...on, add(b)];
    for (let j = 0; j + 1 < chain.length; j++) { const s = [chain[j], chain[j + 1]], u = Math.min(...s) + '-' + Math.max(...s); if (s[0] !== s[1] && !seen.has(u)) { seen.add(u); segs.push(s); } }
  }
  const P = all.map(q => q.p), root = P.map((_, i) => i), find = i => (root[i] === i ? i : (root[i] = find(root[i]))); segs.forEach(([a, b]) => { root[find(a)] = find(b); });
  const ends = parts.map(p => [add(p.from), add(p.to)]), net = parts.map((p, i) => ({ ...p, a: 'n' + find(ends[i][0]), b: 'n' + find(ends[i][1]) }));
  const degree = P.map(() => 0); [...segs, ...ends].forEach(([a, b]) => { degree[a]++; degree[b]++; });
  // Chains: unbranched runs of wires and parts, each with one current. Used for the moving marks.
  const edges = [...ends.map((e, i) => ({ e, part: i })), ...segs.map((e, i) => ({ e, wire: i }))], used = new Set(), chains = [];
  const walk = (start, first) => { const run = []; let v = start, x = first; while (x !== undefined && !used.has(x)) { used.add(x); const E = edges[x], fwd = E.e[0] === v; run.push({ ...E, fwd }); v = fwd ? E.e[1] : E.e[0]; if (degree[v] !== 2) break; x = edges.findIndex((y, j) => !used.has(j) && y.e.includes(v)); if (x < 0) x = undefined; } return run; };
  P.forEach((_, v) => { if (degree[v] !== 2) edges.forEach((E, j) => { if (!used.has(j) && E.e.includes(v)) chains.push(walk(v, j)); }); });
  edges.forEach((E, j) => { if (!used.has(j)) chains.push(walk(E.e[0], j)); });
  const spread = flow => netFlows(P.length, segs, P.map((_, v) => ends.reduce((s, [a, b], i) => s + (b === v ? flow[parts[i].id] : 0) - (a === v ? flow[parts[i].id] : 0), 0)));
  return { parts, points: P, segs, ends, net, chains, degree, node: i => 'n' + find(i), spread, solve: (state = {}) => solve(net, state), transient: opts => transient(net, opts), set: changes => circuit({ wires, parts: parts.map(p => ({ ...p, ...(changes[p.id] || {}) })) }) };
}

// ---- parts ----------------------------------------------------------------------------------------
// Each part is drawn along the x axis around (0, 0); half: half the length of the body, where the leads start.
// v: { on (0..1 brightness), closed, blown, charge (-1..1), R, color, ... }. G gives shapes with the shared line weight.
export function brush(M, k) {
  const at = (s, o = {}) => ' fill="' + (o.fill || 'none') + '"' + (o.alpha !== undefined ? ' fill-opacity="' + o.alpha + '"' : '') + (o.stroke === false ? '' : ' stroke="' + (o.stroke || M.line) + '" stroke-width="' + r1((o.w || 4) * k) + '" stroke-linejoin="round" stroke-linecap="' + (o.cap || 'round') + '"') + '/>';
  const n = v => r1(v * k);
  return {
    path: (d, o) => '<path d="' + d.replace(/-?\d+(\.\d+)?/g, x => n(+x)) + '"' + at(0, o), line: (pts, o) => '<path d="' + poly(pts.map(p => [p[0] * k, p[1] * k])) + '"' + at(0, o),
    rect: (x, y, w, h, o = {}) => '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '"' + (o.rx ? ' rx="' + n(o.rx) + '"' : '') + at(0, o),
    circle: (x, y, r, o) => '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"' + at(0, o), ellipse: (x, y, a, b, o) => '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(a) + '" ry="' + n(b) + '"' + at(0, o),
  };
}
export const glow = (G, M, x, y, r, on, color = M.light) => (on > 0.01 ? [2.3, 1.75, 1.3].map(f => G.circle(x, y, r * f, { fill: color, alpha: r1(on * 22) / 100, stroke: false })).join('') : '');
export const arrow = (G, x1, y1, x2, y2, o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), t = 12, p = s => [x2 - t * Math.cos(a + s), y2 - t * Math.sin(a + s)]; return G.line([[x1, y1], [x2, y2]], { w: 3, ...o }) + G.line([p(0.5), [x2, y2], p(-0.5)], { w: 3, ...o }); };
// Charge signs beside the plates: pairs, so the lead stays free, and upright whatever the direction of the part.
const capCharge = (G, M, v, x) => {
  const n = 2 * Math.max(Math.abs(v.charge) > 0.05 ? 1 : 0, Math.round(Math.abs(v.charge) * 2)), up = Math.abs(Math.sin(((v.turn || 0) * Math.PI) / 180)) > 0.7; let out = '';
  const bar = (cx, cy, flat, stroke) => G.line(flat ? [[cx - 4.5, cy], [cx + 4.5, cy]] : [[cx, cy - 4.5], [cx, cy + 4.5]], { w: 3, stroke });
  for (let i = 0; i < n; i++) for (const side of [-1, 1]) { const y = (i - (n - 1) / 2) * 18, plus = side * v.charge < 0, col = plus ? M.plus : M.minus; out += bar(side * x, y, !up, col) + (plus ? bar(side * x, y, up, col) : ''); }
  return out;
};
const lever = (G, M, v, body) => { const a = v.closed ? 0 : -0.5; return G.line([[-34, 0], [-34 + 68 * Math.cos(a), 68 * Math.sin(a)]], { w: body ? 9 : 4.5, stroke: body ? M.metal : M.line }); };

const SYMBOL = {
  battery: [9, (G, M) => G.line([[-9, -17], [-9, 17]], { w: 8, cap: 'butt' }) + G.line([[9, -36], [9, 36]], { cap: 'butt' })],
  resistor: [42, (G, M) => G.rect(-42, -16, 84, 32, { fill: M.paper })],
  rheostat: [42, (G, M) => G.rect(-42, -16, 84, 32, { fill: M.paper }) + arrow(G, -34, 36, 34, -36)],
  lamp: [28, (G, M, v) => glow(G, M, 0, 0, 28, v.on) + G.circle(0, 0, 28, { fill: v.on > 0.01 ? mix(M.light, M.paper, 0.75 * v.on) : M.paper }) + G.line([[-19.8, -19.8], [19.8, 19.8]]) + G.line([[-19.8, 19.8], [19.8, -19.8]])],
  switch: [34, (G, M, v) => lever(G, M, v) + [-34, 34].map(x => G.circle(x, 0, 5, { fill: M.paper, w: 3 })).join('')],
  fuse: [42, (G, M, v) => G.rect(-42, -14, 84, 28, { fill: M.paper }) + (v.blown ? G.line([[-42, 0], [-12, 0], [-6, -7]]) + G.line([[42, 0], [12, 0], [6, 7]]) : G.line([[-42, 0], [42, 0]]))],
  capacitor: [9, (G, M, v) => G.line([[-9, -36], [-9, 36]], { w: 5, cap: 'butt' }) + G.line([[9, -36], [9, 36]], { w: 5, cap: 'butt' }) + (v.charge ? capCharge(G, M, v, 22) : '')],
  diode: [22, (G, M) => G.path('M-22 -24L22 0L-22 24Z', { fill: M.paper }) + G.line([[22, -24], [22, 24]], { cap: 'butt' })],
  led: [22, (G, M, v) => { const c = M.led[v.color] || M.led.red; return glow(G, M, 0, 0, 26, v.on, c) + G.path('M-22 -24L22 0L-22 24Z', { fill: v.on > 0.01 ? mix(c, M.paper, 0.35 + 0.65 * v.on) : M.paper }) + G.line([[22, -24], [22, 24]], { cap: 'butt' }) + arrow(G, 2, -26, 16, -48) + arrow(G, 20, -30, 34, -52); }],
  ammeter: [28, (G, M) => G.circle(0, 0, 28, { fill: M.paper }), 'A'],
  voltmeter: [28, (G, M) => G.circle(0, 0, 28, { fill: M.paper }), 'V'],
  motor: [28, (G, M) => G.circle(0, 0, 28, { fill: M.paper }), 'M'],
  generator: [28, (G, M) => G.circle(0, 0, 28, { fill: M.paper }) + G.path('M-15 0C-10 -16 -4 -16 0 0C4 16 10 16 15 0')],
  coil: [48, (G, M) => G.path('M-48 0' + [0, 1, 2, 3].map(i => 'A12 12 0 0 1 ' + (-24 + 24 * i) + ' 0').join(''))],
};
const meterBody = (G, M) => G.rect(-44, -44, 88, 88, { rx: 12, fill: M.dark }) + G.rect(-34, -34, 68, 44, { rx: 5, fill: M.paper, w: 2 }) + [-26, 26].map(x => G.circle(x, 27, 6, { fill: M.metal, w: 2 })).join('');
const PICTURE = {
  battery: [62, (G, M) => G.rect(-62, -21, 116, 42, { rx: 6, fill: M.dark }) + G.rect(16, -21, 38, 42, { rx: 6, fill: M.copper }) + G.rect(54, -9, 8, 18, { fill: M.metal }) + G.line([[-50, 0], [-36, 0]], { stroke: M.paper }) + G.line([[28, 0], [42, 0]], { stroke: M.paper }) + G.line([[35, -7], [35, 7]], { stroke: M.paper }) + G.line([[-54, -13], [8, -13]], { stroke: M.paper, w: 2.5 })],
  resistor: [44, (G, M, v) => G.path('M-44 -15C-44 -21 -26 -21 -22 -15L22 -15C26 -21 44 -21 44 -15L44 15C44 21 26 21 22 15L-22 15C-26 21 -44 21 -44 15Z', { fill: M.body }) + resistorBands(v.R || 1000).map((b, i) => G.rect([-32, -15, -1, 26][i] - 1, i === 0 || i === 3 ? -17.5 : -13.5, 8, i === 0 || i === 3 ? 35 : 27, { fill: BAND[b], stroke: false })).join('')],
  lamp: [18, (G, M, v) => glow(G, M, 0, -48, 30, v.on) + G.path('M-11 -14C-11 -26 -30 -30 -30 -50C-30 -68 -17 -80 0 -80C17 -80 30 -68 30 -50C30 -30 11 -26 11 -14Z', { fill: v.on > 0.01 ? mix(M.light, M.paper, 0.2 + 0.6 * v.on) : mix(M.glass, M.paper, 0.45), w: 3 }) + G.path('M-7 -16L-11 -48L-5 -40L0 -50L5 -40L11 -48L7 -16', { w: 2.5, stroke: v.on > 0.3 ? M.plus : M.line }) + G.rect(-13, -16, 26, 20, { fill: M.metal, rx: 3, w: 3 }) + G.line([[-12, -9], [12, -6]], { w: 2 }) + G.line([[-12, -2], [12, 1]], { w: 2 }) + G.rect(-18, 2, 36, 12, { fill: M.dark, rx: 3, w: 3 })],
  switch: [46, (G, M, v) => G.rect(-52, 6, 104, 14, { fill: M.body, rx: 4, w: 3 }) + G.rect(-40, -6, 12, 14, { fill: M.metal, w: 3 }) + G.rect(28, -6, 12, 14, { fill: M.metal, w: 3 }) + (() => { const a = v.closed ? 0 : -0.55, e = [-34 + 72 * Math.cos(a), 72 * Math.sin(a)]; return G.line([[-34, 0], e], { w: 11, stroke: M.line }) + G.line([[-34, 0], e], { w: 6, stroke: M.copper }) + G.circle(e[0], e[1], 7, { fill: M.dark, w: 2 }); })()],
  fuse: [42, (G, M, v) => G.rect(-42, -13, 84, 26, { rx: 4, fill: mix(M.glass, M.paper, 0.5), w: 3 }) + (v.blown ? G.line([[-26, 0], [-10, 2]], { w: 2.5 }) + G.line([[26, 0], [10, -2]], { w: 2.5 }) + G.ellipse(0, 0, 11, 8, { fill: M.dark, alpha: 0.35, stroke: false }) : G.line([[-26, 0], [26, 0]], { w: 2.5 })) + G.rect(-42, -13, 17, 26, { fill: M.metal, w: 3 }) + G.rect(25, -13, 17, 26, { fill: M.metal, w: 3 })],
  capacitor: [15, (G, M, v) => [-1, 1].map(s => G.path('M' + (s * 15 - 4) + ' -36L' + (s * 15 + 8) + ' -48L' + (s * 15 + 8) + ' 30L' + (s * 15 - 4) + ' 42Z', { fill: M.metal, w: 3 })).join('') + (v.charge ? capCharge(G, M, v, 34) : '')],
  led: [16, (G, M, v) => { const c = M.led[v.color] || M.led.red; return glow(G, M, 0, -36, 20, v.on, c) + G.line([[-8, -14], [-8, 0], [-16, 0]], { stroke: M.line }) + G.line([[8, -14], [8, 0], [16, 0]], { stroke: M.line }) + G.path('M-18 -16L-18 -40C-18 -64 18 -64 18 -40L18 -16Z', { fill: mix(c, M.paper, 0.35 + 0.65 * (v.on || 0)), w: 3 }) + G.rect(-22, -20, 44, 8, { fill: mix(c, M.paper, 0.6), w: 3, rx: 2 }); }],
  ammeter: [44, meterBody, 'A', -4], voltmeter: [44, meterBody, 'V', -4],
};
const shape = (type, look) => (look === 'picture' && PICTURE[type]) || SYMBOL[type];

function body(P, o, type, look, k, v, turn, flip) {
  const M = materials(P, o.materials), G = brush(M, k), [, draw, letter, dy = 0] = shape(type, look), t = '<g transform="rotate(' + r1(turn) + ')' + (flip ? ' scale(1 -1)' : '') + '">' + draw(G, M, { ...v, turn }) + '</g>';
  // Letters and readings stay upright whatever the direction of the part.
  const a = (turn * Math.PI) / 180, s = letter ? (look === 'picture' && v.reading) || letter : ''; return t + (letter ? anchoredLabel(P, o, -dy * k * Math.sin(a) * (flip ? -1 : 1), (dy * Math.cos(a) * (flip ? -1 : 1) + (s.length > 1 ? 8 : 12)) * k, s, (s.length > 1 ? 19 : 34) * k * 1920 / o.width, P.ink, 'middle') : '');
}
export function drawPart(P, o, type, { x, y, k = 1, look = 'symbol', turn = 0, flip = false, lead = 80, ...v }) {
  const M = materials(P, o.materials), G = brush(M, k), half = shape(type, look)[0], ln = lead > half ? '<g transform="rotate(' + r1(turn) + ')">' + G.line([[-lead, 0], [-half, 0]]) + G.line([[half, 0], [lead, 0]]) + '</g>' : '';
  return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')">' + ln + body(P, o, type, look, k, v, turn, flip) + '</g>';
}

// ---- the whole circuit ----------------------------------------------------------------------------
// sol: a solution (lamps and LEDs glow by it, capacitors show their charge). q: charge passed through each part so far,
// { id: C }: moves the marks. marks: { gap: px between marks, scale: px per coulomb, kind: 'current' | 'electrons',
// idle: false leaves out the marks where no current flows (needs sol) }.
// wires: 'ink', or 'potential' (minus colour at the lowest, plus colour at the highest voltage).
// Values on a part: label, side (-1: other side), look, flip, full (power in W, or current in A for a LED, that gives full brightness).
export function drawCircuit(P, o, c, { at = [0, 0], unit = 100, k = 1, look = 'symbol', sol = null, q = null, marks = {}, wires = 'ink', labels = true, reading = null } = {}) {
  const M = materials(P, o.materials), u = unit * k, px = p => [at[0] + p[0] * u, at[1] + p[1] * u], out = [], counts = { parts: 0, wires: c.segs.length, junctions: 0, marks: 0, lit: 0 };
  const volts = sol ? Object.values(sol.V) : [0], lo = Math.min(...volts), hi = Math.max(...volts), tone = V => (wires === 'potential' && sol && hi > lo ? mix(M.plus, M.minus, (V - lo) / (hi - lo)) : M.line);
  const wire = (a, b, col) => '<path d="' + poly([a, b]) + '" fill="none" stroke="' + col + '" stroke-width="' + r1((wires === 'potential' ? 6 : 4) * k) + '" stroke-linecap="round"/>';
  const volt = i => (sol ? sol.V[c.node(i)] : 0);
  for (const [a, b] of c.segs) out.push(wire(px(c.points[a]), px(c.points[b]), tone(volt(a))));
  const info = c.parts.map((p, i) => {
    const a = px(p.from), b = px(p.to), L = dist(a, b), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lk = p.look || look, half = shape(p.type, lk)[0] * k;
    if (L < 2 * half) throw new RangeError(p.id + ' does not fit between its points');
    out.push(wire(a, [mid[0] - d[0] * half, mid[1] - d[1] * half], tone(volt(c.ends[i][0]))), wire([mid[0] + d[0] * half, mid[1] + d[1] * half], b, tone(volt(c.ends[i][1]))));
    return { p, a, b, L, d, mid, lk, half };
  });
  // Moving marks: the same gap everywhere, so the speed is proportional to the current and nothing piles up at a junction.
  if (q) {
    const { gap = 46, scale = 1, kind = 'current', idle = true } = marks, ws = c.spread(q), now = !idle && sol ? c.spread(sol.I) : null, sg = kind === 'electrons' ? -1 : 1;
    for (const run of c.chains) {
      const legs = run.map(E => { const [i, j] = E.e, a = px(c.points[E.fwd ? i : j]), b = px(c.points[E.fwd ? j : i]); return { a, b, L: dist(a, b), part: E.part }; }), len = legs.reduce((s, l) => s + l.L, 0), E = run[0];
      if (now && Math.abs(E.part !== undefined ? sol.I[c.parts[E.part].id] : now[E.wire]) < 1e-6) continue;
      const moved = sg * (E.fwd ? 1 : -1) * (E.part !== undefined ? q[c.parts[E.part].id] : ws[E.wire]) * scale * k, n = Math.max(1, Math.round(len / (gap * k))), g = len / n;
      for (let i = 0; i < n; i++) {
        let s = (((i * g + moved) % len) + len) % len, l = legs[0]; for (l of legs) { if (s <= l.L) break; s -= l.L; }
        if (l.part !== undefined) { const I = info[l.part], open = ['capacitor', 'battery'].includes(I.p.type) || I.lk === 'picture' || (I.p.type === 'switch' && !I.p.closed); if (open && Math.abs(s - l.L / 2) < I.half + 7 * k) continue; }
        const x = l.a[0] + ((l.b[0] - l.a[0]) * s) / l.L, y = l.a[1] + ((l.b[1] - l.a[1]) * s) / l.L; counts.marks++;
        out.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(8 * k) + '" fill="' + (kind === 'electrons' ? M.minus : M.mark) + '" stroke="' + M.paper + '" stroke-width="' + r1(2 * k) + '"/>');
      }
    }
  }
  info.forEach(({ p, d, mid, lk }, i) => {
    const I = sol ? sol.I[p.id] : 0, W = sol ? sol.P[p.id] : 0, on = p.on ?? (sol ? Math.max(0, Math.min(1, p.type === 'led' ? I / (p.full || 0.02) : p.type === 'lamp' ? W / (p.full || 1) : 0)) : 0);
    const turn = (Math.atan2(d[1], d[0]) * 180) / Math.PI, charge = p.type === 'capacitor' && sol ? Math.max(-1, Math.min(1, sol.U[p.id] / (p.full || Math.max(hi - lo, 1e-9)))) : 0;
    counts.parts++; counts[p.type] = (counts[p.type] || 0) + 1; if (on > 0.01) counts.lit++;
    const val = reading && (p.type === 'ammeter' || p.type === 'voltmeter') ? reading(p, sol) : undefined;
    // Pictures that stand up (lamp, LED) are mirrored when the part points left, so they do not hang upside down.
    const flip = p.flip ?? (lk === 'picture' && Math.abs(turn) > 90.01);
    out.push('<g transform="translate(' + r1(mid[0]) + ' ' + r1(mid[1]) + ')">' + body(P, o, p.type, lk, k, { ...p, on, charge, blown: p.blown || (sol && sol.blown && sol.blown[p.id]), reading: val }, turn, flip) + '</g>');
    if (labels && p.label) {
      const lines = [].concat(p.label), side = p.side || 1, vertical = Math.abs(d[1]) > 0.7, tall = lk === 'picture' && ['lamp', 'led'].includes(p.type) ? (side > 0 !== flip ? 100 : 44) : ['ammeter', 'voltmeter'].includes(p.type) && lk === 'picture' ? 62 : 52;
      lines.forEach((s, j) => out.push(vertical ? anchoredLabel(P, o, mid[0] + side * tall * k, mid[1] + (12 + (j - (lines.length - 1) / 2) * 36) * k, s, 30 * k * 1920 / o.width, P.ink, side > 0 ? 'start' : 'end')
        : anchoredLabel(P, o, mid[0], mid[1] + (side > 0 ? -tall - (lines.length - 1 - j) * 36 : tall + 20 + j * 36) * k, s, 30 * k * 1920 / o.width, P.ink, 'middle')));
    }
  });
  c.points.forEach((p, i) => { if (c.degree[i] > 2) { const [x, y] = px(p); counts.junctions++; out.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(6.5 * k) + '" fill="' + tone(volt(i)) + '"/>'); } });
  return { svg: out.join(''), counts, px };
}
