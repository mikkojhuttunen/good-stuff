// landscape: a ball in hills and valleys (states and tipping points), and a ring of arrows (feedback). Pure drawing.
//   valley(P, { x, y, w, h, k, f, lim, range, at, color })   profile of f(u), u in lim, values in range [low, high] -> SVG with a ball at u = at; at: null leaves the ball out
//   ring(P, { x, y, r, k, n, color, op, gap })                n arrows round a circle, clockwise, with gaps for labels
import { r1 } from './core.mjs';
import { mix } from './atoms.mjs';
export function valley(P, { x, y, w, h, k = 1, f, lim, range, at = null, color, r = 22 }) {
  const X = u => x + (w * (u - lim[0])) / (lim[1] - lim[0]), Y = v => y + h - (h * (Math.max(range[0], Math.min(range[1], v)) - range[0])) / (range[1] - range[0]), n = 120, pts = Array.from({ length: n + 1 }, (_, i) => lim[0] + ((lim[1] - lim[0]) * i) / n).map(u => [X(u), Y(f(u))]), q = p => r1(p[0] * k) + ' ' + r1(p[1] * k), line = pts.map((p, i) => (i ? 'L' : 'M') + q(p)).join('');
  let out = '<path d="' + line + 'L' + q([x + w, y + h + 24]) + 'L' + q([x, y + h + 24]) + 'Z" fill="' + mix(P.ink, P.ground, 0.14) + '"/><path d="' + line + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '" stroke-linejoin="round"/>';
  if (at !== null) { const d = (lim[1] - lim[0]) / 200, s = (Y(f(at + d)) - Y(f(at - d))) / (X(at + d) - X(at - d)), l = Math.hypot(1, s); out += '<circle cx="' + r1((X(at) + (s / l) * r) * k) + '" cy="' + r1((Y(f(at)) - r / l) * k) + '" r="' + r1(r * k) + '" fill="' + (color || P.main) + '" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>'; } return out;
}
export function ring(P, { x, y, r, k = 1, n = 3, color, op = 1, gap = 0.5, width = 9 }) {
  let out = ''; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / n + gap, b = -Math.PI / 2 + (2 * Math.PI * (i + 1)) / n - gap, p = (g, R = r) => r1((x + R * Math.cos(g)) * k) + ' ' + r1((y + R * Math.sin(g)) * k), t = b + 26 / r; out += '<path d="M' + p(a) + 'A' + r1(r * k) + ' ' + r1(r * k) + ' 0 0 1 ' + p(b) + '" fill="none" stroke="' + color + '" stroke-width="' + r1(width * k) + '"/><path d="M' + p(b, r + 20) + 'L' + p(t) + 'L' + p(b, r - 20) + 'Z" fill="' + color + '"/>'; } return '<g opacity="' + op + '">' + out + '</g>';
}
