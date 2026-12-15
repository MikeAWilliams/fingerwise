# F21-S02: Scale order with C, A minor, D and E minor

- **Feature:** `../design.md`
- **Modules:** core/drill, core/settings, render/staff, app
- **Depends on:** F21-S01

## Story

As a player, I want to drill a named scale, so that I learn the fingerings of a key.

## Acceptance criteria

- **AC1:** Order gains a third choice, Scale, with a help line.
- **AC2:** With Scale chosen, a Scale list offers C major (C4 to C5), A minor (A3 to A4), D major (D4 to D5) and E minor (E4 to E5). C major is the default. The list is hidden for other orders.
- **AC3:** The cards are the scale's notes from the bottom root to the top root and back, repeating, with each end played once per turn.
- **AC4:** D major cards show the two-sharp key signature and E minor the one-sharp one; notes in the key have no sign of their own.
- **AC5:** The note range, Include sharps and smart sampling controls are hidden, their values are kept, and the range and sharps do not affect the scale.
- **AC6:** The header shows the scale's name.
- **AC7:** A wrong note does not change the order, and closing Settings or reloading starts from the bottom root.
- **AC8:** The chosen scale is saved.
- **AC9:** Grades are recorded under the same condition as in F21-S01 AC10.

## Notes

Flat keys come in S03.

## Test approach

Unit tests for each scale's pitches and for settings validation. Key signatures, settings and header by hand in the browser.
