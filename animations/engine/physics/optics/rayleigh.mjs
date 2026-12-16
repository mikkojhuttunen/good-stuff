// rayleigh: polarisation of skylight in the single-scattering Rayleigh model. Pure functions, no DOM.
// Unpolarised sunlight scattered by a small particle through the scattering angle gamma (0 = forward): the component polarised perpendicular to the scattering plane (s) has intensity 1,
// the one in the plane (p) has cos^2(gamma). The degree of polarisation is sin^2(gamma) / (1 + cos^2(gamma)): zero in the forward and backward directions, 100 per cent at 90 degrees.
// Sky geometry: the observer looks at zenith angle zeta (0 = up), azimuth phi measured from the direction of the sun; the sun is at elevation h. Unit vectors have x east-ish, y towards the sun's azimuth, z up.
const D2R = Math.PI / 180;
export const rayleighS = () => 1;
export const rayleighP = (gamma) => Math.cos(gamma * D2R) ** 2;
export const rayleighTotal = (gamma) => 1 + Math.cos(gamma * D2R) ** 2;
export const rayleighDegree = (gamma) => { const c = Math.cos(gamma * D2R) ** 2; return (1 - c) / (1 + c); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
export const viewDir = (zeta, phi) => [Math.sin(zeta * D2R) * Math.sin(phi * D2R), Math.sin(zeta * D2R) * Math.cos(phi * D2R), Math.cos(zeta * D2R)];
export const sunVec = (h) => [0, Math.cos(h * D2R), Math.sin(h * D2R)];
export const scatterAngle = (n, sun) => Math.acos(Math.max(-1, Math.min(1, dot(n, sun)))) / D2R;
// Direction of the electric field (the polarisation direction) at the sky point n: perpendicular to the scattering plane, i.e. along n x sun
export const eVector = (n, sun) => unit(cross(n, sun));
// Sky point (zenith angle, azimuth) from a unit vector
export const toZetaPhi = (n) => [Math.acos(Math.max(-1, Math.min(1, n[2]))) / D2R, Math.atan2(n[0], n[1]) / D2R];
// Azimuthal equidistant image of the sky (zenith at the centre, the horizon at radius 90, the sun's azimuth up): image point of a unit vector, in units of degrees, y up
export const sky2d = (n) => { const [z, p] = toZetaPhi(n); return [z * Math.sin(p * D2R), z * Math.cos(p * D2R)]; };
// Angle (radians, y up) of the polarisation direction in the image at the zenith angle zeta, azimuth phi, sun elevation h
export function eAngleImage(zeta, phi, h) {
  const n = viewDir(zeta, phi), sun = sunVec(h), e = eVector(n, sun), n2 = unit([n[0] + 1e-3 * e[0], n[1] + 1e-3 * e[1], n[2] + 1e-3 * e[2]]), a = sky2d(n), b = sky2d(n2);
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
}
// Brightness (relative) of the sky at gamma through a filter whose axis makes the angle delta (degrees) with the electric-field direction of the s component
export const filtered = (gamma, delta) => rayleighS() * Math.cos(delta * D2R) ** 2 + rayleighP(gamma) * Math.sin(delta * D2R) ** 2;
