// galaxies: how fast things go round a galaxy, and what mass that needs. Pure; no drawing.
//   inside(v, r)                        mass inside a circular orbit from the speed: M = v^2 r / G (exact for a sphere)
//   ball(M, R)                          { mass(r), speed(r) } of a uniform ball: the simplest mass that is spread out
//   disc(M, a)                          speed(r) in a thin disc whose brightness falls as exp(-r/a) (Freeman 1970)
//   halo(rho, rc)                       { mass(r), speed(r) } of a round halo with a soft core, density rho / (1 + (r/rc)^2)
//   NGC3198                             measured speeds of one galaxy [r, v, error] and a model of its visible and dark matter
// Units: kpc, km/s and solar masses, G = 4.30092e-6. In ball and inside any consistent units do if G is given.
export const G = 4.30092e-6, KLY = 3.26156, MYR = 977.79;   // KLY: thousand light years in a kpc; MYR: one kpc per km/s in millions of years
export const inside = (v, r, g = G) => (v * v * r) / g;
export const ball = (M, R, g = G) => { const mass = r => M * Math.min(1, (r / R) ** 3); return { mass, speed: r => (r > 0 ? Math.sqrt((g * mass(r)) / r) : 0) }; };
// Modified Bessel functions, polynomial fits (Abramowitz and Stegun 9.8), relative error below 2e-6.
const poly = (c, x) => c.reduceRight((s, a) => s * x + a, 0);
const I0 = x => (x < 3.75 ? poly([1, 3.5156229, 3.0899424, 1.2067492, 0.2659732, 0.0360768, 0.0045813], (x / 3.75) ** 2) : (Math.exp(x) / Math.sqrt(x)) * poly([0.39894228, 0.01328592, 0.00225319, -0.00157565, 0.00916281, -0.02057706, 0.02635537, -0.01647633, 0.00392377], 3.75 / x));
const I1 = x => (x < 3.75 ? x * poly([0.5, 0.87890594, 0.51498869, 0.15084934, 0.02658733, 0.00301532, 0.00032411], (x / 3.75) ** 2) : (Math.exp(x) / Math.sqrt(x)) * poly([0.39894228, -0.03988024, -0.00362018, 0.00163801, -0.01031555, 0.02282967, -0.02895312, 0.01787654, -0.00420059], 3.75 / x));
const K0 = x => (x <= 2 ? -Math.log(x / 2) * I0(x) + poly([-0.57721566, 0.4227842, 0.23069756, 0.0348859, 0.00262698, 0.0001075, 0.0000074], (x / 2) ** 2) : (Math.exp(-x) / Math.sqrt(x)) * poly([1.25331414, -0.07832358, 0.02189568, -0.01062446, 0.00587872, -0.0025154, 0.00053208], 2 / x));
const K1 = x => (x <= 2 ? Math.log(x / 2) * I1(x) + (1 / x) * poly([1, 0.15443144, -0.67278579, -0.18156897, -0.01919402, -0.00110404, -0.00004686], (x / 2) ** 2) : (Math.exp(-x) / Math.sqrt(x)) * poly([1.25331414, 0.23498619, -0.0365562, 0.01504268, -0.00780353, 0.00325614, -0.00068245], 2 / x));
export const disc = (M, a) => r => { if (r <= 0) return 0; const y = r / (2 * a); return Math.sqrt(Math.max(0, ((2 * G * M) / a) * y * y * (I0(y) * K0(y) - I1(y) * K1(y)))); };
export const halo = (rho, rc) => { const mass = r => 4 * Math.PI * rho * rc * rc * (r - rc * Math.atan(r / rc)); return { mass, speed: r => (r > 0 ? Math.sqrt((G * mass(r)) / r) : 0) }; };
// The galaxy NGC 3198. Speeds measured from hydrogen gas and corrected for the tilt: table 1 of Karukes, Salucci and Gentile 2015 (arXiv:1503.04049), mainly from Gentile et al. 2013; a selection of the rows.
const DATA = [[2, 79, 7], [4, 118, 5.6], [6, 144.2, 4.3], [8, 150.3, 4.3], [10.1, 152.1, 4.3], [12.1, 156.2, 4.3], [14.1, 161, 4.3], [18.1, 148.7, 4.3], [22.1, 148.4, 4.3], [26.1, 145.5, 4.3], [30.2, 146.5, 4.3], [34.2, 149.3, 5], [38.2, 149.3, 4.3], [42.1, 147.6, 7], [48.2, 151.9, 7.7]];
const M = { stars: 3.1e10, starsA: 3.6, gas: 1.4e10, gasA: 10, rho: 1.235e7, rc: 5.5 };
export const NGC3198 = { data: DATA, ...M, distanceMly: 45, stars_v: disc(M.stars, M.starsA), gas_v: disc(M.gas, M.gasA), dark: halo(M.rho, M.rc) };
NGC3198.visible = r => Math.hypot(NGC3198.stars_v(r), NGC3198.gas_v(r)); NGC3198.total = r => Math.hypot(NGC3198.visible(r), NGC3198.dark.speed(r));
NGC3198.visibleMass = r => { const f = (m, a) => m * (1 - (1 + r / a) * Math.exp(-r / a)); return f(M.stars, M.starsA) + f(M.gas, M.gasA); };
