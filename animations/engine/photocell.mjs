// photocell: a metal plate in light, the step that keeps electrons inside a metal, and a vacuum tube with two plates. Pure drawing; numbers come from physics/photoelectric.mjs. Page units.
//   plate(P, { x, y, w, h, k, seed, free })                   metal with some of its electrons (faded dots), top left corner at (x, y)
//   stream(P, { k, t, from, to, rate, nm, plate, start, y, h, Ek, every, scale, seed, color, end, op })
//       photons that fly left to a plate at x = plate between the times from and to; every n-th frees an electron when Ek > 0. Returns { svg, freed, hits }
//   step(P, { x, y0, k, unit, W, w, depth })                   energy picture: the metal filled up to -W, the free level at y0; unit: px per eV. Returns { svg, at(E) }
//   tube(P, { x, y, w, h, k })                                 glass tube with a plate at both ends
import { r1, rng } from './core.mjs';
import { mix } from './atoms.mjs';
import { photon, electron } from './levels.mjs';
const ink = (P, w, k) => ' stroke="' + P.ink + '" stroke-width="' + r1(w * k) + '" stroke-linejoin="round" stroke-linecap="round"';
export function plate(P, { x, y, w = 90, h = 440, k = 1, seed = 'plate', n = 22 }) { const r = rng(seed); return '<rect x="' + r1(x * k) + '" y="' + r1(y * k) + '" width="' + r1(w * k) + '" height="' + r1(h * k) + '" fill="' + mix(P.ink, P.ground, 0.22) + '"' + ink(P, 5, k) + '/>' + Array.from({ length: n }, (_, i) => electron(P, { x: x + 16 + r() * (w - 32), y: y + 16 + ((i + 0.2 + 0.6 * r()) / n) * (h - 32), k, r: 8, op: 0.55 })).join(''); }
export function stream(P, { k = 1, t, from, to, rate, nm, plate: X, start = 940, y, h, Ek, every = 2, scale = 380, seed = 'light', color = null, end = 960, fly = 400, length = 110, op = 1 }) {
  const r = rng(seed), out = [], T = (start - X) / fly, n = Math.floor((to - from) * rate); let freed = 0, hits = 0;
  for (let j = 0; j < n; j++) { const a = r(), b = r(), q = r(), go = from + (j + 0.7 * a) / rate, Y = y + h * (0.08 + 0.84 * ((j * 0.618 + 0.3 * b) % 1)), age = t - go; if (age < 0) continue; const x = start - fly * age;
    if (x > X) { const o = Math.min(1, age * 5); out.push(photon(P, { x, y: Y, k, nm, color, dir: -1, length: Math.min(length, start + 60 - x), amp: 20, op: r1(o * 10 * op) / 10 })); } else { hits++; if (Ek > 0 && j % every === 0) { freed++; const v = scale * Math.sqrt(Ek), s = v * (age - T), slope = 0.5 * (q - 0.5), xe = X + 14 + s; if (xe < end) out.push(electron(P, { x: xe, y: Y + slope * s, k, r: 14, op: r1(Math.min(1, (end - xe) / 60) * 10 * op) / 10 })); } } }
  return { svg: out.join(''), freed, hits };
}
export function step(P, { x, y0, k = 1, unit = 110, W, w = 320, out = 480, depth = 90 }) { const at = E => y0 - E * unit, f = at(-W); return { at, svg: '<rect x="' + r1(x * k) + '" y="' + r1(f * k) + '" width="' + r1(w * k) + '" height="' + r1(depth * k) + '" fill="' + mix(P.accent, P.ground, 0.3) + '"/><path d="M' + r1(x * k) + ' ' + r1(f * k) + 'H' + r1((x + w) * k) + 'M' + r1((x + w) * k) + ' ' + r1((f + depth) * k) + 'V' + r1(y0 * k) + 'H' + r1((x + w + out) * k) + '" fill="none"' + ink(P, 6, k) + '/><path d="M' + r1(x * k) + ' ' + r1(y0 * k) + 'H' + r1((x + w) * k) + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".5" stroke-width="' + r1(3 * k) + '" stroke-dasharray="' + r1(3 * k) + ' ' + r1(11 * k) + '" stroke-linecap="round"/>' }; }
export const tube = (P, { x, y, w, h, k = 1 }) => '<rect x="' + r1((x - 50) * k) + '" y="' + r1((y - 45) * k) + '" width="' + r1((w + 100) * k) + '" height="' + r1((h + 90) * k) + '" rx="' + r1(70 * k) + '" fill="' + (P.lens || P.accent) + '" fill-opacity=".25"' + ink(P, 4, k) + '/>' + [x, x + w].map(u => '<path d="M' + r1(u * k) + ' ' + r1(y * k) + 'V' + r1((y + h) * k) + '"' + ink(P, 16, k) + '/>').join('');
