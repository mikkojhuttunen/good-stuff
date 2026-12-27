// kitchen: a pot, a hob and a planar coil. The physics is in physics/heat.mjs; this module only draws.
//   pot(P, o, { x, y, k, w, h, level, T, steam })          pot standing at (x, y) on its bottom; T: water temperature, tints the water and makes a few bubbles from 78 °C, many when it boils
//   hobTop(P, o, { x, y, k, w, kind, T, on })              kind 'plate': iron plate that glows by its temperature T; 'induction': glass with a coil under it, on 0..1
//   flatCoil(P, o, { x, y, k, r, flat, flow })             planar coil in oblique view with current arrows, flow -1..1
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';
import { materials, brush, arrow } from './circuit.mjs';
const put = (x, y, s) => '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')">' + s + '</g>', part = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
export function pot(P, o, { x, y, k = 1, w = 250, h = 170, level = 0.72, T = 20, steam = 0 }) {
  const M = materials(P, o.materials), G = brush(M, k), a = w / 2, top = -10 - (h - 10) * level, water = mix(P.main, P.accent, 0.75 * part(T, 20, 100)); let out = G.rect(-a - 46, -h * 0.82, 50, 18, { rx: 8, fill: M.dark }) + G.rect(a - 4, -h * 0.82, 50, 18, { rx: 8, fill: M.dark }) + G.rect(-a, -h, w, h, { rx: 10, fill: M.paper }) + G.rect(-a + 5, top, w - 10, -top - 9, { fill: water, alpha: 0.35, stroke: false }) + G.line([[-a + 5, top], [a - 5, top]], { w: 3, stroke: water });
  const n = T >= 99.5 ? 14 : Math.ceil(4 * part(T, 78, 100)); for (let i = 0; i < n; i++) { const u = (i * 0.618034) % 1, v = (i * 0.754878 + 0.1) % 1; out += G.circle(-a + 22 + u * (w - 44), -20 + v * (top + 34), 4 + 5 * ((i * 0.37) % 1), { w: 2, stroke: water, fill: M.paper }); }
  out += G.rect(-a, -10, w, 10, { rx: 3, fill: M.metal }); if (steam > 0) for (const s of [-1, 0, 1]) out += G.path('M' + r1(s * 52) + ' ' + r1(-h - 16) + 'q-16 -18 0 -36q16 -18 0 -36', { w: 4, alpha: 0, stroke: mix(M.line, M.paper, 0.45 * steam) }); return put(x, y, out);
}
export function hobTop(P, o, { x, y, k = 1, w = 270, kind = 'plate', T = 20, on = 0 }) {
  const M = materials(P, o.materials), G = brush(M, k), a = w / 2;
  if (kind === 'plate') return put(x, y, G.rect(-a, 0, w, 24, { rx: 6, fill: mix(P.main, M.dark, part(T, 60, 260)) }) + G.rect(-a - 40, 24, w + 80, 44, { rx: 8, fill: M.soft }));
  let out = G.rect(-a - 40, 0, w + 80, 12, { rx: 4, fill: M.glass }) + G.rect(-a - 40, 12, w + 80, 56, { rx: 8, fill: M.soft }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) out += G.circle(s * (26 + i * 22), 34, 9, { fill: mix(M.copper, M.paper, 0.35 + 0.65 * on), w: 2.5 }); return put(x, y, out);
}
export function flatCoil(P, o, { x, y, k = 1, r = 260, flat = 0.3, turns = 5, flow = 0 }) {
  const M = materials(P, o.materials), G = brush(M, k); let out = '', heads = '';
  for (let i = 1; i <= turns; i++) { const q = (r * (i + 0.6)) / (turns + 0.6); out += G.ellipse(0, 0, q, q * flat, { w: 13 }) + G.ellipse(0, 0, q, q * flat, { w: 8, stroke: M.copper }); }
  if (Math.abs(flow) > 0.05) for (const c of [0.62, 1]) { const q = r * c, s = Math.sign(flow), e = g => [q * Math.cos(g), q * flat * Math.sin(g)], f = Math.PI / 2, h = 0.2 * Math.abs(flow) * s; heads += arrow(G, ...e(f + h), ...e(f - h), { stroke: M.line, w: 5 }); } return put(x, y, out + heads);
}
