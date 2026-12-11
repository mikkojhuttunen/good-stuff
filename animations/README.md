# Animations

General area for animations that are not tied to one course, and for the shared machinery that all course animations will use.

| Folder | What goes here |
|---|---|
| `scenes/` | One folder per scene. First scene: `string-modes` (vibrating-string clips). |
| `engine/` | Shared code: `line-styles.mjs` (hand-drawn line styles) and `render.sh` (frames to PDF, PNG, WebM, MP4, with kit fonts only). Provisional, see `DECISIONS.md`. |
| `instructables/` | Short how-to guides: making, rendering and publishing an animation. |
| `catalog/` | One JSON record per published render: id, spec hash, kit and engine versions, render command, release URL, sha256. |

Fonts and style files come from [`../kit/`](../kit/) and are never copied into scenes. Rendered video is never committed; see [`../PUBLISHING-RULES.md`](../PUBLISHING-RULES.md).

Open design questions and the options considered: [`DECISIONS.md`](DECISIONS.md).
