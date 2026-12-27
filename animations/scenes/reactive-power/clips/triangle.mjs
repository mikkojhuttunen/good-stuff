// The power triangle: coils pull it up, capacitors pull it down. The shortest S is the best; in practice a little Q is left.
import { say, faded } from '../../../engine/pair.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { path } from '../../../engine/orbits.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { triangle } from '../../../engine/physics/acpower.mjs';

export const spec = { dur: 11.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5, 7.6, 10.4]; const P0 = 80, QL = 60, Z = 5.6;   // MW, Mvar, px per unit

export function draw(e) {
  const { P, k, T, s, add, fmt, dark, o } = e, ql = QL * eio(seg(s, 0.9, 2)), qc = 60 * eio(seg(s, 3.2, 4.6)) + 45 * eio(seg(s, 5.8, 7)) - 61.2 * eio(seg(s, 8.4, 9.6)), q = ql - qc, t = triangle(P0, q), A = [230, 640], B = [A[0] + P0 * Z, A[1]], C = [B[0], A[1] - q * Z], v = (a, b, c, w) => add(vector(a[0] * k, a[1] * k, b[0] * k, b[1] * k, { color: c, k, width: w, o }));
  if (Math.abs(q) > 2) add('<path d="M' + [A, B, C].map(p => (p[0] * k).toFixed(1) + ' ' + (p[1] * k).toFixed(1)).join('L') + 'Z" fill="' + P.extra + '" fill-opacity=".14"/>'); if (qc > 0.5) { const x = B[0] + 60; v([B[0] + 30, A[1]], [B[0] + 30, A[1] - ql * Z], dark(P.extra), 7); v([x + 10, A[1] - ql * Z], [x + 10, A[1] - ql * Z + qc * Z], P.accent, 7); add(path(P, [[B[0], A[1] - ql * Z], [x + 30, A[1] - ql * Z]], { k, width: 2.5, dash: '5 8' }), path(P, [C, [x + 30, C[1]]], { k, width: 2.5, dash: '5 8' })); say(e, x + 30, A[1] - ql * Z - 14, T.coils, 28, dark(P.extra), 'end'); say(e, x + 28, A[1] - ql * Z + (qc * Z) / 2 + 10, T.caps, 28, P.accent, 'start'); }
  v(A, B, P.accent, 11); if (Math.abs(q) > 2) v(B, C, dark(P.extra), 9); if (Math.abs(q) > 2) v(A, C, P.main, 9); say(e, (A[0] + B[0]) / 2, A[1] + (q < -2 ? -18 : 46), 'P', 42, P.accent); if (Math.abs(q) > 9) { say(e, B[0] - 18, (A[1] + C[1]) / 2 + 12, 'Q', 42, dark(P.extra), 'end'); say(e, (A[0] + C[0]) / 2 - 30, (A[1] + C[1]) / 2 + (q > 0 ? -22 : 52), 'S', 42, P.main); }
  const row = (y, n, val, u, c, w) => { say(e, 1140, y, n, 32, P.ink, 'start'); say(e, 1780, y, val + ' ' + u, 36, c, 'end'); add('<rect x="' + 1140 * k + '" y="' + (y + 14) * k + '" width="' + (Math.max(2, w * 6.4) * k).toFixed(1) + '" height="' + 26 * k + '" fill="' + c + '"/>'); }; row(360, T.pName, fmt(P0, 0), 'MW', P.accent, P0); row(480, T.qName, fmt(Math.abs(q), 0), 'Mvar', dark(P.extra), Math.abs(q)); row(600, T.sName, fmt(t.S, 0), 'MVA', P.main, t.S);
  say(e, 1140, 760, 'cos φ = P / S = ' + fmt(t.cos, 2), 40, P.ink, 'start'); say(e, 1140, 830, T.current + ' ' + fmt(100 * t.I, 0) + ' %', 40, P.main, 'start'); say(e, 1140, 880, T.compared, 28, P.ink, 'start'); say(e, 1140, 945, T.units, 28, P.ink, 'start'); return { q, S: t.S, cos: t.cos, I: t.I };
}
