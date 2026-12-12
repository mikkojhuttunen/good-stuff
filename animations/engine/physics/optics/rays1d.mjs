// optics/rays1d: paraxial (first-order) optics with ray transfer matrices. A ray is [y, theta]; a matrix is [A, B, C, D].
// Pure functions. Sign convention: radius R > 0 when the centre of curvature is to the right of the surface.

export const mul = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
// Elements listed in the order the light meets them: system(free(10), lens(5), ...).
export const system = (...els) => els.reduce((acc, e) => mul(e, acc), [1, 0, 0, 1]);
export const apply = (M, [y, th]) => [M[0] * y + M[1] * th, M[2] * y + M[3] * th];

export const free = (d) => [1, d, 0, 1];                                   // geometric length d; theta is the true angle in the medium
export const thinLens = (f) => [1, 0, -1 / f, 1];
export const refraction = (n1, n2, R = Infinity) => [1, 0, (n1 - n2) / (R * n2), n1 / n2];   // spherical interface, ray angles in each medium
export const mirror = (R = Infinity) => [1, 0, -2 / R, 1];                // concave mirror R > 0 focuses; plane mirror R = Infinity
// Thick lens (two refracting surfaces a distance d apart).
export const thickLens = ({ R1, R2, d, n, nOut = 1 }) => system(refraction(nOut, n, R1), free(d), refraction(n, nOut, R2));

// Effective focal length and cardinal distances of a system (same index at both ends).
export const efl = (M) => -1 / M[2];
export const backFocalDistance = (M) => -M[0] / M[2];         // from the last surface to the back focus
export const frontFocalDistance = (M) => M[3] / M[2];         // from the first surface to the front focus (to the left)

// Lensmaker's equation for a thick lens in air.
export const lensmaker = ({ R1, R2, d = 0, n }) => 1 / ((n - 1) * (1 / R1 - 1 / R2 + ((n - 1) * d) / (n * R1 * R2)));

// Image of an object at distance s in front of the system (system measured from first to last surface):
// returns { sImage: distance behind the system, m: transverse magnification }.
export function image(M, s) {
  const sImage = -(M[0] * s + M[1]) / (M[2] * s + M[3]);
  return { sImage, m: M[0] + sImage * M[2] };
}

// States [y, theta] of a ray after each element of a sequence (element matrices in order).
export function propagate(ray, els) {
  const out = []; let r = ray;
  for (const e of els) { r = apply(e, r); out.push(r); }
  return out;
}
