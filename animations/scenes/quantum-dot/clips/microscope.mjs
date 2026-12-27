// A microscope picture of a cell: dots of three sizes mark three parts, one blue light makes them all glow, a filter takes the blue light away.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { colourOf, photon } from '../../../engine/levels.mjs';
import { plot, curve } from '../../../engine/plot.mjs';
import { mix } from '../../../engine/atoms.mjs';
import { glow } from '../../../engine/physics/quantum.mjs';
import { rng } from '../../../engine/physics/stochastic.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2]; const C = [410, 560], EDGE = 490, BLUE = 450, SETS = [2.5, 4, 6], g = rng(11);
const rim = a => [C[0] + (275 + 22 * Math.sin(3 * a) + 14 * Math.cos(5 * a)) * Math.cos(a), C[1] + (190 + 16 * Math.cos(4 * a) + 10 * Math.sin(2 * a)) * Math.sin(a)], core = [C[0] - 40, C[1] + 5];
const NUCLEUS = Array.from({ length: 46 }, () => { const r = Math.sqrt(g()), a = 2 * Math.PI * g(); return [core[0] + 78 * r * Math.cos(a), core[1] + 62 * r * Math.sin(a)]; });
const FIBRES = Array.from({ length: 11 }, (_, i) => { const a = (i * 2 * Math.PI) / 11 + 0.2, end = rim(a), bend = 34 * (i % 2 ? 1 : -1); return Array.from({ length: 7 }, (_, j) => { const u = (j + 0.6) / 7.4, x0 = core[0] + 96 * Math.cos(a), y0 = core[1] + 78 * Math.sin(a); return [x0 + (end[0] - x0) * u - bend * Math.sin(Math.PI * u) * Math.sin(a), y0 + (end[1] - y0) * u + bend * Math.sin(Math.PI * u) * Math.cos(a)]; }); }).flat();
const RIM = Array.from({ length: 44 }, (_, i) => rim((i * 2 * Math.PI) / 44)), PARTS = [[NUCLEUS, 7], [FIBRES, 7], [RIM, 11]], peak = (nm, c, w) => Math.exp(-(((nm - c) / w) ** 2));
export function draw(e) {
  const { o, P, k, T, s, add, fmt, dark } = e, lit = seg(s, 9.2, 10.2), clean = seg(s, 13.4, 14.4), grey = mix(P.ink, P.ground, 0.4), blue = colourOf(P, 470), nm = SETS.map(glow), p = v => (v[0] * k).toFixed(1) + ' ' + (v[1] * k).toFixed(1);
  add('<path d="M' + Array.from({ length: 73 }, (_, i) => p(rim((i * Math.PI) / 36))).join('L') + 'Z" fill="' + (lit ? blue : grey) + '" fill-opacity="' + (lit ? 0.32 * lit * (1 - clean) : 0.12).toFixed(2) + '" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + 3 * k + '"/><ellipse cx="' + core[0] * k + '" cy="' + core[1] * k + '" rx="' + 92 * k + '" ry="' + 74 * k + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".35" stroke-width="' + 3 * k + '"/>');
  PARTS.forEach(([pts, r], i) => { const u = seg(s, 4.4 + 0.5 * i, 5.4 + 0.5 * i); if (!u) return; add('<g opacity="' + u.toFixed(2) + '">' + pts.map(q => '<circle cx="' + (q[0] * k).toFixed(1) + '" cy="' + (q[1] * k).toFixed(1) + '" r="' + r * k + '" fill="' + (lit > 0.5 ? colourOf(P, nm[i]) : P.ground) + '" stroke="' + P.ink + '" stroke-width="' + 2 * k + '"/>').join('') + '</g>'); });
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.microscope, 800, 480); SETS.forEach((d, i) => faded(e, seg(s, 4.4 + 0.5 * i, 5 + 0.5 * i), () => { const x = 830, y = 400 + 78 * i; add('<circle cx="' + x * k + '" cy="' + (y - 11) * k + '" r="' + 5.5 * d * k + '" fill="' + (lit > 0.5 ? colourOf(P, nm[i]) : P.ground) + '" stroke="' + P.ink + '" stroke-width="' + 3 * k + '"/>'); say(e, 890, y, T.parts[i] + ', ' + fmt(d, d % 1 ? 1 : 0) + ' nm', 34, P.ink, 'start'); }));
  const beam = seg(s, 8.6, 9.2) * (1 - seg(s, 12.6, 13.2)); faded(e, beam, () => [250, 410, 570].forEach((x, i) => { const u = (s * 0.6 + i / 3) % 1; add('<g transform="rotate(90 ' + x * k + ' ' + (300 + 60 * u) * k + ')">' + photon(P, { x, y: 300 + 60 * u, k, nm: BLUE, color: blue, length: 90, amp: 16, op: Math.min(1, 5 * u, 5 * (1 - u) + 0.2) }) + '</g>'); })); faded(e, beam, () => say(e, 720, 320, T.lamp, 32, P.accent, 'start'));
  faded(e, seg(s, 12.8, 13.4), () => { const q = plot(P, o, { x: 830 * k, y: 636 * k, w: 540 * k, h: 150 * k, xlim: [420, 700], ylim: [0, 1.25], xlabel: T.wavelength, k, ticks: { x: [450, 500, 550, 600, 650, 700].map(v => [v, String(v)]), y: [] } }), L = Array.from({ length: 141 }, (_, i) => 420 + 2 * i), a = q.tf([420, 1.25]), b = q.tf([EDGE, 0]); add('<rect x="' + a[0] + '" y="' + a[1] + '" width="' + (b[0] - a[0]) + '" height="' + (b[1] - a[1]) + '" fill="' + P.ink + '" fill-opacity=".14"/>', q.axes, curve(L.map(l => [l, peak(l, BLUE, 13)]), q.tf, blue, 5, k, 'stroke-dasharray="' + 8 * k + ' ' + 8 * k + '"')); nm.forEach(c => add(curve(L.filter(l => Math.abs(l - c) < 45).map(l => [l, peak(l, c, 16)]), q.tf, colourOf(P, c), 7, k))); say(e, (a[0] + b[0]) / 2 / k, a[1] / k - 14, T.blocked, 30, P.ink); });
  faded(e, seg(s, 17, 17.6), () => say(e, 120, 946, T.lasts, 34, dark(P.extra), 'start')); return { nm, edge: EDGE };
}
