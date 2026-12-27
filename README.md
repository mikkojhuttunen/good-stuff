# good-stuff

A **public starting point for making animations** for physics teaching: idea notes tied to courses, a small vendored style kit (custom fonts and style files), and guards that keep uncleared material out.

The private `graphics-styles` repository remains the main home of all graphics work. This repository is deliberately small, public and easy to share, so that animation development can be done openly without exposing anything that is not cleared.

## What is here

| Folder | Purpose |
|---|---|
| [`courses/FYS-240-Optics/`](courses/FYS-240-Optics/) | Animation ideas for the Optics course, and how they fit the course materials |
| [`courses/FYS-310-Solid-state-physics/`](courses/FYS-310-Solid-state-physics/) | Same for Solid-state physics |
| [`courses/FYS-501-Laser-physics/`](courses/FYS-501-Laser-physics/) | Same for Laser physics |
| [`animations/`](animations/) | Animations in general: scene specs, engine, instructables, render catalog, and the open design decisions |
| [`kit/`](kit/) | Vendored fonts and style files, read-only, written by a gated one-way sync from graphics-styles |
| [`rights/`](rights/) | The rights register: the authority for what may be public |
| [`tools/`](tools/) | `check-public` (publishing guard), `sync-kit` (gated sync) and their tests |

A full inventory with current status is in [`CONTENTS.md`](CONTENTS.md).

## Visual style: reuse before you invent

The approved look is written down in [`animations/STYLE-GUIDE.md`](animations/STYLE-GUIDE.md) (palette, layout grid, atoms and springs, graphs, motion, recipe, past mistakes). New scenes start from [`animations/scenes/_template/`](animations/scenes/_template/), and `animations/engine/contact-sheet.sh` makes the picture to check them against.

**Strongly favour the drawing styles already used in the courses and in the animations already built here.** A new animation should look like it belongs to the same family from the first frame. Do not design a new look when an existing one covers the need.

Order of preference:

1. **An existing scene or engine module that already draws it.** Look in [`animations/scenes/`](animations/scenes/) and [`animations/engine/`](animations/engine/) first, and reuse the helper rather than writing a variant:
   - atoms and springs (ball atoms, red and blue species, coil springs, faded rest positions): `engine/atoms.mjs`, seen in `phonon-polarisations`
   - graphs and axes: `engine/plot.mjs`
   - lenses, mirrors, beamsplitters and rays: `engine/optics/` with the `bench` palette (white ground, red rays, light-blue lenses with darker edges)
   - titles, labels, text in the kit fonts: `engine/core.mjs` (`words`, `label`)
2. **The course drawing style**, when no helper exists yet. The courses are the reference: FYS-310 TikZ styles (`atom`, `atom*`, `spring`, vectors, dotted guide lines), the FYS-501 figure art guide, and the FYS-240 optics figures. Reproduce the look (shapes, colours, line weights, how things are labelled) and, if TikZ itself is not available, draw the same thing in SVG. Say in the scene README which course style was followed and where it comes from.
3. **The kit styles** in [`kit/`](kit/) (fonts, aaas-teen, peppa-pig and other style files), for anything the courses do not cover.
4. **A new style**, only with a short reason written in the scene README, and ideally added as a shared engine module so the next scene reuses it.

Habits that keep the look consistent:
- Use the kit fonts (Kolumbus by default) for all text; never a system font.
- Take colours from a palette or from the course style; do not pick new ones per scene. Course atom colours (red and blue) stay fixed.
- Match an existing scene's layout: title and subtitle at top left, one idea per picture, the same plot style for graphs.
- Before drawing something new, look at a rendered frame of the closest existing scene, and compare yours to it afterwards.
- When you add a new look, record it in [`animations/README.md`](animations/README.md) so it can be found and reused.


### TikZ pictures: public geometry, private finishing

For reusable TikZ illustrations, follow [the public geometry/private finishing guide](animations/instructables/tikz-figures.md). Write original paths and semantic fill roles here, with a working flat-color fallback. Authorized private slide builds may load a separate look adapter to apply HandColor (watercolor, wet-on-wet, point mosaics and other decorations) without changing geometry. Never copy private decoration implementations, texture assets or uncleared finished slides here. Existing SVG animation rules still apply.

For school-level slides and videos, leave room for Stickman and Miniman with the [character placeholders](animations/instructables/stickman-characters.md).

## After you make a demo or animation: update the records

A new scene or render is not finished until the repository's records match it. Do all of these in the same change:

1. **The scene folder:** `README.md` (clips, options, physics used, which course style was followed), and a test file that is picked up by `npm test`.
2. **`CONTENTS.md`:** the inventory row (scene count and names).
3. **`animations/README.md`:** the scene list, and any new engine module.
4. **`animations/TODO.md`:** the status of the matching demo row.
5. **Idea notes:** change the status in the course or theme `ideas/README.md` table and in the note itself (`seed` to `drafted`), and name the scene.
6. **`animations/catalog/`:** when a render is published, its catalog JSON (spec hash, kit and engine versions, render command, release URL, sha256). The video itself goes to a GitHub Release, never into git.
7. **`rights/REGISTER.json`:** a new file type or location needs a register pattern. Run `node tools/check-public.mjs --strict` before pushing.
8. **Physics README:** `animations/engine/physics/README.md` if a physics module was added.
9. **Sister repositories (every time):** after good-stuff is committed and pushed, update the two private repositories that keep copies, in the same session: run `node tools/sync-sister-repos.mjs` (checkouts as `../Course-materials` and `../graphics-styles`, or give `--course-materials` and `--graphics-styles`). It refreshes `Course-materials/Animations/` (the whole animation database: animations, course and theme idea notes, CLAUDE.md) and `graphics-styles/animation-look/` (the style guide, `atoms.mjs`, `plot.mjs`), and rewrites the good-stuff commit named in their READMEs. Then review, commit and push in each repository. New look pieces (a new shared engine module that defines the look) also go into the file list in `tools/sync-sister-repos.mjs` and into `graphics-styles/animation-look/README.md`. Push to the working branch; merge to `main` of those two repositories when the owner says so (good-stuff `main` may be pushed directly). If a checkout is not available, say so in the final message instead of skipping silently.

Then run `npm test`, and push good-stuff first; item 9 comes after that push, because the copies name the good-stuff commit.

## How to use it

1. **Draft an idea.** Copy [`courses/_idea-template.md`](courses/_idea-template.md) into `courses/<course>/ideas/`. Describe the concept, the learning goal, and where it would fit in the course booklet or slides (name the section; do not paste material).
2. **Check the fit.** Update the course's `ideas/README.md` table: idea, course section, status. This is the place to see what exists, what overlaps, and what the course lacks.
3. **Turn an idea into a scene** under `animations/scenes/` once the rendering approach is chosen (see [`animations/DECISIONS.md`](animations/DECISIONS.md); this is intentionally still open).
4. **Before every push**, run:

   ```bash
   node --test "tools/*.test.mjs"
   node tools/check-public.mjs --strict
   ```

5. **Refresh the kit** (only when graphics-styles has newer, cleared files):

   ```bash
   node tools/sync-kit.mjs --source ../graphics-styles
   ```

Needs Node 20 or newer. There are no dependencies to install.

## The publishing rule

Everything here is public forever. Material enters only if it is original or cleared, has an entry in [`rights/REGISTER.json`](rights/REGISTER.json), and passes `check-public`. Read [`PUBLISHING-RULES.md`](PUBLISHING-RULES.md) before adding anything, and [`LICENSE.md`](LICENSE.md) for the licences. Videos are never committed; they go to GitHub Releases.
