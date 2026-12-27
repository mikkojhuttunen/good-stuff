// turbines: power of falling water and of moving air. Pure; no drawing. SI units.
//   water({ Q, h, eta })        eta rho g Q h, watts;  flowFor(P, h, eta) the flow that gives P
//   wind(v, A)                  power of the air that passes the area A: rho A v^3 / 2;  mass(v, A) kilograms in a second
//   turbine(v, T)               power of a wind turbine: nothing below cut-in and above cut-out, cp of the wind up to the rating
//   betz(x)                     share of the power of the wind taken when the air leaves with x times its speed: (1 + x)(1 - x^2) / 2, at most 16/27
//   week({ hours })             an invented week of wind at the hub, m/s
//   IMATRA, TAINIONKOSKI, V150, PIIPARINMAKI   public figures, sources in the README of the scene `water-wind`
export const G = 9.81, WATER = 1000, AIR = 1.225, ETA = 0.906;   // ETA: Imatra gives 192 MW with 900 m3/s; the same number fits Tainionkoski
export const water = ({ Q, h, eta = ETA }) => eta * WATER * G * Q * h, flowFor = (P, h, eta = ETA) => P / (eta * WATER * G * h);
export const wind = (v, A) => 0.5 * AIR * A * v ** 3, mass = (v, A) => AIR * A * v;
export const V150 = { A: Math.PI * 75 ** 2, rated: 5.6e6, cp: 0.42, cutIn: 3, cutOut: 25 };
export const turbine = (v, T = V150) => (v < T.cutIn || v > T.cutOut ? 0 : Math.min(T.rated, T.cp * wind(v, T.A)));
export const ratedSpeed = (T = V150) => Math.cbrt(T.rated / (0.5 * AIR * T.A * T.cp));
export const betz = x => ((1 + x) * (1 - x * x)) / 2;
export const IMATRA = { P: 192e6, h: 24 }, TAINIONKOSKI = { P: 62e6, h: 7.8 }, PIIPARINMAKI = { P: 211.4e6, year: 700e9 };
export const SAND = { mass: 2e6, E: 100 * 3.6e9, P: 1e6, c: 980 }, perTonne = S => S.E / (S.mass / 1000) / 3.6e6, warming = S => S.E / (S.mass * S.c);   // the sand store of Pornainen: kWh in a tonne, mean rise of temperature; c of soapstone
export const BOILERS = 3e9;   // electric boilers of Finnish district heating, winter 2026 to 2027
export const week = h => Math.max(0, 7.6 + 3.1 * Math.sin((2 * Math.PI * h) / 91 + 0.6) + 2.2 * Math.sin((2 * Math.PI * h) / 37 + 2) + 0.9 * Math.sin((2 * Math.PI * h) / 13));
