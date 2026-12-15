# 0016: Flats are separate cards

- **Status:** accepted
- **Date:** 2026-12-14

## Context

The player wants to read flats as well as sharps. [ADR 0015](0015-note-spelling-follows-the-key.md) spells everything without a key with sharps, and lets only the pitch reach the drill.

## Decision

- Without a key, a black-key pitch may be drilled as two cards, one spelled as a sharp and one as a flat.
- A card is a pitch and a spelling. The drill's pool may hold both cards of a pitch.
- Pitch is still the single internal representation: the judge, progress and the tablature table see only the pitch, so both cards share one fingering and one need score.

This replaces ADR 0015 only where it says unkeyed notes are always sharps and the drill sees only the pitch. Keyed spelling is unchanged.

## Alternatives considered

- **Pick a spelling at random when a black-key pitch is drawn.** No change to the pool, but the two are then not separate cards.
- **A separate need score for each spelling.** It would track reading apart from fingering, at the cost of changing stored progress.
