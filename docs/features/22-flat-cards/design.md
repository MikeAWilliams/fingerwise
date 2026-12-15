# F22: Flat cards

- **Status:** designed

> Shaped in dialog on 2026-12-14. Values marked *default* were not discussed and are open to change in review. Built after [F21](../21-flashcard-orders/design.md).

## Goal

The player learns to read flats as well as sharps.

## Behavior

**The setting**

The **Include sharps** checkbox becomes **Include sharps and flats**. One checkbox turns on both. A saved "include sharps" carries over, so a player who has it ticked starts seeing flats.

**Random**

- Each black-key pitch in the range is two cards: a sharp one (A♯) and a flat one (B♭). The full range goes from 21 cards to 29.
- A flat card draws the note with a ♭ on its own line, with no key signature. Its revealed name, the judge's heard note and the pitch graph's labels use flats (*default* for the last two).
- The fingering is the same for both cards.
- The same pitch is never drawn twice in a row, so A♯ does not follow B♭ (*default*).
- Black-key pitches come up about twice as often as naturals, because each is two cards.
- With smart sampling, both cards of a pitch share its need score, and each is weighted by it (*default*).

**Up and down**

- On the way up, black-key notes are sharps; on the way down, flats: A, A♯, B, then B, B♭, A.
- The top and bottom notes are played once, as before. If either is a black key, it is spelled as a sharp (*default*).

**Unchanged**

- Scale order, Song and Tuner.
- The note range pickers name notes with sharps (*default*).
- The rule that blocks unticking the box when the range would be empty.

## Out of scope

- C♭, F♭, B♯, E♯ and double sharps or flats.
- Turning sharps and flats on separately.
- Separate progress for each spelling.

## Modules touched

- `src/core/drill`: a pool of cards (pitch and spelling), and the spelling in the up-and-down sequence.
- `src/render/staff`: a flat accidental without a key signature.
- `src/app`: the checkbox label, the card source and the card's note names.

`README.md`'s Modes section needs checking when this is built.

## Data

No new settings. The stored include-sharps value now means sharps and flats.

## Decisions

[ADR 0016](../../architecture/decisions/0016-flats-are-separate-cards.md).
