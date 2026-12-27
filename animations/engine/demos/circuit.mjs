// Demo of engine/circuit.mjs: every part in both looks, and three working circuits. Not a published scene.
//   node animations/engine/export-frames.mjs animations/engine/demos/circuit.mjs --clips parts,parallel,charging --palette bench --style plain --lang fi --fps 25 --out DIR
import { palette, words, svgDoc, anchoredLabel, BASE, clamp01 } from '../core.mjs';
import { plot, curve } from '../plot.mjs';
import { circuit, drawCircuit, drawPart, TYPES, PICTURES } from '../circuit.mjs';
import { at } from '../physics/circuits.mjs';

const TXT = {
  en: { parts: ['Circuit parts', 'Symbol above, picture below'], parallel: ['Two lamps in parallel', 'The marks move faster where the current is larger'], charging: ['A capacitor is charged', 'The current fades as the voltage grows'], names: { battery: 'battery', resistor: 'resistor', lamp: 'lamp', switch: 'switch', fuse: 'fuse', capacitor: 'capacitor', diode: 'diode', led: 'LED', ammeter: 'ammeter', voltmeter: 'voltmeter', generator: 'generator', motor: 'motor', coil: 'coil', rheostat: 'variable resistor' }, time: 'time (s)', volt: 'capacitor voltage (V)' },
  fi: { parts: ['Virtapiirin osat', 'Ylhäällä piirrosmerkki, alhaalla kuva'], parallel: ['Kaksi lamppua rinnan', 'Merkit liikkuvat nopeammin siellä, missä virta on suurempi'], charging: ['Kondensaattori latautuu', 'Virta hiipuu, kun jännite kasvaa'], names: { battery: 'paristo', resistor: 'vastus', lamp: 'lamppu', switch: 'kytkin', fuse: 'sulake', capacitor: 'kondensaattori', diode: 'diodi', led: 'LED', ammeter: 'virtamittari', voltmeter: 'jännitemittari', generator: 'generaattori', motor: 'moottori', coil: 'käämi', rheostat: 'säätövastus' }, time: 'aika (s)', volt: 'kondensaattorin jännite (V)' },
};
export const CLIPS = { parts: { clip: 'parts' }, parallel: { clip: 'parallel' }, charging: { clip: 'charging' } };
export const duration = () => 8;

// One description, two looks.
const LAMPS = circuit({
  parts: [
    { id: 'B', type: 'battery', from: [0, 4], to: [0, 0], emf: 6, label: '6 V', side: -1 },
    { id: 'S', type: 'switch', from: [0, 0], to: [2, 0], closed: true },
    { id: 'A', type: 'ammeter', from: [2, 0], to: [4, 0] },
    { id: 'L1', type: 'lamp', from: [4, 0], to: [4, 4], R: 12, full: 3, label: '12 Ω' },
    { id: 'L2', type: 'lamp', from: [6.4, 0], to: [6.4, 4], R: 24, full: 3, label: '24 Ω' }],
  wires: [[[4, 0], [6.4, 0]], [[0, 4], [4, 4], [6.4, 4]]],
});
const RC = circuit({
  parts: [
    { id: 'B', type: 'battery', from: [0, 4], to: [0, 0], emf: 9, label: '9 V', side: -1 }, { id: 'R', type: 'resistor', from: [0, 0], to: [4, 0], R: 1000, label: '1 kΩ' },
    { id: 'C', type: 'capacitor', from: [4, 0], to: [4, 4], C: 0.0015, full: 9, label: '1500 µF' }],
  wires: [[[4, 4], [0, 4]]],
});
const CHARGE = RC.transient({ tEnd: 8, dt: 0.02 });

export function frame(opts = {}) {
  const o = { ...BASE, clip: 'parts', palette: 'bench', style: 'plain', ...opts }, P = palette(o.palette), k = o.width / 1920, T = TXT[o.lang] || TXT.en, t = ((o.t % 8) + 8) % 8, out = [], num = (x, n) => x.toFixed(n).replace('.', o.lang === 'fi' ? ',' : '.');
  let counts = {};
  if (o.clip === 'parts') {
    TYPES.forEach((type, i) => {
      const x = (200 + (i % 7) * 254) * k, y = (330 + Math.floor(i / 7) * 390) * k, v = { k, on: 0.85, closed: false, charge: 0.8, R: 4700, color: 'red' };
      out.push(drawPart(P, o, type, { x, y, ...v }), anchoredLabel(P, o, x, y + 270 * k, T.names[type], 30, P.ink, 'middle'));
      if (PICTURES.includes(type)) out.push(drawPart(P, o, type, { x, y: y + (['lamp', 'led'].includes(type) ? 190 : 160) * k, look: 'picture', ...v }));
    });
    counts = { parts: TYPES.length };
  } else if (o.clip === 'parallel') {
    const sol = LAMPS.solve(), q = Object.fromEntries(Object.entries(sol.I).map(([id, I]) => [id, I * t]));
    [['symbol', 200], ['picture', 1130]].forEach(([look, x]) => {
      const d = drawCircuit(P, o, LAMPS, { at: [x * k, 400 * k], unit: 96, k, look, sol, q, marks: { scale: 260 }, reading: (p, s) => num(s.I[p.id], 2) + ' A' }); out.push(d.svg); counts = d.counts;
    });
  } else {
    const s = at(CHARGE, t), d = drawCircuit(P, o, RC, { at: [260 * k, 400 * k], unit: 125, k, sol: s, q: s.q, marks: { scale: 30000 }, wires: 'potential' }), g = plot(P, o, { x: 1080 * k, y: 420 * k, w: 680 * k, h: 400 * k, xlim: [0, 8], ylim: [0, 10], xlabel: T.time, ylabel: T.volt, k, ticks: { x: [[0, '0'], [4, '4'], [8, '8']], y: [[0, '0'], [9, '9']] } });
    const pts = CHARGE.rows.filter(r => r.t <= t).map(r => [r.t, r.uc.C]), m = g.tf([t, s.uc.C]);
    out.push(d.svg, g.axes, pts.length > 1 ? curve(pts, g.tf, P.main, 5, k) : '', '<circle cx="' + m[0].toFixed(1) + '" cy="' + m[1].toFixed(1) + '" r="' + 11 * k + '" fill="' + P.extra + '"/>'); counts = d.counts;
  }
  const op = o.clip === 'parts' ? 1 : clamp01(Math.min(t * 3, (8 - t) * 3));
  return { svg: svgDoc(P, o, '<g opacity="' + Math.round(op * 100) / 100 + '">' + out.join('') + '</g>' + words(P, o, T[o.clip]), o.clip), counts, box: [0, 0, o.width, o.height], dur: 8 };
}
