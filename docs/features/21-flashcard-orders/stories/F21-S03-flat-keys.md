# F21-S03: F major and D minor, spelled with flats

- **Feature:** `../design.md`
- **Modules:** core/pitch, core/drill, render/staff, app
- **Depends on:** F21-S02

## Story

As a player, I want F major and D minor to read as they are written in music, so that I learn B♭ as B♭.

## Acceptance criteria

- **AC1:** The Scale list also offers F major (F4 to F5) and D minor (D4 to D5).
- **AC2:** Their cards show the one-flat key signature, and B♭ is drawn on the B line with no sign of its own.
- **AC3:** The revealed name of that note is B♭, and its tablature is the same as A♯'s.
- **AC4:** In these scales, the judge's heard note and the pitch graph's labels name black-key notes with flats.
- **AC5:** A heard B natural is named B, without a sharp or flat.
- **AC6:** Random, Up and down, the other scales, Song and Tuner spell notes as before.

## Notes

[ADR 0015](../../../architecture/decisions/0015-note-spelling-follows-the-key.md).

## Test approach

Unit tests for flat names and the staff layout in a flat key. The card checked by hand in the browser.
