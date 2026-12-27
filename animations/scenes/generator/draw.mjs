// Pictures the clips share: the machine in depth, the view along its axis, and the pair of graphs.
import { r1, anchoredLabel } from '../../engine/core.mjs';
import { dot } from '../../engine/board.mjs';
import { mix } from '../../engine/atoms.mjs';
import { vector } from '../../engine/vectors.mjs';
import { drawPart, materials } from '../../engine/circuit.mjs';
import { poleShoe, fieldLines, loop3d, slipRings, currentWire } from '../../engine/magnets.mjs';

// z scales the whole machine. The charge that has passed is proportional to the change of the flux, so the marks swing to and fro.
// flow: the current as a share of its largest value; turn: a curved arrow shows which way the loop turns.
export function machine(e, { x, y, z = 1, m, on = null, flow = 0, turn = false }) {
  const { o, P } = e, k = e.k * z, X = x * e.k, Y = y * e.k, at = (dx, dy) => [X + dx * k, Y + dy * k], depth = [66, -43], pt = p => r1(p[0]) + ' ' + r1(p[1]), out = [poleShoe(P, o, { x: at(-290, 0)[0], y: Y, k, pole: 'N' })];
  for (const dy of [-80, 0, 80]) out.push(fieldLines(P, o, { k, op: 0.5, lines: [[-160, -60, 60, 130, 228].map(dx => at(dx, dy))], tf: p => p, mark: 0.8 }));
  const L = loop3d(P, o, { x: X, y: Y, k, half: 84, depth, flow, angle: (m.angle * 180) / Math.PI, moved: 70 * (1 - Math.cos(m.angle)) }); out.push(L.svg, poleShoe(P, o, { x: at(290, 0)[0], y: Y, k, pole: 'S', side: -1 }));
  if (turn) { const q = d => at(140 * Math.cos((d * Math.PI) / 180), -140 * Math.sin((d * Math.PI) / 180)), [p0, p1] = [q(60), q(108)]; out.push('<path d="M' + pt(p0) + 'A' + r1(140 * k) + ' ' + r1(140 * k) + ' 0 0 0 ' + pt(p1) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/>', vector(...q(106), ...q(118), { color: P.ink, k, width: 4 })); }
  const S = slipRings(P, o, { x: X, y: Y, k, depth, ends: L.ends }), [b1, b2] = S.brushes; out.push(S.svg);
  if (on !== null) { const ly = 330, d = 190; out.push('<path d="M' + pt(b2) + 'L' + pt([b2[0], at(0, ly)[1]]) + 'L' + pt(at(-60, ly)) + 'M' + pt(b1) + 'L' + pt([b1[0], at(0, d)[1]]) + 'L' + pt(at(60, d)) + 'L' + pt(at(60, ly)) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>', drawPart(P, o, 'lamp', { x: X, y: at(0, ly)[1], k, lead: 60, look: 'symbol', on })); }
  return out.join('');
}

// Seen along the axis: the loop is a bar whose front side is blue. End A (marked) is at the angle + 90 degrees.
export function endView(e, { x, y, r = 170, angle, curved = false, u = null, lines = 12, normal = true, gap = 40, pole = 90 }) {
  const { o, P, k } = e, M = materials(P, o.materials), c = Math.cos(angle), s = Math.sin(angle), A = [x - r * s, y - r * c], B = [x + r * s, y + r * c], out = [], px = p => p.map(v => r1(v * k)).join(' '), R = r + gap;
  const block = (d, col, letter) => { const X = x + d * (R + pole), h = r + 10; out.push(curved ? '<path d="M' + px([X, y - h]) + 'L' + px([x + d * R * 0.5, y - h]) + 'L' + px([x + d * R * 0.5, y - R * 0.866]) + 'A' + r1(R * k) + ' ' + r1(R * k) + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + px([x + d * R * 0.5, y + R * 0.866]) + 'L' + px([x + d * R * 0.5, y + h]) + 'L' + px([X, y + h]) + 'Z" fill="' + col + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '" stroke-linejoin="round"/>' : '<rect x="' + r1(Math.min(X, x + d * R) * k) + '" y="' + r1((y - h) * k) + '" width="' + r1(pole * k) + '" height="' + r1(2 * h * k) + '" fill="' + col + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'); out.push(anchoredLabel(P, o, (x + d * (R + pole * 0.55)) * k, (y + 18) * k, letter, 52, '#FFFFFF', 'middle')); };
  let through = 0;
  if (curved) {
    out.push('<circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1((r - 14) * k) + '" fill="' + mix(M.metal, P.ground, 0.45) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>');
    for (const d of [-1, 1]) for (const a of [-50, -25, 0, 25, 50]) { const q = (a * Math.PI) / 180, p = f => [(x + d * f * Math.cos(q)) * k, (y - f * Math.sin(q)) * k], a0 = d < 0 ? R - 4 : r - 14, b0 = d < 0 ? r - 10 : R - 4; out.push(vector(...p(a0), ...p(b0), { color: P.accent, k: k * 0.8, width: 3, op: 0.8 })); }
  } else for (let i = 0; i < lines; i++) {
    const v = r * (1 - (2 * i + 1) / lines), hit = Math.abs(v) <= r * Math.abs(c); if (hit) through++; const q = [(x - R + 6) * k, (y - v) * k], w = [(x + R - 6) * k, (y - v) * k];
    out.push(vector(...q, ...w, { color: P.accent, k: k * 0.9, width: hit ? 4 : 2.5, op: hit ? 0.85 : 0.25 }));
  }
  block(-1, M.plus, 'N'); block(1, M.minus, 'S');
  const off = 5, side = d => 'M' + px([A[0] + d * off * c, A[1] - d * off * s]) + 'L' + px([B[0] + d * off * c, B[1] - d * off * s]);
  out.push('<path d="' + side(0) + '" stroke="' + P.ink + '" stroke-width="' + r1(24 * k) + '" stroke-linecap="round"/><path d="' + side(1) + '" stroke="' + P.accent + '" stroke-width="' + r1(9 * k) + '" stroke-linecap="round"/><path d="' + side(-1) + '" stroke="' + mix(P.ink, P.ground, 0.25) + '" stroke-width="' + r1(9 * k) + '" stroke-linecap="round"/>');
  if (normal) out.push(vector(x * k, y * k, (x + 95 * c) * k, (y - 95 * s) * k, { color: P.accent, k, width: 7 }));
  if (u !== null) out.push(currentWire(P, o, { x: A[0] * k, y: A[1] * k, k, r: 19, dir: Math.abs(u) < 0.04 ? 0 : Math.sign(u) }), currentWire(P, o, { x: B[0] * k, y: B[1] * k, k, r: 19, dir: Math.abs(u) < 0.04 ? 0 : -Math.sign(u) }));
  else out.push(dot([A[0] * k, A[1] * k], P.extra, k, 15));
  return { svg: out.join(''), A, through };
}

export { minus, say, pair, trace, DASH } from '../../engine/pair.mjs';
