// physics/transmission: from the core of a transformer to the losses of a line. SI units. The ideal transformer itself is in magnetics.mjs.
// Voltages on a core with N1 and N2 turns: alternating voltage of effective value U at frequency f, or a battery of voltage U switched on at t = 0 (time constant tau).
export const alternating = ({ U, N1, N2, f = 50 }, t) => { const w = 2 * Math.PI * f, top = U * Math.SQRT2; return { u1: top * Math.sin(w * t), u2: (N2 / N1) * top * Math.sin(w * t), flux: (-top / (N1 * w)) * Math.cos(w * t) }; };
export const battery = ({ U, N1, N2, tau = 0.004 }, t) => (t < 0 ? { u1: 0, u2: 0, flux: 0 } : { u1: U, u2: (N2 / N1) * U * Math.exp(-t / tau), flux: ((U * tau) / N1) * (1 - Math.exp(-t / tau)) });
export const single = ({ P, U, R }) => { const I = P / U, loss = R * I * I; return { I, loss, share: loss / P }; };                                       // one phase, power P sent into the line, R of the whole loop
export const threePhase = ({ P, U, R }) => { const I = P / (Math.sqrt(3) * U), loss = 3 * R * I * I; return { I, loss, share: loss / P }; };                // U between two phases, R of one conductor
export const sheets = n => 1 / (n * n);                                                                                                                  // eddy-current loss of a core cut into n thin sheets, against the solid one
// Cost of a line: losses a / U^2 and building b U. Scaled so that the best voltage for the power P0 is U0 and the cost there is 1 for each unit of power.
export function costs({ P, U0 = 110, P0 = 100 }, U) { const b = 1 / (1.5 * U0), a = (b * U0 ** 3) / 2, q = P / P0, loss = (a * q * q) / (U * U) / q, build = (b * U) / q; return { loss, build, sum: loss + build }; }
// Range of voltages where the cost is at most `tol` above the lowest one: how flat the bottom is.
export function flat({ P, U0 = 110, P0 = 100, tol = 0.01 }) { const U = best({ P, U0, P0 }), top = (1 + tol) * costs({ P, U0, P0 }, U).sum, edge = far => { let a = U, b = far; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (costs({ P, U0, P0 }, m).sum > top) b = m; else a = m; } return a; }; return [edge(U / 3), edge(3 * U)]; }
export const best = ({ P, U0 = 110, P0 = 100 }) => U0 * (P / P0) ** (2 / 3);
