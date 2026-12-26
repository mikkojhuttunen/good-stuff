# Publishing rules: what may enter this public repository

Everything pushed here is public, cached and forkable. Deleting it later does not recall it. The repository therefore works **fail-closed**: anything not explicitly cleared stays out.

## The one rule

Material enters only if (1) you or the project owner hold the rights, (2) it has an entry in [`rights/REGISTER.json`](rights/REGISTER.json), and (3) `node tools/check-public.mjs` passes.

## Never add

- Textbook, publisher, journal or slide figures, text or tables, redrawn or not. A changed style is not permission.
- Course material you did not author, exam questions, solutions with unclear rights, student data.
- Anything from the private repositories (`graphics-styles`, `Course-materials`, research repos) that has no cleared rights record there. Copy nothing by hand; use the sync tool below.
- Videos and large binaries (see "Videos"). Secrets, tokens, `.env` files, personal e-mail addresses.

## Allowed sources

| Source | How it gets in |
|---|---|
| Fonts, tokens, palettes, pens from `graphics-styles` | **Only** through `node tools/sync-kit.mjs --source <path to graphics-styles>`. It runs graphics-styles' own `rights/reuse-gate.mjs` and refuses anything not cleared at the exact current revision. Never edit `kit/` by hand; `check-public` detects changes. |
| Ideas, scene specs, instructables, code | Written here, by you or by Claude. Original work only. |
| Course material | Referenced by course, section and file name from the private `Course-materials` repo, never copied. |

## TikZ geometry and private finishing

Original reusable TikZ paths, basic colors and semantic fill roles may be authored here under a covered rights-register entry. They must compile with a public fallback and without private dependencies. The private look adapter, decoration packages, texture assets, uncleared palettes, course data and final uncleared slide renders remain private; neither the rendering process nor changing the style clears the output for publication. See [the workflow](animations/instructables/tikz-figures.md). Do not fetch private assets in public CI or copy them into the kit outside its existing rights gate.

## Courses and ideas

`courses/<course>/ideas/` holds short text notes (template: `courses/_idea-template.md`). An idea note may name the course, the booklet or slide section it would fit, and the learning goal. It must not quote or paste course material. If an idea needs a reference figure, describe it in words.

## Videos and renders

Git is the wrong store for video. Rendered files go to **GitHub Releases** (or Pages), not into the tree; `renders/` and common video extensions are git-ignored and `check-public` rejects them. What is committed: the scene spec, a small poster image if needed, and the catalog entry in `animations/catalog/`, which records the spec hash, kit and engine version and the render command so the video can be rebuilt.

## Adding something new: checklist

1. Is it original, or cleared in graphics-styles (`rights/figure-rights.json`)? If not, stop.
2. Add or update the register entry (`rights/REGISTER.json`): id, paths, origin, licence, attribution, decision date.
3. Run `npm test` (or `node --test "tools/*.test.mjs" "animations/**/*.test.mjs"`) and `node tools/check-public.mjs --strict`.
4. Check the diff for file names, comments and metadata that reveal private material (PDF and image metadata included).
5. Only then commit and push. CI repeats step 3.

## If something leaked

Stop pushing. Tell the owner. Removing a file from the latest commit does not remove it from history; the history must be rewritten and any forks or caches considered. Rotate any secret.

## Existing item awaiting a decision

`FYS_1400_Optics.pdf` predates these rules (2021 upload). Its rights are unrecorded, so the register marks it `review-required`. By owner decision (2026-12-11) it stays for now as an old version and will be deleted later; `check-public --strict` fails until then.
