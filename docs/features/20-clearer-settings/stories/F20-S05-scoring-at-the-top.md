# F20-S05: Scoring at the top

- **Feature:** `../design.md`
- **Modules:** `src/app` (`Settings.tsx`, `settings-form.ts`), `docs/architecture/modules/app.md`, `docs/glossary.md`
- **Depends on:** F20-S04

## Story

As a player, I want to choose between live feedback and scoring after the song at the top of Settings, so that I see the choice without opening the Tempo section.

## Acceptance criteria

Each item must be checkable and numbered so progress checklists can refer to it. Do not edit these once work starts; raise a change instead.
- **AC1:** Given Song with Tempo and Judge my playing on, then a **Scoring** radio set shows in the top block right after the judge group, as its own group, with Live feedback and After the song each with its [description](../design.md#wording), built like the Mode and Practice sets.
- **AC2:** Given Judge my playing is off, or Single note, Flashcards or Tuner, then the Scoring set is not shown, and the stored scoring keeps its value.
- **AC3:** Given Settings is open in Tempo, when Judge my playing is turned on or off, then the Scoring set shows or goes at once.
- **AC4:** Given the Tempo section, then it holds only the metronome and its help line; the Scoring list and its help line are gone from it. Its closed summary is `metronome on` or `metronome off`.
- **AC5:** Given a scoring is chosen, then the song is scored as before (live or after the song), and it takes effect when Settings closes, as every setting does.
- **AC6:** Given the change, then `make verify` passes, and the app module doc and the glossary's Scoring entry say where the choice is.

## Notes

- Raised at acceptance of F20 on 2026-11-29: "the Live feedback vs after the song needs to be higher in the settings to make it more obvious". The radio set and hiding it with judging off were chosen in dialog the same day.
- This replaces, for Scoring only, [F20-S03](F20-S03-help-lines.md)'s Scoring help line (the two descriptions carry its text) and [F20-S01](F20-S01-described-choices.md)'s Tempo summary with the scoring in it. S03's other thirteen help lines stand.
- It is hidden, not greyed out, with judging off: the judge help line already says "Off: play along with no score", and a greyed set of bordered options at the top would add to the pile [F20-S04](F20-S04-room-at-the-top.md) cleared.

## Test approach

`settings-form.ts` helpers: when the Scoring set shows, its descriptions, the Tempo controls and summary, the thirteen help lines. By hand with `make dev`: Tempo with judging on and off, switching practice and mode, light and dark, 360 px.
