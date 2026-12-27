// Shared drawing for forces-and-motion. Page units (1920 x 1080); x stays below 1440, the rest of the page is for the character.
import { anchoredLabel, r1 } from '../../engine/core.mjs';
import { vector } from '../../engine/vectors.mjs';
import { surface } from '../../engine/surfaces.mjs';
import { mix } from '../../engine/atoms.mjs';
export const say = (e, x, y, s, size, color, anchor = 'middle') => e.add(anchoredLabel(e.P, e.o, x * e.k, y * e.k, s, size, color, anchor));
export const faded = (e, share, draw) => { if (share > 0) { e.add('<g opacity="' + Math.round(Math.min(1, share) * 100) / 100 + '">'); draw(); e.add('</g>'); } };
export const arrow = (e, x1, y1, x2, y2, color, width = 9) => e.add(vector(x1 * e.k, y1 * e.k, x2 * e.k, y2 * e.k, { color, k: e.k * 1.5, width: width / 1.5, o: e.o }));
export const lane = (e, y, { x0 = 120, x1 = 1410, rough = false } = {}) => { const { P, k, add } = e; add(surface(P, x0 * k, y * k, x1 * k, y * k, { k, ticks: true })); if (rough) { let d = ''; for (let x = x0; x < x1 - 8; x += 16) d += 'M' + r1(x * k) + ' ' + r1(y * k) + 'l' + r1(8 * k) + ' ' + r1(-9 * k) + 'l' + r1(8 * k) + ' ' + r1(9 * k); add('<path d="' + d + '" fill="none" stroke="' + P.ink + '" stroke-opacity=".7" stroke-width="' + r1(3 * k) + '" stroke-linejoin="round"/>'); } };
// Answers to choose from, shown with the question.
export const choices = (e, share, list, x = 620, y = 720) => faded(e, share, () => list.forEach((s, i) => { say(e, x, y + 66 * i, 'ABC'[i], 44, e.P.main, 'start'); say(e, x + 56, y + 66 * i, s, 38, e.P.ink, 'start'); }));
// Small car, front at x, wheels on y.
export function car({ P, k, add }, x, y, color) { const q = (a, b) => r1((x + a) * k) + ' ' + r1((y + b) * k), wheel = a => '<circle cx="' + r1((x + a) * k) + '" cy="' + r1((y - 13) * k) + '" r="' + r1(13 * k) + '" fill="' + mix(P.ink, '#ffffff', 0.75) + '" stroke="' + P.ink + '" stroke-width="' + r1(3 * k) + '"/>'; add('<path d="M' + q(-112, -14) + 'V' + r1((y - 40) * k) + 'L' + q(-88, -44) + 'L' + q(-70, -68) + 'H' + r1((x - 38) * k) + 'L' + q(-20, -44) + 'L' + q(0, -36) + 'V' + r1((y - 14) * k) + 'Z" fill="' + mix(color, '#ffffff', 0.55) + '" stroke="' + P.ink + '" stroke-width="' + r1(3.5 * k) + '" stroke-linejoin="round"/>' + wheel(-86) + wheel(-24)); }
export const DASH = k => 'stroke-dasharray="' + r1(16 * k) + ' ' + r1(12 * k) + '"';
// Time that runs and pauses: list of [from, to, value at the start, value at the end]; holds the last value between pieces.
export const clock = (s, list) => { let v = list[0][2]; for (const [a, b, p, q] of list) if (s >= a) v = p + (q - p) * Math.min(1, (s - a) / (b - a)); return v; };
