// trace: draw a curve in the line style chosen by the scene option `line` (default 'plain'). The kit's hand-drawn styles
// (pencil, nib, beads, grain, see line-styles.mjs) apply to every path drawn through this, so `--set line=pencil` restyles a scene.
// pts in px, width in px before scaling; `seed` keeps one path's wobble the same from frame to frame; t is video time (for boil).
import { drawLine } from './line-styles.mjs';

export function trace(o, P, pts, { color, width = 4, k = 1, seed = 'trace', t = 0, op = 1 } = {}) {
  if (pts.length < 2) return '';
  const svg = drawLine(o.line || 'plain', { pts, color: color || P.main, ink: P.ink, width: width * k, t, seed, uid: (o.uid || 'u') + '-' + seed, opts: o.lineOpts || {} });
  return op === 1 ? svg : '<g opacity="' + op + '">' + svg + '</g>';
}
