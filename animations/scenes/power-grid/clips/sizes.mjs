// How large: one turbine, a wind farm, the largest nuclear unit, all wind power and the record of consumption in Finland.
import { turbine, plant, pylon } from '../../../engine/grid.mjs';
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { path } from '../../../engine/orbits.mjs';
import { FINLAND as F, space } from '../setup.mjs';

export const spec = { dur: 10.5, t0: 0.5, slow: 1 };
export const keys = [0, 2.2, 4.4, 6.8, 9.4]; const AT = [-1, -1, 1, 3, 5.2, 7.8], FARM = F.piiparinmaki.reduce((s, [n, p]) => s + n * p, 0), NEW = F.new2025.mw / F.new2025.turbines, MEAN = (F.windYear * 1e6) / 8760, MW = [5.6, NEW, FARM, F.ol3, F.wind, F.peak], X = 1060, W = 700;

export function draw(e) {
  const { P, k, T, s, add, fmt, dark } = e, spin = -Math.max(0, s) * 1.1, col = [P.accent, P.accent, P.accent, dark(P.extra), P.accent, P.main]; add(path(P, [[110, 860], [960, 860]], { k, width: 4 }));
  const near = 1 - seg(s, 0.8, 1.4), farm = seg(s, 0.8, 1.4); faded(e, near, () => add(turbine(P, { x: 420, y: 860, h: 400, k, angle: spin + 0.4 })));
  faded(e, farm, () => { for (let i = 0; i < 41; i++) { const r = Math.floor(i / 11), c = i % 11, small = i < 13; add(turbine(P, { x: 150 + 62 * c + 26 * (r % 2), y: 860 - 125 * (3 - r) + (r === 3 ? 0 : 0), h: 92, k, angle: spin + i * 0.7, color: small ? P.lens || P.accent : P.accent })); } });
  faded(e, seg(s, 2.8, 3.4), () => add(plant(P, { x: 895, y: 860, k, z: 0.5 }))); say(e, 500, 915, s < 1 ? T.one : T.farm, 30, P.ink);
  MW.forEach((v, i) => faded(e, seg(s, AT[i], AT[i] + 0.5), () => { const y = 300 + 102 * i, wind = i === 4, w = Math.max(3, (W * v) / F.peak) * (i > 1 ? eio(seg(s, AT[i], AT[i] + 0.8)) : 1); say(e, X, y, T.names[i], 32, P.ink, 'start'); say(e, X + W, y, (v < 10 ? fmt(v, 1) : space(v)) + ' MW', 36, col[i], 'end'); add('<rect x="' + X * k + '" y="' + (y + 14) * k + '" width="' + (w * k).toFixed(1) + '" height="' + 32 * k + '" fill="' + (wind ? P.lens || P.ground : col[i]) + '"' + (wind ? ' stroke="' + P.accent + '" stroke-width="' + 3 * k + '"' : '') + '/>'); if (wind) { const m = Math.min(w, (W * MEAN) / F.peak); add('<rect x="' + X * k + '" y="' + (y + 14) * k + '" width="' + (m * k).toFixed(1) + '" height="' + 32 * k + '" fill="' + P.accent + '"/>'); faded(e, seg(s, 6, 6.4), () => say(e, X + m + 12, y + 39, T.meanW + ' ' + space(Math.round(MEAN / 100) * 100) + ' MW', 25, P.ink, 'start')); } }));
  return { farm: FARM, mean: MEAN, fresh: NEW, perOl3: F.ol3 / 5.6, farms: F.ol3 / FARM, share: F.wind / F.turbines };
}
