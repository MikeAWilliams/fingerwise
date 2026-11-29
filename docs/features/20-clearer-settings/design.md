# F20: Clearer settings

- **Status:** designed

> A quick fix (`quick-fix/clearer-settings`), shaped in dialog on 2026-11-29. The Settings button is easy to find and the mode-first layout of [F16](../16-setting-clarification/design.md) works, but the three modes do not say what they do, and the settings that change the most (Practice, Judge my playing) are folded away where only exploring finds them. Values marked *default* were not discussed and are open to change in review.

## Goal

Settings explain themselves. Each mode, and each kind of song practice, is shown with a line saying what it does, so the player can compare them without trying each one. The choices that change how a mode behaves sit at the top, unfolded. Inside the folded sections, every setting whose meaning is not obvious has a short help line under it.

## Behavior

**The top of Settings**

The choices that decide how the app behaves come first, unfolded, in this order:

1. **Mode** (decided 2026-11-29): a set of radio buttons, not a drop-down list. All three are shown, Flashcards, Song and Tuner, each with its [description](#wording) under its name. The whole option (name and description) is the click or tap target.
2. **Practice**, in Song mode only (decided 2026-11-29): radio buttons for Single note and Tempo, each with its description, right under Mode. It is no longer a folded section.
3. **Judge my playing**, in Flashcards and Song (decided 2026-11-29): the checkbox moves out of the Microphone section to here. Its help line says what it does in the current mode and practice, then "No audio is stored or sent." (*default*). It is hidden in Tuner, which always listens, as today.
4. **Scoring**, in Tempo with Judge my playing on (decided 2026-11-29, at acceptance): radio buttons for Live feedback and After the song, each with its description, right under the judge help line. It is hidden while judging is off, single note is chosen, or the mode is not Song, and keeps its value. It is no longer in the Tempo section.
5. **Tolerance** and **Metronome** (decided 2026-11-29, at acceptance, [F20-S06](stories/F20-S06-no-lonely-sections.md)): the Microphone and Tempo sections each held one setting, so both sections go. Tolerance joins the judge group, after the judge help line and any unavailable notice; in Tuner it forms a group under Mode with the `TUNER_HELP` line and the unavailable notice. Metronome is its own group after Scoring, in Tempo only. Each keeps its help line.

- The chosen option is marked by its radio dot and by a highlighted border or background (*default*). Colour is never the only sign.
- The judge help line changes as soon as the mode or practice is changed, so it always describes the selected one.
- The "judging is unavailable" notice (`JUDGE_UNAVAILABLE`) shows under the checkbox (*default*). In Tuner, which has no checkbox, it shows under the Tuner line (F20-S06).
- Choosing a mode or practice shows its sections at once, as the drop-downs do now, and takes effect when Settings closes, as every setting does.
- **Room at the top** (decided 2026-11-29, at acceptance): Mode, Practice, Judge my playing (with Tolerance), Scoring and Metronome are each a group with more space between groups than inside them, and a thin divider line separates the top block from the folded sections, so the view does not read as one pile.
**The folded sections**

- The sections are as today, with these changes:
  - Song mode's Practice section is replaced by a section named after the chosen practice (*default*). Since [F20-S06](stories/F20-S06-no-lonely-sections.md) only **Single note** has one; Tempo's settings are all at the top. Its folded summary lists its values without the practice's name: "fingering 3 s, advance 3 s" (*default* wording).
  - The Microphone section is gone (F20-S06): the judge checkbox, Tolerance and, in Tuner, the Tuner line are at the top.
- The folded sections are Cards and Sound in Flashcards; Song, then Single note in Single note; Song alone in Tempo; none in Tuner, which then has no divider. The first one opens, as before (*default*).
- Settings whose meaning is not obvious get a **help line**: a short line of muted text under the control, always shown, using the `settings-note` look (decided 2026-11-29). There are no hover tooltips and no ⓘ buttons, so the help works the same with touch and with a keyboard, and nothing is hidden behind an extra tap.
- Existing notes stay and show as they do now, after the help line: Needs Judge my playing, the auto-advance retry note, Used with the microphone off, the sound sum message and the sharps block.
- The lowest note, highest note, include sharps and the song text box get no new help line. The text box keeps its own.

**Accessibility** (*default*, standard practice)

- Each radio set is a `fieldset` with a `legend` (Mode, Practice). Arrow keys move within a set, as native radio buttons do.
- Each description and help line is linked to its control with `aria-describedby`, so a screen reader reads it with the control.
- Options and controls keep the 44 px minimum height. Nothing scrolls sideways on a phone.

## Wording

All wording is *default*, to be tuned in review.

**Mode descriptions**

| Mode       | Description |
| ---------- | ----------- |
| Flashcards | A random note appears on the staff. Play it, then see its name and fingering. |
| Song       | Play a whole tune from sheet music, note by note or in time. |
| Tuner      | Play any note to see which note it is and how in tune it is. |

**Practice descriptions**

| Practice    | Description |
| ----------- | ----------- |
| Single note | No clock. Each note waits for you, and its fingering shows if you need it. |
| Tempo       | Play in time as the play head moves at the tune's tempo, and get a score. |

**Scoring descriptions** (replacing the Scoring help line, 2026-11-29)

| Scoring        | Description |
| -------------- | ----------- |
| Live feedback  | Colours each note as you play. |
| After the song | Keeps the view clean and scores at the end. |

**Judge my playing help line** (each followed by "No audio is stored or sent.")

| Where       | Help line |
| ----------- | --------- |
| Flashcards  | Listens before each reveal and grades the note you play. Off: nothing is graded. |
| Single note | Waits on each note until you play it right. Off: moves on after the advance delay. |
| Tempo       | Scores each note as you play along. Off: play along with no score. |

This replaces `JUDGE_HELP`, whose "only the time before each reveal is analysed" is true only of Flashcards. `TUNER_HELP` is unchanged.

**Help lines in the sections**

| Section     | Control         | Help line |
| ----------- | --------------- | --------- |
| Cards       | Reveal delay    | Time to play the note before its name and fingering show. |
| Cards       | Auto-advance    | Shows the next card on its own after the advance delay. |
| Cards       | Advance delay   | How long a revealed card stays before the next one. |
| Cards       | Use smart sampling | Notes you miss come up more often. |
| Cards       | Reset progress  | Clears the record of which notes you miss. |
| Sound       | Play note       | Plays the note after the reveal, so you can check by ear. |
| Sound       | Sound delay     | Wait after the reveal before the note plays. |
| Sound       | Sound duration  | How long the note sounds. |
| Song        | Bars per line   | How many bars each line of music holds. |
| Single note | Fingering delay | How long a note waits before its fingering shows. A tap shows it sooner. |
| Single note | Advance delay   | How long the fingering shows before the next note. |
| Top (Tempo) | Metronome       | A click on every beat. |
| Top         | Tolerance       | How far off pitch, in cents, still counts as right. 100¢ is a semitone; lower is stricter. |

## Out of scope

- Hover tooltips, ⓘ toggletips, a help page or a first-run tour.
- Splitting or regrouping the Cards or Sound sections.
- Choosing the mode from the header (out of scope since F16).
- Any change to what a setting does, its range or its default. This feature changes presentation and wording only.
- Renaming settings (Judge my playing, Reveal delay and so on keep their names).

## Modules touched

- **app (`Settings.tsx`, `settings-form.ts`, `judge-text.ts`, `app.css`):** radio sets for Mode and Practice, the top block, the judge checkbox moved with its help line chosen by mode and practice, the section named after the practice and its summary, and the help lines. The wording lives as constants in the app, as `JUDGE_HELP` does now.
- **settings (`src/core/settings`):** unchanged. No new stored field.
- **Docs:** the app module doc's Settings view, the glossary's Help line, Mode and Practice entries. `README.md` needs no change: its Modes section already describes the modes, and this adds none.

[ADR 0012](../../architecture/decisions/0012-two-practice-modes.md) and [ADR 0014](../../architecture/decisions/0014-tuner-mode.md) speak of the Mode and Practice "list". A radio set is still a list of choices, and both ADRs' decisions (mode first, each setting under the mode it affects, microphone in every mode) stand, so no new ADR is needed.

## Data

None. Stored settings are unchanged.

## Risks and open questions

- **Height.** The top block with three descriptions, two more and the judge help line is about a phone screen tall before the first section. The sections are folded, so the Close button (sticky) stays reachable. If it feels long in review, the descriptions can shorten. In review it felt crowded rather than long, so [F20-S04](stories/F20-S04-room-at-the-top.md) adds space and a divider instead.
- **The Tempo description promises a score**, which needs Judge my playing. The judge help line right under it says what off does, so the two lines together are true.

## Stories

In build order (written 2026-11-29). Each story is visible on its own.

- [F20-S01: Mode and Practice as described choices](stories/F20-S01-described-choices.md)
- [F20-S02: Judge my playing at the top](stories/F20-S02-judge-at-the-top.md)
- [F20-S03: Help lines in the sections](stories/F20-S03-help-lines.md)
- [F20-S04: Room at the top](stories/F20-S04-room-at-the-top.md) (added at acceptance, 2026-11-29)
- [F20-S05: Scoring at the top](stories/F20-S05-scoring-at-the-top.md) (added at acceptance, 2026-11-29)
- [F20-S06: No lonely sections](stories/F20-S06-no-lonely-sections.md) (added at acceptance, 2026-11-29)