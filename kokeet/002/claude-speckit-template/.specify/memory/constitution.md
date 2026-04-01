<!--
  Sync Impact Report
  Version change: 0.0.0 → 1.0.0 (initial ratification)
  Modified principles: [PRINCIPLE_1_NAME] → Simplicity,
                       [PRINCIPLE_2_NAME] → Test-Driven Development,
                       [PRINCIPLE_3_NAME] → Separation of Concerns
  Added sections: none
  Removed sections: none
  Templates requiring updates:
    ✅ .specify/memory/constitution.md — this file
    ✅ plan-template.md — no principle-driven changes required; Constitution Check section is generic
    ✅ spec-template.md — no changes required; scope/requirements align with principles
    ✅ tasks-template.md — TDD task ordering already matches Testing Philosophy
  Follow-up TODOs: none — all placeholders resolved
-->

# Minesweeper Constitution

## Core Principles

### I. Simplicity ⚑

**Statement**: The codebase MUST use the minimum complexity required to deliver
the feature. No UI frameworks (React, Vue, Angular, etc.) are permitted.
Vanilla TypeScript and the browser DOM API are the only allowed UI layer.

**Constraints**:
- MUST NOT introduce component frameworks, state-management libraries,
  or CSS-in-JS solutions.
- MUST NOT add a dependency when the same result is achievable with the
  standard library or a few lines of code.
- New abstractions MUST have at least two concrete call-sites before being
  extracted into a shared utility.

**Rationale**: Framework overhead creates maintenance burden and obscures the
game logic. A small, framework-free codebase is easier to audit, test, and
hand off. Violating this principle leads to bundle bloat and accidental
coupling between UI details and core rules.

### II. Test-Driven Development ⚑

**Statement**: Tests MUST be written and confirmed to fail before the
implementation code that makes them pass is written. Vitest is the
required test runner.

**Constraints**:
- Implementation code MUST NOT be committed without a corresponding test
  that was written first (Red → Green → Refactor cycle).
- Tests MUST be deterministic; any randomness (mine placement) MUST be
  seeded or injected so tests can control it.
- `npm test` MUST pass with zero failures before any commit.

**Rationale**: TDD surfaces design problems early and ensures acceptance
criteria are machine-verifiable. Skipping it causes regressions and makes
refactoring unsafe.

### III. Separation of Concerns

**Statement**: Game logic (board state, mine placement, reveal algorithm,
win/lose detection) MUST live in pure TypeScript modules with no DOM
imports. UI rendering MUST be a thin layer that reads state and updates
the DOM — it MUST NOT contain game rules.

**Constraints**:
- `src/core/` modules MUST import nothing from `src/ui/`.
- UI modules MAY import from `src/core/` but MUST NOT own game state.
- No `document.*` or `window.*` calls inside `src/core/`.

**Rationale**: Pure core logic is trivially testable without a browser
environment. Mixing rendering with rules makes both harder to change and
harder to test.

## Scope

### In Scope

- Playable Minesweeper game running in a modern web browser
- Multiple difficulty presets (Beginner, Intermediate, Expert) and
  custom board configuration
- Left-click to reveal a cell; right-click to flag/unflag a mine
- Auto-reveal of adjacent safe cells (flood-fill) when an empty cell is opened
- Win detection (all non-mine cells revealed) and lose detection (mine clicked)
- Mine counter and elapsed-time display
- First-click safety guarantee (no mine on the first revealed cell)

### Out of Scope

- Server-side logic, backend APIs, or databases — this is a client-only game
- Multiplayer or online leaderboards
- Mobile-native (iOS/Android) packaging
- Third-party UI frameworks or component libraries
- Accessibility beyond keyboard navigation (may be addressed later)

## Testing Philosophy

- **TDD required**: Write the test first, confirm it fails, then implement.
- Tests MUST cover all acceptance criteria from the spec.
- Tests MUST be deterministic — inject a seed or fixed mine layout wherever
  randomness occurs.
- Prefer unit tests for core game logic; use DOM/integration tests sparingly
  for critical UI interactions.
- Test failures block merges — no exceptions.

## Quality Gates

| Phase | Gate | Required |
|-------|------|----------|
| **Pre-Commit** | `npm test` passes, `npm run lint` clean, no secrets in diff | Yes |
| **Pre-Merge** | All CI checks green, PR self-reviewed against spec | Yes |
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
| 1 | No UI framework — vanilla TypeScript + DOM only | 2026-03-28 | If UI complexity grows beyond ~500 LOC of rendering code |
| 2 | Vite for dev server and production build | 2026-03-28 | If build requirements change (e.g., SSR, Electron target) |
| 3 | Vitest as test runner (shares Vite config, fast HMR) | 2026-03-28 | If project moves away from Vite |
| 4 | First-click safety: regenerate board if first click lands on mine | 2026-03-28 | If performance profiling shows regeneration is too slow on Expert |

## Governance

This constitution is the highest-priority reference for all implementation
decisions. If a spec or plan conflicts with a principle here, the
constitution wins. Amendments require updating this file, incrementing the
version, and noting the change in the sync impact report comment above.

### Elevated Constraints

Principles I (Simplicity) and II (Test-Driven Development) are
**non-negotiable** (marked ⚑). Relaxing an elevated constraint requires:

1. Explicit justification documented in the relevant spec or plan.
2. Approval from the project owner.
3. A note in the Key Decisions table with a revisit trigger.

**Version**: 1.0.0 | **Ratified**: 2026-03-28 | **Last Amended**: 2026-03-28
