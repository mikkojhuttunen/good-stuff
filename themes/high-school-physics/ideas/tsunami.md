# A tsunami from seabed to shore

High-school physics · drafted · 2026-12-13
[water-waves](../../../animations/scenes/water-waves/) covers the speed equation, long-wave limit, offshore tsunami and beach flooding. The fixed-period example below remains a follow-up idea.

Show a cross-section of a sudden vertical displacement of a broad patch of seabed during an earthquake. The displaced water surface launches long waves in both directions. Track the shoreward wave and mark the exaggerated vertical scale.

## How fast does a crest travel?

For small-amplitude surface gravity waves in still water of uniform depth, display the phase speed

$$
c = \sqrt{\frac{g\lambda}{2\pi}\tanh\!\left(\frac{2\pi h}{\lambda}\right)}.
$$

Draw the water depth $h$ vertically and the wavelength $\lambda$ between crests. Use $g = 9.81\,\mathrm{m/s^2}$. Hold depth fixed and lengthen the wave. When $2\pi h/\lambda \ll 1$, the speed approaches $c \approx \sqrt{gh}$. Even the open ocean is shallow in this sense for a sufficiently long tsunami.

## What changes near shore?

Pause before the continental shelf. Ask which will change first as the wave enters shallower water, the distance between crests or the time between them. For a fixed 20-minute period $T$, use local long-wave estimates and $\lambda = cT$.

| Depth | Speed | Wavelength |
|---|---|---|
| 4,000 m | 198 m/s | 238 km |
| 100 m | 31 m/s | 38 km |

Show crests bunching up as they slow. On a gently rising bed, the wave can grow taller as its energy travels more slowly. Finish with a surge running up the beach, inland flooding and retreat. Use a separate nonlinear beach model for this last stage. The linear speed formula alone cannot predict breaking, run-up height or flooding distance.

## Where does the water go?

Play `volume` and `runup` together. Ask how much of a 3 million litre excess is on land when flooding peaks in a one-metre strip. Pause at 10.4 model minutes. About 674,000 litres are on land and 2,326,000 litres of excess remain at sea. Watch the share on land shrink while the sum stays fixed. Distinguish the volume present at one time from cumulative inflow and from the water displaced by the original earthquake.

Lecture slides in English and Finnish are drafted for `water-waves` (`--steps`).
