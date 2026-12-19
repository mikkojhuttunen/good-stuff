import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { wrapCaption } from './scene-kit.mjs';

for (const name of readdirSync(new URL('../scenes/', import.meta.url)).filter(n => !n.startsWith('_'))) {
  const dir = '../scenes/' + name + (name === 'string-modes' ? '/src/' : '/');
  const scene = await import(dir + name + '.mjs');
  const text = await import(dir + 'text.mjs');
  const TXT = text.TXT || text.captions;
  for (const [clip, preset] of Object.entries(scene.CLIPS)) {
    test(name + '/' + clip + ' lecture slides', () => {
      const n = scene.keyCount(clip);
      assert.ok(n >= 4 && n <= 6);
      for (const lang of ['en', 'fi']) {
        if (scene.keys) assert.equal(n, scene.keys[clip].length);
        const captions = TXT[lang].keys[clip];
        assert.equal(captions.length, n);
        for (const [key, caption] of captions.entries()) {
          const opts = { ...preset, lang, key, palette: 'bench', style: 'plain' };
          const { svg } = scene.frame(opts);
          if (key === 0) assert.ok(svg === scene.frame({ ...opts, t: 123 }).svg);
          assert.ok(svg.includes('<g opacity="1">'));
          assert.ok(!/Slow motion|Hidastettu|hidastettuna|times slower|× slower|NaN|Infinity|Openhand/.test(svg.replace(/href="data:[^"]*"/g, '')));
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
