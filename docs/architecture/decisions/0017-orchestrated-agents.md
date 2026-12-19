# 0017: One orchestrator with model-pinned subagents

- **Status:** accepted
- **Date:** 2026-12-19

## Context

The process was driven by the user invoking one skill per stage in a single session, on whatever model that session ran. Planning and breakdown are judgement-heavy; executing a well-specified story is not. The user wants to do less by hand: decide in advance which model does which task, run a feature end to end after planning, and have merging handled once they accept.

## Decision

- **Model routing is fixed in advance** ([`CLAUDE.md`](../../../CLAUDE.md#model-routing)): planning and breakdown use Opus; story execution and the docs sweep use Sonnet; the orchestrator is Sonnet.
- **One orchestrating agent (Sonnet) dispatches subagents** defined in `.claude/agents/`, each with its model in frontmatter: `fw-breakdowner` (Opus), `fw-implementer` (Sonnet, one story per run), `fw-doc-sweeper` (Sonnet). The skills remain the single source of instructions; agents point at them.
- **Planning stays interactive and runs in the main session**, because a subagent cannot hold a dialog with the user. The user runs it on Opus (`/model`). When planning is done, the user switches the session to Sonnet (`/model sonnet`) and runs `fw-run`, which continues without interaction: breakdown, execute, docs sweep.
- **Features planned in advance** skip the dialog: `fw-run` starts at breakdown.
- **No automatic review or fix pass.** The orchestrator stops and asks for help when blocked. When every story is done and the docs are swept, the user accepts by trying the app.
- **A docs sweep is the last task of any development**, in its own commit.
- **Acceptance is human; what follows is automatic.** `fw-accept`, typed by the user, commits the removal of the progress file, pushes, opens a PR, merges it, returns to `main`, pulls and deletes the local branch. This is the only place the process pushes or merges, and it needs the GitHub CLI (`gh`).

## Alternatives considered

- **Automatic review and fix pass after the last story.** Rejected: not needed so far, and it costs more than it finds.
- **Planning in a subagent.** Rejected: no dialog with the user.
- **Orchestrator on Opus.** Rejected: it only dispatches and checks, so Sonnet is enough.
- **Merging without a human acceptance word.** Rejected: acceptance is by app behaviour, which only the user can judge.

## Consequences

- A story's work runs in a fresh context, so checklists and module docs must carry what a story needs; they already do.
- Changing a model assignment means editing one table in `CLAUDE.md` and the matching agent file.
- `gh` is now a required tool for acceptance. Without it the user merges by hand.
- `CLAUDE.md`'s "never push or merge unless asked" is satisfied by the user typing `fw-accept`.
