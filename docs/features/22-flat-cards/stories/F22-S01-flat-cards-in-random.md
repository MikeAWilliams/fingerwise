# F22-S01: Flat cards in Random

- **Feature:** `../design.md`
- **Modules:** core/drill, render/staff, app
- **Depends on:** F21-S03

## Story

As a player, I want flats as their own cards, so that I learn to read both spellings of a note.

## Acceptance criteria

- **AC1:** The checkbox reads "Include sharps and flats", and a saved include-sharps value carries over.
- **AC2:** With it ticked, Random's pool holds a sharp card and a flat card for every black-key pitch in the note range: 29 cards over the full range.
- **AC3:** With it unticked, only naturals are drawn.
- **AC4:** A flat card draws a ♭ on the note with no key signature.
- **AC5:** A flat card's revealed name is the flat, its tablature is that of the pitch, and the judge's heard note and pitch graph labels use flats.
- **AC6:** The same pitch is never drawn twice in a row, in either spelling.
- **AC7:** With smart sampling, both cards of a pitch are weighted by its one need score, and a grade on either updates it.
- **AC8:** Scale order, Song and Tuner are unchanged.

## Test approach

Unit tests for the pool, the draw and the staff layout of a flat. The label and card checked by hand in the browser.
