# drill

`src/core/drill/index.ts`

## Purpose

Decides which pitch comes next. It knows only pitches and instrument definitions, never clef, staff, audio or UI, and takes its randomness as an injected parameter, so it is deterministic under test.

## Public interface

- `type RandomSource = () => number`: a value in `[0, 1)`, like `Math.random`.
- `class DrillError extends Error`: thrown for a bad range, an empty pool or an empty draw.
- `interface PoolOptions { lowest, highest, includeSharps }`.
- `fullRange(instrument): { lowest, highest }`: the instrument's written range.
- `buildPool(instrument, options): Pitch[]`: every pitch from `lowest` to `highest`, ascending, keeping only naturals (see [`isNatural`](pitch.md)) when `includeSharps` is false. Throws `DrillError` if `lowest > highest`, if either bound is outside the instrument's written range, or if the pool is empty.
- `drawPitch(pool, previous, random): Pitch`: uniform over the pool minus `previous`, via `Math.floor(random() * candidates.length)`. A pool of one returns that pitch even when it is `previous`. An empty pool throws `DrillError`. The module never calls `Math.random`.
- `drawWeighted(pool, previous, weight, random): Pitch` (F06-S01): like `drawPitch`, but each candidate (the pool minus `previous`) is chosen with probability proportional to `weight(pitch)`, by walking the weights against `random() * total`. A pool of one returns that pitch; an empty pool, or a candidate weight that is not finite and above zero, throws `DrillError`. When all candidate weights are equal it returns `drawPitch(...)`, so uniform draws are unchanged exactly. It takes the weight as a function, so the drill never imports [progress](progress.md).
- `upAndDown(ascending): Pitch[]` (F21-S01): one turn of an up-and-down run: `ascending` as given, then back down without its top and bottom note, so repeating the turn plays each end once and no note twice in a row (C D E then D, C D E then D). One note gives that note, two give both. An empty list throws `DrillError`. The drill knows nothing of the order setting or of cards: [app](app.md) loops the turn.
- `type ScaleId` (`"c-major" | "a-minor" | "f-major" | "d-minor" | "d-major" | "e-minor"`, F21-S03 added the two flat-key scales), `SCALE_IDS` (the list in that order) and `isScaleId(value)` (F21-S02), and `scaleNotes(id): Pitch[]`: the scale's eight notes from root to root, ascending (C4 to C5, A3 to A4 natural minor, F4 to F5, D4 to D5 natural minor, D4 to D5, E4 to E5 natural minor; F4 to F5 holds A♯4, which the app spells B♭), all inside the alto C range. Pitches only: the key signature and the label belong to [app](app.md), so the drill stays clear of clef and staff.

## Dependencies

`src/core/pitch` and `src/core/instrument` only.

## Tests

- `tests/core/drill.test.ts`: pool contents for the full range and sub-ranges, with and without sharps; bound and empty-pool errors; every candidate reachable under a stepping random; the previous pitch never drawn; the one-pitch pool; the module's imports are exactly `../pitch` and `../instrument` and it contains no `Math.random`.
- `tests/core/drill.test.ts` also covers `upAndDown` (F21-S01): 1, 2, 3 and 8 notes, the full pool with and without sharps, two turns joined with no note twice in a row, and the empty list.
- `tests/core/drill.test.ts` also covers the scales (F21-S02): each scale's exact notes, the list order, `isScaleId`, and every note inside the instrument's range.
- `tests/core/core-imports.test.ts`: covers this folder too (relative imports, no browser globals).
- `tests/extensibility/drill-layers.test.ts` (F01-S07): follows relative imports transitively from every drill file and fails if any reaches `src/render/`, `src/app/`, anything named clef or staff, `vexflow` or `preact`; in-memory source maps show the check fails for direct and transitive cases.
- `tests/extensibility/fixture-instrument.test.ts` (F01-S07): the pool and `drawPitch` with a 6-hole fixture instrument (C5..C6).
- `tests/core/drill.test.ts` also covers `drawWeighted` (F06-S01): proportions 1:3 under a stepping random, every candidate reachable, the previous never drawn, one-pitch and empty pools, bad weights, equal weights matching `drawPitch`, and that the source never mentions `../progress`.
