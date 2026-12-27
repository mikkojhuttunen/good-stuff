// clouds: places where a particle was found, as one light path, and small glass bottles of glowing liquid. Page units.
//   finds(P, pts, { x, y, k, scale, size, color, op })   pts [[x, y] or { x, y }] in model units, scale: page units for one of them
//   bottle(P, { x, y, k, z, color, fill })               bottle with its foot in the middle; fill 0..1
const r1 = v => Math.round(v * 10) / 10;
export const finds = (P, pts, { x, y, k = 1, scale = 1, size = 5, color = P.accent, op = 0.7 }) => pts.length ? '<path d="' + pts.map(p => { const a = Array.isArray(p) ? p : [p.x, p.y]; return 'M' + r1((x + a[0] * scale) * k) + ' ' + r1((y - a[1] * scale) * k) + 'h0'; }).join('') + '" stroke="' + color + '" stroke-width="' + r1(size * k) + '" stroke-linecap="round" fill="none" stroke-opacity="' + op + '"/>' : '';
export function bottle(P, { x, y, k = 1, z = 1, color, fill = 0.75 }) {
  const q = (a, b) => r1((x + a * z) * k) + ' ' + r1((y + b * z) * k), top = -20 - 130 * fill;
  return '<path d="M' + q(-46, top) + 'V' + r1((y - 14 * z) * k) + 'Q' + q(-46, 0) + ' ' + q(-32, 0) + 'H' + r1((x + 32 * z) * k) + 'Q' + q(46, 0) + ' ' + q(46, -14) + 'V' + r1((y + top * z) * k) + 'Z" fill="' + color + '" fill-opacity=".85"/><path d="M' + q(-26, -210) + 'V' + r1((y - 184 * z) * k) + 'Q' + q(-52, -172) + ' ' + q(-52, -150) + 'V' + r1((y - 14 * z) * k) + 'Q' + q(-52, 6) + ' ' + q(-34, 6) + 'H' + r1((x + 34 * z) * k) + 'Q' + q(52, 6) + ' ' + q(52, -14) + 'V' + r1((y - 150 * z) * k) + 'Q' + q(52, -172) + ' ' + q(26, -184) + 'V' + r1((y - 210 * z) * k) + 'Z" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '" stroke-linejoin="round"/><path d="M' + q(-34, -214) + 'H' + r1((x + 34 * z) * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(14 * k) + '" stroke-linecap="round"/>';
}
