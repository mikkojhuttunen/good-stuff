# TikZ figures: public geometry, private finishing

A public figure should be useful and renderable without a private repository.
Write original reusable **geometry** in good-stuff; apply the advanced course
look in a separately authorized private slide build. This works for windmills,
vehicles, flowers, landscape objects and other illustrations as well as physics
diagrams. It supplements, rather than replaces, the animation style guide.

## Repository boundary

| Public good-stuff | Private graphics-styles / Course-materials |
|---|---|
| Original paths, local coordinates, dimensions, node anchors, labels, physics and basic fills | HandColor and other polished drawing/decoration implementations, pigment motifs, palettes not cleared for release, role adapters and finishing presets |
| Independent TikZ preview with flat colors; original scene sources cleared by the rights register | Final lecture-slide wrapper, course fonts and private material, polished renders |
| Semantic role names, stable seed per object, notes describing which style to use | Actual style package and texture assets, chosen locally by the authorized builder |

No private files, generated motif paths, private render metadata or finished
uncleared slides are copied into good-stuff. The publishing rules and
rights register apply even to a polished PDF, screenshot or exported SVG.
Do not add private packages to the public kit or CI; the gated sync is the
only route for separately cleared assets. Public users never need private
credentials to compile a geometry preview.

## Geometry contract

Use ordinary TikZ. Keep geometric meaning, z-order, anchor positions and labels
independent from paint. Give color roles names, not implementation-specific
decorations. In a geometry fragment included inside a tikzpicture:

```tex
\providecolor{gs-sky}{HTML}{B9DCE8}
\providecommand{\GSRegion}[5]{\fill[gs-#1] #5;}
% role, seed, width, height, closed local path
\GSRegion{sky}{11}{6}{3.5}{(0,0) rectangle (6,3.5)}
```

- Define fallback role colors with `\providecolor` and the fallback command
  with `\providecommand`. A private adapter loaded first can define the
  same command; the public geometry will not override it.
- A fill path must be closed and fit its local positive bounding rectangle
  `(0,0)--(width,height)`, in ordinary TikZ coordinate units. Use a scope
  to translate or rotate the object. Supply appropriate dimensions even
  if the flat preview does not use them.
- Use a separate fill command for each independently painted region;
  draw crisp outlines, labels, arrows, windows and other detail **after**
  the fill. Do not decorate quantitative axes, measurement lines, markers
  or optical rays just because the surrounding scene is illustrative.
- Assign an integer seed to each region. It should stay fixed across
  frames or alternate renders; change it only to deliberately change texture.
- Keep the reusable fragment free of document preamble, private imports,
  absolute paths and implicit global randomness. A figure wrapper supplies
  TikZ, fonts, and any authorized look adapter.

An original working example is in [tikz-figures/geometry.tex](tikz-figures/geometry.tex)
and [tikz-figures/preview.tex](tikz-figures/preview.tex). With a working TeX
installation:

```sh
cd animations/instructables/tikz-figures
pdflatex -halt-on-error preview.tex
```

No private inputs are needed. Do not commit generated PDFs or build artifacts.

## Styling recommendations for private builds

| Role | Plain public preview | Suggested final style |
|---|---|---|
| sky | pale blue | Original watercolor with distinct wash edges |
| cloud | warm white | Original wet-on-wet, restrained blue-gray shadows |
| ground | light green | Overlapping paint-dabs or pointillism, coherent warm/cool pigments |
| foliage | darker green | Overlapping mosaic with medium mark size, distinct dark green silhouette |
| neutral | cream | Subtle stipple, e.g. windmill blades or tower |
| painted | warm red | Larger varied paint-dabs, crayon or drybrush according to object |

Prefer crisp boundaries and contrasting adjacent object palettes. Avoid
blurring all washes or filling every surface with equal noise. Pointillistic
pigment chips can partially overlap: start at a medium mark size, reduce it
for visible paper grain, increase it for fuller coverage. Keep the scene
legible when scaled down to the actual slide size.

## Private slide finishing

The authorized builder can access the private graphics-styles HandColor
directory (docs/doodle-style/handcolor) or its Course-materials mirror
(math-videos/_shared). These are private references, not public dependencies.
Use the private `good-stuff-figure-adapter.tex` beside the HandColor package
and required assets. Load TikZ and HandColor and then the adapter **before**
the first public geometry input; use an explicit local TeX search path or
local checkout in the private build. The adapter implements the same
five-argument GSRegion contract. Keep the private style and public geometry
at known revisions and record them within the private build notes.

The original public figure file should not change when choosing a finish.
If a role is added, first document its fallback color and meaning, then
update the private mapping. If the private inputs are absent, produce the
public preview, not a purported polished render. Never silently substitute
a different look in a final private build.

This contract is for TikZ figures in LaTeX slides or standalone PDFs.
JavaScript/SVG animations keep using existing engine helpers and approved
styles; TikZ style packages do not directly render SVG animation frames.
A cleared public TikZ figure can be used as a static layer only if its
output is also cleared. For moving objects, reuse geometric parameters and
semantic roles in the SVG engine rather than baking private textures into
public source.

## Acceptance checks

1. Compile the public preview with only normal TikZ/LaTeX, without access to
   the private packages; check geometry and label placement.
2. In the private checkout, compile the same geometry with the adapter.
   Compare side by side: positions, shapes, bounds and physics remain
   fixed; only fill coloration changes. Repeat with the same seed.
3. At actual slide size inspect clipping, opacity, contrast, line readability
   and rendering time; keep plain scientific elements plain.
4. Commit public source and documentation only after reviewing the diff,
   rights register and publishing guard. Keep private adapter and final
   course slides in the private repositories. Record any cleared export
   separately under the usual publishing process.
