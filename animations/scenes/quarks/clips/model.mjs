// The standard model as a table: four particles are enough for everyday matter and beta decay.
import { say, faded } from '../../../engine/pair.mjs';
import { seg, eio } from '../../../engine/core.mjs';
import { choices } from '../../../engine/story.mjs';
import { mix } from '../../../engine/atoms.mjs';
export const spec = { dur: 22, t0: 0.5, slow: 1 };
export const keys = [2.6, 6.8, 11.2, 15.4, 19.2];
const ROWS = [['u', 'c', 't'], ['d', 's', 'b'], ['e', 'μ', 'τ'], ['ν', 'ν', 'ν']], SUB = ['', '', '', 'eμτ'], CW = 150, CH = 104, X = 420, Y = 330;
export function draw(e) {
  const { P, k, T, s, add, dark } = e, all = seg(s, 12.8, 13.8), carry = seg(s, 17, 17.6), first = seg(s, 4.4, 5), nu = seg(s, 8.6, 9.2); const cell = (x, y, w, sym, c, on, sub) => { add('<rect x="' + x * k + '" y="' + y * k + '" width="' + (w - 10) * k + '" height="' + (CH - 10) * k + '" rx="' + 10 * k + '" fill="' + (on ? mix(c, P.ground, 0.25) : P.ground) + '" stroke="' + (on ? c : P.ink) + '" stroke-opacity="' + (on ? 1 : 0.4) + '" stroke-width="' + (on ? 5 : 2.5) * k + '"/>'); if (on !== null) { say(e, x + w / 2 - 5 - (sub ? 8 : 0), y + 64, sym, 50, on ? c : P.ink); if (sub) say(e, x + w / 2 + 16, y + 76, sub, 28, on ? c : P.ink); } };
  choices(e, seg(s, 0.5, 1) * (1 - seg(s, 3.4, 3.8)), T.answers.model, 940, 440); faded(e, seg(s, 3.9, 4.3), () => { say(e, X - 24, Y + 112, T.quarksRow, 34, P.ink, 'end'); say(e, X - 24, Y + 320, T.leptons, 34, P.ink, 'end'); });
  ROWS.forEach((row, r) => row.forEach((q, g) => { const share = g ? all : 1, c = r < 2 ? (r ? P.accent : P.main) : dark(P.extra), on = !g && (r < 3 ? first > 0.5 : nu > 0.5), known = g ? all > 0.05 : r < 3 ? s > 3.9 : nu > 0.05; if (g && !all) cell(X + CW * g, Y + CH * r, CW, '', c, null); else faded(e, share, () => cell(X + CW * g, Y + CH * r, CW, q, c, known ? on : null, SUB[r][g])); }));
  faded(e, first, () => say(e, X + 70, Y - 22, T.you1, 32, P.main)); faded(e, all, () => say(e, X + 300, Y - 22, T.heavier, 28, P.ink)); faded(e, carry, () => { say(e, 1135, Y - 22, T.carriers, 32, P.ink); [['γ', 0], ['g', 1], ['W', 2], ['Z', 3]].forEach(([q, i]) => cell(960, Y + CH * i, CW, q, P.ink, false)); T.forces.forEach((w, i) => say(e, 1118, Y + CH * i + 60, w, 30, P.ink, 'start')); cell(960, Y + CH * 4, CW, 'H', P.ink, false); say(e, 1118, Y + CH * 4 + 60, T.higgs, 30, P.ink, 'start'); say(e, 120, 900, T.missing, 36, P.main, 'start'); }); return { all: 12, need: 3 };
}
