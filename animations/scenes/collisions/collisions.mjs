import { withSteps } from '../../engine/core.mjs';
import { captions } from './text.mjs';
import { palette, svgDoc, words, label } from '../../engine/core.mjs';
import { ballDefs, ball, ATOM_RED, ATOM_BLUE } from '../../engine/atoms.mjs';
import { collisionState } from '../../engine/physics/mechanics.mjs';

export const DEFAULTS = {
  clip: 'compare', t: 0, style: 'plain', palette: 'bench', font: 'Kolumbus',
  text: true, lang: 'en', labels: null, transparent: false, width: 1920, height: 1080, uid: 'collision',
};
export const CLIPS = {
  compare: { clip: 'compare' },
  mass2: { clip: 'mass2', ratio: 2 },
  mass10: { clip: 'mass10', ratio: 10 },
  mass100: { clip: 'mass100', ratio: 100 },
};
const trial = 9;
export function duration(o = {}) { return CLIPS[o.clip]?.ratio ? 2 * trial : trial; }

const TXT = {
  en: {
    title: ['Elastic and inelastic collisions', 'Each ball has a mass of 1 kg. What stays the same?'],
    masses: (a, b) => `Red ${a} kg, blue ${b} kg`,
    rows: ['Elastic', 'Perfectly inelastic'], p: 'Total momentum', energy: 'Kinetic energy',
    result: loss => `The balls stick together. ${loss} J becomes internal energy.`,
  },
  fi: {
    title: ['Kimmoisa ja kimmoton törmäys', 'Kummankin pallon massa on 1 kg. Mikä säilyy?'],
    masses: (a, b) => `Punainen ${a} kg, sininen ${b} kg`,
    rows: ['Kimmoisa', 'Täysin kimmoton'], p: 'Kokonaisliikemäärä', energy: 'Liike-energia',
    result: loss => `Pallot tarttuvat yhteen. Sisäenergia kasvaa ${loss} J.`,
  },
};

function drawFrame(opts = {}) {
  const o = { ...DEFAULTS, ...opts }, P = palette(o.palette), k = o.width / 1920;
  const T = TXT[o.lang] || TXT.en, time = o.t % duration(o), t = time % trial;
  const ratio = CLIPS[o.clip]?.ratio || 1;
  const [a, b] = time < trial ? [1, ratio] : [ratio, 1];
  const fmt = n => Number(n.toFixed(2)).toString().replace('.', o.lang === 'fi' ? ',' : '.');
  // Reserve room on the right for the light target moving at almost 4 m/s.
  const [origin, scale] = ratio === 1 ? [960, 140] : [800, 90];
  const elapsed = Math.max(-2, Math.min(2, time - (time < trial ? 3.6 : trial + 3.6)));
  const rows = [1, 0].map(e => collisionState(elapsed, a, 2, b, 0, e));
  // Hide only the reset. Keep the title visible between trials.
  const opacity = o.caption ? 1 : Math.max(0, Math.min(1, (t - 0.1) * 2, (8.9 - t) * 2));
  const body = [ballDefs([ATOM_RED, ATOM_BLUE]), '<g opacity="' + opacity + '">'];
  const write = (x, y, s, size, color) => body.push(label(P, o, x * k, y * k, s, size, color));
  if (ratio !== 1 && !o.labels) write(120, 190, T.masses(a, b), 36, P.ink);
  rows.forEach(({ x, v, momentum, kinetic }, i) => {
    const y = 365 + i * 340;
    write(120, y - 78, T.rows[i], 44, P.ink);
    body.push(`<path d="M${120*k} ${(y+44)*k}H${1800*k}" stroke="${P.ink}" stroke-opacity=".5" stroke-width="${3*k}"/>`);
    [ATOM_RED, ATOM_BLUE].forEach((color, j) => {
      const cx = origin + (j ? 44 : -44) + scale * x[j];
      body.push(ball(cx * k, y * k, 44 * k, color));
      write(cx + (j ? 61 : ratio === 1 ? -192 : -251), y + 12, fmt(v[j]) + ' m/s', 38, color);
    });
    write(350, y + 122, T.p + ' = ' + fmt(momentum) + ' kg m/s', 39, P.accent);
    write(1080, y + 122, T.energy + ' = ' + fmt(kinetic) + ' J', 39, i === 1 && elapsed >= 0 ? P.extra : P.accent);
  });
  if (elapsed >= 0) {
    const loss = fmt(rows[0].kinetic - rows[1].kinetic);
    write(350, 964, T.result(loss), 40, P.ink);
  }
  body.push('</g>', words(P, o, o.labels || (ratio === 1 ? T.title : [T.title[0]])));
  return { svg: svgDoc(P, o, body.join(''), o.clip), counts: { rows }, box: [0, 0, o.width, o.height], dur: duration(o) };
}

// Teaching moments in seconds on each preset timeline.
export const keys = {
  'compare': [1.6, 3.6, 4.2, 5.6],
  'mass2': [1.6, 3.6, 5.6, 10.6, 12.6, 14.6],
  'mass10': [1.6, 3.6, 5.6, 10.6, 12.6, 14.6],
  'mass100': [1.6, 3.6, 5.6, 10.6, 12.6, 14.6],
};
export const { frame, keyCount } = withSteps(drawFrame, CLIPS, keys, captions);
