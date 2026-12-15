// mie: Lorenz-Mie scattering of light by a homogeneous, non-absorbing sphere (a water drop), the exact solution that the Airy theory of the rainbow approximates.
// Size parameter x = 2 pi a / wavelength, relative refractive index m (real). The algorithm follows Bohren and Huffman: downward recurrence for the logarithmic derivative, upward for the Riccati-Bessel functions.
// Scattering angle 0 = forward. The rainbow angle measured from the antisolar point is 180 - scattering angle. Pure functions, no DOM.

const D2R = Math.PI / 180;
// Mie coefficients a_n, b_n (arrays of [re, im]) for n = 1 .. nmax, nmax = x + 4 x^(1/3) + 2
export function mieCoefficients(m, x) {
  const nmax = Math.round(2 + x + 4 * Math.cbrt(x)), y = m * x, nmx = Math.round(Math.max(nmax, y) + 15), D = new Float64Array(nmx + 1);
  for (let n = nmx; n >= 1; n--) D[n - 1] = n / y - 1 / (D[n] + n / y);
  let psi0 = Math.cos(x), psi1 = Math.sin(x), chi0 = -Math.sin(x), chi1 = Math.cos(x);
  const an = new Float64Array(2 * nmax), bn = new Float64Array(2 * nmax);   // interleaved re, im
  for (let n = 1; n <= nmax; n++) {
    const psi = (2 * n - 1) * psi1 / x - psi0, chi = (2 * n - 1) * chi1 / x - chi0;
    for (const [arr, A] of [[an, D[n] / m + n / x], [bn, m * D[n] + n / x]]) {
      const nr = A * psi - psi1, di = -A * chi + chi1, den = nr * nr + di * di;
      arr[2 * (n - 1)] = nr * nr / den; arr[2 * (n - 1) + 1] = -nr * di / den;
    }
    psi0 = psi1; psi1 = psi; chi0 = chi1; chi1 = chi;
  }
  return { an, bn, nmax };
}
// Efficiencies (scattering, extinction); equal for a non-absorbing sphere, which is a strong check
export function efficiencies(co, x) {
  let qs = 0, qe = 0;
  for (let n = 1; n <= co.nmax; n++) {
    const i = 2 * (n - 1), w = 2 * n + 1;
    qs += w * (co.an[i] ** 2 + co.an[i + 1] ** 2 + co.bn[i] ** 2 + co.bn[i + 1] ** 2); qe += w * (co.an[i] + co.bn[i]);
  }
  return { qsca: 2 * qs / (x * x), qext: 2 * qe / (x * x) };
}
// Amplitude functions S1, S2 at the scattering angle theta (degrees): [[s1re, s1im], [s2re, s2im]]
export function amplitudes(co, thetaDeg) {
  const mu = Math.cos(thetaDeg * D2R); let pi0 = 0, pi1 = 0, s1r = 0, s1i = 0, s2r = 0, s2i = 0;
  for (let n = 1; n <= co.nmax; n++) {
    const pin = n === 1 ? 1 : ((2 * n - 1) * mu * pi1 - n * pi0) / (n - 1), tau = n * mu * pin - (n + 1) * pi1, f = (2 * n + 1) / (n * (n + 1)), i = 2 * (n - 1);
    s1r += f * (co.an[i] * pin + co.bn[i] * tau); s1i += f * (co.an[i + 1] * pin + co.bn[i + 1] * tau);
    s2r += f * (co.an[i] * tau + co.bn[i] * pin); s2i += f * (co.an[i + 1] * tau + co.bn[i + 1] * pin);
    pi0 = pi1; pi1 = pin;
  }
  return [[s1r, s1i], [s2r, s2i]];
}
// Unpolarised intensity (|S1|^2 + |S2|^2) / 2 at the scattering angle, in units where the intensity is I0 * (this) / (k r)^2
export function intensity(co, thetaDeg) {
  const [[a, b], [c, d]] = amplitudes(co, thetaDeg); return (a * a + b * b + c * c + d * d) / 2;
}
// Intensity at many angles, one call; the coefficients are made once per (m, x)
export function intensityCurve(m, x, anglesDeg) { const co = mieCoefficients(m, x); return anglesDeg.map((t) => intensity(co, t)); }
// Intensities of the two polarisations: i1 = |S1|^2 (electric field perpendicular to the scattering plane: along the tangent of the bow) and i2 = |S2|^2 (parallel to the scattering plane: along the radius of the bow)
export function polarised(co, thetaDeg) { const [[a, b], [c, d]] = amplitudes(co, thetaDeg); return [a * a + b * b, c * c + d * d]; }
