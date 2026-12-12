import { BASE, label, palette, poly, r1, style, svgDoc, words } from '../../engine/core.mjs';
import { travelling } from '../../engine/physics/waves.mjs';

export const DEFAULTS = {
  ...BASE, clip: 'compare', style: 'plain', palette: 'slide', uid: 'phonon', atoms: 10, ka: Math.PI / 3,
};
export const CLIPS = {
  compare: { clip: 'compare' },
  longitudinal: { clip: 'longitudinal' },
  transverse: { clip: 'transverse' },
};

const captions = {
  en: {
    title: 'Longitudinal and transverse phonons',
    subtitle: 'Atomic displacement and the direction of propagation',
    longitudinal: 'Longitudinal  ·  displacement ∥ k',
    transverse: 'Transverse  ·  displacement ⟂ k',
    key: 'Faint circles show equilibrium sites. Motion is slowed and exaggerated.',
  },
  fi: {
    title: 'Pitkittäiset ja poikittaiset fononit',
    subtitle: 'Atomien siirtymä ja aallon etenemissuunta',
    longitudinal: 'Pitkittäinen  ·  siirtymä ∥ k',
    transverse: 'Poikittainen  ·  siirtymä ⟂ k',
    key: 'Himmeät ympyrät näyttävät tasapainoasemat. Liike on hidastettu ja liioiteltu.',
  },
};

// Nearest-neighbor harmonic model in lattice units (a = 1).
// sqrt(K/M) is set to 1.2 in screen-time units for both effective polarizations.
function wave(ka) {
  const k = Number.isFinite(ka) ? Math.min(Math.PI, Math.max(Math.PI / 6, ka)) : DEFAULTS.ka;
  return { k, w: 2.4 * Math.sin(k / 2) };
}

export function duration(opts = {}) {
  return 2 * Math.PI / wave(opts.ka ?? DEFAULTS.ka).w;
}

function arrow(from, to, color, scale) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  if (length < 2 * scale) return '';
  const ux = dx / length, uy = dy / length, head = Math.min(14 * scale, length * 0.6);
  const base = [to[0] - head * ux, to[1] - head * uy];
  const tip = [to, [base[0] + head * uy / 2, base[1] - head * ux / 2],
    [base[0] - head * uy / 2, base[1] + head * ux / 2]];
  return '<path d="' + poly([from, base]) + '" stroke="' + color + '" stroke-width="' + r1(4 * scale) +
    '" stroke-linecap="round"/><path d="' + poly(tip) + 'Z" fill="' + color + '"/>';
}

function spring(from, to, scale, color) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
  const ux = dx / length, uy = dy / length;
  const lead = Math.min(length / 5, 23 * scale);
  const coil = Array.from({ length: 49 }, (_, i) => {
    const u = i / 48, along = lead + u * (length - 2 * lead);
    const across = 8 * scale * Math.sin(12 * Math.PI * u);
    return [from[0] + ux * along - uy * across, from[1] + uy * along + ux * across];
  });
  return '<path d="' + poly([from, ...coil, to]) + '" fill="none" stroke="' + color +
    '" stroke-opacity=".65" stroke-width="' + r1(3 * scale) + '"/>';
}

export function frame(opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const n = Math.round(Number.isFinite(o.atoms) ? Math.min(12, Math.max(7, o.atoms)) : DEFAULTS.atoms);
  const P = palette(o.palette), st = style(o), T = captions[o.lang] || captions.en;
  const scale = Math.min(o.width / 1920, o.height / 1080);
  const x = (o.width - 1440 * scale) / 2, spacing = 1440 * scale / (n - 1);
  const polarizations = o.clip === 'longitudinal' || o.clip === 'transverse' ? [o.clip] : ['longitudinal', 'transverse'];
  const gradient = String(o.uid).replace(/[^a-zA-Z0-9_-]/g, '') + '-atom';
  const body = ['<defs><radialGradient id="' + gradient + '" cx="32%" cy="27%" r="74%">' +
    '<stop stop-color="' + P.ground + '"/><stop offset=".44" stop-color="' + P.accent +
    '"/><stop offset="1" stop-color="' + P.ink + '"/></radialGradient></defs>'];
  const mode = wave(o.ka);
  const amplitude = Math.min(0.23 * spacing, 48 * scale);
  const displacements = Array.from({ length: n }, (_, i) => travelling({ ...mode, A: amplitude }, i, o.t));
  const radius = 19 * scale;

  for (const [row, polarization] of polarizations.entries()) {
    const longitudinal = polarization === 'longitudinal';
    const y = o.height * (polarizations.length === 1 ? .55 : .41 + row * .38);
    const sites = displacements.map((_, i) => [x + i * spacing, y]);
    const atoms = sites.map(([sx, sy], i) => longitudinal ? [sx + displacements[i], sy] : [sx, sy - displacements[i]]);
    body.push('<g data-polarization="' + polarization + '">');
    if (polarizations.length > 1) body.push(label(P, o, x, y - 123 * scale, T[polarization], 36, P.ink));
    const guideY = y - 118 * scale, guideX = x + 1440 * scale;
    body.push(arrow([guideX - 153 * scale, guideY], [guideX - 20 * scale, guideY], P.main, scale));
    body.push(label(P, o, guideX, guideY + 10 * scale, 'k', 34, P.main));
    for (const [sx, sy] of sites) {
      body.push('<circle cx="' + r1(sx) + '" cy="' + r1(sy) + '" r="' + r1(radius) +
        '" fill="none" stroke="' + P.ink + '" stroke-opacity=".3" stroke-width="' + r1(4 * scale) + '"/>');
    }
    for (let i = 1; i < atoms.length; i++) body.push(spring(atoms[i - 1], atoms[i], scale, P.ink));
    for (const [i, [ax, ay]] of atoms.entries()) {
      if (st.glow) body.push('<circle cx="' + r1(ax) + '" cy="' + r1(ay) + '" r="' + r1(2 * radius) +
        '" fill="' + P.accent + '" opacity=".16"/>');
      body.push('<circle data-atom="' + i + '" cx="' + r1(ax) + '" cy="' + r1(ay) + '" r="' + r1(radius) +
        '" fill="url(#' + gradient + ')" stroke="' + P.ink + '" stroke-width="' + r1(1.6 * scale) + '"/>');
      const offset = longitudinal ? [0, -57 * scale] : [34 * scale, 0];
      body.push(arrow([sites[i][0] + offset[0], y + offset[1]], [ax + offset[0], ay + offset[1]], P.accent, scale));
    }
    body.push('</g>');
  }

  const title = polarizations.length === 1 ? T[polarizations[0]] : T.title;
  body.push(words(P, o, o.labels || [title, T.subtitle]));
  body.push(label(P, o, x, o.height * .95, T.key, 29, P.ink));
  return {
    svg: svgDoc(P, o, body.join(''), title),
    counts: { atoms: n * polarizations.length, rows: polarizations.length },
    box: [0, 0, o.width, o.height],
    dur: duration(o),
  };
}
