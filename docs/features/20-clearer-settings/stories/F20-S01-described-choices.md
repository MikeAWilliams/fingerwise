# F20-S01: Mode and Practice as described choices

- **Feature:** `../design.md`
- **Modules:** `src/app` (`Settings.tsx`, `settings-form.ts`, `app.css`), `docs/architecture/modules/app.md`, `docs/glossary.md`
- **Depends on:** none

## Story

As a player, I want to see every mode and every kind of song practice with a line saying what it does, so that I can choose without trying each one.

## Acceptance criteria

Each item must be checkable and numbered so progress checklists can refer to it. Do not edit these once work starts; raise a change instead.
- **AC1:** Given Settings, then Mode is a set of three radio buttons, Flashcards, Song and Tuner in that order, in a `fieldset` with the legend "Mode", and there is no Mode drop-down list.
- **AC2:** Given Settings, then each mode option shows its description from the [design's wording](../design.md#wording) under its name, whichever mode is chosen.
- **AC3:** Given a mode option, when its name or its description is clicked or tapped, then that mode is chosen. Arrow keys move between the options.
- **AC4:** Given the chosen mode, then its option is marked by its radio dot and also by a highlighted border or background.
- **AC5:** Given Song mode, then a Practice radio set (Single note, Tempo, in that order, legend "Practice") is shown right under Mode, unfolded, with each option's description from the design's wording. Given Flashcards or Tuner, then it is not shown.
- **AC6:** Given Song mode, then there is no Practice section. A folded section titled with the chosen practice's name, "Single note" or "Tempo", holds that practice's settings as before, and its summary lists their values without the practice's name.
- **AC7:** Given each description, then it is linked to its radio button with `aria-describedby`.
- **AC8:** Given a mode or practice is changed, then the sections shown change at once, every setting keeps its value, and the change takes effect when Settings closes, as before.
- **AC9:** Given Settings on a 360 px wide screen, then nothing scrolls sideways and every option is at least 44 px tall.
- **AC10:** Given the change, then `make verify` passes, and the app module doc and the glossary's Mode and Practice entries describe the radio sets.

## Notes

- Stored settings are unchanged; `MODE_LABELS` and `PRACTICE_LABELS` keep their values.
- ADRs 0012 and 0014 stand; see the design's [Modules touched](../design.md#modules-touched).

## Test approach

Settings view tests: the radio sets, their order and descriptions, choosing by name and by description, Practice shown only in Song, the section named after the practice and its summary. By hand with `make dev`: keyboard arrows, the chosen-option highlight in light and dark, and a phone-width window.
