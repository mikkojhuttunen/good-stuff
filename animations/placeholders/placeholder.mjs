// Frozen stick-figure PLACEHOLDERS for slides and videos. They mark where an animated character will go.
// Original, deliberately plain drawings (straight lines and circles); not the animation engine and not its artwork.
// Units: origin at the feet, y up. A standing "stickman" is 2.5 units tall, a "miniman" 2.05.
// Guide: animations/instructables/stickman-characters.md

export const INK = '#24232a';
const BODY = { stickman: { leg: 1.0, torso: 0.75, neck: 0.1, head: 0.32, arm: 0.4 }, miniman: { leg: 0.72, torso: 0.6, neck: 0.08, head: 0.32, arm: 0.34 } };

// Arm angles in degrees: 0 hangs straight down, positive swings outwards. [upper, fore] per screen side; mouth: smile | open | flat | wave.
export const POSES = {
  neutral: { l: [15, 8], r: [15, 8], mouth: 'smile' },
  walk_on: { l: [15, 8], r: [15, 8], mouth: 'smile', stride: true },
  introduce: { l: [50, 95], r: [50, 95], mouth: 'smile' },
  point: { l: [15, 8], r: [100, 100], mouth: 'smile' },
  think: { l: [15, 8], r: [55, 205], mouth: 'flat' },
  wonder: { l: [15, 8], r: [35, 110], mouth: 'flat', tilt: -10 },
  predict: { l: [15, 8], r: [65, 170], mouth: 'flat' },
  surprise: { l: [75, 120], r: [75, 120], mouth: 'open' },
  confusion: { l: [30, 130], r: [30, 130], mouth: 'wave', tilt: 12 },
  satisfaction: { l: [30, 160], r: [30, 160], mouth: 'smile' },
  excitement: { l: [145, 170], r: [145, 170], mouth: 'open' },
  write: { l: [15, 8], r: [50, 95], mouth: 'smile', tool: true },
  use: { l: [15, 8], r: [50, 95], mouth: 'smile', tool: true },
};

const n = (v) => +v.toFixed(3);
const rad = (d) => (d * Math.PI) / 180;
const step = ([x, y], angle, len, sign) => [x + sign * len * Math.sin(rad(angle)), y - len * Math.cos(rad(angle))];

// Geometry of one pose: { lines: [[[x,y],...]], circles: [{c,r,fill}], box: [xmin,ymin,xmax,ymax] }.
// side: acting arm for one-handed poses ('r' or 'l'); target: [x,y] in figure units, the acting arm points at it.
export function figure(pose = 'neutral', { character = 'stickman', side = 'r', target } = {}) {
  const b = BODY[character], p = POSES[pose] || (pose === 'hold' ? POSES.neutral : null);
  if (!b || !p) throw new RangeError('unknown placeholder: ' + character + ' ' + pose);
  if (side !== 'l' && side !== 'r') throw new RangeError('side is "l" or "r"');
  const lines = [], circles = [];
  const hip = [0, b.leg], neck = [0, b.leg + b.torso], tilt = p.tilt || 0;
  const head = [b.neck * 2 * Math.sin(rad(tilt)) + b.head * Math.sin(rad(tilt)), neck[1] + b.neck + b.head];
  for (const s of [-1, 1]) lines.push([hip, [s * 0.12, hip[1]], [s * (p.stride ? 0.38 : 0.2), 0], [s * (p.stride ? 0.52 : 0.34), 0]]);
  lines.push([hip, neck, [neck[0], neck[1] + b.neck]], [[-0.21, neck[1]], [0.21, neck[1]]]);
  const flip = side === 'l' && !['introduce', 'surprise', 'confusion', 'satisfaction', 'excitement', 'neutral', 'walk_on'].includes(pose);
  for (const [name, s] of [['l', -1], ['r', 1]]) {
    const angles = p[flip ? (name === 'l' ? 'r' : 'l') : name], shoulder = [s * 0.21, neck[1]];
    let elbow = step(shoulder, angles[0], b.arm, s), hand = step(elbow, angles[1], b.arm, s);
    if (target && name === side) {
      const d = Math.hypot(target[0] - shoulder[0], target[1] - shoulder[1]) || 1;
      const u = [(target[0] - shoulder[0]) / d, (target[1] - shoulder[1]) / d];
      elbow = [shoulder[0] + u[0] * b.arm, shoulder[1] + u[1] * b.arm];
      hand = [shoulder[0] + u[0] * 2 * b.arm, shoulder[1] + u[1] * 2 * b.arm];
    }
    lines.push([shoulder, elbow, hand]);
    circles.push({ c: hand, r: 0.045 });
    if (p.tool && name === side) lines.push([hand, [hand[0] + s * 0.32, hand[1] + 0.08]]);
  }
  circles.push({ c: head, r: b.head });
  for (const s of [-1, 1]) circles.push({ c: [head[0] + s * 0.11, head[1] + 0.05], r: 0.035, fill: true });
  const mx = head[0], my = head[1] - 0.13;
  if (p.mouth === 'open') circles.push({ c: [mx, my], r: 0.065 });
  else {
    const dy = { smile: [0.03, -0.035, 0.03], flat: [0, 0, 0], wave: [-0.02, 0.025, -0.02] }[p.mouth];
    lines.push([[mx - 0.1, my + dy[0]], [mx, my + dy[1]], [mx + 0.1, my + dy[2]]]);
  }
  const pts = [...lines.flat(), ...circles.flatMap(({ c, r }) => [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]])];
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  return { lines, circles, box: [n(Math.min(...xs) - 0.05), n(Math.min(...ys) - 0.05), n(Math.max(...xs) + 0.05), n(Math.max(...ys) + 0.05)] };
}

// SVG group with the feet at pixel (x, y); height = pixels of a standing stickman. For scene frame() functions.
export function placeholderSvg({ pose = 'neutral', x, y, height, color = INK, character, side, target }) {
  const unit = height / 2.5;
  const local = target && [(target[0] - x) / unit, (y - target[1]) / unit];
  const f = figure(pose, { character, side, target: local });
  const at = ([u, v]) => n(x + u * unit) + ',' + n(y - v * unit);
  const w = n(0.04 * unit);
  return '<g data-placeholder="' + pose + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round">'
    + f.lines.map((l) => '<polyline points="' + l.map(at).join(' ') + '"/>').join('')
    + f.circles.map(({ c, r, fill }) => '<circle cx="' + at(c).split(',')[0] + '" cy="' + at(c).split(',')[1] + '" r="' + n(r * unit) + '"' + (fill ? ' fill="' + color + '"' : '') + '/>').join('')
    + '</g>';
}

// TikZ drawing with the feet at the origin; unit = cm per figure unit.
export function placeholderTikz(pose, { unit = 1.5, ...options } = {}) {
  const f = figure(pose, options), at = ([u, v]) => '(' + n(u * unit) + ',' + n(v * unit) + ')';
  return '\\begin{tikzpicture}[x=1cm,y=1cm,draw=smslotink,line width=' + n(0.4 * unit) + 'mm,line cap=round,line join=round,every path/.style={}]%\n'
    + '\\useasboundingbox ' + at(f.box.slice(0, 2)) + ' rectangle ' + at(f.box.slice(2)) + ';\n'
    + f.lines.map((l) => '\\draw ' + l.map(at).join('--') + ';\n').join('')
    + f.circles.map(({ c, r, fill }) => (fill ? '\\fill[smslotink] ' : '\\draw ') + at(c) + ' circle (' + n(r * unit) + 'cm);\n').join('')
    + '\\end{tikzpicture}';
}

// Which cue is on screen at time t (seconds): for placeholders in videos. Cues are the same list the real animation uses.
export function cueAt(cues, t) {
  let start = 0;
  for (let i = 0; i < cues.length; i++) {
    const end = start + (cues[i].duration ?? (cues[i].kind === 'walk_on' ? 3.2 : 2));
    if (t < end || i === cues.length - 1) return { ...cues[i], index: i, start, end };
    start = end;
  }
  throw new RangeError('no cues');
}
