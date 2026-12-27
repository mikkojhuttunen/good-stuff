# cross-product

The cross product as an area with a direction: the mathematics half of [`charged-particle`](../charged-particle/). English and Finnish, click-through slides included. Idea note: [`ristitulo-ja-varattu-hiukkanen.md`](../../../themes/curriculum-fi/ideas/ristitulo-ja-varattu-hiukkanen.md).

| Clip | Shows |
|---|---|
| `area` | the parallelogram of two vectors while the angle grows: 4 × 3 × sin α |
| `normal` | a × b perpendicular to both, and b × a the other way |
| `volume` | one step further: (a × b) ∙ c is the volume of a box, zero when the three lie in a plane |
| `field` (the same mathematics elsewhere) | a field with five corners as three triangles, each half a cross product: 3525 m²; with a dent one of them is negative |

```bash
node animations/engine/export-frames.mjs animations/scenes/cross-product/cross-product.mjs --clips area --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. In `area` the angle turns from a to b through more than 180°; the graph shows the component towards the viewer, so it changes sign. In `normal` the product is drawn at 0.3 of its length.

Look: arrows and boxes in space from `engine/space.mjs`, camera of `engine/table3d.mjs`.

`field`: the corners are invented. The area of the field with the dent is 1475 m²: 1100 − 240 + 615. Numbers: `engine/physics/elsewhere.mjs`. How to add such a clip: [`sama-matematiikka-muualla.md`](../../../themes/curriculum-fi/ideas/sama-matematiikka-muualla.md) (in Finnish).
