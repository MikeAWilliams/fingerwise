# F22 checks by hand

Done once at Closing, after both stories are built. Run `make dev` in a desktop browser. Only step 4 needs the ocarina, one slow note at a time.

## 1. The setting (S01)

- [ ] The checkbox reads "Include sharps and flats" and is as you last left it.
- [ ] The closed Cards section's summary reads well with the box ticked and unticked.
- [ ] Set the range to A4 to A♯4: the box cannot be unticked, and the message makes sense.

## 2. Random (S01)

- [ ] Set the range to G4 to B4, box ticked, and tap through about 20 cards. G♯, A♭, A♯ and B♭ all come up, and no pitch comes twice in a row in either spelling.
- [ ] A flat card has a ♭ beside the note and no key signature. B♭4 is on the B line, A♭4 in the A space. The sign does not touch the clef or the note, in light and in dark.
- [ ] B♭4 and A♯4 show their own names and the same fingering, and play the same tone.
- [ ] Over the full range, the lowest flat (B♭3) and the highest (E♭5) are drawn whole.
- [ ] Untick the box: only naturals come up.

## 3. Up and down (S02)

- [ ] Range G4 to B4, box ticked: G, G♯, A, A♯, B, B♭, A, A♭, then G again.
- [ ] Range G♯4 to A♯4: G♯, A, A♯, A, then G♯ again. Both ends are sharps and come once per turn.
- [ ] Untick the box with G4 to B4: G, A, B, A, then G again.

## 4. Judging (S01)

- [ ] Range A4 to B4, judging on. On a B♭ card play an easy A: the verdict names A, and the graph's labels use flats. On an A♯ card they use sharps.
- [ ] With auto-advance off, miss a B♭ card on purpose: it keeps its flat while it waits for the right note.
- [ ] With smart sampling on, the A♯ and B♭ cards show the same priority, and missing one changes it for both.

## 5. Unchanged

- [ ] Scale: F major still shows B♭ through its key signature with no sign on the note, and D major its sharps.
- [ ] Song and Tuner name notes with sharps, and so do the range lists in Settings.

## 6. Review

- [ ] Does Random feel too heavy on black keys now that each is two cards? The design accepts it, so say so if it bothers you.
- [ ] Code review: the judge, progress and tablature still see only a pitch, and the drill knows no key signature.
- [ ] `README.md`, `app.md` and the glossary match what you see.
