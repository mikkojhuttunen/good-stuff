# logarithm

The mathematics half of the decibel scene ([`decibels`](../decibels/)): one idea in each clip, without physics words. The base is ten. English and Finnish, click-through slides included. Idea note: [`logaritmi-ja-desibelit.md`](../../../themes/curriculum-fi/ideas/logaritmi-ja-desibelit.md).

| Clip | Shows | Continues in physics |
|---|---|---|
| `scale` | 1, 10, 100 and 1000 move from equal differences to equal factors | the decibel scale |
| `product` | log 2 + log 3 = log 6 as two lengths end to end, three doublings as three steps | twice as many sources: always +3 dB |
| `curve` | the mirror image of 10^x in the line y = x | slow growth, no logarithm of zero |
| `guess` (the same mathematics elsewhere) | one word of 100 000 found with 17 yes or no questions; a million words need 20 | |

```bash
node animations/engine/export-frames.mjs animations/scenes/logarithm/logarithm.mjs --clips scale --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. The logarithm is written log in English and lg in Finnish. Drawing tool: `engine/logscale.mjs`.

`guess`: the words are in alphabetical order, and each question halves what is left. The number of words is an example. A question that does not halve is worth less. Numbers: `engine/physics/elsewhere.mjs`. How to add such a clip: [`sama-matematiikka-muualla.md`](../../../themes/curriculum-fi/ideas/sama-matematiikka-muualla.md) (in Finnish).
