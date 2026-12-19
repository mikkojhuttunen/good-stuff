# Scene audit

Sampled the first CLIPS preset at 2 s in all 49 scenes, in directory order,
with bench and the scene style (plain for string-modes through xray-diffraction).
Inspected render.sh PNGs and contact-sheet.sh strips. This samples layout,
not every transition. No private look modules were present.

* String-modes silently maps bench to nightlab. Its standalone renderer
  duplicates palette selection, font mapping and title layout.
* In ramp/blocks the three blocks start on top of each other. This is the
  shared initial condition. Read the separate energy bars until they split.
  The last speed readout is close to the slow-motion footer.
* Pipes places the dots explanation at y=995 and the pressure summary at
  1000. Both intrude into the proposed caption band. Beats/intervals puts
  its hint at 980. Timbre/shapes has a low final axis. Keep the labels
  above the caption or suppress redundant explanations in slide mode.
* Ewald and xray-diffraction repeat triangular vector heads outside arrows
  and vectors. Laser-modes and laser-threshold repeat the same text renderer.
  Twenty scenes duplicate one-decimal Finnish formatting.
* The optical centre line in lens-focusing and crystal construction lines
  are guides, not plot axes. Preserve those and the specialised optical
  paths. The table records direct imports, including clip files. A dash
  can also mean a helper is inapplicable (e.g. no atoms in an eclipse).
* No further clear collisions at contact-sheet scale. Check the dense
  rainbow rays, airglow low-altitude peaks and phonon plots at lecture size.

## Shared drawing imports before revision

| Scene | Direct helpers |
|---|---|
| airglow | plot |
| airy | plot |
| aurora-atoms | plot |
| aurora-border | plot |
| aurora-particles | — |
| beats | plot, trace |
| bow-polarisation | plot |
| collisions | atoms |
| crepuscular-rays | plot |
| decay | plot |
| diamond | plot, atoms |
| diffraction | — |
| earth-shadow | plot |
| ewald | plot, atoms |
| fogbow | plot |
| gaussian-beam | — |
| grating | plot |
| green-flash | plot |
| ice-halos | plot |
| interference | plot |
| laser-modes | — |
| laser-threshold | — |
| laue | plot, atoms |
| lens-focusing | — |
| lunar-eclipse | plot |
| mirage | plot |
| mirage-flash | plot |
| multiple-scattering | plot |
| noctilucent | plot |
| phonon-2d | atoms |
| phonon-chain | plot, atoms |
| phonon-diatomic | plot, atoms |
| phonon-polarisations | plot, atoms |
| pipes | plot |
| radon-chain | plot, atoms |
| rainbow | plot |
| ramp | plot, vectors, atoms, trace |
| random-walk | plot |
| rect-aperture | plot |
| sky-colour | plot |
| sky-polarisation | plot |
| solar-eclipse | plot |
| sparkle | plot |
| string-modes | — |
| throws | plot, vectors, atoms, trace |
| timbre | plot, trace |
| twilight-sky | plot |
| water-waves | plot, atoms |
| xray-diffraction | plot, atoms |

## Follow-up

* Core now supplies the bench title, the laser labels and the preset
  slide layout. Ewald and X-ray diffraction use the shared arrow renderer.
  A second pass with the private marker and tip options exercised the
  X-ray basis vectors. Private modules are external to this repository.
* The music plots leave room below the axes. The pipe pressure summary
  and interval hint give way to the slide caption. Ramp keeps its
  common starting point and separates the readouts from the footer.
* Contact sheets covered every key in both languages. PDF text bounds
  exposed the long Finnish Earth-shadow subtitle and the pair of
  nitrogen wavelengths. The subtitle was shortened and the wavelength
  labels staggered.
* Font inspection found that the middle dot and some mathematical
  punctuation selected another kit font. Bench now uses supported
  separators and the renderer limits Kolumbus-only exports to that
  font directory, including the regular face for missing bold glyphs.
* The last Finnish sideways landing readout ran past the right edge.
  Moving the readouts left keeps the landing time in view. The Finnish
  mirage note is shorter. The sky polarisation filter angle uses α and sits
  clear of the vertical axis label and the band legend below the axis.
