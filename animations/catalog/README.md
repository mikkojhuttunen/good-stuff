# Render catalog

One JSON file per published render, named `<scene-id>.json`. Suggested fields:

```json
{
  "id": "scene-id",
  "title": "…",
  "course": "FYS-240-Optics",
  "specSha256": "…",
  "kitSourceRevision": "revision from kit/MANIFEST.json",
  "engineVersion": "…",
  "renderCommand": "…",
  "release": "https://github.com/…/releases/…",
  "videoSha256": "…",
  "license": "CC-BY-4.0"
}
```

The video itself lives in a GitHub Release, not in git.
