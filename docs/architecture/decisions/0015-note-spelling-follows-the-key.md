# 0015: Note spelling and key signature follow the key

- **Status:** accepted
- **Date:** 2026-12-14

## Context

A pitch is a MIDI number and its name uses sharps only. The scale drills of [F21](../../features/21-flashcard-orders/design.md) include F major and D minor, whose B♭ would be shown as A♯. Spelling depends on the key, not on the pitch.

## Decision

- Pitch stays the single internal representation. A B♭ and an A♯ are the same pitch.
- Spelling is a display choice, made from the key in use. Names and the staff are given the key; the drill, the judge, progress and the tablature table see only the pitch.
- A card drilled in a key draws that key's signature, and only notes outside it get a sign on the note.
- In a flat key, note names on the card (the reveal and the judge's heard note) use flats.
- Everything without a key stays as it is: C major, named with sharps.

## Alternatives considered

- **A sign on every altered note, no key signature.** Easier at first, but not how tunes are written.
- **Keep sharps everywhere.** F major would be shown with A♯, which teaches the scale wrongly.
- **Carry the spelling in the pitch.** Every layer would have to handle two forms of one sound, against the single representation.
