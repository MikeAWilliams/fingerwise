# drill

`src/core/drill/index.ts`

## Purpose

Decides which card comes next: a pitch and the spelling it is written in. It knows only pitches and instrument definitions, never clef, staff, audio or UI, and takes its randomness as an injected parameter, so it is deterministic under test.

## Public interface

- `type RandomSource = () => number`: a value in `[0, 1)`, like `Math.random`.
- `class DrillError extends Error`: thrown for a bad range, an empty pool or an empty draw.
- `interface PoolOptions { lowest, highest, includeSharps }`.
- `fullRange(instrument): { lowest, highest }`: the instrument's written range.
- `buildPool(instrument, options): Pitch[]`: every pitch from `lowest` to `highest`, ascending, keeping only naturals (see [`isNatural`](pitch.md)) when `includeSharps` is false. Throws `DrillError` if `lowest > highest`, if either bound is outside the instrument's written range, or if the pool is empty.
- `interface DrillCard { pitch: Pitch; spelling: Spelling }` (F22-S01; [`Spelling`](pitch.md)).
- `cardPool(pitches): DrillCard[]` (F22-S01): each natural once, spelled `"sharps"`; each black key twice, `"sharps"` then `"flats"`. `buildPool` still owns the range checks and the naturals filter, so the full range gives 21 pitches and 29 cards.
- `drawCard(pool, previous, random): DrillCard`: uniform over the cards whose `pitch` is not `previous`, via `Math.floor(random() * candidates.length)`, so neither spelling of a pitch follows the other. When no candidate is left (the pool is one pitch, in one or two spellings) it draws from the whole pool. An empty pool throws `DrillError`. The module never calls `Math.random`.
- `drawWeighted(pool, previous, weight, random): DrillCard` (F06-S01, cards in F22-S01): like `drawCard`, but each candidate (the cards whose pitch is not `previous`) is chosen with probability proportional to `weight(card.pitch)`, by walking the weights against `random() * total`; both cards of a pitch get its one weight. With no candidate it returns `drawCard(...)`; an empty pool, or a candidate weight that is not finite and above zero, throws `DrillError`. When all candidate weights are equal it returns `drawCard(...)`, so uniform draws are unchanged exactly. It takes the weight as a function, so the drill never imports [progress](progress.md).
- `upAndDownCards(ascending): DrillCard[]` (F22-S02): the turn of `upAndDown` as cards, black keys spelled `"flats"` after the top note and `"sharps"` up to and including it; naturals are always `"sharps"`. The bottom note opens the turn, so both ends are sharps. An empty list throws `DrillError`.
- `upAndDown(ascending): Pitch[]` (F21-S01): one turn of an up-and-down run: `ascending` as given, then back down without its top and bottom note, so repeating the turn plays each end once and no note twice in a row (C D E then D, C D E then D). One note gives that note, two give both. An empty list throws `DrillError`. The drill knows nothing of the order setting or of cards: [app](app.md) loops the turn.
- `type ScaleId` (`"c-major" | "a-minor" | "f-major" | "d-minor" | "d-major" | "e-minor"`, F21-S03 added the two flat-key scales), `SCALE_IDS` (the list in that order) and `isScaleId(value)` (F21-S02), and `scaleNotes(id): Pitch[]`: the scale's eight notes from root to root, ascending (C4 to C5, A3 to A4 natural minor, F4 to F5, D4 to D5 natural minor, D4 to D5, E4 to E5 natural minor; F4 to F5 holds A♯4, which the app spells B♭), all inside the alto C range. Pitches only: the key signature and the label belong to [app](app.md), so the drill stays clear of clef and staff.

## Dependencies

`src/core/pitch` and `src/core/instrument` only.

## Tests

- `tests/core/drill.test.ts`: pool contents for the full range and sub-ranges, with and without sharps; bound and empty-pool errors; every candidate reachable under a stepping random; the previous pitch never drawn; the one-pitch pool; the module's imports are exactly `../pitch` and `../instrument` and it contains no `Math.random`.
- `tests/core/drill.test.ts` also covers `cardPool` (F22-S01: 29 cards over 21 pitches, a sharp and a flat per black key, naturals once) and `drawCard` (no pitch repeated in either spelling, a one-pitch pool in two spellings, equal weights for a black key's two cards).
- `tests/core/drill.test.ts` also covers `upAndDownCards` (F22-S02): A4, A♯4, B4 giving A, A♯, B, B♭; black keys at both ends once per turn as sharps; naturals only equal to `upAndDown`; one and two notes; the empty list.
- `tests/core/drill.test.ts` also covers `upAndDown` (F21-S01): 1, 2, 3 and 8 notes, the full pool with and without sharps, two turns joined with no note twice in a row, and the empty list.
- `tests/core/drill.test.ts` also covers the scales (F21-S02): each scale's exact notes, the list order, `isScaleId`, and every note inside the instrument's range.
- `tests/core/core-imports.test.ts`: covers this folder too (relative imports, no browser globals).
- `tests/extensibility/drill-layers.test.ts` (F01-S07): follows relative imports transitively from every drill file and fails if any reaches `src/render/`, `src/app/`, anything named clef or staff, `vexflow` or `preact`; in-memory source maps show the check fails for direct and transitive cases.
- `tests/extensibility/fixture-instrument.test.ts` (F01-S07): the pool and `drawCard` with a 6-hole fixture instrument (C5..C6).
- `tests/core/drill.test.ts` also covers `drawWeighted` (F06-S01): proportions 1:3 under a stepping random, every candidate reachable, the previous never drawn, one-pitch and empty pools, bad weights, equal weights matching `drawCard`, and that the source never mentions `../progress`.
