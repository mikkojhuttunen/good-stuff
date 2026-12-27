// levels: energy levels, photons and line spectra. The numbers come from physics/photons.mjs; this module only draws.
//   ladder(P, o, { x, y, w, h, lim, k, list }) -> { svg, at(E) }   levels as horizontal lines; lim [low, high] in eV, list: [{ E, label, right, hot, dash, dy }]; at(E): page y of an energy
//   photon(P, { x, y, k, nm, color, dir, length })                 wave packet with its tip at (x, y); the drawn wavelength follows nm (0.06 px per nm, between 9 and 60 px)
//   strip(P, { x, y, w, h, k, lim, lines, mode, op })              spectrum strip: 'emission' bright lines on black, 'absorption' dark lines on all colours; lines in nm or { nm, op }
//   nmX(box, nm)                                                   page x of a wavelength on a strip; colourOf(P, nm): its colour, ink outside the visible band
//   electron(P, { x, y, k, r, op })
import { r1, esc, fontFamily } from './core.mjs';
import { wavelengthColour } from './physics/optics/skycolour.mjs';
// The colour table is unreliable at the ends of the visible band, so the hue is held still there.
const hue = nm => wavelengthColour(Math.max(415, Math.min(640, nm)));
export const VISIBLE = [380, 700], colourOf = (P, nm) => (nm >= VISIBLE[0] && nm <= VISIBLE[1] ? hue(nm) : P.ink), nmX = ({ x, w, lim = VISIBLE }, nm) => x + (w * (nm - lim[0])) / (lim[1] - lim[0]);
export function ladder(P, o, { x, y, w, h, lim, k = 1, list }) {
  const at = E => y + (h * (lim[1] - E)) / (lim[1] - lim[0]), txt = (u, v, s, a) => (o.text === false || !s ? '' : '<text x="' + r1(u * k) + '" y="' + r1(v * k) + '" text-anchor="' + a + '" font-family="' + fontFamily(o) + '" font-size="' + r1(30 * k) + '" font-weight="700" fill="' + P.ink + '">' + esc(s) + '</text>');
  return { at, svg: list.map(q => '<path d="M' + r1(x * k) + ' ' + r1(at(q.E) * k) + 'H' + r1((x + w) * k) + '" stroke="' + P.ink + '" stroke-opacity="' + (q.hot ? 1 : 0.55) + '" stroke-width="' + r1((q.hot ? 6 : 3.5) * k) + '"' + (q.dash ? ' stroke-dasharray="' + r1(3 * k) + ' ' + r1(12 * k) + '"' : '') + ' stroke-linecap="round"/>' + txt(x - 18, at(q.E) + 10 + (q.dy || 0), q.label, 'end') + txt(x + w + 18, at(q.E) + 10 + (q.dy || 0), q.right, 'start')).join('') };
}
export function photon(P, { x, y, k = 1, nm, color, dir = 1, length = 170, amp = 24, op = 1 }) {
  const c = color || colourOf(P, nm), W = Math.max(9, Math.min(60, 0.06 * nm)), n = Math.ceil(length / 1.5), body = length - 26; let d = '';
  for (let i = 0; i <= n; i++) { const u = (body * i) / n; d += (i ? 'L' : 'M') + r1((x - dir * (26 + body - u)) * k) + ' ' + r1((y + amp * Math.sin(Math.PI * (u / body)) * Math.sin((2 * Math.PI * u) / W)) * k); }
  return '<g opacity="' + op + '"><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + r1(4.5 * k) + '" stroke-linejoin="round"/><path d="M' + r1(x * k) + ' ' + r1(y * k) + 'l' + r1(-dir * 28 * k) + ' ' + r1(-13 * k) + 'v' + r1(26 * k) + 'Z" fill="' + c + '"/></g>';
}
export function strip(P, { x, y, w, h, k = 1, lim = VISIBLE, lines = [], mode = 'emission', op = 1 }) {
  const box = { x, w, lim }, rect = (a, b, f, q = 1) => '<rect x="' + r1(a * k) + '" y="' + r1(y * k) + '" width="' + r1(b * k) + '" height="' + r1(h * k) + '" fill="' + f + '"' + (q < 1 ? ' fill-opacity="' + Math.round(q * 100) / 100 + '"' : '') + '/>', L = lines.map(q => (typeof q === 'number' ? { nm: q, op: 1 } : q)); let out = rect(x, w, '#0B0E14');
  if (mode === 'absorption') { const n = 80; for (let i = 0; i < n; i++) { const nm = lim[0] + ((lim[1] - lim[0]) * (i + 0.5)) / n; out += rect(x + (w * i) / n, w / n + 0.6, hue(nm), op * Math.min(1, 0.35 + (nm - 380) / 45, 0.35 + (700 - nm) / 45)); } }
  for (const q of L) out += rect(nmX(box, q.nm) - 4, 8, mode === 'absorption' ? '#0B0E14' : hue(q.nm), q.op);
  return out + '<rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" fill="none" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>';
}
export const electron = (P, { x, y, k = 1, r = 15, op = 1 }) => '<g opacity="' + op + '"><circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(r * k) + '" fill="' + P.accent + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/><path d="M' + r1((x - 7) * k) + ' ' + r1(y * k) + 'h' + r1(14 * k) + '" stroke="' + P.ground + '" stroke-width="' + r1(4 * k) + '" stroke-linecap="round"/></g>';
