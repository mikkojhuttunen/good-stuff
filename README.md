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
