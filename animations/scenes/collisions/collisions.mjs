import { palette, svgDoc, words, label } from '../../engine/core.mjs';
import { ballDefs, ball, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { collisionState } from '../../engine/physics/mechanics.mjs';

export const DEFAULTS = {
  clip: 'compare', t: 0, style: 'plain', palette: 'bench', font: 'Kolumbus',
  text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'collision',
};
export const CLIPS = { compare: { clip: 'compare' } };
export function duration() { return 9; }

const TXT = {
  en: {
    title: ['Elastic and inelastic collisions', 'Each ball has a mass of 1 kg. What stays the same?'],
    rows: ['Elastic', 'Perfectly inelastic'], p: 'Total momentum', energy: 'Kinetic energy',
    result: 'The balls stick together. 1 J becomes internal energy.',
  },
  fi: {
    title: ['Kimmoisa ja kimmoton törmäys', 'Kummankin pallon massa on 1 kg. Mikä säilyy?'],
    rows: ['Kimmoisa', 'Täysin kimmoton'], p: 'Kokonaisliikemäärä', energy: 'Liike-energia',
    result: 'Pallot tarttuvat yhteen. Sisäenergia kasvaa 1 J.',
  },
};

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920;
  const T = TXT[o.lang] || TXT.en, t = o.t % duration();
  const elapsed = Math.max(-2, Math.min(2, t - 3.6));
  const rows = [1, 0].map(e => collisionState(elapsed, 1, 2, 1, 0, e));
  // Hide only the reset. Keep the question visible between trials.
  const opacity = Math.max(0, Math.min(1, (t - 0.1) * 2, (8.9 - t) * 2));
  const body = [ballDefs([ATOM_RED, ATOM_BLUE]), '<g opacity="' + opacity + '">'];
  const write = (x, y, s, size, color) => body.push(label(P, o, x * k, y * k, s, size, color));
  rows.forEach(({ x, v, momentum, kinetic }, i) => {
    const y = 365 + i * 340;
    write(120, y - 78, T.rows[i], 44, P.ink);
    body.push(`<path d="M${120*k} ${(y+44)*k}H${1800*k}" stroke="${P.ink}" stroke-opacity=".5" stroke-width="${3*k}"/>`);
    [ATOM_RED, ATOM_BLUE].forEach((color, j) => {
      const cx = 960 + (j ? 44 : -44) + 140 * x[j];
      body.push(ball(cx * k, y * k, 44 * k, color));
      write(cx + (j ? 61 : -192), y + 12, v[j] + ' m/s', 38, color);
    });
    write(350, y + 122, T.p + ' = ' + momentum + ' kg m/s', 39, P.accent);
    write(1080, y + 122, T.energy + ' = ' + kinetic + ' J', 39, kinetic < 2 ? P.extra : P.accent);
  });
  if (elapsed >= 0) write(350, 964, T.result, 40, P.ink);
  body.push('</g>', words(P, o, o.labels || T.title));
  return { svg: svgDoc(P, o, body.join(''), o.clip), counts: { rows }, box: [0, 0, o.width, o.height], dur: duration() };
}
