// physics/work: dot product and what it is used for: work along a line and along a path, flux through a flat loop, likeness of two lists. SI units.
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), size = a => Math.sqrt(dot(a, a)), cosine = (a, b) => dot(a, b) / (size(a) * size(b)), between = (a, b) => (Math.acos(Math.max(-1, Math.min(1, cosine(a, b)))) * 180) / Math.PI;   // angle in degrees
export const RAD = Math.PI / 180, work = (F, s, deg) => F * s * Math.cos(deg * RAD), flux = (B, A, deg) => B * A * Math.cos(deg * RAD);
export const speedAfter = (W, m, v0 = 0) => Math.sqrt(v0 * v0 + (2 * W) / m);
// Work of a constant force along a path given as points, and its length: the sum of small dot products. Returns the running totals.
export function along(points, F) { let W = 0, L = 0; const out = [{ W, L }]; for (let i = 1; i < points.length; i++) { const d = [points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]]; W += dot(F, d); L += size(d); out.push({ W, L }); } return out; }
