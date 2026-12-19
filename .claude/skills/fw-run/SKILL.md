---
name: fw-run
description: Run a planned fingerwise feature end to end with no interaction, from breakdown to docs sweep. Use when the design and stories exist and the user wants the work done.
argument-hint: "<feature ID, e.g. F01>"
disable-model-invocation: true
---

# fw-run: breakdown to docs sweep

Invoking this skill is the user's authorization to edit code and make local commits on this feature's branch. You are the orchestrator (Sonnet; see CLAUDE.md#model-routing). Do not ask questions mid-run; when blocked, stop and ask for help.

1. **Branch.** Follow the branch rules of `fw-breakdown`: on `main` with the feature planned and merged, create `feature/<F>-<slug>`; on the matching `feature/` or `quick-fix/` branch, proceed; anywhere else, stop and tell the user. Never commit to `main`.
2. **Breakdown.** If `story-progress/<F>.md` does not exist, dispatch the `fw-breakdowner` subagent (Opus) for this feature. If it returns blocking questions, stop and put them to the user in one batch; run again on their answers. Otherwise carry on.
3. **Execute.** Run `fw-execute <F>` yourself: one `fw-implementer` (Sonnet) per story, then `fw-doc-sweeper`.
4. **Report.** Stories done, the hand checks for the user in one list, and anything stopped on. Then stop: acceptance is the user's, by trying the app. When they accept, they run `fw-accept`.
