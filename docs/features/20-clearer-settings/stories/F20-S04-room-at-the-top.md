# F20-S04: Room at the top

- **Feature:** `../design.md`
- **Modules:** `src/app` (`Settings.tsx`, `app.css`), `docs/architecture/modules/app.md`
- **Depends on:** F20-S02

## Story

As a player, I want the choices at the top of Settings set apart from each other and from the folded sections, so that the view does not feel like one crowded pile after I pick a mode.

## Acceptance criteria

Each item must be checkable and numbered so progress checklists can refer to it. Do not edit these once work starts; raise a change instead.
- **AC1:** Given Settings is open, then Mode, Practice (in Song) and Judge my playing (in Flashcards and Song) are each a group with clearly more space between groups than between the parts inside a group.
- **AC2:** Given Judge my playing is shown, then its help line and any unavailable notice sit close under the checkbox, as one group.
- **AC3:** Given any mode, then a thin divider line, in a muted text colour that follows light and dark, separates the top block from the first folded section, with space above and below it.
- **AC4:** Given a phone-width window (360 px), then nothing scrolls sideways and the Close button stays reachable.
- **AC5:** Given the change, then `make verify` passes and the app module doc describes the top block, its spacing and the divider.

## Notes

- Raised at acceptance of F20 on 2026-11-29: "After picking a mode there is immediately a pile of settings under that." It answers the design's [Height](../design.md#risks-and-open-questions) risk with spacing, not shorter wording.
- Presentation only: no setting, wording or order changes.

## Test approach

No DOM test library (see the F20 progress notes), so the layout is checked by hand with `make dev` in each mode, in light and dark, at desktop and 360 px widths.
