# Contents and status

Kept by hand; update it when the structure changes. Status as of 2026-12-11.

## Map

```
README.md              entry point and how to use
CONTENTS.md            this file
LICENSE.md             which licence applies where
PUBLISHING-RULES.md    what may enter the public repository
LICENSES/              licence texts (MIT; CC BY 4.0 pointer)
rights/                REGISTER.json: the rights register
tools/                 check-public, sync-kit, tests
kit/                   vendored style kit (read-only, gated sync)
courses/
  _idea-template.md
  FYS-240-Optics/ideas/
  FYS-310-Solid-state-physics/ideas/
  FYS-501-Laser-physics/ideas/
animations/
  DECISIONS.md         open design decisions and options
  scenes/              scene specs (empty)
  engine/              renderer (empty on purpose)
  instructables/       how-to guides for making and publishing animations
  catalog/             records of published renders (spec hash, versions, URL)
.github/               CI that runs the checks; pull request checklist
FYS_1400_Optics.pdf    2021 upload, rights unrecorded (awaiting owner decision)
```

## Status

| Area | State |
|---|---|
| Publishing guard (`check-public`) | Working, tested. CI runs it on every push and pull request. |
| Gated sync (`sync-kit`) | Working, tested. **Currently blocks everything**: see below. |
| `kit/` | Empty. The hand-drawn fonts (`docs:doodle-style`) are blocked because that rights record was reviewed at graphics-styles revision `a8e4eaf` (2026-12-09) and the fonts were added after it. |
| Course idea notes | Folders and template ready; no ideas yet. |
| Animation engine | Not started. The rendering approach is an open decision (`animations/DECISIONS.md`). |
| Existing videos and instructables | Not yet moved in. They enter through `animations/instructables/` (text) and GitHub Releases (video) with a catalog entry. |
| `LICENSES/CC-BY-4.0` | Pointer only; add the full text. |

## What unblocks the kit

1. In graphics-styles, record the fonts' rights for the current revision. The fonts are derived from OFL fonts (Roboto, Open Sans), so their true licence is OFL 1.1, but `reuse-gate.mjs` currently accepts only `CC-BY-4.0`. The record and gate need to agree before the fonts can be cleared truthfully.
2. Run `node tools/sync-kit.mjs --source ../graphics-styles`.
3. Candidates not yet in `kit/sync-map.json`, because graphics-styles has no rights record for them: `aaas-teen/` (tokens, CSS, JS helpers), `palettes/`, `primitives/`.
