# F21 checks by hand

Done once at Closing, after all three stories are built. Run `make dev` in a desktop browser. Only steps 5 and 6 need the ocarina, one slow note at a time.

## 1. Order in Settings (S01, S02)

- [ ] In Flashcards, Order shows under Mode with Random, Up and down and Scale, each with a help line. With your existing saved settings, Random is chosen. In Song and Tuner it is gone.
- [ ] Read the help lines and the new Flashcards description. Note any wording to change.
- [ ] Up and down: smart sampling is gone, the range and Include sharps stay. Scale: all three are gone and the Scale list shows. Back to Random: every value is as it was.
- [ ] The closed Cards section's summary makes sense for each order.
- [ ] Choose an order and a scale and reload: both are kept.

## 2. Up and down (S01)

- [ ] Set a short range, such as C4 to F4 with sharps off, and tap through two turns: C D E F E D, then C again, with no note twice in a row.
- [ ] Turn sharps on: the sharps appear in their places.
- [ ] Partway through, open and close Settings: it starts again from the lowest note. Reload: the same.
- [ ] The header shows "Up and down". In Random it shows nothing.
- [ ] Leave auto-advance running for a turn: it never stops or sticks at the top or bottom.

## 3. Scales (S02, S03)

- [ ] The list has C major, A minor, F major, D minor, D major and E minor, with their ranges. The header shows the chosen one's name.
- [ ] Tap through each once, up and back. Only the key signature carries the sharps and flats: two sharps for D major, one for E minor, one flat for F major and D minor, none for C major and A minor. No note has a sign of its own.
- [ ] The key signature and the note do not crowd or overlap the clef, in light and in dark.

## 4. B♭ (S03)

- [ ] In F major, the B♭ card sits on the B line, its revealed name is B♭4, and its fingering is the same as A♯4's in Random.

## 5. Judging (S01, S03)

- [ ] Judging on, Up and down: play one easy note wrong on purpose. The next card is still the next note in order. Do the same in a scale.
- [ ] With auto-advance off, a missed card waits for the right note, then the run goes on.
- [ ] In F major, on the B♭ card, play an easy A or B instead. The verdict names what you played, B with no sign, and the graph's labels use flats.

## 6. What is recorded (S01, S02)

- [ ] In Random, turn smart sampling on with judging on, then choose Up and down and play or miss one card. No priority shows on the card, and `fingerwise.progress` in the browser's local storage changes.
- [ ] Turn smart sampling off in Random, go back to Up and down and miss a card: `fingerwise.progress` does not change.

## 7. Unchanged

- [ ] Random with smart sampling on still shows the priority. Song and Tuner look as before and name notes with sharps.

## 8. Review

- [ ] How long is the top of Settings in Flashcards now? If Order makes it too long before the Cards section, say so.
- [ ] Code review: the drill has no key signature or label, `formatPitch` is untouched, and the key and spelling are chosen in one place (`flashcards.ts`).
- [ ] `README.md`, `app.md` and the glossary match what you see.
