# Character placeholders

Frozen stick figures that mark where an animated Stickman (Tikkumies) or Miniman (Pikkumies) will go. They are plain original drawings, not the animation engine or its artwork. How to use them and how to switch to real animations: [the guide](../instructables/stickman-characters.md).

| file | use |
|---|---|
| `figures/<character>-<pose>.svg` | drop into slide programs, pages or a video editor |
| `placeholder.mjs` | `placeholderSvg()` for scene `frame()` functions, `cueAt()` for timing |
| `character-slot.sty`, `make-slots.mjs` | `\SMScene{name}` in Beamer |
| `example.tex`, `characters.json` | a working example |

Course style followed: none; these are stand-ins, kept deliberately plain so they are not mistaken for finished art.
