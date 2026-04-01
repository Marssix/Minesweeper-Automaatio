<!--
  Sync Impact Report
  Version change: 0.0.0 → 1.0.0
  Added principles:
    - I. Simplicity (new)
    - II. Correctness (new)
    - III. Testability (new)
  Added sections: Core Principles (filled), Scope (filled), Key Decisions (initial entry)
  Removed sections: none
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ no changes required (generic)
    - .specify/templates/spec-template.md ✅ no changes required (generic)
    - .specify/templates/tasks-template.md ✅ no changes required (generic)
  Follow-up TODOs: none
-->

# Minesweeper Constitution

## Core Principles

### I. Simplicity ⚑

**Statement**: The implementation MUST use the minimum complexity required to deliver
working Minesweeper. YAGNI applies at every level — no speculative features,
no premature abstractions, no unnecessary dependencies.

**Constraints**:
- Do not introduce frameworks, libraries, or patterns unless a concrete need exists today.
- Maximum one external runtime dependency per layer (game logic, UI, testing).
- Abstractions are only permitted when three or more concrete callsites already exist.

**Rationale**: Over-engineering a well-understood game is the primary failure mode.
Every added dependency or abstraction raises the maintenance cost and obscures intent.

### II. Correctness

**Statement**: Game rules MUST be implemented exactly as defined in the classic
Minesweeper specification. Behaviour MUST be deterministic and reproducible given
the same seed/input.

**Constraints**:
- Mine placement MUST be seeded (reproducible for testing).
- Flood-fill reveal MUST expose all connected safe cells in a single action.
- Win/loss conditions MUST be evaluated after every player action — never deferred.
- No rule shortcuts or approximations are permitted.

**Rationale**: Correctness violations destroy player trust and are hard to retrofit.
Getting the rules right from the start is cheaper than patching incorrect behaviour later.

### III. Testability

**Statement**: All game-logic code MUST be pure (no side effects, no DOM/I-O dependencies)
and MUST be covered by automated tests before the corresponding implementation is written.

**Constraints**:
- Game logic (board creation, reveal, flag, win/loss) MUST reside in modules that
  have zero UI or browser dependencies.
- UI layer MUST depend on game logic — never the reverse.
- Tests MUST run headlessly without a browser (node/jsdom or equivalent is acceptable).

**Rationale**: Tight coupling between game logic and the DOM makes rules impossible
to test in isolation. Separation guarantees that the core engine is verified independently
of rendering concerns.

## Scope

### In Scope

- Classic Minesweeper game: configurable grid size and mine count.
- Browser-based UI rendered with plain HTML/CSS/JS (no frontend framework required).
- Left-click to reveal, right-click to flag/unflag a cell.
- Flood-fill auto-reveal of connected safe cells when an empty cell is uncovered.
- Win detection (all non-mine cells revealed) and loss detection (mine revealed).
- First-click safety guarantee: the first revealed cell MUST never be a mine.
- New game / restart functionality.
- Elapsed-time counter displayed during an active game.

### Out of Scope

- Multiplayer or networked play — adds backend complexity with no core game value.
- Mobile-native (iOS/Android) apps — browser responsive design is sufficient.
- AI solver or hint system — out of educational scope for this implementation.
- Persistent leaderboards or user accounts — no backend infrastructure planned.
- Custom themes or skin system — single default visual style only.

## Testing Philosophy

- **TDD required**: Write tests before implementation code.
- Tests MUST cover all acceptance criteria from the spec.
- Tests MUST be independent and deterministic (seed-controlled mine placement).
- Unit tests for all game-logic functions; integration/smoke tests for UI interactions.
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
| 1 | Plain HTML/CSS/JS — no frontend framework | 2026-03-30 | If UI complexity grows beyond ~500 LOC of render logic |
| 2 | Game logic as pure JS modules, no class hierarchy | 2026-03-30 | If state management becomes unwieldy across features |

## Governance

This constitution is the highest-priority reference for all implementation decisions. If a spec
or plan conflicts with a principle here, the constitution wins. Amendments require updating this
file, incrementing the version, and noting the change in the sync impact report comment above.

### Elevated Constraints

Some principles are **non-negotiable**. Relaxing an elevated constraint requires:

1. Explicit justification documented in the relevant spec or plan.
2. Approval from the project owner.
3. A note in the Key Decisions table with a revisit trigger.

**Version**: 1.0.0 | **Ratified**: 2026-03-30 | **Last Amended**: 2026-03-30
