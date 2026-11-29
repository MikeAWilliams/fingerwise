# F20-S06: No lonely sections

- **Feature:** `../design.md`
- **Modules:** `src/app` (`Settings.tsx`, `settings-form.ts`, `app.css`), `docs/architecture/modules/app.md`
- **Depends on:** F20-S05

## Story

As a player, I want Metronome and Tolerance shown directly at the top of Settings, so that I do not open a section to find a single setting.

## Acceptance criteria

Each item must be checkable and numbered so progress checklists can refer to it. Do not edit these once work starts; raise a change instead.
- **AC1:** Given Flashcards or Song, then Tolerance (¢) and its help line are in the judge group, right after the judge help line and any unavailable notice, with a little more space above it than between the lines inside the group. It is shown, and works, whether judging is on or off, as before.
- **AC2:** Given Tuner, then the top block has, after Mode, one group holding `TUNER_HELP`, the unavailable notice when judging is unavailable, then Tolerance and its help line.
- **AC3:** Given Song with Tempo, then Metronome and its help line are their own group in the top block, after Scoring (or after the judge group while Scoring is hidden). In Single note, Flashcards and Tuner it is not shown, and its value is kept.
- **AC4:** Given any mode, then there is no Tempo section and no Microphone section. The folded sections are Cards and Sound in Flashcards, Song and Single note in Song with Single note, and Song alone in Song with Tempo. The first one opens, as before.
- **AC5:** Given Tuner, which has no folded sections left, then the divider is not shown.
- **AC6:** Given the change, then every setting keeps its value, range and effect, and `make verify` passes, and the app module doc describes the top block's groups and the remaining sections.

## Notes

- Raised at acceptance of F20 on 2026-11-29: "now tempo and microphone each have one lonely setting. lets move those settings to be exposed directly and loose their headers". Placing them in the top block was chosen in dialog the same day.
- This removes the Microphone section's summary and its open-for-a-message rule ([F20-S02](F20-S02-judge-at-the-top.md) AC5, AC6) and the Tempo section that [F20-S01](F20-S01-described-choices.md) AC6 and [F20-S05](F20-S05-scoring-at-the-top.md) AC4 describe. The unavailable notice in Tuner is now always in view, so nothing needs opening for it.
- Tolerance is not greyed out with judging off, so nothing changes in what it does (the design's out of scope).

## Test approach

`settings-form.ts` helpers: `settingsSections` by mode and practice, when Metronome shows. By hand with `make dev`: each mode and practice, judging on and off, the unavailable notice in Tuner, light and dark, 360 px.
