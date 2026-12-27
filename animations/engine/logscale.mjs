// logscale: a number line that can change from equal differences to equal factors, for logarithms, decibels and other scales of that kind.
//   place({ x, w, lo, hi, share }, v)      page x of the number v; lo, hi: powers of ten at the ends; share 0: linear from 0 to 10^hi, 1: logarithmic
//   line(P, { x, y, w, k })                the line itself
//   mark(P, { x, y, k, up, r, color })     a dot with a stem of height up
//   hop(P, { a, b, y, k, color, h })       an arched arrow below the line from a to b (one multiplication)
import { r1 } from './core.mjs';
export const place = ({ x, w, lo, hi, share = 1 }, v) => { const a = (w * v) / 10 ** hi, b = (w * (Math.log10(v) - lo)) / (hi - lo); return x + a + (b - a) * share; };
export const line = (P, { x, y, w, k = 1 }) => '<path d="M' + r1(x * k) + ' ' + r1(y * k) + 'H' + r1((x + w + 24) * k) + '" stroke="' + P.ink + '" stroke-width="' + r1(5 * k) + '" stroke-linecap="round"/>';
export const mark = (P, { x, y, k = 1, up = 60, r = 13, color = P.main }) => '<path d="M' + r1(x * k) + ' ' + r1(y * k) + 'V' + r1((y - up) * k) + '" stroke="' + color + '" stroke-width="' + r1(4 * k) + '"/><circle cx="' + r1(x * k) + '" cy="' + r1(y * k) + '" r="' + r1(r * k) + '" fill="' + color + '"/>';
export function hop(P, { a, b, y, k = 1, color = P.accent, h = 60 }) { if (Math.abs(b - a) < 20) return ''; const d = Math.sign(b - a), q = [b - d * 9, y + 16]; return '<path d="M' + r1((a + d * 9) * k) + ' ' + r1((y + 16) * k) + 'Q' + r1(((a + b) / 2) * k) + ' ' + r1((y + 16 + 2 * h) * k) + ' ' + r1(q[0] * k) + ' ' + r1(q[1] * k) + '" fill="none" stroke="' + color + '" stroke-width="' + r1(5 * k) + '"/><path d="M' + r1(q[0] * k) + ' ' + r1((q[1] - 5) * k) + 'l' + r1(-d * 22 * k) + ' ' + r1(10 * k) + 'l' + r1(d * 15 * k) + ' ' + r1(14 * k) + 'Z" fill="' + color + '"/>'; }
