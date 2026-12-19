# Radon decay chain: secular equilibrium

- **Course or theme:** Nuclear physics
- **Status:** drafted (scene `animations/scenes/radon-chain`)
- **Date:** 2026-12-13

## Concept
Radon-222 decays through four short-lived daughters (Po-218, Pb-214, Bi-214, with Po-214 folded in) to Pb-210. With the real half-lives, from 3.8 days down to 3 minutes, a sealed sample shows how each daughter's activity rises until it matches the radon's.

## Learning goal
In a chain whose parent is much longer-lived than its daughters, every daughter reaches the parent's activity (secular equilibrium) and then decays with the parent's half-life. A single atom, in contrast, takes a random path with random waiting times.

## Where it fits
Nuclear physics theme, after the exponential decay law and the Bateman equations. Why radon matters for the public (indoor air) is a good hook. No course material is copied.

## Sketch
Clip `equilibrium`: five shaded balls in a row with alpha and beta arrows and half-lives; below, four activity curves on a logarithmic time axis (1 s to 46 days) that climb onto one curve. Clip `lifelines`: twelve seeded atoms, each row coloured by the member the atom is in, starting at the radon decay. Physics in `engine/physics/decay.mjs` (Bateman, activities, jump times), tested against Runge-Kutta integration and Monte Carlo.

## Style notes
Bench palette with the plain style, shaded balls from `engine/atoms.mjs`, graph from `engine/plot.mjs`, Kolumbus font. Half-lives are rounded; check a nuclear data table before quoting more digits.

## Rights check
- [x] Original idea and wording; half-lives are public physical data; nothing copied from a textbook, paper or slide deck.

Lecture slides in English and Finnish are drafted for `radon-chain` (`--steps`).
