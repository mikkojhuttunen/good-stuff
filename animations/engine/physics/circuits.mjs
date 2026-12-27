// circuits: direct-current circuits, solved from a list of parts. Pure; no drawing.
//   solve(parts, state)              node voltages, currents, powers
//   transient(parts, { tEnd, dt })   capacitors charging, fuses blowing; read with at(sol, t)
//   netFlows(points, segs, inject)   how a current spreads in the wires of one node
//   resistorBands(ohms)              colours of a four-band resistor
// A part is { id, type, a, b, ... }: a and b are node names, and a positive current runs through the part from a to b.
//   battery   emf (V, number or function of t), r (internal, ohm). a is the minus pole, b the plus pole.
//   resistor, lamp   R (ohm). A lamp keeps a constant R (a real filament does not).
//   switch    closed. fuse: limit (A), blown. ammeter: ideal. voltmeter: ideal, no current.
//   capacitor C (F), u0 (V, plate a over plate b). diode, led: Vf (V), r (ohm): off below Vf, then a straight line.
// Every other type is a plain conductor. Node voltages are measured from the minus pole of the first battery.

const TINY = 1e-9, GMIN = 1e-13;
export const DEFAULTS = { diode: { Vf: 0.7, r: 1 }, led: { Vf: 2, r: 5 } };

export function linsolve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    if (Math.abs(M[p][c]) < 1e-15) throw new Error('circuit has no unique solution (a battery without resistance is short-circuited?)');
    [M[c], M[p]] = [M[p], M[c]];
    for (let i = c + 1; i < n; i++) { const f = M[i][c] / M[c][c]; if (f) for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j]; }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
}

// state: { uc: { id: voltage }, blown: { id: true }, t }.
export function solve(parts, { uc = {}, blown = {}, t = 0 } = {}) {
  const names = [...new Set(parts.flatMap(p => [p.a, p.b]))], ref = (parts.find(p => p.type === 'battery') || parts[0]).a;
  const nodes = names.filter(n => n !== ref), at = new Map(nodes.map((n, i) => [n, i])), N = nodes.length, on = {};
  // Each part gives one equation: Va - Vb - r I = e, or I = 0 when it is open.
  const law = p => {
    const d = { ...DEFAULTS[p.type], ...p };
    switch (p.type) {
      case 'battery': return { r: d.r || 0, e: -(typeof d.emf === 'function' ? d.emf(t) : d.emf) };
      case 'resistor': case 'lamp': if (!(d.R > 0)) throw new RangeError(p.id + ': R must be positive'); return { r: d.R, e: 0 };
      case 'capacitor': return { r: 0, e: uc[p.id] ?? p.u0 ?? 0 };
      case 'switch': return p.closed ? { r: TINY, e: 0 } : null;
      case 'fuse': return p.blown || blown[p.id] ? null : { r: TINY, e: 0 };
      case 'voltmeter': return null;
      case 'diode': case 'led': return on[p.id] ? { r: d.r, e: d.Vf } : null;
      default: return { r: TINY, e: 0 };
    }
  };
  for (let round = 0; round < 60; round++) {
    const n = N + parts.length, A = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0);
    for (let i = 0; i < N; i++) A[i][i] = -GMIN;
    parts.forEach((p, k) => {
      const c = N + k, i = at.get(p.a), j = at.get(p.b), l = law(p);
      if (i !== undefined) A[i][c] -= 1; if (j !== undefined) A[j][c] += 1;
      if (!l) { A[c][c] = 1; return; }
      if (i !== undefined) A[c][i] += 1; if (j !== undefined) A[c][j] -= 1;
      A[c][c] -= l.r; b[c] = l.e;
    });
    const x = linsolve(A, b), V = { [ref]: 0 }, I = {}, U = {}, W = {};
    nodes.forEach((m, i) => { V[m] = x[i]; });
    parts.forEach((p, k) => { I[p.id] = x[N + k]; U[p.id] = V[p.a] - V[p.b]; W[p.id] = U[p.id] * I[p.id]; });
    // Diodes: switch the one that breaks its rule and solve again.
    const bad = parts.find(p => (p.type === 'diode' || p.type === 'led') && (on[p.id] ? I[p.id] < -1e-12 : U[p.id] > ({ ...DEFAULTS[p.type], ...p }).Vf + 1e-9));
    if (!bad) return { V, I, U, P: W };
    on[bad.id] = !on[bad.id];
  }
  throw new Error('diodes did not settle');
}

// Step the capacitor voltages with RK4. q is the charge that has passed through each part, for moving marks.
export function transient(parts, { tEnd, dt = tEnd / 1000 } = {}) {
  const caps = parts.filter(p => p.type === 'capacitor'), fuses = parts.filter(p => p.type === 'fuse'), blown = {};
  const n = Math.round(tEnd / dt), h = tEnd / n, ids = parts.map(p => p.id), rows = [];
  let u = caps.map(c => c.u0 || 0), q = ids.map(() => 0);
  const run = (v, t) => solve(parts, { uc: Object.fromEntries(caps.map((c, i) => [c.id, v[i]])), blown, t });
  const rate = (v, t) => { const s = run(v, t); return caps.map(c => s.I[c.id] / c.C); }, plus = (v, k, f) => v.map((x, i) => x + f * k[i]);
  let last = null;
  for (let i = 0; i <= n; i++) {
    const t = i * h; let s = run(u, t), hit = fuses.find(f => !blown[f.id] && Math.abs(s.I[f.id]) > f.limit);
    while (hit) { blown[hit.id] = true; s = run(u, t); hit = fuses.find(f => !blown[f.id] && Math.abs(s.I[f.id]) > f.limit); }
    if (last) q = q.map((x, j) => x + h * (s.I[ids[j]] + last.I[ids[j]]) / 2);
    rows.push({ t, ...s, uc: Object.fromEntries(caps.map((c, j) => [c.id, u[j]])), q: Object.fromEntries(ids.map((id, j) => [id, q[j]])), blown: { ...blown } });
    last = s;
    if (caps.length && i < n) { const a = rate(u, t), b = rate(plus(u, a, h / 2), t + h / 2), c = rate(plus(u, b, h / 2), t + h / 2), d = rate(plus(u, c, h), t + h); u = u.map((x, j) => x + h * (a[j] + 2 * b[j] + 2 * c[j] + d[j]) / 6); }
  }
  return { h, tEnd, rows };
}
export function at(sol, t) {
  const f = Math.max(0, Math.min(sol.rows.length - 1, t / sol.h)), i = Math.min(sol.rows.length - 2, Math.floor(f)), w = f - i, A = sol.rows[i], B = sol.rows[i + 1];
  const mixed = (x, y) => Object.fromEntries(Object.keys(x).map(k => [k, x[k] + (y[k] - x[k]) * w]));
  return { t, ...Object.fromEntries(['V', 'I', 'U', 'P', 'uc', 'q'].map(k => [k, mixed(A[k], B[k])])), blown: (w < 1 ? A : B).blown };
}

// Currents in the wires of one node. segs: [i, j] pairs of point numbers; inject[i]: current that parts feed into point i.
// The wires are taken as equal small resistances, so Kirchhoff's current law holds at every point. Result: current i -> j.
export function netFlows(count, segs, inject) {
  const parent = Array.from({ length: count }, (_, i) => i), find = i => (parent[i] === i ? i : (parent[i] = find(parent[i]))); segs.forEach(([i, j]) => { parent[find(i)] = find(j); });
  const A = Array.from({ length: count }, () => Array(count).fill(0)), b = inject.slice();
  segs.forEach(([i, j]) => { A[i][i]++; A[j][j]++; A[i][j]--; A[j][i]--; });
  for (let i = 0; i < count; i++) if (find(i) === i) { A[i] = A[i].map((_, j) => (j === i ? 1 : 0)); b[i] = 0; }
  const x = linsolve(A, b); return segs.map(([i, j]) => x[i] - x[j]);
}

// Four-band colour code: two digits, multiplier, tolerance (5 %, gold).
const BANDS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
export function resistorBands(ohms) {
  if (!(ohms >= 0.1 && ohms < 99.5e9)) throw new RangeError('resistor outside the colour code: ' + ohms);
  let e = Math.floor(Math.log10(ohms) + 1e-9) - 1, d = Math.round(ohms / 10 ** e); if (d === 100) { d = 10; e++; }
  return [BANDS[Math.floor(d / 10)], BANDS[d % 10], e === -1 ? 'gold' : e === -2 ? 'silver' : BANDS[e], 'gold'];
}
