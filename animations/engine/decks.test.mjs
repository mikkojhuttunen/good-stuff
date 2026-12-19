import test from 'node:test';
import assert from 'node:assert/strict';
import { wrapCaption } from './scene-kit.mjs';

for (const name of ['ramp', 'timbre', 'beats', 'pipes', 'throws']) {
  const dir = '../scenes/' + name + '/';
  const scene = await import(dir + name + '.mjs');
  const { TXT } = await import(dir + 'text.mjs');
  for (const [clip, preset] of Object.entries(scene.CLIPS)) {
    test(name + '/' + clip + ' lecture slides', () => {
      const n = scene.keyCount(clip);
      assert.ok(n >= 4 && n <= 6);
      for (const lang of ['en', 'fi']) {
        const captions = TXT[lang].keys[clip];
        assert.equal(captions.length, n);
        for (const [key, caption] of captions.entries()) {
          const opts = { ...preset, lang, key, palette: 'bench', style: 'plain' };
          const { svg } = scene.frame(opts);
          assert.equal(svg, scene.frame({ ...opts, t: 123 }).svg);
          assert.match(svg, /<g opacity="1">/);
          assert.doesNotMatch(svg, /Slow motion|Hidastettu|NaN|Infinity|Openhand/);
          const lines = wrapCaption(caption);
          assert.ok(lines.length && lines.length <= 2);
          for (const line of lines) {
            assert.ok(line.length <= 78);
            assert.ok(svg.includes(line), line);
          }
        }
      }
    });
  }
}
