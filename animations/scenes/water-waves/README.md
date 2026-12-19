# Water waves

Eight clips for high-school physics. Use the frame exporter with `--clips speed,limit,tsunami,volume,runup,orbits,ellipses,drift --lang fi --palette bench --style plain --fps 25`. English is the default. Standard text, kit font, transparency and size options apply.

* **speed** holds depth at 10 m and compares three wavelengths. The red curve is the phase speed of a small surface gravity wave in still water, c² = (gλ/2π) tanh(2πh/λ). The orange dot locates each example. Watch the crest spacing and speed.
* **limit** fixes wavelength at 100 m. As 2πh/λ becomes small, tanh(x) approaches x and c approaches √(gh). Compare the blue long-wave estimate with the red curve. The percentage is the overestimate relative to the full phase speed.
* **tsunami** shows rapid seabed uplift, splitting of the surface disturbance and propagation onto a shallow shelf. Vertical displacements are exaggerated. This is a linear offshore model, ending before breaking and inundation.

The cross-sections use the bench optics fill, the course layout of phonon-polarisations and the shared plot, label and marker helpers. The radical is drawn as a line because Kolumbus lacks that glyph.

## Reading the diagrams

The first two clips each show three independent four-second trials, separated by fades. The horizontal window spans 220 m, with two model seconds per video second. Wave height is exaggerated and the drawn water column includes a fixed clearance for the wave. Read depth from the label. The surface profiles show phase motion, not trajectories of floating objects. The period is T = λ/c. During `limit`, compare the percentage error with the dimensionless argument 2πh/λ.

The 14 s tsunami clip follows a hypothetical 2 m Gaussian bed uplift (34 km standard deviation, 120 s half-cosine rise). The bed rises over the first two video seconds. The clock then advances six simulated minutes per second, stopping at 4000 s. The orange marker tracks the highest point on the right half of the disturbance. Its readout gives the local long-wave speed at that depth, even during uplift when the crest is still forming.

`engine/physics/water.mjs` evolves the surface η and depth-integrated flux q with η_t = −q_x + bed_t and q_t = −ghη_x on a staggered 500 m grid with 2 s steps. The undisturbed depth falls linearly from 4000 m to 100 m between 160 and 410 km from the source. Horizontal and vertical scales differ. The bed profile, bed uplift and surface elevation each use a separate vertical scale. The displayed section runs from −240 to 600 km. No coastal reflection or inundation is modelled.

## From a crest to a flooded beach

Two follow-up clips use the same illustrative incident wave. This is a separate example from the offshore uplift calculation. Take a strip one metre wide parallel to a straight shoreline. No water enters or leaves through its sides.

* **volume** sweeps across one positive raised cosine lobe, 6 km long and 1 m high. The mean elevation over the lobe is 0.5 m. Integrating above still water gives 3000 m³ per metre of coast, or 3 million litres. The moving boundary measures area. It does not follow a parcel of water.
* **runup** zooms in on the beach. The dashed line marks the original shoreline. The orange region shows water on formerly dry ground. The sea readout sums signed changes from still water over the entire seaward domain, including the part outside the picture. The two volumes add to the incident excess, subject to display rounding. The land readout is the time integral of signed flux across the old shoreline. Backflow reduces it.

The nonlinear, depth-averaged model starts with a right-going simple wave centred 5 km offshore in 10 m of water. A plane beach rises 1 m per 200 m starting 2 km offshore. The finite volume solver uses Rusanov fluxes and hydrostatic reconstruction on a 4 m grid with 0.125 s steps. Closed ends, no infiltration, bottom friction, buildings or lateral spreading. Vertical distances are exaggerated. Neither the peak flooded volume nor the pulse size is a measured average or a site forecast.

The 12 s volume sweep and 17 s beach clip use the same palette and labels as the offshore view. The beach window spans 1000 m seaward and 800 m inland. The model runs from minute 5 to 16 on screen, pausing at peak storage (626 s). The front marker uses 1 cm depth as its cutoff. Volume includes even thinner layers. The 4 m calculation gives about 674 m³ on land per metre of coast, compared with about 679 m³ on a 2 m grid. That comparison checks numerical resolution only.

## What moves with the wave?

Play `orbits` then `ellipses`. Both show a 0.5 m amplitude wave in 10 m of still water. The wavelength changes from 16 to 60 m. The ideal red float follows the surface without inertia. The other markers follow water at mean depths of 3 and 8 m. The enlarged views share a scale. The silhouettes and marker sizes are illustrative. Time is rescaled uniformly within each clip.

Linear theory gives horizontal and upward displacements a sin(φ) and b cos(φ), where φ = ωt − kx, k = 2π/λ, a = A cosh(k(h−d))/sinh(kh) and b = A sinh(k(h−d))/sinh(kh). The free surface connects displaced surface particles. At the bed the vertical excursion vanishes. The wave travels right while the highlighted markers loop clockwise. The local velocity field has zero curl. A circular trajectory alone does not imply a vortex. These closed paths neglect higher-order drift, currents, wind and buoy dynamics. The markers use the course balls from `atoms.mjs`.

## Drift

`drift` zooms into the first example. Compare three cycles at the surface and at 3 m depth. In a progressive wave with no mean Eulerian current the leading Stokes displacement per period is πk(a²+b²). The diagram adds this steady drift to the linear orbit, omitting second-harmonic corrections. Dotted lines mark start positions. Small spheres record each completed cycle at the same phase. Both rows share a scale and the readout gives the drift per cycle, not the instantaneous displacement. Real floats can also be affected by wind, return currents and inertia.

## Lecture steps

The FYS-310 drawing conventions in STYLE-GUIDE.md use bench and Kolumbus. These older clips have their own clocks, so keys use seconds on the preset timeline. The diagram scales about the title to leave a caption line. Use `--steps --lang en` or `--steps --lang fi`.

* `drift` at 0.8, 2.3, 3.8, 9.8 s. Where is the net drift greatest?
* `orbits` at 0.0, 0.75, 1.5, 2.25 s. How does depth affect the orbit?
* `ellipses` at 0.0, 0.75, 1.5, 2.25 s. How does depth affect the orbit?
* `volume` at 1.0, 3.0, 5.5, 8.0 s. How can the height change at fixed volume?
* `runup` at 1.0, 6.0, 10.0, 15.0 s. What sets the highest water level?
* `speed` at 0.5, 3.0, 7.0, 11.0 s. When does depth alone set the speed?
* `limit` at 0.5, 3.0, 7.0, 11.0 s. When does depth alone set the speed?
* `tsunami` at 0.8, 2.0, 7.0, 12.7 s. Why does the wave grow in shallow water?
