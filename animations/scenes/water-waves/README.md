# Water waves

Three clips for high-school physics, in viewing order. Use the frame exporter with `--clips speed,limit,tsunami --lang fi --palette bench --style plain --fps 25`. English is the default. Standard text, kit font, transparency and size options apply.

* **speed** holds depth at 10 m and compares three wavelengths. The red curve is the phase speed of a small surface gravity wave in still water, c² = (gλ/2π) tanh(2πh/λ). The orange dot locates each example. Watch the crest spacing and speed.
* **limit** fixes wavelength at 100 m. As 2πh/λ becomes small, tanh(x) approaches x and c approaches √(gh). Compare the blue long-wave estimate with the red curve. The percentage is the overestimate relative to the full phase speed.
* **tsunami** shows rapid seabed uplift, splitting of the surface disturbance and propagation onto a shallow shelf. Vertical displacements are exaggerated. This is a linear offshore model, ending before breaking and inundation.

The cross-sections use the bench optics fill, the course layout of phonon-polarisations and the shared plot, label and marker helpers. The radical is drawn as a line because Kolumbus lacks that glyph.

## Reading the diagrams

The first two clips each show three independent four-second trials, separated by fades. The horizontal window spans 220 m, with two model seconds per video second. Wave height is exaggerated and the drawn water column includes a fixed clearance for the wave. Read depth from the label. The surface profiles show phase motion, not trajectories of floating objects. The period is T = λ/c. During `limit`, compare the percentage error with the dimensionless argument 2πh/λ.

The 14 s tsunami clip follows a hypothetical 2 m Gaussian bed uplift (34 km standard deviation, 120 s half-cosine rise). The bed rises over the first two video seconds. The clock then advances six simulated minutes per second, stopping at 4000 s. The orange marker tracks the highest point on the right half of the disturbance. Its readout gives the local long-wave speed at that depth, even during uplift when the crest is still forming.

`engine/physics/water.mjs` evolves the surface η and depth-integrated flux q with η_t = −q_x + bed_t and q_t = −ghη_x on a staggered 500 m grid with 2 s steps. The undisturbed depth falls linearly from 4000 m to 100 m between 160 and 410 km from the source. Horizontal and vertical scales differ. The bed profile, bed uplift and surface elevation each use a separate vertical scale. The displayed section runs from −240 to 600 km. No coastal reflection or inundation is modelled.
