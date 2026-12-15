# F21: Flashcard orders

- **Status:** designed

> Shaped in dialog on 2026-12-14. Values marked *default* were not discussed and are open to change in review.

## Goal

Besides random cards, Flashcards can run through notes in order: the whole range up and down, or a named scale.

## Behavior

**Order**

A new setting under Flashcards, **Order**, with three described choices:

| Order | Cards |
| --- | --- |
| Random (the default) | As today, including smart sampling. |
| Up and down | Every note of the pool from the lowest to the highest and back. |
| Scale | One octave of the chosen scale, root to root, up and back. |

"Mode" keeps its meaning (Flashcards, Song, Tuner).

**Scales**

A list of six, shown only when Order is Scale. There are no separate root and type pickers, and no other scales for now.

| Scale | From and to | Key signature | Altered notes |
| --- | --- | --- | --- |
| C major (*default*) | C4 to C5 | none | none |
| A minor | A3 to A4 | none | none |
| F major | F4 to F5 | one flat | B♭ |
| D minor | D4 to D5 | one flat | B♭ |
| D major | D4 to D5 | two sharps | F♯, C♯ |
| E minor | E4 to E5 | one sharp | F♯ |

Ranges are written pitch. The minors are natural minors.

**Running a sequence**

- A run starts on the bottom note. The top note is played once. After the way down, the run starts again, so the bottom note is also played once between rounds: C D E F G A B C B A G F E D, then C.
- It loops until the player leaves. There is no finish screen.
- A wrong note changes nothing about the order. Reveal, auto-advance, retry, play note and the judge work as with random cards.
- Closing Settings or reloading starts again from the bottom note.
- The header shows the run: the scale's name, or "Up and down". Random shows nothing, as today.

**Which other settings apply**

- **Up and down** follows the note range and Include sharps. Notes have no key and are spelled with sharps. [F22](../22-flat-cards/design.md) later spells the way down with flats.
- **Scale** ignores both; they are hidden and keep their values.
- **Smart sampling** is hidden in both and keeps its value. No priority is shown on the card.
- Grades are recorded as they are with random cards: only while Judge my playing and the stored smart sampling setting are both on.

**Spelling** ([ADR 0015](../../architecture/decisions/0015-note-spelling-follows-the-key.md))

A scale card shows the key signature, and flat keys name notes with flats.

## Out of scope

- Other scales, including harmonic and melodic minor, pentatonics, blues and other modes.
- Root to root scales on F♯, G and A♭: the range A3 to F5 holds no full octave of them. E minor covers G major's notes.
- Two-octave scales, arpeggios, thirds and other patterns.
- Any change to Song or Tuner.

## Modules touched

- `src/core/drill`: the up-and-down sequence and the scale list, as pitches only.
- `src/core/settings`: the order and the chosen scale. Stored data without them gets Random and C major.
- `src/core/pitch`: names with flats.
- `src/render/staff`: the one-flat key signature.
- `src/app`: the settings controls, the card source, the header and the card's note names.

`README.md`'s Modes section needs updating when this is built.

## Data

Two new settings, in the defaults file and storage: the order and the scale.
