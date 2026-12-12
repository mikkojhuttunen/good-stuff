// optics/rays2d: helpers for 2D ray diagrams: ray bundles and SVG drawing of traced paths.
// Optical axis is x (light travels to +x), y is up. tf maps optical [x, y] to pixels.

export const rayAt = (o, angle, I = 1, wl) => ({ o, d: [Math.cos(angle), Math.sin(angle)], I, wl });

// Parallel rays travelling at angle, starting on the line x = x0 with heights from y0 to y1 (n rays).
export function parallel(n, { x0 = 0, y0 = -1, y1 = 1, angle = 0, wl } = {}) {
  return Array.from({ length: n }, (_, i) => rayAt([x0, n === 1 ? (y0 + y1) / 2 : y0 + ((y1 - y0) * i) / (n - 1)], angle, 1, wl));
}

// A fan of rays from a point source, between angle a0 and a1.
export function fan(p, n, a0, a1, wl) {
  return Array.from({ length: n }, (_, i) => rayAt(p.slice(), n === 1 ? (a0 + a1) / 2 : a0 + ((a1 - a0) * i) / (n - 1), 1, wl));
}

const r1 = (v) => Math.round(v * 10) / 10;
export const polyline = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1])).join('');

// SVG paths for traced paths. Opacity follows the intensity (split beams get fainter). style: { stroke, width, minOpacity, colors }.
// colors: optional function (path, i) -> stroke colour (for example by wavelength).
export function pathsSvg(paths, tf, { stroke = '#12355B', width = 3, minOpacity = 0.25, colors } = {}) {
  return paths.map((p, i) => '<path d="' + polyline(p.pts.map(tf)) + '" fill="none" stroke="' + (colors ? colors(p, i) : stroke) +
    '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="' + r1(Math.max(minOpacity, Math.min(1, p.I)) * 100) / 100 + '"/>').join('');
}
