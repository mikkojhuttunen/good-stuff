# Stickman and Miniman: build with placeholders, animate later

School-level videos and slide decks (primary school to high school) use two recurring characters, Stickman (Tikkumies) and Miniman (Pikkumies). University course lectures do not; university outreach may.

This repository holds **no animation engine and no character artwork**. Build here with the [frozen placeholders](../placeholders/), then swap in the real characters in an authorized private build. Write the deck or scene so that the swap changes as little as possible.

## Plan the character first

- One gesture per idea. Ask, let the class predict, then reveal.
- Leave a free area: on a 16 x 9 cm slide the right 4 cm; in a 1920 x 1080 video a column about 400 px wide, clear of the physics picture.
- The picture must still make sense without movement (handouts show one still pose).
- The character never carries information that is not also on the slide, and never changes the physics picture.

Poses: `walk_on` (first only), `introduce`, `point`, `think`, `wonder`, `predict`, `surprise`, `confusion`, `satisfaction`, `excitement`, `write`, `use`, `hold`.

## Beamer decks

Copy `character-slot.sty` next to the deck and write a `characters.json` (see [example](../placeholders/characters.json)):

```latex
\usepackage{character-slot}
\begin{frame}
  \begin{smpage}\fill (4,3) circle (.2);\end{smpage}
  \SMScene{show}
\end{frame}
```

```sh
node animations/placeholders/make-slots.mjs path/to/characters.json
pdflatex slides.tex
pdflatex slides.tex
```

- `at` is the point between the feet and `unit` the size in cm (a standing Stickman is about 2.5 units).
- `smpage` coordinates are page cm from the lower left, the same numbers as `target_cm`, so the arm points at the object.
- Cue n appears on overlay n (or `from` + n - 1); match `\uncover` to it.

**Switching to real characters** (private build): copy the deck to the private course repository, replace `\usepackage{character-slot}` with `\usepackage[school]{character}`, keep `characters.json`, and follow `math-videos/CHARACTER-PRODUCTION.md` there. `\SMScene`, `smpage` and the JSON stay as they are. Check the layout again, because the real figure and its gestures are not exactly the same size.

## Video scenes in this repository

`frame(opts)` stays a pure function. Keep the cue list as data and draw the placeholder last:

```js
import { placeholderSvg, cueAt } from '../../placeholders/placeholder.mjs';

export const CHARACTER = { character: 'miniman', feet: [1720, 980], height: 420,
  cues: [{ kind: 'wonder', duration: 3 }, { kind: 'point', side: 'l', duration: 3 }] };

// inside frame(o), with k = o.width / 1920
const cue = cueAt(CHARACTER.cues, o.t), [fx, fy] = CHARACTER.feet;
if (o.character !== 'none') body.push(placeholderSvg({ pose: cue.kind, side: cue.side, character: CHARACTER.character,
  x: fx * k, y: fy * k, height: CHARACTER.height * k, target: cue.kind === 'point' ? [ballX, ballY] : undefined }));
```

**Switching to real characters:** render the scene here with `character: 'none'`, then add the animated character in the private composition step using the same feet position, height, cue list and targets. Publish only the character-free or placeholder renders from this repository.

## Slide programs and video editors

Use `placeholders/figures/<character>-<pose>.svg`. Name the object after the scene and pose so it can be replaced by the matching transparent animation layer.

## Revising an existing deck or scene

1. Pick at most one or two places per idea where a character helps: the opening question, a prediction, the reveal.
2. Free the area and add `\SMScene` or the `CHARACTER` block.
3. Time the cues to the existing overlays or clip timing.
4. Build with placeholders and look at every page or frame for overlap.
5. Run `npm test` and `node tools/check-public.mjs --strict`.

## Rules

Real character media (frames, PDFs, videos) and engine code stay in the private repositories: do not commit them here or attach them to this repository's releases. The placeholders are free to reuse under this repository's licence.
