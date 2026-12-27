// Arrow for the current beside a wire: its length follows the current (9 mA gives the full length).
import { vector } from '../../engine/vectors.mjs';
import { say } from '../../engine/pair.mjs';
// x, y: where the arrow starts; down: towards the bottom of the page. mA: size of the current.
export function currentArrow(e, x, y, mA, { down = true, full = 105, side = -1 } = {}) {
  if (mA < 0.3) return; const L = Math.max(26, (full * mA) / 9), d = down ? 1 : -1; e.add(vector(x * e.k, y * e.k, x * e.k, (y + d * L) * e.k, { color: e.P.accent, k: e.k, width: 7 })); say(e, x + side * 24, y + d * (L / 2) + 10, 'i', 34, e.P.accent);
}
