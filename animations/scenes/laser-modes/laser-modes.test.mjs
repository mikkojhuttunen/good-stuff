import test from 'node:test';
import assert from 'node:assert/strict';
import { frame, duration, CLIPS } from './laser-modes.mjs';

const mk = (name, extra = {}) => ({ ...CLIPS[name], style: 'chalk', palette: 'slide', width: 1920, height: 1080, uid: name.replace(/[^a-z0-9]/gi, ''), ...extra });

test('every clip renders at several times, in en and fi, with and without text, without bad numbers', () => {
  for (const name of Object.keys(CLIPS)) for (const lang of ['en', 'fi']) for (const text of [true, false]) for (const transparent of [false, true]) {
    const o = mk(name, { lang, text, transparent }), d = duration(o);
    assert.ok(d > 0, name);
    for (const f of [0, 0.37, 0.99]) {
      const svg = frame({ ...o, t: f * d }).svg;
      assert.match(svg, /^<svg/, name);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${name} ${lang} t=${f}`);
    }
  }
});
test('deterministic, including the stochastic photon clips', () => {
  for (const name of ['hole-burning', 'several-modes']) {
    const o = mk(name, { t: 3.1 });
    assert.equal(frame(o).svg, frame(o).svg, name);
  }
});
test('looping clips close: last frame leads into the first', () => {
  for (const name of ['standing-vs-travelling', 'several-modes', 'mode-locked']) {
    const o = mk(name), d = duration(o);
    assert.equal(frame({ ...o, t: 0 }).svg, frame({ ...o, t: d }).svg, name);
  }
});
test('text uses the kit font and never a system font', () => {
  const svg = frame(mk('standing-vs-travelling', { t: 1, text: true })).svg;
  assert.match(svg, /font-family="Openhand, cursive"/);
  assert.doesNotMatch(svg, /Inter|Helvetica|Arial/);
});
test('text off removes all text', () => assert.doesNotMatch(frame(mk('standing-vs-travelling', { t: 1, text: false })).svg, /<text/));
test('text has no glyphs the kit fonts lack (arrows, superscript digits)', () => {
  for (const name of Object.keys(CLIPS)) for (const lang of ['en', 'fi']) {
    const o = mk(name, { lang, text: true }), d = duration(o);
    assert.doesNotMatch(frame({ ...o, t: 0.5 * d }).svg, /[\u2190\u2192\u2079]/, name + ' ' + lang);
  }
});
