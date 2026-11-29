# F20-S03: Help lines in the sections

- **Feature:** `../design.md`
- **Modules:** `src/app` (`Settings.tsx`, `settings-form.ts`), `docs/architecture/modules/app.md`, `docs/glossary.md`
- **Depends on:** F20-S01

## Story

As a player, I want a short line under each setting that is not obvious, so that I know what it does without trying it.

## Acceptance criteria

Each item must be checkable and numbered so progress checklists can refer to it. Do not edit these once work starts; raise a change instead.
- **AC1:** Given a section is open, then every control listed in the [design's help lines](../design.md#wording) shows its help line under it, in the muted note style, always (not on hover or tap).
- **AC2:** Given each help line, then it is linked to its control with `aria-describedby`.
- **AC3:** Given a control that already has a note (Needs Judge my playing, the auto-advance retry note, Used with the microphone off, the sound sum message, the sharps block), then that note still shows when it did before, after the help line.
- **AC4:** Given the lowest note, highest note, include sharps and the song text box, then they get no new help line, and the text box keeps its own.
- **AC5:** Given any control has a help line, then no control has a hover tooltip (`title`) or an ⓘ button for it.
- **AC6:** Given the change, then `make verify` passes, and the app module doc and a glossary entry for Help line describe the help lines.

## Notes

- A greyed-out control keeps its help line.

## Test approach

Settings view tests: each listed control's help line in each mode and practice, its `aria-describedby`, and the existing notes alongside. By hand with `make dev`: read through every section in each mode on a phone-width window.
