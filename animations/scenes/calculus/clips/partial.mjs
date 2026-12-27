// A hill z = 4 - x^2 - y^2/2: hold y still and walk in the x direction, then hold x still and walk in the y direction.
import { eio, seg } from '../../../engine/core.mjs';
import { surface } from '../../../engine/board.mjs';

export const spec = { dur: 13, t0: 0.5, slow: 1 };
export const keys = [0, 2.6, 5.4, 8, 10.8];
const f = (x, y) => 4 - x * x - (y * y) / 2;

export function draw(e) {
  const { o, P, k, T, s, add, W, fmt, dark } = e, first = s < 6.3, inX = first, show = first ? seg(s, 0.9, 1.7) * (1 - seg(s, 5.8, 6.3)) : seg(s, 6.3, 6.9), u = -1.2 + 2.2 * eio(first ? seg(s, 1.7, 5.2) : seg(s, 6.9, 10.6));
  const S = surface(P, o, { f, lim: [-1.6, 1.6, -1.6, 1.6], at: [600 * k, 775 * k], scale: 145, k, az: 35, el: 34, cut: show > 0 ? { dir: inX ? 'x' : 'y', at: 1, u, show } : null }); add(S.svg);
  W(1220, 330, T.hill, 34, P.ink); W(1220, 395, 'f(x, y) = 4 − x² − y²/2', 40, P.accent);
  if (show > 0) { const c = inX ? P.main : dark(P.extra); W(1220, 520, inX ? T.fixY : T.fixX, 34, P.ink); W(1220, 610, inX ? T.dxIs : T.dyIs, 46, c); W(1220, 720, fmt(S.values.d, 1), 72, c); W(1220, 800, (inX ? 'x = ' : 'y = ') + fmt(u, 1), 36, P.ink); }
  return { u, d: S.values && S.values.d, dir: inX ? 'x' : 'y' };
}
