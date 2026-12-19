---
name: fw-accept
description: Accept finished work and ship it. Commits the progress-file removal, pushes, opens and merges the PR, returns to main and cleans up the local branch.
argument-hint: "[feature ID, optional]"
disable-model-invocation: true
---

# fw-accept: accept, merge, clean up

The user typing this skill is their acceptance of the branch and their authorization to push and merge **this branch only**. It is the only place the process pushes or merges.

## Preconditions (stop if not met)

- On a `feature/`, `quick-fix/`, `plan/`, `chore/` or `fix/` branch, never `main`.
- `gh` is installed and `gh auth status` succeeds. If not, stop and tell the user; do nothing else.
- The working tree is clean, except for the changes in step 1.

## Steps

1. **Progress file.** On a `feature/` or `quick-fix/` branch: confirm durable outcomes are already in the architecture docs or ADRs, then delete `story-progress/<F>.md` (and `<F>-checks.md` if present) and set the feature's Design status to `done` in `docs/features/README.md`. Commit as `<F>: remove progress file`. Other branch kinds have no such step.
2. **Verify.** `make verify` must pass. If it fails, stop and report.
3. **Push.** `git push -u origin <branch>`.
4. **PR.** `gh pr create` with a short title naming the feature or topic and a body summarizing the stories or changes. Follow the harness's attribution rules for the body. If a PR already exists, use it.
5. **Merge.** `gh pr merge --merge`. Use a merge commit to match the history. Never use `--admin` or bypass failing required checks: if the merge is refused, stop and report.
6. **Clean up.** `git checkout main`, `git pull --ff-only`, then delete the merged local branch with `git branch -d <branch>` (not `-D`; if it refuses, report instead). Delete the remote branch only if `gh` did not already.
7. **Report** the PR link, the merge, and the state of local `main`.

Stop and report on any failure; never force-push, and never touch branches other than this one.
