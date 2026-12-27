// physics/elsewhere: the numbers behind the clips "the same mathematics elsewhere". Everyday questions, pure functions.
export const left = (start, hours, half) => start * 0.5 ** (hours / half);                                    // what remains after a number of hours
export const COFFEE = { start: 180, half: 4, fast: 2, slow: 8, at: 16, bed: 23 };                             // mg in two cups, half-life in hours (EFSA 2015), clock times
export const bits = n => Math.log10(n) / Math.log10(2), questions = n => Math.ceil(bits(n) - 1e-9);           // how many times n can be halved until one is left
export const TICKET = { all: 300, drop: 20, cost: 2, survey: [[2, 262], [5, 196], [8, 141], [11, 83], [14, 19]] };   // buyers = all - drop * price (invented survey)
export const buyers = p => Math.max(0, TICKET.all - TICKET.drop * p), income = p => p * buyers(p), marginal = p => TICKET.all - 2 * TICKET.drop * p, profit = p => (p - TICKET.cost) * buyers(p);
export const BEST = TICKET.all / (2 * TICKET.drop), BEST_PROFIT = BEST + TICKET.cost / 2;
export const RAIN = [0, 1, 4, 9, 12, 7, 3, 1, 0], HALF = 0.5;                                                 // mm/h at every half hour (invented)
export const rainAt = t => { const u = Math.max(0, Math.min(RAIN.length - 1, t / HALF)), i = Math.min(RAIN.length - 2, Math.floor(u)); return RAIN[i] + (u - i) * (RAIN[i + 1] - RAIN[i]); };
export const fallen = t => { let sum = 0; const end = Math.max(0, Math.min(t, HALF * (RAIN.length - 1))), n = Math.floor(end / HALF + 1e-9); for (let i = 0; i < n; i++) sum += (HALF * (RAIN[i] + RAIN[i + 1])) / 2; const a = n * HALF; return sum + ((end - a) * (rainAt(a) + rainAt(end))) / 2; };
// Length of the day in hours, from sunrise to sunset (upper edge of the Sun, refraction included). n: day of the year 2027, 1 = 1 January.
const RAD = Math.PI / 180; export function dayLength(n, lat) { const d = 9862 + n - 1, g = (357.528 + 0.9856003 * d) * RAD, l = (280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, sd = Math.sin(23.44 * RAD) * Math.sin(l), cd = Math.sqrt(1 - sd * sd), c = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * sd) / (Math.cos(lat * RAD) * cd); return (2 * Math.acos(Math.max(-1, Math.min(1, c)))) / RAD / 15; }
// A field as a fan of triangles from its first corner. cross: z component of the product of two vectors in the plane.
export const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
export const FIELD = [[10, 10], [60, 0], [80, 40], [45, 70], [5, 50]], DENT = [[10, 10], [60, 0], [80, 40], [40, 16], [5, 50]];   // corners in metres (invented)
export const fan = pts => { const [o, ...r] = pts, v = r.map(p => [p[0] - o[0], p[1] - o[1]]); return v.slice(1).map((b, i) => cross(v[i], b) / 2); };
export const areaOf = pts => fan(pts).reduce((a, b) => a + b, 0);
