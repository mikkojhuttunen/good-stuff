# kit/ — vendored style kit (read-only)

Fonts, tokens and palettes copied from the private `graphics-styles` repository. **Do not edit or add files here by hand.** `kit/` is written only by:

```bash
node tools/sync-kit.mjs --source ../graphics-styles
```

The tool runs graphics-styles' own `rights/reuse-gate.mjs`. A source is copied only if its rights record is cleared and was reviewed at the exact current revision of its files. Anything else is reported `BLOCKED` and removed from `kit/`. The result is recorded in `MANIFEST.json` (source revision, sha256 and licence per file); `tools/check-public.mjs` fails if a file differs from it.

`sync-map.json` lists what is wanted. To add a source: first get it cleared in graphics-styles, then add an entry to the map.

Current state: see `MANIFEST.json`. If it lists no entries, nothing has passed the gate yet; the fonts are waiting for their rights record to be renewed for the current revision (see `CONTENTS.md`).
