# F20-S02: Judge my playing at the top

- **Feature:** `../design.md`
- **Modules:** `src/app` (`Settings.tsx`, `settings-form.ts`, `judge-text.ts`), `docs/architecture/modules/app.md`
- **Depends on:** F20-S01

## Story

As a player, I want the microphone switch at the top of Settings with a line saying what it does in my mode, so that I know it is there and what turning it off changes.

## Acceptance criteria

Each item must be checkable and numbered so progress checklists can refer to it. Do not edit these once work starts; raise a change instead.
- **AC1:** Given Flashcards, then the Judge my playing checkbox is shown right under the Mode set. Given Song, then it is shown right under the Practice set. In both, it is unfolded and not inside a section.
- **AC2:** Given the checkbox is shown, then its help line under it is the [design's judge line](../design.md#wording) for Flashcards, Single note or Tempo, followed by "No audio is stored or sent.", and it is linked to the checkbox with `aria-describedby`.
- **AC3:** Given Settings is open, when the mode or practice is changed, then the judge help line changes at once to match.
- **AC4:** Given Tuner, then the checkbox and its help line are not shown, and the Microphone section shows `TUNER_HELP` as before.
- **AC5:** Given Flashcards or Song, then the Microphone section has no judge checkbox and no judge help line, and holds the tolerance. Its summary is as before.
- **AC6:** Given judging is unavailable in Flashcards or Song, then `JUDGE_UNAVAILABLE` shows under the judge help line, and the Microphone section is not opened for it. Given Tuner, then it shows in the Microphone section, which opens, as before.
- **AC7:** Given the checkbox is changed, then every setting that depends on judging behaves as before (smart sampling, the auto-advance retry note, Single note's advance delay, Scoring).
- **AC8:** Given the change, then `make verify` passes and the app module doc describes where the checkbox is.

## Notes

- The new judge lines replace `JUDGE_HELP`, whose second sentence is true only of Flashcards.

## Test approach

Settings view tests: the checkbox's place in each mode, the help line per mode and practice and its change on switching, Tuner, the unavailable notice in both places. By hand with `make dev`: block the microphone and check the notice.
