// physics/cosmos: a flat universe with matter, radiation and a cosmological constant (Planck 2018). Times in billions of years, distances in billions of light years, speeds in km/s. scale 1 = today.
export const H0 = 67.4, OM = 0.315, OR = 9.1e-5, OL = 1 - OM - OR, C = 299792.458, MPC = 3.26156, TODAY = 2.7255;   // MPC: millions of light years in a megaparsec
export const HUBBLE = 977.792 / H0, PER_MLY = H0 / MPC;                                                        // 1/H0 in billions of years; km/s for each million light years
export const rate = a => Math.sqrt(OM / a ** 3 + OR / a ** 4 + OL);                                            // H(a) / H0
const N = 6000, A0 = 1e-6, A1 = 2.6, L0 = Math.log(A0), DL = (Math.log(A1) - L0) / N, TAB = (() => { const a = [A0], t = [HUBBLE * A0 ** 2 / (2 * Math.sqrt(OR))], x = [HUBBLE * A0 / Math.sqrt(OR)]; for (let i = 0; i < N; i++) { const m = Math.exp(L0 + (i + 0.5) * DL), h = rate(m); a.push(Math.exp(L0 + (i + 1) * DL)); t.push(t[i] + (HUBBLE * DL) / h); x.push(x[i] + (HUBBLE * DL) / (m * h)); } return { a, t, x }; })();
const look = (from, to, v) => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (from[m] <= v) lo = m; else hi = m; } const u = (v - from[lo]) / (from[hi] - from[lo]); return to[lo] + (to[hi] - to[lo]) * Math.max(0, Math.min(1, u)); };
export const age = a => look(TAB.a, TAB.t, a), scale = t => (t <= 0 ? 0 : look(TAB.t, TAB.a, t)), reach = a => look(TAB.a, TAB.x, a);   // reach: how far light has come since the beginning, in today's lengths
export const AGE = age(1), comoving = z => reach(1) - reach(1 / (1 + z));                                      // distance today of a source with redshift z
export const lightDistance = t => scale(t) * (reach(1) - reach(scale(t)));                                     // distance at time t of the light that reaches us today
export const turn = () => (OM / (2 * OL)) ** (1 / 3);                                                          // scale at which slowing down turned into speeding up
export const FAR = { name: 'MoM-z14', z: 14.44 }, FOG = { z: 1090 }, ALPHA = 121.567, HYDROGEN = [656.3, 486.1, 434.0];
// Supernovae of type Ia: name, speed (km/s, relative to the background radiation), distance (Mpc). A selection from table 6 of Freedman and others 2001.
export const SUPERNOVAE = [['1990O', 9065, 134.7], ['1990T', 12012, 158.9], ['1990af', 15055, 198.6], ['1991S', 16687, 238.9], ['1991U', 9801, 117.1], ['1991ag', 4124, 56.0], ['1992J', 13707, 183.9], ['1992P', 7880, 121.5], ['1992ag', 7765, 102.1], ['1992al', 4227, 58.0], ['1992bc', 5935, 88.6], ['1992bo', 5434, 77.9]];
export const slope = pts => pts.reduce((a, [x, y]) => a + x * y, 0) / pts.reduce((a, [x]) => a + x * x, 0);   // straight line through zero, least squares
export const hot = z => TODAY * (1 + z);
