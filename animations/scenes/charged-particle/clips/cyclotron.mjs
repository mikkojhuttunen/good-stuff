// Because every half turn takes the same time, a voltage that changes sign in step pushes the proton at every crossing.
import { charge } from '../../../engine/charges.mjs';
import { vector } from '../../../engine/vectors.mjs';
import { r1 } from '../../../engine/core.mjs';
import { pair, trace, say } from '../../../engine/pair.mjs';
import { RUN, Q } from '../setup.mjs';

const H = 1.2, N = 8; export const spec = { dur: 11.5, t0: 0.5, slow: 1 };   // seconds shown for a half turn
export const keys = [0, 0.5 + 0.5 * H, 0.5 + 2.5 * H, 0.5 + 5.5 * H, 0.5 + 8 * H]; const PX = 1650, X = 520, Y = 560, GAP = 16;
// Half circles joined at the gap: n = 0.. ; the first starts from the middle after the first push.
const C = []; { let y = 0; for (let n = 1; n <= N; n++) { const R = RUN.steps[n].r * PX, dir = n % 2 ? 1 : -1; C.push({ R, dir, y0: y, yc: y - dir * R }); y -= 2 * dir * R; } } const MID = (Math.min(...C.map(c => c.yc)) + Math.max(...C.map(c => c.yc))) / 2;

export function draw(e) {
  const { o, P, k, T, s, add, fmt, clamp } = e, u = clamp((s - 0.5) / H, 0, N), n = Math.min(N - 1, Math.floor(u)), f = u - n, at = (i, g) => { const c = C[i], a = Math.PI * g; return [(X + c.dir * (GAP + c.R * Math.sin(a))) * k, (Y - MID + c.yc + c.dir * c.R * Math.cos(a)) * k]; }, big = 285;
  for (const d of [1, -1]) add('<path d="M' + r1((X + d * GAP) * k) + ' ' + r1((Y - big) * k) + 'A' + r1(big * k) + ' ' + r1(big * k) + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + r1((X + d * GAP) * k) + ' ' + r1((Y + big) * k) + 'Z" fill="' + (P.lens || P.accent) + '" fill-opacity=".45" stroke="' + P.ink + '" stroke-width="' + r1(4 * k) + '"/>');
  let d = ''; for (let i = 0; i <= n; i++) { const m = i < n ? 1 : f, q = Math.max(1, Math.ceil(40 * m)); for (let j = 0; j <= q; j++) d += (i + j ? 'L' : 'M') + at(i, (m * j) / q).map(r1).join(' '); } if (u > 0) add('<path d="' + d + '" fill="none" stroke="' + P.main + '" stroke-width="' + r1(5 * k) + '" stroke-linejoin="round"/>');
  const p = u > 0 ? at(n, f) : [X * k, (Y - MID) * k], volt = Math.cos(Math.PI * u); if (Math.abs(volt) > 0.15) for (const y of [-170, 0, 170]) add(vector((X - 44 * volt) * k, (Y + y) * k, (X + 44 * volt) * k, (Y + y) * k, { color: P.extra, k, width: 7, o })); add(charge(P, o, { x: p[0], y: p[1], k, sign: 1, r: 17 }));
  const pushes = s < 0.5 ? 0 : Math.min(N, n + 1), E = i => (i < 0 ? 0 : RUN.steps[Math.min(N, Math.floor(i / RUN.half / 1e9) + 1)].energy / Q / 1e3), ns = u * RUN.half * 1e9; say(e, X, 262, T.gap, 30, P.ink); say(e, 110, 300, 'B = 1 T', 30, P.accent, 'start'); say(e, 110, 338, T.into, 26, P.accent, 'start'); say(e, 280, 925, T.pushes + ' ' + pushes, 40, P.ink); say(e, 700, 925, fmt(125 * pushes, 0) + ' keV', 48, P.main);
  const g = pair(e, { end: 280, xticks: [0, 100, 200], xlabel: T.timeNs, top: { lim: [-170, 170], ticks: [-125, 0, 125], label: T.volt }, low: { lim: [0, 1100], ticks: [0, 500, 1000], label: T.energy } });
  trace(e, g.f.tf, t => 125 * Math.cos((Math.PI * t) / (RUN.half * 1e9)), ns, P.extra, { step: 1 }); trace(e, g.v.tf, t => (t <= 0 && u === 0 ? 0 : E(t - 1e-6 < 0 ? 0 : t - 1e-6)), ns, P.main, { step: 0.5 }); return { pushes, E: 125 * pushes, r: RUN.steps[Math.max(1, pushes)].r * 100, half: RUN.half * 1e9 };
}
