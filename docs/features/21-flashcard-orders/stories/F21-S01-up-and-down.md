# F21-S01: Up and down order

- **Feature:** `../design.md`
- **Modules:** core/drill, core/settings, app
- **Depends on:** none

## Story

As a player, I want cards that climb my note range and come back down, so that I learn neighbouring fingerings in order.

## Acceptance criteria

- **AC1:** In Flashcards, Settings shows an Order choice with Random and Up and down, each with a help line. Random is the default, also for settings saved before this story.
- **AC2:** With Random, cards, smart sampling and the header behave as before.
- **AC3:** With Up and down, the first card is the lowest note of the pool; each next card is the next note up to the highest, then down again, repeating without a break. The highest and lowest notes each appear once per turn.
- **AC4:** The pool follows the note range and Include sharps.
- **AC5:** A wrong or missed note does not change the order.
- **AC6:** Closing Settings or reloading starts again from the lowest note.
- **AC7:** With Up and down, the smart sampling control is hidden, its value is kept, and no priority is shown on the card.
- **AC8:** With Up and down, the header shows "Up and down".
- **AC9:** The chosen order is saved.
- **AC10:** With Up and down, a grade is recorded only when Judge my playing and the stored smart sampling setting are both on.

## Test approach

Unit tests for the sequence, settings validation and which grades are recorded. Settings view and header by hand in the browser.
