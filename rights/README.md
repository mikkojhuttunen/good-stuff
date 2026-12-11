# Rights register

`REGISTER.json` is the authority for what may be public. One entry covers one or more path globs (`*` within a folder, `**` across folders).

Fields: `id`, `paths`, `origin` (original | cleared-import | third-party | unknown), `rightsStatus` (`cleared` | `review-required`), `license` (an SPDX id from the allowlist in `tools/check-public.mjs`, or `per-manifest` for `kit/`), `attribution`, `decisionDate`, `note`.

Rules enforced by `tools/check-public.mjs`:
- Every file must match at least one entry; if several match, all must be cleared.
- `review-required` entries are reported; `--strict` (used before publishing) turns them into failures.
- Files in `kit/` must be listed in `kit/MANIFEST.json` with an unchanged sha256, and the manifest must record a passed graphics-styles rights gate.
- Video, archive and office extensions are always rejected; files over 5 MB are rejected.
- Text files are scanned for key and token patterns and e-mail addresses.
