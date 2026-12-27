# optical-table

Set-ups on a semi-3D optical table: posts, mounts and beams seen from the side, traced with the shared ray tracer. English and Finnish, click-through slides included.

| Clip | Shows |
|---|---|
| `view` (14 s) | A Michelson interferometer. The plan view turns into the view in the lab while light pulses run through the set-up. |
| `tilt` (9 s) | A mirror turns by up to 8° and the reflected beam turns by twice that angle. |

```bash
node animations/engine/export-frames.mjs animations/scenes/optical-table/optical-table.mjs --clips view,tilt --lang fi --palette bench --style plain --fps 25 --out DIR
```

Slides: add `--steps 1`. Options: `--text 0`, `--transparent 1`.

## Physics

`setups.mjs` places the parts (mm) and traces the beam with `engine/physics/optics/raytrace.mjs`; the drawing uses the same parts. `aim(from, at, to)` finds the angle of a mirror. The angle and the spot in `tilt` are read from the traced beam, not typed in.

## Simplified

- Beams stay at one height and have no width.
- The tracer splits power 50:50 at every pass. Interference is not calculated here (see `interference`), so the split between detector and laser does not depend on the arm lengths.
- Pulses are slowed down enormously. Their marks show position, not pulse length. Slower light inside the glass cube is ignored.
- Mounts do not block beams. Parts placed very close together can overlap wrongly.

## Look

New look, in the shared module `engine/table3d.mjs`: no existing module draws mounts and depth. Colours come from the `bench` palette and the optics figures (red beam, light-blue glass with a darker edge). All shapes are generic, not a maker's product. Written for this repository; no code or figures were copied from graphics-styles.
