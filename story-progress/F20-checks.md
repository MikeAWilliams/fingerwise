# F20 checks by hand

Done once at Closing, after all six stories are built. Run `make dev` and open Settings. No playing is needed except one short note in step 5.

## 1. The Mode set (S01)

- [ ] All three modes show with their descriptions, whichever is chosen. Read them: do they say what each mode does? Note any wording to change.
- [ ] Click a description (not the name or the dot): the mode changes.
- [ ] Tab to the Mode set, then use the arrow keys: the choice moves and the sections below change.
- [ ] The chosen mode is clear at a glance in light and in dark (switch the system theme). The dot shows as well as the highlight.
- [ ] Switch modes, change nothing, switch back: every setting still has its value. Close Settings: the chosen mode is the one shown.

## 2. The Practice set (S01)

- [ ] In Song, Practice shows right under Mode with both descriptions. In Flashcards and Tuner it is gone.
- [ ] The folded section under the Song section is titled "Single note" or "Tempo" to match, holds that practice's settings, and its closed summary makes sense (try Tempo with judging on and off).

## 3. Judge my playing (S02)

- [ ] In Flashcards it is under Mode; in Song under Practice. Its help line matches the mode and changes at once when you switch mode or practice.
- [ ] In Tuner it is gone, and the Tuner line shows in its place.
- [ ] Block the microphone in the browser and close and reopen Settings in Flashcards: the "unavailable" notice is under the checkbox. (Tuner: see 4c.)

## 4. Help lines (S03)

- [ ] Open every section in every mode and practice and read the help lines. Note any that are unclear, wrong or not needed.
- [ ] Existing notes still show after the help line: turn judging off (Needs Judge my playing under smart sampling), turn it on with auto-advance (the retry note), Single note with judging on (Used with the microphone off).
- [ ] No tooltip appears on hover anywhere in Settings.

## 4a. Room at the top (S04)

- [ ] In Flashcards and in Song (both practices): Mode, Practice and Judge my playing read as separate groups, and the judge help line sits close under its checkbox.
- [ ] A thin line separates the top block from the first section, visible but quiet in light and in dark. In Tuner the line sits right under Mode.
- [ ] Does it still feel crowded? If so, say whether more space or shorter descriptions would help.

## 4b. Scoring at the top (S05)

- [ ] Song, Tempo, judging on: Scoring shows right under the judge help line as its own group, with Live feedback and After the song each described. The chosen one is highlighted.
- [ ] Turn judging off: Scoring goes at once. Turn it back on: it returns with the same choice. Switch to Single note, Flashcards or Tuner: it is gone.
- [ ] Choose After the song, close Settings and play a few notes: the view stays clean and the score comes at the end. Back to Live feedback: the lanes fill as you play.
- [ ] Is the choice now obvious? Is the top block in Tempo too tall at 360 px?

## 4c. No lonely sections (S06)

- [ ] Flashcards and Song: Tolerance sits in the judge group under the judge line, a little apart, with its help line. It still changes and saves with judging off.
- [ ] Tuner: under Mode, the Tuner line, then Tolerance. No sections and no divider. Block the microphone and reopen Settings: the unavailable notice shows under the Tuner line.
- [ ] Song, Tempo: Metronome is its own group last in the top block (after Scoring, or after the judge group with judging off). Below the divider only the Song section.
- [ ] Song, Single note: no Metronome; the sections are Song and Single note.
- [ ] Nowhere is there a Microphone or Tempo section.

## 5. Behaviour unchanged

- [ ] Flashcards with judging on: play one easy note on a card and see it graded as before.
- [ ] Song, Single note and Tempo each start and behave as before after closing Settings.

## 6. Layout and review

- [ ] Phone width (360 px in the browser's responsive mode): nothing scrolls sideways, each option is a comfortable tap size, the Close button stays reachable at the bottom.
- [ ] How long is the top block (Mode, Practice, judge) on a phone? If it feels like too much before the first section, say so; the descriptions can shorten.
- [ ] With a screen reader or the browser's accessibility panel, a radio option reads its description and a control reads its help line.
- [ ] Code review: one `ChoiceSet` used for both sets, wording only in `settings-form.ts` and `judge-text.ts`, `JUDGE_HELP` gone, `app.md` and the glossary match what you see.
