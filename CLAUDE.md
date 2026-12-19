# CLAUDE.md

fingerwise is a browser-based flashcard drill for 12-hole ocarina fingerings. The human drives planning, docs and architecture; Claude writes most of the code. Docs come first.

## Where things live

- `docs/architecture/`: what is built. Fact. Module docs mirror `src/` folders; ADRs are in `decisions/`.
- `docs/features/<n>-<name>/`: `design.md` plus `stories/`. Story specs are durable. The feature index in `docs/features/README.md` is the plan; a design is a proposal until built.
- `docs/research/`: background investigation (prior art, fingering data, spikes).
- `story-progress/`: one temporary checklist per in-flight feature, deleted when the feature is accepted (see its README).
- `data/instruments/`: instrument definitions as JSON.
- `docs/templates/`: use these when creating features, stories, ADRs, progress files.

## Skills (in `.claude/skills/`) and agents (in `.claude/agents/`)

| Skill               | Use                                                               | Style                         |
| ------------------- | ----------------------------------------------------------------- | ----------------------------- |
| `fw-plan`           | Think through and record ADRs, feature designs, stories.  | Dialog-heavy                  |
| `fw-breakdown <F>`  | Turn all of a feature's stories into one checklist in `story-progress/`. | Checks assumptions, asks once |
| `fw-execute <F>`    | Run the checklist: one subagent and one commit per story, then the docs sweep. | Hands-off; user-invoked only  |
| `fw-run <F>`        | Breakdown, execute and docs sweep in one go.                      | Hands-off; user-invoked only  |
| `fw-accept`         | Commit the progress-file removal, push, PR, merge, back to `main`, clean up. | User-invoked only             |

Agents: `fw-breakdowner`, `fw-implementer`, `fw-doc-sweeper`. See [ADR 0017](docs/architecture/decisions/0017-orchestrated-agents.md).

## Model routing

One orchestrating agent (Sonnet) dispatches subagents whose model is pinned in their files. Change an assignment here and in the agent file together.

- Planning (`fw-plan`): Opus. Runs in the main session, which cannot switch itself: the user selects Opus with `/model` first.
- Breakdown (`fw-breakdowner`): Opus.
- Orchestration (`fw-run`, `fw-execute`): Sonnet.
- Story execution (`fw-implementer`, one story per run): Sonnet.
- Docs sweep (`fw-doc-sweeper`): Sonnet.
- No automatic review or fix pass. When stuck, stop and ask the user.

## Workflow

1. Plan in dialog with `fw-plan` (Opus). Either on a `plan/` branch, which is merged to `main` with `fw-accept`, or on a `quick-fix/` branch together with the build.
2. On a `feature/F<NN>-<slug>` branch, `fw-run F<NN>` has Opus break the feature down into `story-progress/F<NN>.md` (one section per story, each a checklist of how, referring to `AC` numbers instead of copying text), then Sonnet implements one story at a time, in order, running checks and committing after each, with no interaction. It stops and asks for help instead of guessing.
3. On a `quick-fix/` branch, planning stays interactive on Opus. When planning is done, the user switches the session with `/model sonnet` and runs `fw-run F<NN>`, which continues without interaction.
4. When code lands, the matching `docs/architecture/modules/` doc is updated in the same commit.
5. The last task of any development is a docs sweep (`fw-doc-sweeper`): architecture docs, README, feature index, glossary and ADR index brought up to date in one commit.
6. The orchestrator reports and stops. The user accepts by trying the app.
7. `fw-accept` then deletes the progress file in a final commit (anything durable already moved into architecture docs or an ADR), pushes, merges the PR, returns to `main`, pulls and deletes the local branch.

## Branches

`main` only receives merges. Every change happens on a branch, named `<type>/<name>` in lowercase kebab-case (feature branches keep the uppercase ID):

| Branch              | For                                                                                    | Example                                              | Skill                        |
| ------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------- |
| `plan/<topic>`      | ADRs, feature designs, stories, research, glossary. Docs only.                           | `plan/spaced-repetition`, `plan/f01-core-flashcards` | `fw-plan`                    |
| `feature/F<NN>-<slug>` | Building one feature's stories: code, tests, module docs, the progress file. One feature per branch. | `feature/F01-core-flashcards`                   | `fw-breakdown`, `fw-execute` |
| `chore/<topic>`     | Tooling, scaffolding, CI, skills, `CLAUDE.md`.                                         | `chore/ci-pages`                                     | none                         |
| `fix/<topic>`       | Bug fixes outside a story.                                                             | `fix/ledger-line-clip`                               | none                         |
| `quick-fix/<slug>`  | A small feature planned and built on one branch: design, stories, then the progress file, code, tests, module docs. | `quick-fix/load-abc-song-file` | `fw-plan`, `fw-breakdown`, `fw-execute` |

- The initial project scaffold (Bun, Vite, Preact, Vitest, Biome, Makefile) was committed straight to `main`, a one-time exception made by the user. Everything after follows these rules.
- A feature's `<slug>` is the name in its folder, so `docs/features/01-core-flashcards/` gives `feature/F01-core-flashcards`.
- Slugs are short (about five words or fewer).
- Cut every branch from an up-to-date local `main`.
- The usual flow: a `plan/` branch designs a feature and writes its stories, and that branch is **merged to `main` first**. The feature then gets its own `feature/` branch cut from the updated `main`.
- Do not mix kinds. Planning changes found while building a story go on a separate `plan/` branch; stop and tell the user.
- `quick-fix/` is the one exception to "do not mix kinds": the user chooses it per feature. It only puts planning and building on one branch; the workflow is the normal one. `fw-plan` writes the design, stories and any ADR first, then `fw-breakdown` and `fw-execute` run on the same branch, with the progress file. The branch takes the feature's `<slug>` without its ID, so `docs/features/17-load-abc-song-file/` gives `quick-fix/load-abc-song-file`.
- The progress file lives only on its `feature/` or `quick-fix/` branch and is deleted before that branch merges.
- Never push, merge, or delete branches unless asked. Typing `fw-accept` is that ask, for the current branch only.

## Rules

- Do not edit a story's acceptance criteria. If they are wrong, stop and tell the user.
- Do not reverse an accepted ADR. Propose a new ADR that supersedes it.
- A decision that changes architecture or answers an open question in a feature design needs an ADR first; ask the user.
- Respect the layer rule: the drill engine knows only pitch and instrument definitions, never clef, staff, audio or UI. Pitch is the single internal representation.
- Instruments are data (JSON in `data/instruments/`), not code.
- Never copy commercial fingering charts; use open sources only.
- The stack is Bun, Vite, Preact, Vitest and Biome ([ADR 0001](docs/architecture/decisions/0001-toolchain-and-ui.md)). Do not add dependencies or tools without the user's agreement.
- `make verify` (lint, type-check, tests, build) must pass before any commit. Biome does not touch Markdown or `.claude/`; do not run formatters over them.
- `src/core/` imports no framework or browser APIs, and `src/` never uses Bun-specific APIs.
- `README.md` describes the app as built: keep its intro and Modes section current when a feature adds or changes a mode or major capability, in the same commit as the code. It need not list every feature.
- Do not commit unless asked. Running `fw-run` or `fw-execute` counts as asking: it commits locally on a `feature/` or `quick-fix/` branch, never on `main`, and never pushes.

## Conventions

- Docs and folders are kebab-case. Story IDs are `F<feature>-S<story>`; ADRs are `NNNN-name.md`.
- Link to doc sections by anchor rather than copying text.
