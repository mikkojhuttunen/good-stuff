# _template-modular

Starting point for a new scene built from clip modules. Copy the folder, rename the files, edit. Not a published scene. Read `../../STYLE-GUIDE.md` first (section 8, the recipe).

```
my-scene/
  my-scene.mjs      the scene: lists the clips and the words, calls makeScene (engine/scene-kit.mjs)
  text.mjs          English and Finnish words, one object per language
  clips/demo.mjs    one module per clip: spec { dur, t0, slow }, params, draw(e) that draws one moment
  clips/elsewhere.mjs  template for "the same mathematics elsewhere", five slides; delete it if you do not need it
  my-scene.test.mjs the minimum tests every scene passes
```

A clip module only draws. The title, the fade at the loop point, the slow-motion note, the options (`style`, `palette`, `lang`, `text`, `font`, `line`, `transparent`) and the clip table come from `makeScene`. The drawing comes from the shared modules: `atoms.mjs` (balls, springs), `vectors.mjs` (course arrows, dotted guides), `surfaces.mjs` (hatched ground and slopes), `bodies.mjs` (blocks, cans), `bars.mjs` (energy bars), `plot.mjs` (graphs), `trace.mjs` (curves in the kit's hand-drawn line styles). Physics comes from `engine/physics/`, never from the clip.
