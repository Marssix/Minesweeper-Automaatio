<!--
  Sync Impact Report
  Version change: 0.0.0 → 1.0.0 (initial ratification)
  Modified principles: [PRINCIPLE_1_NAME] → Simplicity, [PRINCIPLE_2_NAME] → Correctness, [PRINCIPLE_3_NAME] → Playability
  Added sections: filled all placeholders — Core Principles, Scope, Testing Philosophy, Quality Gates, Development Workflow, Key Decisions, Governance
  Removed sections: placeholder comments removed
  Templates requiring updates:
    ✅ .specify/templates/plan-template.md — Constitution Check section aligns with these principles
    ✅ .specify/templates/spec-template.md — Scope and requirements sections align
    ✅ .specify/templates/tasks-template.md — Task structure aligns with TDD requirement
  Follow-up TODOs:
    - CLAUDE.md placeholders ({{PROJECT_NAME}}, {{LANGUAGE}}, etc.) are not yet filled — update when tech stack is finalized in /speckit.plan
-->

# Minesweeper Constitution

## Core Principles

### I. Simplicity ⚑

**Statement**: The implementation MUST use the minimum viable abstraction for each
problem. YAGNI applies strictly — no feature, layer, or dependency may be added
unless directly required by an accepted user story.

**Constraints**:
- No external UI frameworks unless the chosen platform provides none (e.g., no React
  for a plain HTML/JS target).
- No more than one build tool and one test runner.
- No shared utilities or helpers created for a single use-case.
- No backwards-compatibility shims or feature flags for code that can simply be changed.

**Rationale**: Minesweeper is a self-contained, well-understood game. Complexity
beyond the game logic itself inflates maintenance cost without user benefit.
Violating simplicity here means future agents inherit accidental complexity that
obscures the actual game rules.

### II. Correctness ⚑

**Statement**: Game logic MUST be deterministic, bug-free, and fully covered by
automated tests. Every rule of classic Minesweeper MUST be implemented exactly as
specified in the feature spec — no approximations.

**Constraints**:
- Mine placement MUST use a seeded random source when tests require determinism;
  production MAY use `Math.random()`.
- The flood-fill reveal algorithm MUST not expose mines under any input sequence.
- Win and loss detection MUST fire exactly once per game, never twice or zero times.
- No game-state mutation outside of the model layer.

**Rationale**: An incorrect game is not a game. Subtle bugs in mine counting or
flood-fill produce unwinnable or trivially easy boards. Correctness violations erode
user trust immediately and are hard to debug after the fact.

### III. Playability

**Statement**: The UI MUST communicate game state clearly at all times: unrevealed
cells, revealed numbers, flags, mines, and win/loss outcome MUST be visually
distinguishable without additional explanation.

**Constraints**:
- Every interactive element MUST have a visible hover or focus state.
- Game MUST be playable with keyboard and mouse (accessibility SHOULD be considered).
- Timer and mine counter MUST be visible during active play.
- No loading spinners or async waits during normal gameplay (all state is local).

**Rationale**: A correct but unplayable game delivers no value. Visual clarity is the
minimum bar for the game to be usable by anyone unfamiliar with the codebase.

## Scope

### In Scope

- Classic Minesweeper grid gameplay (reveal, flag, chord-click)
- Three standard difficulty presets: Beginner (9×9, 10 mines), Intermediate (16×16,
  40 mines), Expert (30×16, 99 mines)
- Custom grid size and mine count
- Win/loss detection with elapsed-time display
- First-click safety (first reveal MUST NOT be a mine)
- Persistent best times per difficulty (local storage)

### Out of Scope

- Multiplayer or networked play — adds infrastructure complexity without adding
  core game value
- Server-side leaderboards — out of scope for a local game
- Mobile native app (iOS/Android) — browser play on mobile is sufficient
- 3D or non-standard grid topologies — outside classic Minesweeper rules
- Animations beyond simple CSS transitions — complexity for minimal gain

## Testing Philosophy

- **TDD required**: Write tests before implementation code. Tests MUST fail first.
- Tests MUST cover all acceptance criteria from the spec.
- Tests MUST be deterministic — use seeded random for any mine placement in tests.
- Unit tests for all game-logic functions (mine placement, flood-fill, win/loss checks).
- Integration tests for full user journeys (start game → reveal cells → win/lose).
- Test failures block merges — no exceptions.

## Quality Gates

| Phase | Gate | Required |
|-------|------|----------|
| **Pre-Commit** | Tests pass, linter clean, no secrets in diff | Yes |
| **Pre-Merge** | All CI checks green, PR reviewed or self-reviewed against spec | Yes |
| **Release** | All acceptance criteria verified, no open `bug` issues for milestone | Yes |

## Development Workflow

- All work happens on feature branches, merged to `main` via pull request.
- Follow the spec-kit workflow: specify → plan → tasks → implement.
- Commit after each logical unit of work with a descriptive message.
- Keep PRs focused — one feature or fix per PR.
- Track work with GitHub Issues: label `feature` for new work, `bug` for defects.

## Key Decisions

| # | Decision | Date | Revisit Trigger |
|---|----------|------|-----------------|
| 1 | Browser-based game (HTML/CSS/JS or TS) as default target platform | 2026-03-27 | User requests native desktop or mobile app |
| 2 | First-click safety guaranteed (no mine on first reveal) | 2026-03-27 | Never — this is a core usability requirement |
| 3 | All game state is local (no server) | 2026-03-27 | Multiplayer or leaderboard feature requested |

## Governance

This constitution is the highest-priority reference for all implementation decisions. If a spec
or plan conflicts with a principle here, the constitution wins. Amendments require updating this
file, incrementing the version, and noting the change in the sync impact report comment above.

### Elevated Constraints

Some principles are **non-negotiable**. Relaxing an elevated constraint requires:

1. Explicit justification documented in the relevant spec or plan.
2. Approval from the project owner.
3. A note in the Key Decisions table with a revisit trigger.

Elevated principles are marked with ⚑: **I. Simplicity** and **II. Correctness** are elevated.

### Amendment Procedure

- PATCH bump: wording, typos, clarifications — no principle-level change.
- MINOR bump: new principle or section added, or material guidance expanded.
- MAJOR bump: principle removed, renamed, or redefined in a backwards-incompatible way.

All amendments must update the Sync Impact Report comment at the top of this file.

**Version**: 1.0.0 | **Ratified**: 2026-03-27 | **Last Amended**: 2026-03-27
