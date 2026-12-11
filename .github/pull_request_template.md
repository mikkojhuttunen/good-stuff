## What changed

## Publishing checklist
- [ ] Everything added is original or cleared in graphics-styles; nothing copied from textbooks, papers or others' slides
- [ ] New files are covered by `rights/REGISTER.json`
- [ ] `kit/` changed only through `tools/sync-kit.mjs`
- [ ] No video or large binary committed (use Releases)
- [ ] `node --test "tools/*.test.mjs"` and `node tools/check-public.mjs --strict` pass
